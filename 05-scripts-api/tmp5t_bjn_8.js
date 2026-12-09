/* ÍNDICE DO SCRIPT: api.js · entrada/logica.js · entrada/entrada.js */
'use strict';
// ===== ARQUIVO: api.js =====
/* SUMÁRIO — api.js (cliente HTTP da Perícias 2.0 — o ÚNICO arquivo com `fetch`; espelha o _fetch da v1 em frontend/src/api.ts)
 * 1. ApiErro: status, corpo e a mensagem do servidor (`detail`) prontos para o toast
 * 2. chamar(): mesma origem, cookie de sessão, X-Escritorio (MESMA chave da v1; `escritorio` fixa o de uma chamada),
 *    timeout, 401 → /login, 402 → paywall (com custo × saldo quando falta crédito de IA; quem cuida da conta instala o
 *    aviso em `avisoPaywall` e o erro sai `avisado`, para a tela não repetir a mensagem)
 * 3. Atalhos get/post/patch
 * 4. Arquivos: upload multipart (em partes acima de 90 MB), download de GET, nome pelo Content-Disposition
 * 5. Ferramentas: rota que devolve arquivo (POST → blob + cabeçalhos) e caminho com o escritório para aba nova
 *
 * Contrato: caminho SEMPRE absoluto ('/api/...'); a origem é a do documento. Assar um hostname
 * aqui foi o que quebrou o login da v1 (cookie cross-site não viaja).
 */

