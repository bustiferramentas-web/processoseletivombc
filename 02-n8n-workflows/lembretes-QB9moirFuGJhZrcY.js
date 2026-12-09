// Workflow n8n QB9moirFuGJhZrcY — "Estágio Produto, CS e Ops: lembretes de entrevista por WhatsApp"
// Roda a cada 5 min. Code node "Preparar lembretes". Tokens trocados por marcadores.
// Fluxo: A cada 5 minutos -> Buscar entrevistas agendadas (GET /calendars/events, calendário bAu0ukTgCLzzOVgr6RDD, próximas 30h, Version 2021-04-15)
//   -> Preparar lembretes -> Envio real? -> Um lembrete por vez -> Checar WhatsApp (WAHA) -> Tem WhatsApp? -> Enviar (WAHA sendText)
//   -> Registrar como enviado (staticData 'sent', guarda 10 dias; chave eventId:tipo) -> Esperar 25 s
// Regras: lembrete '1d' (24h antes, só se o agendamento for posterior a ACTIVATION) e '1h' (1h antes).
// Pula: tag 'sem-entrevista'; quem tem 'pedido-video-enviado' mas NÃO tem 'entrevista-confirmada' (ainda não teve o vídeo aprovado).
// O link do Meet vem de ev.address/ev.notes; se faltar, usa o mapa LINKS (id do evento -> link).

const DRY_RUN = false;
const ONLY_CONTACT = '';
const SHIFT_MS = 0;
const ACTIVATION = Date.parse('2026-12-03T00:30:00Z');
const LINKS = {
  d3tFIm0SDjGMfAg27KqN: 'https://meet.google.com/iqa-sxsz-wyg',
  PQBqoAW2ZnktOMbDvd6n: 'https://meet.google.com/cju-zoem-tte',
  Rtoi0iQl2T2nmWNcOE3K: 'https://meet.google.com/ouk-fsqc-wia',
  zJi8wHos7SCfqsp4pTQG: 'https://meet.google.com/emb-ivtj-yob'
};
const now = Date.now() + SHIFT_MS;
const sent = ($getWorkflowStaticData('global').sent) || {};
const events = $input.first().json.events || [];
const titulo = (s) => s.toLowerCase().replace(/(^|\s)\S/g, (m) => m.toUpperCase());
const fmt = (ms, opts) => new Intl.DateTimeFormat('pt-BR', Object.assign({ timeZone: 'America/Sao_Paulo' }, opts)).format(new Date(ms));
const H = { Authorization: 'Bearer __FF_TOKEN__', Version: '2021-07-28' };
const out = [];
for (const ev of events) {
  if (ONLY_CONTACT && ev.contactId !== ONLY_CONTACT) continue;
  if (ev.deleted || ev.state === 'deleted') continue;
  const st = String(ev.appointmentStatus || ev.appoinmentStatus || '').toLowerCase();
  if (st && st !== 'confirmed' && st !== 'booked') continue;
  const start = Date.parse(ev.startTime);
  if (!start) continue;
  const d = start - now;
  const min = 60000;
  let tipo = null;
  if (d > 5 * min && d <= 65 * min) tipo = '1h';
  else if (d > 65 * min && d <= 24 * 3600000 && (start - 24 * 3600000) >= ACTIVATION) tipo = '1d';
  if (!tipo) continue;
  const key = ev.id + ':' + tipo;
  if (sent[key]) continue;
  const found = /https?:\/\/\S+/.exec(String(ev.address || '') + ' ' + String(ev.notes || ''));
  const link = found ? found[0] : LINKS[ev.id];
  if (!link) continue;
  const f = (ev.appointmentMeta && ev.appointmentMeta.defaultFormDetails) || {};
  let nomeBruto = f.firstName || '';
  let fone = f.phone || '';
  let ct = {};
  try {
    const c = await this.helpers.httpRequest({ method: 'GET', url: 'https://services.leadconnectorhq.com/contacts/' + ev.contactId, headers: H, json: true });
    ct = c.contact || {};
  } catch (e) { continue; }
  const tags = (ct.tags || []).map((t) => String(t).toLowerCase());
  if (tags.includes('sem-entrevista')) continue;
  if (tags.includes('pedido-video-enviado') && !tags.includes('entrevista-confirmada')) continue;
  nomeBruto = nomeBruto || ct.firstName || ct.name || ev.title || '';
  fone = fone || ct.phone || '';
  let tel = String(fone).replace(/\D/g, '');
  if (!tel) continue;
  if (tel.length <= 11) tel = '55' + tel;
  const nome = titulo(String(nomeBruto || ev.title || '').trim().split(/\s+/)[0] || '');
  const hora = fmt(start, { hour: '2-digit', minute: '2-digit' }).replace(':', 'h');
  const dia = fmt(start, { weekday: 'long', day: '2-digit', month: '2-digit' });
  const texto = tipo === '1d'
    ? 'Olá, ' + nome + '! Tudo bem?\n\nPassando para confirmar a sua entrevista para a vaga de Estágio em Produto, CS e Ops, da MBC:\n\n📅 Amanhã, ' + dia + '\n🕐 ' + hora + ' (horário de Brasília)\n\nO link da reunião é este:\n👉 ' + link + '\n\nPode me responder com um "ok" para confirmar sua presença? Se surgir algum imprevisto, é só me avisar por aqui. Até lá!'
    : 'Olá, ' + nome + '! Sua entrevista com a MBC começa em breve, às ' + hora + '.\n\nO link da reunião é este:\n👉 ' + link + '\n\nTe espero lá! Se tiver qualquer imprevisto, me avisa por aqui.';
  out.push({ json: { dry: DRY_RUN, key, tipo, eventId: ev.id, nome, telefone: tel, texto } });
}
return out;
