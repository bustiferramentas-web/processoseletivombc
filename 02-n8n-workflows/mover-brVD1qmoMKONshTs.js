// Workflow n8n brVD1qmoMKONshTs — "Estágio Produto, CS e Ops: mover para Entrevista marcada quando agendar"
// Roda a cada 5 min. Um único Code node. Token trocado por marcador.
// Move para "Entrevista marcada" quem tem agendamento confirmado e está em Candidato, Qualificado ou Agendar entrevista.

const TOKEN = '__FF_TOKEN__';
const LOC = '78aGzbUMYe89mnaUuPH6';
const PIPE = 'XUtpnglp02XulNLj1C4w';
const CAL = 'bAu0ukTgCLzzOVgr6RDD';
const STAGE_ENTREVISTA = 'a1cf432b-2dd0-46ff-bd93-c039f7f42ce8';
const FROM = ['286b78a0-9598-44d6-83b5-d0960b37e14f', 'bb54295f-cd54-402d-8bbe-1d9908cdf515', '5719d78a-2cb7-4d59-8178-f7ab3541bb80'];
const H = { Authorization: 'Bearer ' + TOKEN, Version: '2021-07-28' };
const now = Date.now();
const ev = await this.helpers.httpRequest({ method: 'GET', url: 'https://services.leadconnectorhq.com/calendars/events?locationId=' + LOC + '&calendarId=' + CAL + '&startTime=' + (now - 3600000) + '&endTime=' + (now + 30 * 86400000), headers: { Authorization: 'Bearer ' + TOKEN, Version: '2021-04-15' }, json: true });
const moved = [];
const semCard = [];
for (const e of ev.events || []) {
  if (e.deleted || e.state === 'deleted') continue;
  const st = String(e.appointmentStatus || '').toLowerCase();
  if (st && st !== 'confirmed' && st !== 'booked') continue;
  if (!e.contactId) continue;
  const r = await this.helpers.httpRequest({ method: 'GET', url: 'https://services.leadconnectorhq.com/opportunities/search?location_id=' + LOC + '&contact_id=' + e.contactId, headers: H, json: true });
  const opp = (r.opportunities || []).find((o) => o.pipelineId === PIPE);
  if (!opp) { semCard.push(e.title); continue; }
  if (FROM.includes(opp.pipelineStageId)) {
    await this.helpers.httpRequest({ method: 'PUT', url: 'https://services.leadconnectorhq.com/opportunities/' + opp.id, headers: Object.assign({ 'Content-Type': 'application/json' }, H), body: { pipelineId: PIPE, pipelineStageId: STAGE_ENTREVISTA }, json: true });
    moved.push(e.title);
  }
}
return [{ json: { movidos: moved, semCardNoFunil: semCard } }];
