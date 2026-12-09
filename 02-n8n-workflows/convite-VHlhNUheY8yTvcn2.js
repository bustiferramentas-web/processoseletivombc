// Workflow n8n VHlhNUheY8yTvcn2 — "Estágio Produto, CS e Ops: convite de entrevista por WhatsApp"
// Roda a cada 5 min. Este é o Code node "Preparar mensagens". Tokens trocados por marcadores.
// Fluxo dos nós: A cada 5 minutos -> Preparar mensagens -> Envio real? -> Um candidato por vez (batch 1)
//   -> Ler contato atual (GET /contacts/{id}) -> Já recebeu ou sem WhatsApp? (pula se tiver tag 'whatsapp-invalido' ou a tag do item)
//   -> Checar se o número tem WhatsApp (WAHA check-exists) -> Tem WhatsApp?
//        sim: Enviar mensagem (WAHA sendText) -> Marcar tag de enviado (POST /contacts/{id}/tags; no estágio Agendar entrevista adiciona
//             'link-agenda-enviado' E 'entrevista-confirmada') -> Esperar 25 s -> volta ao lote
//        não: Marcar tag 'whatsapp-invalido' -> volta ao lote
// Cabeçalhos: FF = Authorization Bearer __FF_TOKEN__ + Version 2021-07-28 | WAHA = X-Api-Key __WAHA_KEY__

const DRY_RUN = false;
const TOKEN = '__FF_TOKEN__';
const LOC = '78aGzbUMYe89mnaUuPH6';
const PIPE = 'XUtpnglp02XulNLj1C4w';
const QUALIFICADO = 'bb54295f-cd54-402d-8bbe-1d9908cdf515';
const AGENDAR = '5719d78a-2cb7-4d59-8178-f7ab3541bb80';
const LINK = 'https://links.fullfunnel.app/widget/bookings/maria-patrcia-personal-calendar-a_sergxh1';
const H = { Authorization: 'Bearer ' + TOKEN, Version: '2021-07-28' };
const titulo = (s) => s.toLowerCase().replace(/(^|\s)\S/g, (m) => m.toUpperCase());
const etapas = [
  { id: QUALIFICADO, tag: 'pedido-video-enviado' },
  { id: AGENDAR, tag: 'link-agenda-enviado' },
];
const out = [];
const vistos = new Set();
for (const et of etapas) {
  const r = await this.helpers.httpRequest({ method: 'GET', url: 'https://services.leadconnectorhq.com/opportunities/search?location_id=' + LOC + '&pipeline_id=' + PIPE + '&pipeline_stage_id=' + et.id + '&limit=100', headers: H, json: true });
  for (const o of r.opportunities || []) {
    const c = o.contact || {};
    const chave = c.id + ':' + et.tag;
    if (!c.id || vistos.has(chave)) continue;
    vistos.add(chave);
    let tel = String(c.phone || '').replace(/\D/g, '');
    if (!tel) continue;
    if (tel.length <= 11) tel = '55' + tel;
    const primeiro = titulo((c.name || o.name || '').trim().split(/\s+/)[0] || '');
    const texto = et.id === QUALIFICADO
      ? 'Oi, ' + primeiro + '! Aqui é a Patrícia, da MBC. Estamos fazendo uma etapa a mais antes das entrevistas: um vídeo de até 2 minutos contando por que você quer entrar na MBC. Pode ser pelo celular, sem capricho. Me manda por aqui. Depois que eu assistir, te aviso se seguimos para a entrevista.'
      : 'Oi, ' + primeiro + '! Aqui é a Patrícia, da MBC. Obrigada pelo vídeo, vamos seguir para a entrevista! Escolha o horário que funcionar melhor para você neste link:\n\n👉 ' + LINK + '\n\nQualquer dúvida, é só me chamar.';
    out.push({ json: { dry: DRY_RUN, contactId: c.id, nome: c.name || o.name, telefone: tel, texto, tag: et.tag } });
  }
}
return out;