const Api = (() => {
  // ===== 1. ApiErro =====
  // A mensagem do servidor vira frase (muitas nascem em minúscula) e a validação do FastAPI, que vem em inglês, vira
  // português — nada em inglês nem JSON cru chega à tela (revisão do auto-embarque, dono, 2026-10-14).
  const frase = (s) => (s ? s.charAt(0).toLocaleUpperCase('pt-BR') + s.slice(1) : s);
  const CAMPOS = { email: 'e-mail', senha: 'senha', senha_nova: 'senha nova', nome: 'nome', cpf: 'CPF', cpf_cnpj: 'CPF/CNPJ',
    telefone: 'telefone', celular: 'celular', usuario: 'usuário', valor: 'valor', valor_centavos: 'valor', codigo: 'código' };
  function validacao(d) {
    const loc = Array.isArray(d && d.loc) ? d.loc : [];
    const campo = String(loc.length ? loc[loc.length - 1] : '');
    const nome = CAMPOS[campo] || (campo && campo !== 'body' ? campo.replace(/_/g, ' ') : '');
    const no = nome ? ` no campo ${nome}` : '';
    const tipo = String((d && d.type) || '');
    const msg = String((d && d.msg) || '');
    const proprio = /^(?:Value error|Assertion failed), (.+)$/s.exec(msg);   // ValueError nosso: já é português
    if (proprio) return frase(proprio[1]);
    if (tipo === 'missing') return nome ? `Preencha o campo ${nome}` : 'Falta um campo obrigatório';
    if (/email/i.test(msg) || /email/i.test(campo)) return 'E-mail inválido';
    if (tipo === 'string_too_short') return `Texto curto demais${no}`;
    if (tipo === 'string_too_long') return `Texto longo demais${no}`;
    if (/^(int|float|decimal)_/.test(tipo)) return `Use só números${no}`;
    if (tipo) return `Valor não aceito${no}`;
    return msg ? frase(msg) : `Valor não aceito${no}`;
  }
  class ApiErro extends Error {
    constructor(status, corpo, { paywall = false, tempoEsgotado = false, creditos = null } = {}) {
      let detalhe = '';
      try { detalhe = JSON.parse(corpo || '')?.detail ?? ''; } catch (e) { /* corpo não-JSON */ }
      const mensagem = typeof detalhe === 'string' && detalhe
        ? frase(detalhe)
        : Array.isArray(detalhe) && detalhe.length
          ? detalhe.map(validacao).join('; ')
          // detail-objeto {mensagem, …}: os 409 do mapa/laudo trazem dados para a tela decidir (B-9)
          : detalhe && typeof detalhe === 'object' && typeof detalhe.mensagem === 'string' && detalhe.mensagem
            ? frase(detalhe.mensagem)
            : (status === 0 ? 'Sem resposta do servidor' : `Falha ${status} ao falar com o servidor`);
      super(mensagem);
      this.name = 'ApiErro';
      this.status = status;
      this.corpo = corpo || '';
      this.mensagem = mensagem;
      this.detalhe = detalhe;
      this.paywall = paywall;
      this.tempoEsgotado = tempoEsgotado;
      this.creditos = creditos;      // { custo_centavos, saldo_centavos } quando o 402 é de crédito de IA
      this.avisado = false;          // o aviso de conta já mostrou este erro
    }
  }
  // Rede que não respondeu. O prazo do AbortSignal.timeout chega como TimeoutError (AbortError em navegador
  // antigo) e fica marcado: "demorou demais" e "sem conexão" pedem gestos diferentes de quem lê o aviso.
  const semResposta = (e) => new ApiErro(0, String(e && e.message ? e.message : e), { tempoEsgotado: !!e && (e.name === 'TimeoutError' || e.name === 'AbortError') });

  // 402 com X-Upgrade-Required = paywall: assinatura (teste vencido, pagamento pendente) ou, com X-Creditos-*, saldo que
  // não cobre a ação de IA. O aviso é de quem cuida da conta (telas/assinatura.js), instalado por `avisoPaywall`; o
  // erro segue para quem chamou, marcado `avisado` quando o aviso abriu.
  const ganchos = { paywall: null };
  function avisoPaywall(fn) { ganchos.paywall = typeof fn === 'function' ? fn : null; }
  function erroDaResposta(r, corpo) {
    // Login que pede confirmação (403 + X-Step-Up-Required: telegram): a porta de entrada pede o código em vez de recusar.
    const confirmacao = r.headers && typeof r.headers.get === 'function' ? r.headers.get('X-Step-Up-Required') : null;
    if (r.status !== 402 || !r.headers.get('X-Upgrade-Required')) { const e = new ApiErro(r.status, corpo); e.confirmacao = confirmacao || null; return e; }
    const creditos = r.headers.get('X-Creditos-Insuficientes') === 'true'
      ? { custo_centavos: Number(r.headers.get('X-Creditos-Custo')) || 0, saldo_centavos: Number(r.headers.get('X-Creditos-Saldo')) || 0 }
      : null;
    const e = new ApiErro(r.status, corpo, { paywall: true, creditos });
    // A frase do servidor traz os valores em reais; a v2 fala em créditos (dono, 2026-10-05). Fica a frase neutra — os
    // números, já em créditos, são do aviso de conta.
    if (creditos) { e.mensagem = 'Créditos insuficientes para esta ação — adquira créditos para continuar.'; e.message = e.mensagem; }
    if (ganchos.paywall) { try { e.avisado = ganchos.paywall({ mensagem: e.mensagem, creditos }) === true; } catch (x) { /* o aviso não derruba o erro */ } }
    return e;
  }

  // ===== 2. chamar =====
  // Leitura da carteira (GET) tem folga: um tenant grande pode levar segundos; ação (POST/PATCH) é curta.
  // 10 s para tudo derrubou a Perícias 2.0 no tenant-casa em 2026-09-20 ("Sem resposta do servidor").
  const TEMPO_LIMITE_MS = { GET: 30000, acao: 15000 };
  function lerLocal(chave) { try { return localStorage.getItem(chave); } catch (e) { return null; } }
  // Substituível (teste): o jsdom não implementa location.assign.
  let loginEmCurso = false;
  const navegacao = { irParaLogin() { if (loginEmCurso) return; loginEmCurso = true; const entrar = () => { try { location.assign('/fusion/entrar#auto'); } catch (e) { loginEmCurso = false; } }; const renovar = typeof window !== 'undefined' && window.fusionRenovar; if (!renovar) return entrar(); renovar().then((ok) => { if (ok) location.reload(); else entrar(); }, entrar); } };   // a porta de entrada da v2

  async function chamar(caminho, init = {}) {
    // Multipart (upload dos autos): o navegador define o Content-Type com o boundary — nunca forçar JSON.
    const multipart = typeof FormData !== 'undefined' && init.body instanceof FormData;
    const headers = { ...(multipart ? {} : { 'Content-Type': 'application/json' }), ...(init.headers || {}) };
    // Troca de escritório do superadmin — MESMA chave que a v1 grava: o SU que trocou de
    // tenant na v1 abre a v2 já no mesmo tenant (mesma origem, mesmo localStorage).
    // `init.escritorio` fixa o escritório SÓ desta chamada (telas de plataforma do superadmin: a conta Claude e os
    // custos de um escritório escolhido na tela) sem mexer no escritório em operação; '' = o próprio.
    const escritorio = init.escritorio != null ? String(init.escritorio) : lerLocal('escritorioAtivo');
    if (escritorio) headers['X-Escritorio'] = escritorio;
    let signal = init.signal || null;
    const limite = (init.method || 'GET').toUpperCase() === 'GET' ? TEMPO_LIMITE_MS.GET : TEMPO_LIMITE_MS.acao;
    if (!signal && typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') signal = AbortSignal.timeout(limite);
    let r;
    try {
      r = await fetch(caminho, { ...init, headers, credentials: 'same-origin', signal });
    } catch (e) {
      throw semResposta(e);
    }
    if (!r.ok) {
      const corpo = await r.text().catch(() => '');
      if (r.status === 401 && !caminho.startsWith('/auth/')) navegacao.irParaLogin();
      throw erroDaResposta(r, corpo);
    }
    // O corpo também chega pela rede: se a conexão cai ou o prazo vence DEPOIS dos cabeçalhos, o r.text() lança um
    // DOMException cru ("The user aborted a request.") que escapava sem virar ApiErro — e a faixa de erro o mostrava,
    // em inglês, ao usuário (A-10). Mesmo tratamento do fetch; corpo que não é JSON vira mensagem em português.
    let texto;
    try { texto = await r.text(); } catch (e) { throw semResposta(e); }
    if (!texto) return null;
    try { return JSON.parse(texto); } catch (e) { throw new ApiErro(r.status, JSON.stringify({ detail: 'Resposta do servidor em formato inesperado' })); }
  }

  // ===== 3. Atalhos =====
  // Leituras idênticas EM VOO compartilham a mesma resposta: um clique que redesenha a ficha disparava o mesmo GET
  // duas ou três vezes na mesma rajada (31 requisições, 15 repetidas, ao conferir uma seção do mapa — A-09). A chave
  // inclui o escritório em operação (outro tenant, outra resposta). Quem chega depois recebe uma CÓPIA: há dezenas de
  // leitores e um que adapte o objeto no lugar não pode estragar o do outro. Chamada com `signal` ou `escritorio`
  // próprios tem dono e prazo próprios: não entra no compartilhamento.
  const emVoo = new Map();
  const copia = (v) => (v == null || typeof structuredClone !== 'function' ? v : structuredClone(v));
  function get(caminho, opcoes = {}) {
    if (opcoes.signal || opcoes.escritorio != null) return chamar(caminho, { ...opcoes, method: 'GET' });
    const chave = (lerLocal('escritorioAtivo') || '') + ' ' + caminho;
    const ja = emVoo.get(chave);
    if (ja) return ja.then(copia);
    const p = chamar(caminho, { ...opcoes, method: 'GET' }).finally(() => emVoo.delete(chave));
    emVoo.set(chave, p);
    return p;
  }
  const post = (caminho, corpo, opcoes = {}) => chamar(caminho, { ...opcoes, method: 'POST', body: corpo === undefined ? undefined : JSON.stringify(corpo) });
  const patch = (caminho, corpo, opcoes = {}) => chamar(caminho, { ...opcoes, method: 'PATCH', body: JSON.stringify(corpo || {}) });
  const put = (caminho, corpo, opcoes = {}) => chamar(caminho, { ...opcoes, method: 'PUT', body: JSON.stringify(corpo || {}) });
  const remover = (caminho, opcoes = {}) => chamar(caminho, { ...opcoes, method: 'DELETE' });

  // ===== 4. Arquivos (autos em PDF · .docx do mapa/laudo) =====
  // Upload multipart com timeout longo (autos volumosos em conexão lenta — v1: 30 min). Sem barra de progresso
  // por request (só fetch é permitido no app); acima de TAM_PARTE o arquivo sobe em PARTES pelo endpoint
  // irmão (…/partes) e o progresso é por parte — o proxy corta requests > 100 MB (v1: Fase B).
  const TAM_PARTE = 90 * 1024 * 1024;
  const TEMPO_UPLOAD_MS = 1800000;
  function novoUploadId() { try { if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* segue */ } return (Date.now().toString(16) + Math.random().toString(16).slice(2) + Math.random().toString(16).slice(2)).slice(0, 32); }
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  async function enviarArquivo(caminho, campos, { tentativas = 1 } = {}) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(campos || {})) fd.append(k, v);
    let ultimo = null;
    for (let i = 0; i < Math.max(1, tentativas); i++) {
      try { return await chamar(caminho, { method: 'POST', body: fd, signal: AbortSignal.timeout(TEMPO_UPLOAD_MS) }); }
      catch (e) { ultimo = e; if (e && e.status >= 400 && e.status < 500) throw e; await esperar(1500 * (i + 1)); }
    }
    throw ultimo;
  }
  async function enviarEmPartes(caminho, arquivo, { onProgresso = null, campos = {} } = {}) {
    const total = Math.max(1, Math.ceil(arquivo.size / TAM_PARTE));
    const uploadId = novoUploadId();
    let resposta = null;
    for (let i = 0; i < total; i++) {
      const parte = arquivo.slice(i * TAM_PARTE, Math.min(arquivo.size, (i + 1) * TAM_PARTE), arquivo.type || 'application/octet-stream');
      resposta = await enviarArquivo(caminho, { ...campos, upload_id: uploadId, indice: String(i), total: String(total), arquivo: new File([parte], arquivo.name, { type: arquivo.type || 'application/octet-stream' }) }, { tentativas: 3 });
      if (onProgresso) onProgresso(Math.round(((i + 1) / total) * 100));
    }
    return resposta;
  }
  /** Nome do arquivo no Content-Disposition. `filename*=UTF-8''…` (nome com acento, o que o servidor manda
   *  sozinho quando o nome não é ASCII) vale antes de `filename=`. Sem nome → null. */
  function nomeDoArquivo(disposicao) {
    const cd = String(disposicao || '');
    const estendido = /filename\*\s*=\s*[^']*'[^']*'([^;]+)/i.exec(cd);
    if (estendido) { try { return decodeURIComponent(estendido[1].trim().replace(/^"|"$/g, '')); } catch (e) { /* segue para o simples */ } }
    const simples = /filename\s*=\s*"?([^";]+)"?/i.exec(cd);
    return simples ? simples[1].trim() : null;
  }
  /** Entrega um Blob ao navegador como download (não fala com o servidor). */
  function salvar(blob, nome) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = nome || 'download'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  /** Baixa um documento do tenant (X-Escritorio) e entrega ao navegador como download (v1: baixarDocumentoTenant). */
  async function baixar(caminho, nome = null) {
    const headers = {};
    const escritorio = lerLocal('escritorioAtivo');
    if (escritorio) headers['X-Escritorio'] = escritorio;
    let r;
    try { r = await fetch(caminho, { headers, credentials: 'same-origin', signal: AbortSignal.timeout(120000) }); }
    catch (e) { throw semResposta(e); }
    if (!r.ok) throw new ApiErro(r.status, await r.text().catch(() => ''));
    // Sem nome combinado, vale o que o servidor mandou (v1 lê o Content-Disposition do backup).
    salvar(await r.blob(), nome || nomeDoArquivo(r.headers.get('Content-Disposition')) || 'download');
  }

  // ===== 5. Ferramentas: rota que devolve ARQUIVO (PDF, DOCX, XLSX, ZIP, .PJC) — em geral um POST =====
  /** { blob, nome, cabecalho(k) } — o nome vem do servidor; `cabecalho` lê X-PDF-*, X-PJC-* etc. Mesmo tratamento
   *  do `chamar` (X-Escritorio, 401 → /login, 402 → paywall), com prazo próprio: a v1 dá até 5 min às ferramentas. */
  async function arquivo(caminho, { method = 'POST', corpo, form = null, tempoMs = 300000 } = {}) {
    const headers = {};
    const escritorio = lerLocal('escritorioAtivo');
    if (escritorio) headers['X-Escritorio'] = escritorio;
    let body;
    if (form) body = form;
    else if (corpo !== undefined) { body = JSON.stringify(corpo); headers['Content-Type'] = 'application/json'; }
    let r;
    try { r = await fetch(caminho, { method, headers, body, credentials: 'same-origin', signal: AbortSignal.timeout(tempoMs) }); }
    catch (e) { throw semResposta(e); }
    if (!r.ok) {
      const corpoErro = await r.text().catch(() => '');
      if (r.status === 401) navegacao.irParaLogin();
      throw erroDaResposta(r, corpoErro);
    }
    const blob = await r.blob();
    return { blob, nome: nomeDoArquivo(r.headers.get('Content-Disposition')), cabecalho: (k) => r.headers.get(k) };
  }
  /** Caminho para abrir em aba nova (sem cabeçalho): o superadmin que trocou de escritório leva a troca na query. */
  function comEscritorio(caminho) {
    const escritorio = lerLocal('escritorioAtivo');
    return escritorio ? `${caminho}${caminho.includes('?') ? '&' : '?'}escritorio=${encodeURIComponent(escritorio)}` : caminho;
  }

  return { ApiErro, chamar, get, post, patch, put, remover, enviarArquivo, enviarEmPartes, baixar, arquivo, comEscritorio, nomeDoArquivo, novoUploadId, TAM_PARTE, navegacao, TEMPO_LIMITE_MS, avisoPaywall };
})();

