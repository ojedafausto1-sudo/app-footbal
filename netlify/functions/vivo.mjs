// FASE 197: los partidos de verdad del día, para la página «Resultados» (sólo se pide cuando alguien la abre).
// Dos fuentes, las dos con permiso de uso: football-data.org (si el sitio tiene su llave gratis en la variable
// FOOTBALL_DATA_KEY) y TheSportsDB (llave pública). Contesta {part:[{lg,l,v,gl,gv,e:'prog'|'vivo'|'fin'|'susp',min,t}]}.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Content-Type': 'application/json; charset=utf-8' };
// las ligas de TheSportsDB; las de América se piden también al día siguiente, porque allá de noche ya es otro día en la hora universal
const LIGAS = [[4406, 1], [4501, 1], [4351, 1], [4480, 0], [4328, 0], [4335, 0], [4332, 0], [4331, 0], [4334, 0]];
const suma = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const num = x => x === null || x === undefined || x === '' || isNaN(+x) ? null : +x;
const pide = async (u, h) => { const r = await fetch(u, { headers: h || {}, signal: AbortSignal.timeout(7000) }); if (!r.ok) throw new Error('contestó ' + r.status); return r.json(); };
export const deSportsDB = e => {
  const s = String(e.strStatus || '').toUpperCase(), gl = num(e.intHomeScore), gv = num(e.intAwayScore);
  const fin = /^(FT|AET|PEN|MATCH FINISHED|AP)$/.test(s), susp = /POST|CANC|ABD|SUSP/.test(s) || e.strPostponed === 'yes', vivo = !fin && !susp && /^(1H|2H|HT|ET|P|BT|LIVE|IN PLAY)$/.test(s);
  const t = e.strTimestamp ? Date.parse(/Z|\+/.test(e.strTimestamp) ? e.strTimestamp : e.strTimestamp + 'Z') : e.dateEvent ? Date.parse(e.dateEvent + 'T' + (e.strTime || '00:00:00').slice(0, 8) + 'Z') : 0;
  return { id: 's' + e.idEvent, lg: e.strLeague || '', l: e.strHomeTeam || '', v: e.strAwayTeam || '', gl, gv, e: susp ? 'susp' : fin ? 'fin' : vivo ? 'vivo' : gl !== null && t && Date.now() - t > 2.2 * 36e5 ? 'fin' : 'prog', min: s === 'HT' ? 'ET' : String(e.strProgress || ''), t };
};
export const deFootballData = m => {
  const s = m.status, f = (m.score || {}).fullTime || {};
  return { id: 'f' + m.id, lg: (m.competition || {}).name || '', l: (m.homeTeam || {}).shortName || (m.homeTeam || {}).name || '', v: (m.awayTeam || {}).shortName || (m.awayTeam || {}).name || '', gl: num(f.home), gv: num(f.away), e: s === 'FINISHED' || s === 'AWARDED' ? 'fin' : s === 'IN_PLAY' || s === 'PAUSED' || s === 'LIVE' ? 'vivo' : /POSTPONED|CANCELLED|SUSPENDED/.test(s) ? 'susp' : 'prog', min: s === 'PAUSED' ? 'ET' : m.minute ? String(m.minute) : '', t: Date.parse(m.utcDate) || 0 };
};
const memo = new Map();
export async function partidos(d, env = {}) {
  const ya = memo.get(d); if (ya && Date.now() - ya.t < 60000) return ya.o;
  const part = [], fuentes = [], fallas = [];
  const P = [];
  if (env.FOOTBALL_DATA_KEY) P.push(pide(`https://api.football-data.org/v4/matches?dateFrom=${d}&dateTo=${suma(d, 1)}`, { 'X-Auth-Token': env.FOOTBALL_DATA_KEY }).then(j => { fuentes.push('football-data.org'); return (j.matches || []).map(deFootballData); }, e => { fallas.push('football-data.org ' + e.message); return []; }));
  const K = env.SPORTSDB_KEY || '123'; let bien = 0, mal = '';
  for (const [id, am] of LIGAS) for (const x of am ? [d, suma(d, 1)] : [d]) P.push(pide(`https://www.thesportsdb.com/api/v1/json/${K}/eventsday.php?d=${x}&l=${id}`).then(j => { bien++; return (j.events || []).filter(e => !e.strSport || e.strSport === 'Soccer').map(deSportsDB); }, e => { mal = e.message; return []; }));
  const R = await Promise.all(P); if (bien) fuentes.push('TheSportsDB'); else fallas.push('TheSportsDB ' + mal);
  const visto = new Set(), cl = m => [m.l, m.v].map(x => x.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').slice(0, 6)).join('-') + Math.round(m.t / 864e5);
  for (const m of R.flat()) { const k = cl(m); if (!m.l || visto.has(k)) continue; visto.add(k); part.push(m); }
  part.sort((a, b) => a.t - b.t); const o = { d, hora: Date.now(), fuentes, fallas, part };
  if (fuentes.length) { memo.set(d, { t: Date.now(), o }); if (memo.size > 20) memo.delete(memo.keys().next().value); } return o;
}
export default async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const d = new URL(req.url).searchParams.get('d') || ''; if (!/^\d{4}-\d\d-\d\d$/.test(d) || Math.abs(Date.parse(d) - Date.now()) > 12 * 864e5) return new Response(JSON.stringify({ error: 'Falta el día (d=AAAA-MM-DD, hasta 12 días para cada lado).' }), { status: 400, headers: CORS });
  const o = await partidos(d, process.env);
  return new Response(JSON.stringify(o), { status: o.fuentes.length ? 200 : 502, headers: { ...CORS, 'Cache-Control': 'public, max-age=30', 'Netlify-CDN-Cache-Control': o.fuentes.length ? 'public, s-maxage=75, stale-while-revalidate=120' : 'no-store', 'Netlify-Vary': 'query=d' } });
};
export const config = { path: '/api/vivo' };