// ===== ARQUIVO: entrada/logica.js =====
/* SUMÁRIO — entrada/logica.js (a lógica pura da porta de entrada — testada no node, sem DOM)
 * 1. Formatos: dígitos, reais, créditos (na taxa do servidor), máscaras de CPF e telefone
 * 2. CPF: dígitos verificadores (a mesma conta da v1, periciaUtils.validarCPF)
 * 3. Entrar: a mensagem de cada recusa do servidor
 * 4. Cadastro: o que falta antes de enviar (na ordem do formulário, com o campo); o campo de um erro do servidor; o que
 *    dizer depois do "Reenviar o e-mail"
 * 5. Embarque: os passos do servidor agregados nos três itens que a pessoa vê (falha vira "em segundo plano")
 */

const EntradaLogica = (() => {
  // ===== 1. Formatos =====
  const soDigitos = (s) => String(s == null ? '' : s).replace(/\D/g, '');
  const reais = (centavos) => 'R$ ' + ((Number(centavos) || 0) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  /** "3.000 créditos" na taxa do servidor (1 crédito = `taxa` centavos). */
  function creditos(centavos, taxa = 1) {
    const n = (Number(centavos) || 0) / (Number(taxa) > 0 ? Number(taxa) : 1);
    return `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${n === 1 ? 'crédito' : 'créditos'}`;
  }
  function mascararCPF(v) {
    const d = soDigitos(v).slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  }
  function mascararTelefone(v) {
    const d = soDigitos(v).slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  // ===== 2. CPF =====
  function validarCPF(cpf) {
    const n = soDigitos(cpf);
    if (n.length !== 11 || /^(\d)\1{10}$/.test(n)) return false;
    const dv = (parcial) => {
      const peso = parcial.length + 1; let soma = 0;
      for (let i = 0; i < parcial.length; i++) soma += Number(parcial[i]) * (peso - i);
      const resto = soma % 11;
      return resto < 2 ? 0 : 11 - resto;
    };
    return dv(n.slice(0, 9)) === Number(n[9]) && dv(n.slice(0, 10)) === Number(n[10]);
  }

  // ===== 3. Entrar =====
  /** { tipo: 'confirmar' } quando o servidor pede o código do Telegram; senão { tipo: 'erro', texto }. */
  function recusaDoLogin(e) {
    const status = e && e.status;
    if (status === 403 && e.confirmacao === 'telegram') return { tipo: 'confirmar' };
    if (status === 401) return { tipo: 'erro', texto: 'E-mail ou senha não conferem.' };
    if (status === 429) return { tipo: 'erro', texto: 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.' };
    if (status === 403) return { tipo: 'erro', texto: (e && e.mensagem) || 'Acesso bloqueado por segurança. Fale com o gestor do escritório.' };
    return { tipo: 'erro', texto: 'Não foi possível entrar agora. Tente de novo.' };
  }

  // ===== 4. Cadastro =====
  /** A primeira coisa que falta, na ordem do formulário, com o campo dela (o erro aparece no próprio campo);
   *  null = pode enviar. */
  function campoQueFalta(f) {
    if (!String(f.nome || '').trim()) return { campo: 'nome', texto: 'Informe o nome.' };
    if (!validarCPF(f.cpf)) return { campo: 'cpf', texto: 'CPF inválido: confira os números.' };
    if (!/^\S+@\S+\.\S+$/.test(String(f.email || '').trim())) return { campo: 'email', texto: 'Informe um e-mail válido.' };
    if (!soDigitos(f.telefone)) return { campo: 'telefone', texto: 'Informe o telefone.' };
    if (String(f.senha || '').length < 8) return { campo: 'senha', texto: 'A senha precisa de 8 caracteres ou mais.' };
    if (f.senha !== f.confirmar) return { campo: 'confirmar', texto: 'As senhas não conferem.' };
    return null;
  }
  /** Só o texto do que falta (null = pode enviar). */
  function faltaNoCadastro(f) { const r = campoQueFalta(f); return r ? r.texto : null; }
  /** O campo de uma recusa do servidor no cadastro (400/409 dizem de quem é: CPF já usado, e-mail já cadastrado,
   *  senha fraca…); outro status — vagas, e-mail fora, rede — vai ao aviso do topo (null). */
  function campoDoErroDoCadastro(e) {
    if (!e || (e.status !== 400 && e.status !== 409)) return null;
    const t = String(e.mensagem || e.message || '').toLowerCase();
    if (t.includes('cpf')) return 'cpf';
    if (t.includes('e-mail') || t.includes('email')) return 'email';
    if (t.includes('senha')) return 'senha';
    if (t.includes('telefone')) return 'telefone';
    if (t.includes('nome')) return 'nome';
    return null;
  }
  /** O que dizer depois do "Reenviar o e-mail" (dono, 2026-10-14): "reenviado" só quando o servidor reenviou de
   *  fato — com a chave da tela de espera ele diz a verdade. tipo: ok · entrar (já confirmado) · erro · generico
   *  (o servidor não confirmou: cadastro vencido ou de outra tela — a tela não afirma o que não sabe). */
  function textoDoReenvio(r, e) {
    if (e) {
      if (e.status === 429) return { tipo: 'erro', texto: 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.' };
      return { tipo: 'erro', texto: 'Não foi possível reenviar agora. Tente de novo em instantes.' };
    }
    if (r && r.reenviado === true) return { tipo: 'ok', texto: 'E-mail reenviado. Confira também a caixa de spam.' };
    if (r && r.motivo === 'ja-confirmado') return { tipo: 'entrar', texto: 'Este e-mail já foi confirmado. Entre com a sua senha.' };
    return { tipo: 'generico', texto: 'Se o cadastro ainda estiver pendente (vale 24 horas), um link novo chega em instantes. Se não chegar, use “Corrigir o e-mail” e envie de novo.' };
  }
  /** O corpo do POST /auth/signup (o mesmo da v1). */
  function corpoDoCadastro(f) {
    return {
      nome: String(f.nome).trim(), email: String(f.email).trim().toLowerCase(), senha: f.senha, cpf: soDigitos(f.cpf),
      telefone: String(f.telefone).trim(), celular: String(f.celular || '').trim() || undefined,
      tipo_pessoa: f.tipo_pessoa === 'juridica' ? 'juridica' : 'fisica', escritorio_nome: String(f.escritorio_nome || '').trim() || undefined,
    };
  }

  // ===== 5. Embarque =====
  const ITENS_EMBARQUE = { drive: ['drive_pasta', 'drive_share_gerente'], ia: ['chave_claude_pool', 'chave_vision_pool'], cadastros: ['permissoes_preset', 'seeds_extra'] };
  /** falhou > pendente > ok; passo ausente = pendente (v1: statusAgregado). Falha não assusta: "em segundo plano". */
  function estadoDoItem(item, status) {
    const passos = ITENS_EMBARQUE[item] || [];
    const valores = passos.map((p) => (status && status.passos ? status.passos[p] : undefined));
    if (valores.some((v) => v === 'falhou')) return 'segundo-plano';
    if (valores.length && valores.every((v) => v === 'ok')) return 'ok';
    return 'pendente';
  }

  /** O link de confirmação do cadastro volta com ?verificacao=… (auth.py::signup_confirmar): a vista onde o aviso
   *  aparece e a frase. Valor desconhecido não mostra nada. */
  function avisoDaVerificacao(valor) {
    if (valor === 'invalida') return { vista: 'cadastro', texto: 'O link de confirmação expirou ou já foi usado. Faça o cadastro de novo para receber outro e-mail.' };
    if (valor === 'ja-cadastrado') return { vista: 'entrar', texto: 'Este e-mail ou CPF já tem conta. Entre com a sua senha.' };
    return null;
  }

  return { soDigitos, reais, creditos, mascararCPF, mascararTelefone, validarCPF, recusaDoLogin, campoQueFalta, faltaNoCadastro, campoDoErroDoCadastro,
    textoDoReenvio, corpoDoCadastro, ITENS_EMBARQUE, estadoDoItem, avisoDaVerificacao };
})();

// ===== ARQUIVO: entrada/entrada.js =====
/* SUMÁRIO — entrada/entrada.js (a porta de entrada do aplicativo — dono, 2026-10-05)
 * 1. Base: o que a página sabe do servidor (sessão, vitrine), movimento permitido, formatadores
 * 2. Movimento que depende de JS: pausa com a aba em segundo plano; a esteira e o total do preço sem linha do tempo de
 *    rolagem (IntersectionObserver); FLIP da fila de prazos
 * 3. Vitrine: preços e créditos vindos do /auth/config (sem número fixo que envelheça)
 * 4. A busca de prazos, no exemplo: Aceitar tira a sugestão da Entrada e o prazo entra na fila no lugar da data fatal
 *    (recorte + FLIP); recomeçar
 * 5. Telas: vitrine · entrar · cadastro · preparando · trocar senha — pelo #endereço, com View Transition (a folha do
 *    herói vira o cartão) e foco no título da tela nova
 * 6. Entrar: senha, confirmação pelo Telegram, esqueci a senha, Google
 * 7. Cadastro (embarque): vagas, lista de espera, verificação por e-mail (reenviar de fato, corrigir o e-mail);
 *    preparando o escritório; trocar a senha. Erro de formulário no próprio campo, com o foco nele.
 *
 * Os mesmos endpoints da v1 (/auth/*, /api/escritorio/embarque-status). Toda rede passa pelo api.js (o build reprova
 * `fetch` fora dele). Depois de entrar, a casa é a /v2/.
 */

(() => {
  // ===== 1. Base =====
  const DESTINO = '/gestao/';
  const doc = document;
  const $ = (sel, raiz = doc) => raiz.querySelector(sel);
  const $$ = (sel, raiz = doc) => Array.from(raiz.querySelectorAll(sel));
  const movimento = () => !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const CURVA_ENTRADA = 'cubic-bezier(.2, 0, 0, 1)';
  const CURVA_SAIDA = 'cubic-bezier(.4, 0, 1, 1)';
  // Na porta de entrada, um 401 é o estado normal (ninguém entrou ainda): não há login para onde mandar.
  Api.navegacao.irParaLogin = () => {};
  const mensagemDe = (e, padrao) => (e && (e.mensagem || e.message)) || padrao;
  const { soDigitos, reais, creditos, mascararCPF, mascararTelefone, validarCPF, recusaDoLogin, campoQueFalta, campoDoErroDoCadastro, textoDoReenvio,
    corpoDoCadastro, ITENS_EMBARQUE, estadoDoItem } = EntradaLogica;
  function mostrar(el, texto) { if (!el) return; if (texto == null || texto === '') { el.hidden = true; el.textContent = ''; } else { el.textContent = texto; el.hidden = false; } }
  // Erro no próprio campo (revisão do auto-embarque, dono, 2026-10-14): o campo fica aria-invalid, a mensagem aparece
  // logo abaixo dele (ligada por aria-describedby: o leitor de tela a lê quando o foco chega) e o foco vai até ele. O
  // aviso do topo fica para o que não é de um campo (servidor fora, vagas, rede).
  function limparErroDoCampo(el) {
    el.removeAttribute('aria-invalid');
    const id = `${el.id}-erro`; const msg = doc.getElementById(id);
    if (msg) { msg.hidden = true; msg.textContent = ''; }
    const resto = (el.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && x !== id);
    if (resto.length) el.setAttribute('aria-describedby', resto.join(' ')); else el.removeAttribute('aria-describedby');
  }
  function limparErros(form) { for (const el of $$('[aria-invalid="true"]', form)) limparErroDoCampo(el); }
  /** Marca o campo `nome` do formulário com `texto` e leva o foco até ele; false = o formulário não tem esse campo. */
  function erroNoCampo(form, nome, texto) {
    const el = nome ? form.querySelector(`[name="${nome}"]`) : null;
    if (!el || !el.id) return false;
    const id = `${el.id}-erro`;
    let msg = doc.getElementById(id);
    if (!msg) { msg = doc.createElement('span'); msg.id = id; msg.className = 'erro-campo'; el.insertAdjacentElement('afterend', msg); }
    msg.textContent = texto; msg.hidden = false;
    el.setAttribute('aria-invalid', 'true');
    const outros = (el.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && x !== id);
    el.setAttribute('aria-describedby', [...outros, id].join(' '));
    el.focus();
    return true;
  }
  /** Fala com quem usa leitor de tela sem mexer no foco (região viva sempre presente na página). */
  function anunciar(texto) {
    const el = $('[data-anuncio]'); if (!el) return;
    el.textContent = '';
    setTimeout(() => { el.textContent = texto; }, 60);
  }

  // ===== 2. Movimento que depende de JS =====
  // Aba em segundo plano não anda a linha do tempo: o momento do herói espera a página ficar à vista.
  function pausarSeOculta() { doc.body.classList.toggle('ent-pausa', doc.visibilityState !== 'visible'); }
  pausarSeOculta();
  doc.addEventListener('visibilitychange', pausarSeOculta);

  // Sem `animation-timeline: view()` (Firefox, Safari antigo): o bloco toca a transição uma vez ao aparecer.
  const temRolagemAnimada = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: view()');
  if (!temRolagemAnimada && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('ent-visto'); io.unobserve(e.target); }
    }, { threshold: 0.45 });
    $$('.ent-etapas, .ent-razao').forEach((el) => io.observe(el));
    // A cena do caos à ordem: só espalha os fragmentos quando há quem os junte ao aparecer (e com movimento permitido).
    const cena = $('.ent-caos');
    if (cena && movimento()) {
      cena.classList.add('ent-caos-js');
      const ioCena = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cena.classList.add('ent-visto'); ioCena.disconnect(); } }, { threshold: 0.3 });
      ioCena.observe(cena);
    }
  } else if (!temRolagemAnimada) {
    $$('.ent-etapas, .ent-razao').forEach((el) => el.classList.add('ent-visto'));
  }

  /** FLIP: guarda onde cada elemento estava, deixa o DOM mudar e anima do lugar velho ao novo (só transform). */
  function flip(elementos, mudar, duracao = 320) {
    const antes = new Map(elementos.map((el) => [el, el.getBoundingClientRect()]));
    mudar();
    if (!movimento()) return;
    for (const el of elementos) {
      if (!el.isConnected || el.hidden) continue;
      const a = antes.get(el); const d = el.getBoundingClientRect();
      const dy = a.top - d.top;
      if (Math.abs(dy) < 1) continue;
      el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: duracao, easing: CURVA_ENTRADA });
    }
  }

  // ===== 3. Vitrine (preços do servidor) =====
  async function vitrine() {
    let cfg = null;
    try { cfg = await Api.get('/auth/config'); } catch (e) { return; }
    // A sessão vem daqui (GET público, sempre 200): perguntar ao /api/me sem cookie deixava um 401 no console de quem chegou.
    aplicarSessao(!!(cfg && cfg.sessao));
    if (cfg && cfg.oauth_enabled) { const g = $('[data-google]'); if (g) g.hidden = false; }
    const v = (cfg && cfg.vitrine) || {};
    if (v.assinatura_centavos && v.trial_dias) {
      mostrar($('[data-vitrine="nota"]'), `${v.trial_dias} dias grátis, sem cartão. Depois, ${reais(v.assinatura_centavos)} por mês.`);
      mostrar($('[data-vitrine="teste"]'), `${v.trial_dias} dias, com a plataforma completa e sem cartão`);
      mostrar($('[data-vitrine="assinatura"]'), reais(v.assinatura_centavos));
    }
    const ex = v.exemplos || {}; const taxa = v.centavos_por_credito || 1;
    if (ex.mapa_pericial && ex.blocos_laudo) {
      const partes = [`o mapa pericial usa ${creditos(ex.mapa_pericial.preco_centavos, taxa)}; o laudo, ${creditos(ex.blocos_laudo.preco_centavos, taxa)}`];
      if (v.cortesia_centavos) partes.push(`você começa com ${creditos(v.cortesia_centavos, taxa)} de cortesia`);
      // Sem a conversão em reais (dono, 2026-10-05): a página fala em créditos, o preço do crédito fica na plataforma.
      mostrar($('[data-vitrine="creditos"]'), `${partes.join('; ')}.`);
    }
  }

  // ===== 4. A busca de prazos, no exemplo =====
  // A fila já traz, escondidos e no lugar certo da data fatal, os prazos que as sugestões viram: aceitar é mostrar.
  function demoBusca() {
    const raiz = $('[data-demo-busca]');
    if (!raiz) return;
    const fila = $('.ent-fila', raiz); const lista = $('.ent-sugestoes', raiz); const vazio = $('[data-demo-vazio]', raiz);
    const status = $('[data-demo-status]', raiz); const recomecar = $('[data-demo-recomecar]', raiz);
    const aceitos = [];
    const visiveis = () => $$('.ent-sugestao', lista).filter((li) => !li.hidden);
    function atualizar(ultimo) {
      const restam = visiveis().length;
      vazio.hidden = restam > 0;
      const falta = restam === 0 ? 'A Entrada está vazia.' : restam === 1 ? 'Falta 1 prazo para aceitar.' : `Faltam ${restam} prazos para aceitar.`;
      status.textContent = ultimo ? `${ultimo.titulo} entrou na fila, ${ultimo.quando}. ${falta}` : 'Dois prazos esperando o seu aceite.';
      recomecar.hidden = aceitos.length === 0;
    }
    lista.addEventListener('click', (ev) => {
      const botao = ev.target.closest('[data-aceitar]');
      if (!botao || botao.disabled) return;
      const sugestao = botao.closest('.ent-sugestao');
      const prazo = $(`.ent-prazo[data-de="${botao.dataset.aceitar}"]`, fila);
      if (!prazo) return;
      botao.disabled = true;
      const titulo = $('strong', prazo).textContent; const quando = $('.ent-prazo-quando', prazo).textContent;
      const proxima = visiveis().find((li) => li !== sugestao);
      const entrar = () => {
        flip($$('.ent-sugestao', lista), () => { sugestao.hidden = true; });
        flip($$('.ent-prazo', fila).filter((el) => el !== prazo), () => { prazo.hidden = false; });
        if (movimento()) prazo.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 360, easing: CURVA_ENTRADA });
        aceitos.push({ sugestao, prazo });
        atualizar({ titulo, quando });
        const foco = proxima ? $('[data-aceitar]', proxima) : recomecar;
        if (foco) foco.focus();
      };
      if (!movimento()) { entrar(); return; }
      // A sugestão sai da Entrada recortada da esquerda para a direita; o prazo entra na fila e as linhas abrem espaço.
      sugestao.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 240, easing: CURVA_SAIDA, fill: 'forwards' })
        .finished.then(entrar, entrar);
    });
    recomecar.addEventListener('click', () => {
      const voltam = aceitos.splice(0);
      flip($$('.ent-prazo', fila), () => { for (const a of voltam) a.prazo.hidden = true; });
      flip($$('.ent-sugestao', lista), () => {
        for (const a of voltam) {
          a.sugestao.hidden = false; a.sugestao.getAnimations().forEach((x) => x.cancel());
          $('[data-aceitar]', a.sugestao).disabled = false;
        }
      });
      if (movimento()) for (const a of voltam) a.sugestao.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 320, easing: CURVA_ENTRADA, delay: 120 });
      atualizar(null);
      const primeiro = $('[data-aceitar]', lista); if (primeiro) primeiro.focus();
    });
    atualizar(null);
  }

  // ===== 5. Telas =====
  const TITULOS = { lp: 'JudCalc: prazos, autos e honorários num lugar só', entrar: 'Entrar · JudCalc', cadastro: 'Criar conta · JudCalc',
    preparando: 'Preparando o escritório · JudCalc', 'trocar-senha': 'Defina a sua senha · JudCalc' };
  const VISTAS = Object.keys(TITULOS);
  let vistaAtual = null;
  let sessao = false;  // há sessão? (o /auth/config diz)
  const vistaDoEndereco = () => { const h = decodeURIComponent((location.hash || '').slice(1)); return VISTAS.includes(h) ? h : 'lp'; };
  function aplicarVista(nome, { focar }) {
    for (const el of $$('.ent-vista')) el.hidden = el.dataset.vista !== nome;
    doc.title = TITULOS[nome];
    vistaAtual = nome;
    if (nome !== 'lp') window.scrollTo(0, 0);
    if (focar) {
      const alvo = nome === 'lp' ? $('#ent-titulo') : $(`.ent-vista[data-vista="${nome}"] h1`);
      if (alvo) { alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: nome === 'lp' }); }
    }
    ENTRAR_NA_VISTA[nome] && ENTRAR_NA_VISTA[nome]();
  }
  function irPara(nome, { focar = true } = {}) {
    if (nome === vistaAtual) return;
    // Quem já tem sessão não precisa entrar nem se cadastrar: vai para a casa.
    if (sessao && (nome === 'entrar' || nome === 'cadastro')) { location.assign(DESTINO); return; }
    const trocar = () => aplicarVista(nome, { focar });
    if (movimento() && doc.startViewTransition && vistaAtual) doc.startViewTransition(trocar);
    else trocar();
  }
  window.addEventListener('hashchange', () => irPara(vistaDoEndereco()));
  doc.addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-vista-ir]');
    if (!a) return;
    ev.preventDefault();
    history.pushState(null, '', location.pathname + location.search);
    irPara(a.dataset.vistaIr);
  });
  const ENTRAR_NA_VISTA = {
    entrar: () => { mostrarAvisoDeSessao(); modoEntrar('login'); },
    cadastro: () => { carregarVagas(); if (verificacao && verificacao.vista === 'cadastro') mostrar($('[data-cadastro-erro]'), verificacao.texto); },
    preparando: () => acompanharEmbarque(),
  };

  function aplicarSessao(ha) {
    sessao = ha;
    for (const el of $$('[data-sessao]')) el.hidden = (el.dataset.sessao === 'sim') !== sessao;
    if (sessao && (vistaAtual === 'entrar' || vistaAtual === 'cadastro')) location.assign(DESTINO);
  }

  // ===== 6. Entrar =====
  const entrar = { usuario: '', senha: '' };
  const eErro = () => $('[data-entrar-erro]'); const eInfo = () => $('[data-entrar-info]');
  const TITULO_ENTRAR = { login: 'Entrar no aplicativo', stepup: 'Confirme o acesso', esqueci: 'Recuperar a senha', redefinir: 'Defina uma senha nova' };
  function modoEntrar(modo) {
    for (const f of $$('.ent-vista[data-vista="entrar"] form[data-form]')) f.hidden = f.dataset.form !== modo;
    mostrar($('[data-entrar-titulo]'), TITULO_ENTRAR[modo]);
    $('[data-entrar-rodape]').hidden = modo !== 'login';
    mostrar(eErro(), null);
    const campo = $(`form[data-form="${modo}"] input`);
    if (campo && vistaAtual === 'entrar') setTimeout(() => campo.focus(), 0);
  }
  function mostrarAvisoDeSessao() {
    let motivo = null;
    try { motivo = localStorage.getItem('sessaoEncerrada'); localStorage.removeItem('sessaoEncerrada'); } catch (e) { /* sem armazenamento */ }
    mostrar($('[data-entrar-aviso]'), motivo || (verificacao && verificacao.vista === 'entrar' ? verificacao.texto : null));
  }
  // Volta do link de confirmação do cadastro (?verificacao=…): o aviso aparece uma vez, na vista dele, e sai da URL.
  const verificacao = EntradaLogica.avisoDaVerificacao(new URLSearchParams(location.search).get('verificacao'));
  if (verificacao) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* segue */ } }
  function entrouNaSessao(s) {
    try { localStorage.removeItem('sessaoEncerrada'); } catch (e) { /* sem armazenamento */ }
    if (s && s.precisa_trocar_senha) { location.hash = 'trocar-senha'; return; }
    location.assign(DESTINO);
  }
  function ocupado(form, sim) { const b = $('button[type="submit"]', form); if (b) { b.disabled = sim; b.setAttribute('aria-busy', String(sim)); } }
  const campos = (form) => Object.fromEntries(new FormData(form).entries());

  doc.addEventListener('click', (ev) => { const b = ev.target.closest('[data-entrar-modo]'); if (b) { mostrar(eInfo(), null); modoEntrar(b.dataset.entrarModo); } });
  doc.addEventListener('submit', async (ev) => {
    const form = ev.target.closest('form[data-form]');
    if (!form) return;
    ev.preventDefault();
    const tratar = ENVIOS[form.dataset.form];
    if (!tratar) return;
    limparErros(form);
    ocupado(form, true);
    try { await tratar(form); } finally { ocupado(form, false); }
  });

  const ENVIOS = {
    async login(form) {
      const f = campos(form); entrar.usuario = String(f.usuario || '').trim(); entrar.senha = String(f.senha || '');
      mostrar(eErro(), null); mostrar(eInfo(), null);
      if (!entrar.usuario) return erroNoCampo(form, 'usuario', 'Informe o e-mail.');
      if (!entrar.senha) return erroNoCampo(form, 'senha', 'Informe a senha.');
      try { entrouNaSessao(await Api.post('/auth/login-senha', { usuario: entrar.usuario, senha: entrar.senha })); }
      catch (e) {
        const r = recusaDoLogin(e);
        if (r.tipo === 'confirmar') { modoEntrar('stepup'); mostrar(eInfo(), 'Enviamos um código ao seu Telegram para confirmar este acesso.'); return; }
        form.senha.value = '';
        mostrar(eErro(), r.texto);   // não diz qual dos dois errou: o aviso fica no topo e o foco volta à senha
        form.senha.focus();
      }
    },
    async stepup(form) {
      const codigo = String(campos(form).codigo || '').trim();
      if (!codigo) return erroNoCampo(form, 'codigo', 'Informe o código que chegou no Telegram.');
      try { entrouNaSessao(await Api.post('/auth/step-up', { usuario: entrar.usuario, senha: entrar.senha, codigo })); }
      catch (e) {
        if (e.status === 401) erroNoCampo(form, 'codigo', 'Código inválido ou vencido. Peça outro entrando de novo.');
        else mostrar(eErro(), 'Não foi possível confirmar agora. Tente de novo.');
      }
    },
    async esqueci(form) {
      entrar.usuario = String(campos(form).usuario || '').trim();
      if (!entrar.usuario) return erroNoCampo(form, 'usuario', 'Informe o e-mail da sua conta.');
      let texto = 'Se a conta existir, enviamos um código para o e-mail dela (e para o Telegram, se estiver vinculado).';
      try { const r = await Api.post('/auth/esqueci-senha', { usuario: entrar.usuario }); if (r && r.detail) texto = r.detail; } catch (e) { /* resposta sempre genérica */ }
      modoEntrar('redefinir'); mostrar(eInfo(), texto);
    },
    async redefinir(form) {
      const f = campos(form); const codigo = String(f.codigo || '').trim(); const nova = String(f.senha_nova || '');
      if (!codigo) return erroNoCampo(form, 'codigo', 'Informe o código recebido.');
      if (nova.length < 8) return erroNoCampo(form, 'senha_nova', 'A senha nova precisa de 8 caracteres ou mais.');
      try {
        await Api.post('/auth/redefinir-senha', { usuario: entrar.usuario, codigo, senha_nova: nova });
        modoEntrar('login'); mostrar(eInfo(), 'Senha nova definida. Entre com ela.');
        const u = $('#ent-usuario'); if (u) u.value = entrar.usuario;
      } catch (e) {
        if (e.status === 401) erroNoCampo(form, 'codigo', 'Código inválido ou vencido.');
        else mostrar(eErro(), mensagemDe(e, 'Não foi possível definir a senha agora.'));
      }
    },
    cadastro: (form) => cadastrar(form),
    espera: (form) => entrarNaEspera(form),
    trocar: (form) => trocarSenha(form),
  };

  // ===== 7. Cadastro (embarque), preparando, trocar senha =====
  const LIMIAR_ESCASSEZ = 10;   // v1: VAGAS_LIMIAR_ESCASSEZ
  let emailCadastro = '';
  let chaveCadastro = '';   // da resposta 202: com ela o servidor diz a verdade no reenvio e cancela no "Corrigir"
  doc.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.id && el.getAttribute('aria-invalid') === 'true' && el.closest('form[data-form]')) limparErroDoCampo(el);
    if (el.id === 'cad-cpf') { el.value = mascararCPF(el.value); el.setAttribute('aria-invalid', String(soDigitos(el.value).length === 11 && !validarCPF(el.value))); }
    if (el.id === 'cad-telefone' || el.id === 'cad-celular') el.value = mascararTelefone(el.value);
  });

  async function carregarVagas() {
    let v = null;
    try { v = await Api.get('/auth/vagas'); } catch (e) { v = null; }   // sem saber: não trava (o servidor recusa de qualquer forma)
    const lotado = !!v && v.aberto === false;
    $('form[data-form="cadastro"]').hidden = lotado || !!emailCadastro;
    $('form[data-form="espera"]').hidden = !lotado;
    mostrar($('[data-cadastro-escassez]'), v && v.aberto && v.restantes != null && v.restantes <= LIMIAR_ESCASSEZ
      ? `Restam ${v.restantes} ${v.restantes === 1 ? 'vaga' : 'vagas'} nesta rodada.` : null);
  }
  async function cadastrar(form) {
    const f = campos(form); const erro = $('[data-cadastro-erro]');
    mostrar(erro, null);
    const falta = campoQueFalta(f);
    if (falta) { if (!erroNoCampo(form, falta.campo, falta.texto)) mostrar(erro, falta.texto); return; }
    try {
      const r = await Api.post('/auth/signup', corpoDoCadastro(f));
      if (r && r.verificacao_pendente) {
        emailCadastro = r.email || String(f.email).trim().toLowerCase();
        chaveCadastro = r.chave || '';
        form.hidden = true;
        $('[data-cadastro-email-endereco]').textContent = emailCadastro;
        mostrar($('[data-cadastro-reenviado]'), null);
        $('[data-cadastro-email]').hidden = false;
        mostrar($('[data-cadastro-titulo]'), 'Confira o seu e-mail');
        const titulo = $('[data-cadastro-titulo]'); titulo.setAttribute('tabindex', '-1'); titulo.focus();
        anunciar(`Cadastro recebido. Enviamos um link de confirmação para ${emailCadastro}.`);
        return;
      }
      location.hash = 'preparando';
    } catch (e) {
      const texto = mensagemDe(e, 'Não foi possível criar a conta agora. Tente de novo.');
      if (!erroNoCampo(form, campoDoErroDoCadastro(e), texto)) mostrar(erro, texto);
      if (e.status === 503) carregarVagas();   // a vaga acabou enquanto a pessoa preenchia
    }
  }
  /** Volta ao formulário (os dados seguem preenchidos) com o foco no e-mail — "Corrigir o e-mail". */
  function voltarAoFormulario() {
    emailCadastro = ''; chaveCadastro = '';
    $('[data-cadastro-email]').hidden = true;
    mostrar($('[data-cadastro-reenviado]'), null);
    mostrar($('[data-cadastro-titulo]'), 'Criar sua conta');
    $('form[data-form="cadastro"]').hidden = false;
    mostrar($('[data-cadastro-erro]'), null);
    const campo = $('#cad-email'); campo.focus(); campo.select();
  }
  // "Reenviar o e-mail": o texto diz o que o servidor fez de fato. Reenviado → o botão descansa 30 s.
  doc.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-cadastro-reenviar]');
    if (!b || b.disabled) return;
    b.disabled = true;
    let r = null, falha = null;
    try { r = await Api.post('/auth/signup/reenviar', chaveCadastro ? { email: emailCadastro, chave: chaveCadastro } : { email: emailCadastro }); }
    catch (e) { falha = e; }
    const s = textoDoReenvio(r, falha);
    if (s.tipo === 'entrar') {   // já confirmado: vai a Entrar com o e-mail preenchido e o aviso
      const u = $('#ent-usuario'); if (u) u.value = emailCadastro;
      mostrar(eInfo(), s.texto);
      b.disabled = false;
      location.hash = 'entrar';
      return;
    }
    mostrar($('[data-cadastro-reenviado]'), s.texto);
    if (s.tipo === 'ok' || s.tipo === 'generico') setTimeout(() => { b.disabled = false; }, 30000); else b.disabled = false;
  });
  // "Corrigir o e-mail": com a chave, o servidor cancela a pendência (o link que foi ao endereço errado morre e a
  // vaga volta na hora); os dados seguem no formulário, com o foco no e-mail.
  doc.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-cadastro-corrigir]');
    if (!b || b.disabled) return;
    b.disabled = true;
    if (chaveCadastro) { try { await Api.post('/auth/signup/cancelar', { email: emailCadastro, chave: chaveCadastro }); } catch (e) { /* vence sozinho em 24 h */ } }
    b.disabled = false;
    voltarAoFormulario();
  });
  async function entrarNaEspera(form) {
    const email = String(campos(form).email || '').trim();
    if (!email) return erroNoCampo(form, 'email', 'Informe o e-mail.');
    let texto = 'Pronto. Avisamos você quando abrir a próxima rodada.';
    try { const r = await Api.post('/auth/lista-espera', { email, origem: 'signup' }); if (r && r.mensagem) texto = r.mensagem; } catch (e) { /* resposta sempre igual */ }
    mostrar($('[data-espera-ok]'), texto);
  }

  // Preparando: os passos do embarque, agregados como na v1; falha não assusta (vira "em segundo plano"). Em 20 s, segue
  // para a casa aconteça o que acontecer.
  const ROTULO_ESTADO = { ok: 'pronto', 'segundo-plano': 'em segundo plano', pendente: 'em andamento' };
  let acompanhando = false;
  async function acompanharEmbarque() {
    if (acompanhando) return;
    acompanhando = true;
    const inicio = performance.now(); const LIMITE = 20000;
    const nota = $('[data-preparando-nota]');
    for (;;) {
      let st = null;
      try { st = await Api.get('/api/escritorio/embarque-status'); } catch (e) { st = null; }
      for (const item of Object.keys(ITENS_EMBARQUE)) {
        const estado = estadoDoItem(item, st);
        const li = $(`[data-passo="${item}"]`); li.dataset.estado = estado; $('.ent-passo-estado', li).textContent = ROTULO_ESTADO[estado];
      }
      const pronto = !!(st && st.concluido);
      if (pronto || performance.now() - inicio > LIMITE || vistaAtual !== 'preparando') {
        acompanhando = false;
        if (vistaAtual !== 'preparando') return;
        mostrar(nota, pronto ? 'Tudo pronto. Abrindo o aplicativo…' : 'Alguns itens terminam em segundo plano: nada disso impede você de começar agora.');
        setTimeout(() => location.assign(DESTINO), pronto ? 900 : 1600);
        return;
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  async function trocarSenha(form) {
    const f = campos(form); const erro = $('[data-trocar-erro]');
    mostrar(erro, null);
    if (String(f.senha_nova || '').length < 8) return erroNoCampo(form, 'senha_nova', 'A senha nova precisa de 8 caracteres ou mais.');
    if (f.senha_nova !== f.confirmar) return erroNoCampo(form, 'confirmar', 'As senhas novas não conferem.');
    try { await Api.post('/auth/trocar-senha', { senha_atual: f.senha_atual, senha_nova: f.senha_nova }); location.assign(DESTINO); }
    catch (e) {
      if (e.status === 401) erroNoCampo(form, 'senha_atual', 'A senha provisória não confere.');
      else mostrar(erro, mensagemDe(e, 'Não foi possível trocar a senha agora.'));
    }
  }

  // ===== Início =====
  // Fim do momento orquestrado (as animações da linha do tempo do documento; as de rolagem não terminam sozinhas):
  // `data-pronta` diz a quem espera a página parada — o verificador mede o contraste no estado final.
  // O fundo vivo é laço (não termina): entra no filtro do "termina" e fica de fora da espera.
  const termina = (a) => !a.effect || Number.isFinite(a.effect.getComputedTiming().endTime);
  Promise.all(doc.getAnimations().filter((a) => a.timeline === doc.timeline && termina(a)).map((a) => a.finished.catch(() => null)))
    .then(() => { doc.body.dataset.pronta = '1'; });
  aplicarVista(vistaDoEndereco(), { focar: vistaDoEndereco() !== 'lp' });
  demoBusca();
  vitrine();
})();
