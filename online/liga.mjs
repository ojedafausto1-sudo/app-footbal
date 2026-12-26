// ════════════════════════════════════════════════════════════════
// FASE 176 — LA LIGA ONLINE: LAS REGLAS (corre sólo en el servidor)
// ════════════════════════════════════════════════════════════════
// Todo lo que decide algo vive acá: quién es de quién, la plata, los partidos y los fichajes. El
// celular sólo muestra y pide. Son funciones sobre un objeto plano (la liga), sin red ni reloj
// propio: `ahora` y `R` (el azar) vienen de afuera, así se prueba entera sin servidor.
//   · 5 personas o más; lo que falta lo juega la máquina.   · Un partido por día, a la hora de la sala.
//   · El mercado está abierto entre fechas y cierra CIERRE minutos antes de cada una.
//   · El azar de cada fecha se tira recién a la hora: nadie puede probar formaciones hasta que le salga.
import { CLUBES, PACKS } from './clubes.mjs';
import { EV, Q as HQ, ANIOS, LIGAS } from './historicas.mjs';
export { CLUBES, PACKS, EV, ANIOS, LIGAS };
const mm = v => `€${String(Math.round(v * 10) / 10).replace('.', ',')}M`;
export const K = { MIN: 5, TAM: [6, 8, 10, 12, 16, 20], CIERRE: 30, DIN: 25, DINFLOJO: 6, PG: 3, PE: 1.6, PP: 1, FINAL: [12, 8, 5], MINPL: 16, MAXPL: 28, MINARQ: 2,
  GASTA: 16, REC: 9, REPOSO: 22, LES: 0.022, LIBRES: 8, OFMAX: 12, OFVENCE: 3, JUSTO: 0.6, MS: 60000, DIA: 86400000, AFUERA: 0.5, NOV: 70 };
export const FORMAS = { '4-3-3': ['ARQ', 'DFD', 'DFC', 'DFC', 'DFI', 'MC', 'MCD', 'MC', 'ED', 'DC', 'EI'], '4-4-2': ['ARQ', 'DFD', 'DFC', 'DFC', 'DFI', 'MD', 'MC', 'MC', 'MI', 'DC', 'DC'], '4-2-3-1': ['ARQ', 'DFD', 'DFC', 'DFC', 'DFI', 'MCD', 'MCD', 'MD', 'MCO', 'MI', 'DC'],
  '3-5-2': ['ARQ', 'DFC', 'DFC', 'DFC', 'MD', 'MC', 'MCD', 'MC', 'MI', 'DC', 'DC'], '5-3-2': ['ARQ', 'DFD', 'DFC', 'DFC', 'DFC', 'DFI', 'MC', 'MCD', 'MC', 'DC', 'DC'] };
const FIT = { ARQ: { ARQ: 1 }, DFC: { DFC: 1, MCD: .9, DFD: .9, DFI: .9 }, DFD: { DFD: 1, DFI: .92, DFC: .9, MD: .9, ED: .86 }, DFI: { DFI: 1, DFD: .92, DFC: .9, MI: .9, EI: .86 }, MCD: { MCD: 1, MC: .95, DFC: .88 }, MC: { MC: 1, MCD: .95, MCO: .95, MI: .88, MD: .88 }, MCO: { MCO: 1, MC: .94, DC: .9, EI: .9, ED: .9 },
  MI: { MI: 1, EI: 1, MD: .94, ED: .92, MC: .9, DFI: .88, MCO: .9 }, MD: { MD: 1, ED: 1, MI: .94, EI: .92, MC: .9, DFD: .88, MCO: .9 }, EI: { EI: 1, MI: 1, ED: .95, MD: .92, DC: .9, MCO: .9 }, ED: { ED: 1, MD: 1, EI: .95, MI: .92, DC: .9, MCO: .9 }, DC: { DC: 1, EI: .9, ED: .9, MCO: .9 } };
const ATK = { ARQ: 0, DFC: .15, DFD: .45, DFI: .45, MCD: .4, MC: .8, MCO: 1.25, MI: 1.1, MD: 1.1, EI: 1.25, ED: 1.25, DC: 1.5 }, DEF = { ARQ: 1.7, DFC: 1.4, DFD: 1.1, DFI: 1.1, MCD: 1.1, MC: .7, MCO: .3, MI: .4, MD: .4, EI: .25, ED: .25, DC: .15 }, GOL = { ARQ: 0, DFC: .3, DFD: .15, DFI: .15, MCD: .3, MC: .7, MCO: 1.5, MI: 1.2, MD: 1.2, EI: 1.9, ED: 1.9, DC: 3.2 };
export const MENT = { def: { f: .84, c: .82 }, eq: { f: 1, c: 1 }, ofe: { f: 1.13, c: 1.17 } };
export class Mal extends Error { }
const mal = t => { throw new Mal(t); }, r1 = x => Math.round(x * 10) / 10, cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mezcla = (L, R) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };

// ─── jugadores ───
export const fit = (p, pos) => { const F = FIT[pos] || {}; return Math.max(F[p.p] || (p.p === 'ARQ' || pos === 'ARQ' ? .35 : .72), p.p2 && F[p.p2] ? F[p.p2] * .98 : 0); };
// p.b: cuánto más alta es la vara de una liga histórica (Fase 177). Sin eso, un 91 valdría más que toda la plata que hay
export const valor = p => r1(Math.max(.3, 3 * Math.pow(1.17, p.r - (p.b || 0) - 72) * (p.e <= 21 ? 1.25 : p.e <= 24 ? 1.12 : p.e >= 35 ? .4 : p.e >= 32 ? .62 : p.e >= 30 ? .82 : 1)));
export const rinde = (p, pos) => p.r - (1 - fit(p, pos)) * 55 - Math.max(0, 85 - p.en) * .12;
export const puede = p => !(p.les > 0) && !(p.sus > 0);
export const plantel = (L, c) => Object.values(L.P).filter(p => p.c === c);
export function mejorOnce(L, c, f) {        // primero los puestos con menos candidatos
  const S = FORMAS[f], D = plantel(L, c).filter(puede), X = Array(11).fill(null), us = new Set(), or = S.map((s, i) => [i, D.filter(p => fit(p, s) >= .9).length]).sort((a, b) => a[1] - b[1]);
  for (const [i] of or) { let m = null, v = -1e9; for (const p of D) if (!us.has(p.id)) { const q = rinde(p, S[i]); if (q > v) { v = q; m = p; } } if (m) { X[i] = m.id; us.add(m.id); } } return X;
}
export function onceValido(L, c) {          // el que armó, tapando sólo a los que no pueden
  const C = L.C[c], S = FORMAS[C.f] || FORMAS['4-3-3'], X = (C.x || []).slice(0, 11); if (!C.u || C.au || X.length < 11) return mejorOnce(L, c, C.f);
  const us = new Set(); for (let i = 0; i < 11; i++) { const p = L.P[X[i]]; if (!p || p.c !== c || !puede(p) || us.has(p.id)) X[i] = null; else us.add(p.id); }
  const D = plantel(L, c).filter(puede); for (let i = 0; i < 11; i++) if (!X[i]) { let m = null, v = -1e9; for (const p of D) if (!us.has(p.id)) { const q = rinde(p, S[i]); if (q > v) { v = q; m = p; } } if (m) { X[i] = m.id; us.add(m.id); } } return X;
}
export function fuerza(L, c, X) {
  const S = FORMAS[L.C[c].f]; let a = 0, wa = 0, d = 0, wd = 0; const at = []; S.forEach((s, i) => { const p = L.P[X[i]], r = p ? rinde(p, s) : 40; a += r * ATK[s]; wa += ATK[s]; d += r * DEF[s]; wd += DEF[s]; if (p) at.push([p, GOL[s] * Math.pow(1.07, r - 75)]); });
  return { a: a / wa, d: d / wd, at };
}
export const media = (L, c) => { const T = plantel(L, c).map(p => p.r).sort((x, y) => y - x).slice(0, 14); return r1(T.reduce((a, x) => a + x, 0) / Math.max(1, T.length)); };

// ─── la sala ───
const clubDe = (L, k) => (L.cl || CLUBES).find(c => c.k === k) || mal(L.cl ? 'Ese equipo no está en esta liga.' : 'Ese club no existe.');
// ─── FASE 177: las ligas históricas ───: la sala lleva sus propios equipos (L.cl) y de dónde salen los libres (L.lib)
export const mdDe = c => { const T = c.L.map(x => x[5]).sort((a, b) => b - a).slice(0, 14); return T.reduce((a, x) => a + x, 0) / Math.max(1, T.length); };
export const resumen = c => ({ k: c.k, nom: c.nom, lg: c.lg, pack: c.pack || 0, col: c.col, md: Math.round(mdDe(c)), top: c.L.slice().sort((a, b) => valor({ r: b[5], e: b[3] }) - valor({ r: a[5], e: a[3] })).slice(0, 3).map(x => [x[0], x[1], x[5]]) });
const PK = new Map(CLUBES.filter(c => c.pack).map(c => ['2026|' + c.k, c.pack]));   // los grandes de HOY siguen siendo de los que ganaron el pack; un Real Madrid 2002 es de cualquiera
export const clubAnio = ([y, lg, c, col, L]) => ({ k: `${y}|${lg}|${c}`, nom: `${c.replace(/\s+(Fc|Cf|Afc)$/, '')} ${y}`, lg, col, L, y, pack: PK.get(`${y}|${lg}|${c}`) || 0 });
export const deEvento = id => { const e = EV.find(x => x.id === id) || mal('Esa liga histórica no existe.'); return { n: e.n, t: 'ev', cl: e.c.map(i => clubAnio(HQ[i])), lib: e.l.map(i => clubAnio(HQ[i])) }; };
// Parejos: a cada equipo se le corre lo mismo a todos, hasta el promedio de la liga. Como fueron: nadie se toca y al más flojo se lo compensa con plata al empezar.
function historica(L, H, real) {
  const un = new Set(H.cl.map(c => c.y)).size === 1;   // todos del mismo año: no hace falta repetirlo en cada nombre
  const md = H.cl.map(mdDe), meta = md.reduce((a, x) => a + x, 0) / md.length, va = c => { const d = real ? 0 : meta - mdDe(c); return { k: c.k, nom: un ? c.nom.replace(/ \d{4}$/, '') : c.nom, lg: c.lg, col: c.col, pack: c.pack, L: c.L.map(x => [x[0], x[1], x[2], x[3], x[4], cl(Math.round(x[5] + d), 40, 96), un ? 0 : c.y]) }; };
  L.cl = H.cl.map(va); L.cl.forEach((c, i) => { if (L.cl.some((z, j) => j !== i && z.nom === c.nom)) c.nom2 = un ? `${c.nom} (${c.lg})` : c.nom.replace(/ (\d{4})$/, ` (${c.lg}) $1`); }); L.cl.forEach(c => { if (c.nom2) { c.nom = c.nom2; delete c.nom2; } });
  L.lib = H.lib.flatMap(c => va(c).L.slice(4, 18)); L.b = Math.round(meta - 78); L.hist = { n: H.n, real: real ? 1 : 0, t: H.t };
}
export function clubesPara(tipo, packs) { return CLUBES.filter(c => !c.pack || tipo === 'grandes' && packs.includes(c.pack)); }
export function nueva(o, cta, ahora, H) {
  if (H ? !(o.n >= 6 && o.n <= 30 && o.n % 2 === 0 && o.n <= H.cl.length) : !K.TAM.includes(o.n)) mal('Esa cantidad de equipos no va.'); if (!(o.hora >= 0 && o.hora < 1440)) mal('Falta la hora de los partidos.');
  const L = { id: o.id, nom: o.nom, pub: !!o.pub, tipo: o.tipo === 'grandes' ? 'grandes' : 'parejo', n: o.n, vueltas: o.vueltas === 2 ? 2 : 1, hora: Math.round(o.hora), dueno: cta.id, est: 'abierta', cre: ahora, u: ahora, M: [], N: [] };
  if (H) { L.tipo = 'parejo'; historica(L, H, !L.pub && !!o.real); }
  entrar(L, cta, o.k, ahora); return L;
}
export function entrar(L, cta, k, ahora) {
  if (L.est !== 'abierta') mal('Esa liga ya empezó.'); if (L.M.length >= L.n) mal('La sala está llena.'); const ya = L.M.find(m => m.u === cta.id), c = clubDe(L, k);
  if (c.pack && (L.tipo !== 'grandes' && !L.cl || !cta.packs.includes(c.pack))) mal(L.tipo !== 'grandes' && !L.cl ? 'En esta sala van sólo los clubes iniciales.' : 'Ese club todavía no lo desbloqueaste.');
  if (L.M.some(m => m.k === k && m.u !== cta.id)) mal('Ese club ya lo tomó otro.'); if (ya) ya.k = k; else L.M.push({ u: cta.id, nom: cta.nom, k }); L.u = ahora;
}
export function salir(L, u, ahora) {
  if (L.est === 'abierta') { L.M = L.M.filter(m => m.u !== u); if (L.dueno === u && L.M.length) L.dueno = L.M[0].u; L.u = ahora; return; }
  const c = L.C.findIndex(c => c.u === u); if (c < 0) mal('No estás en esta liga.'); novedad(L, `${L.C[c].un} dejó a ${L.C[c].nom}. Desde ahora lo maneja la máquina.`); L.C[c].u = null; L.C[c].un = ''; L.O = L.O.filter(o => o.de !== c && o.a !== c); if (L.dueno === u) L.dueno = (L.C.find(c => c.u) || {}).u || null;
}
function novedad(L, t, c) { L.N.unshift({ t, f: L.fe || 0, c: c === undefined ? null : c }); if (L.N.length > K.NOV) L.N.length = K.NOV; }
function fixture(n, vueltas) {
  const T = [...Array(n).keys()], F = []; for (let r = 0; r < n - 1; r++) { const f = []; for (let i = 0; i < n / 2; i++) { const a = T[i], b = T[n - 1 - i]; f.push((i === 0 ? r % 2 : i % 2) ? [b, a, null] : [a, b, null]); } F.push(f); T.splice(1, 0, T.pop()); }
  return vueltas === 2 ? F.concat(F.map(f => f.map(([a, b]) => [b, a, null]))) : F;
}
const agrega = (L, f, c, pre) => f.L.forEach((x, i) => { const id = pre + i.toString(36); L.P[id] = { id, n: x[0], p: x[1], p2: x[2], e: x[3], nat: x[4], r: x[5], c, en: 100, les: 0, sus: 0, am: 0, g: 0, pj: 0 }; if (L.b) L.P[id].b = L.b; if (x[6]) L.P[id].y = x[6]; });
export function empezar(L, u, ahora, R) {
  if (L.est !== 'abierta') mal('La liga ya empezó.'); if (L.dueno !== u) mal('La empieza el que creó la sala.'); if (L.M.length < K.MIN) mal(`Hacen falta ${K.MIN} personas y son ${L.M.length}.`);
  const us = new Set(L.M.map(m => m.k)), lib = mezcla((L.cl || CLUBES.filter(c => !c.pack)).filter(c => !us.has(c.k)), R), Q = mezcla(L.M.map(m => ({ k: m.k, u: m.u, un: m.nom })).concat(lib.splice(0, L.n - L.M.length).map(c => ({ k: c.k, u: null, un: '' }))), R);
  L.P = {}; L.C = Q.map((q, i) => { const c = clubDe(L, q.k); agrega(L, c, i, i.toString(36) + '_'); return { k: c.k, nom: c.nom, col: c.col, u: q.u, un: q.un, din: K.DIN, f: '4-3-3', m: 'eq', x: [], au: 1, lis: {}, v: ahora }; });
  // con clubes desbloqueados en la sala, a los más flojos se les compensa con plata
  const md = L.C.map((c, i) => media(L, i)), mx = Math.max(...md); L.C.forEach((c, i) => { c.din = r1(K.DIN + (mx - md[i]) * K.DINFLOJO); const F = Object.keys(FORMAS).map(f => { c.f = f; const X = mejorOnce(L, i, f), z = fuerza(L, i, X); return [f, z.a + z.d]; }).sort((a, b) => b[1] - a[1]); c.f = F[0][0]; c.x = mejorOnce(L, i, c.f); });
  L.LI = mezcla(lib.flatMap(c => c.L.slice(4, 18)).concat(L.lib || []), R).slice(0, 90); L.li = 0; L.F = fixture(L.n, L.vueltas); L.fe = 0; L.O = []; L.oi = 0; L.B = {}; L.M = L.M.map(m => ({ u: m.u, nom: m.nom })); L.est = 'jugando'; delete L.cl; delete L.lib; L.hum = L.C.filter(c => c.u).length;
  const d = new Date(ahora); let t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + L.hora * K.MS; while (t < ahora + 2 * 3600000) t += K.DIA; L.ini = t; L.u = ahora; libres(L); novedad(L, `Empieza la liga: ${L.hum} personas y ${L.n - L.hum} equipos de la máquina.`);
}
function libres(L) { for (const p of Object.values(L.P)) if (p.c === -1) delete L.P[p.id]; const Q = L.LI.splice(0, K.LIBRES); agrega(L, { L: Q }, -1, 'L' + (L.li++) + '_'); L.B = {}; }

// ─── las fechas ───
export const cuando = (L, f) => L.ini + f * K.DIA;
export const mercadoAbierto = (L, ahora) => L.est === 'jugando' && ahora < cuando(L, L.fe) - K.CIERRE * K.MS;
const pois = (l, R) => { const e = Math.exp(-l); let k = 0, p = 1; do { k++; p *= R(); } while (p > e); return k - 1; };
function partido(L, h, a, R) {
  const XH = onceValido(L, h), XA = onceValido(L, a), H = fuerza(L, h, XH), A = fuerza(L, a, XA), mh = MENT[L.C[h].m] || MENT.eq, ma = MENT[L.C[a].m] || MENT.eq;
  const xh = 1.45 * Math.exp((H.a - A.d) / 11) * mh.f * ma.c, xa = 1.12 * Math.exp((A.a - H.d) / 11) * ma.f * mh.c, g = [];
  [[xh, H, 0], [xa, A, 1]].forEach(([x, F, l]) => { const n = Math.min(8, pois(x, R)); for (let i = 0; i < n; i++) { let t = F.at.reduce((s, z) => s + z[1], 0) * R(), q = F.at[0]; for (const z of F.at) { if ((t -= z[1]) <= 0) { q = z; break; } } if (!q) continue; q[0].g++; g.push([l, 1 + Math.floor(Math.pow(R(), .92) * 90), q[0].n]); } }); g.sort((x, y) => x[1] - y[1]);
  const T = []; [[XH, h, 0], [XA, a, 1]].forEach(([X, c, l]) => X.forEach(id => { const p = L.P[id]; if (!p) return; p.pj++; p._j = 1; const z = R(); if (z < .011) { p._s = 1; T.push([l, 1 + Math.floor(R() * 90), p.n, 'r']); } else if (z < .13) { T.push([l, 1 + Math.floor(R() * 90), p.n, 'a']); if (++p.am >= 5) { p.am = 0; p._s = 1; } } if (R() < K.LES * (p.en < 60 ? 2 : 1)) { p._l = 1 + Math.floor(R() * 4); novedad(L, `${p.n} (${L.C[c].nom}) se lesionó: ${p._l === 1 ? 'una fecha' : p._l + ' fechas'} afuera.`, c); } }));
  T.sort((x, y) => x[1] - y[1]); const nom = X => X.map(id => (L.P[id] || {}).n || '—');
  return { gh: g.filter(x => x[0] === 0).length, ga: g.filter(x => x[0] === 1).length, g, t: T, x: [r1(xh), r1(xa)], eq: [nom(XH), nom(XA)], f: [L.C[h].f, L.C[a].f] };
}
export function tabla(L) {
  const T = L.C.map((c, i) => ({ i, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, pts: 0, fo: [] })); (L.F || []).forEach(f => f.forEach(([h, a, r]) => { if (!r) return; const H = T[h], A = T[a]; H.pj++; A.pj++; H.gf += r.gh; H.gc += r.ga; A.gf += r.ga; A.gc += r.gh; const d = r.gh - r.ga; if (d > 0) { H.g++; H.pts += 3; A.p++; } else if (d < 0) { A.g++; A.pts += 3; H.p++; } else { H.e++; A.e++; H.pts++; A.pts++; } H.fo.push(d > 0 ? 'G' : d < 0 ? 'P' : 'E'); A.fo.push(d < 0 ? 'G' : d > 0 ? 'P' : 'E'); }));
  return T.sort((x, y) => y.pts - x.pts || (y.gf - y.gc) - (x.gf - x.gc) || y.gf - x.gf || y.g - x.g || x.i - y.i).map(t => (t.fo = t.fo.slice(-5), t));
}
function juegaFecha(L, R) {
  subasta(L, R); for (let c = 0; c < L.n; c++) if (!L.C[c].u) maquina(L, c, R);
  const pos = tabla(L); for (const m of L.F[L.fe]) { const r = m[2] = partido(L, m[0], m[1], R), d = r.gh - r.ga; [[m[0], d], [m[1], -d]].forEach(([c, z]) => { L.C[c].din = r1(L.C[c].din + (z > 0 ? K.PG : z < 0 ? K.PP : K.PE)); }); }
  for (const p of Object.values(L.P)) { if (p.c < 0) continue; if (p.les > 0) p.les--; if (p.sus > 0) p.sus--; if (p._s) p.sus = 1; if (p._l) p.les = Math.max(p.les, p._l); p.en = cl(p.en + (p._j ? K.REC - K.GASTA : K.REPOSO), 35, 100); delete p._j; delete p._s; delete p._l; }
  L.O = L.O.filter(o => L.fe - o.f < K.OFVENCE); L.fe++; libres(L);
  if (L.fe >= L.F.length) { L.est = 'fin'; const T = tabla(L), c = L.C[T[0].i]; L.camp = { c: T[0].i, u: c.u, nom: c.nom, un: c.un }; L.goleo = Object.values(L.P).filter(p => p.c >= 0).sort((a, b) => b.g - a.g)[0]; if (L.goleo) L.goleo = { n: L.goleo.n, g: L.goleo.g, c: L.goleo.c }; novedad(L, `${c.nom}${c.un ? ` (${c.un})` : ''} es campeón de ${L.nom}.`); L.O = []; L.B = {}; }
}
// Juega todo lo que ya tendría que haberse jugado. Devuelve cuántas fechas fueron.
export function avanzar(L, ahora, R) { let n = 0; while (L.est === 'jugando' && ahora >= cuando(L, L.fe) && n < 40) { juegaFecha(L, R); n++; } if (n) L.u = ahora; return n; }
function maquina(L, c, R) { const C = L.C[c]; C.x = mejorOnce(L, c, C.f); const T = tabla(L), z = T.findIndex(t => t.i === c); C.m = z < L.n * .3 && R() < .4 ? 'ofe' : z > L.n * .7 && R() < .4 ? 'def' : 'eq'; }

// ─── el mercado ───
const miClub = (L, u) => { const c = L.C ? L.C.findIndex(c => c.u === u) : -1; if (c < 0) mal('No dirigís ningún equipo en esta liga.'); return c; };
const exige = (L, ahora) => { if (L.est !== 'jugando') mal('La liga no está en juego.'); if (!mercadoAbierto(L, ahora)) mal('El mercado está cerrado: está por jugarse la fecha.'); };
const suma = (L, ids) => r1(ids.reduce((a, id) => a + valor(L.P[id]), 0));
function sirve(L, c, sale, entra) {          // ¿le queda un plantel que pueda jugar?
  const Q = plantel(L, c).filter(p => !sale.includes(p.id)), n = Q.length + entra.length, a = Q.filter(p => p.p === 'ARQ').length + entra.filter(id => L.P[id].p === 'ARQ').length, a0 = plantel(L, c).filter(p => p.p === 'ARQ').length;   // un equipo viejo puede traer un solo arquero: eso no le cierra el mercado
  return n < K.MINPL ? `${L.C[c].nom} se queda con ${n} jugadores y el mínimo es ${K.MINPL}.` : n > K.MAXPL ? `${L.C[c].nom} pasa de ${K.MAXPL} jugadores.` : a < Math.min(K.MINARQ, a0) ? `${L.C[c].nom} se queda ${a ? 'con un solo arquero' : 'sin arqueros'}.` : '';
}
function revisa(L, o) {                      // de = el que ofrece; q = lo que pide; d = lo que da; pl = plata que pone (negativa: la recibe)
  if (!Array.isArray(o.q) || !Array.isArray(o.d) || o.q.length > 3 || o.d.length > 3 || !(o.q.length + o.d.length)) mal('Elegí entre uno y tres jugadores por lado.'); if (new Set(o.q.concat(o.d)).size !== o.q.length + o.d.length) mal('Hay un jugador repetido.');
  if (!Number.isFinite(o.pl) || Math.abs(o.pl) > 999) mal('El monto no es válido.'); o.pl = r1(o.pl);
  o.q.forEach(id => { if (!L.P[id] || L.P[id].c !== o.a) mal('Uno de los jugadores ya no está en ese club.'); }); o.d.forEach(id => { if (!L.P[id] || L.P[id].c !== o.de) mal('Uno de los jugadores que das ya no es tuyo.'); });
  if (o.pl > 0 && L.C[o.de].din < o.pl) mal(`${L.C[o.de].nom} no tiene esa plata: le quedan ${mm(L.C[o.de].din)}.`); if (o.pl < 0 && L.C[o.a].din < -o.pl) mal(`${L.C[o.a].nom} no tiene esa plata.`); const e = sirve(L, o.de, o.d, o.q) || sirve(L, o.a, o.q, o.d); if (e) mal(e);
  if (L.pub && L.C[o.a].u) { const da = suma(L, o.d) + Math.max(0, o.pl), re = suma(L, o.q) + Math.max(0, -o.pl), z = Math.min(da, re) / Math.max(.1, Math.max(da, re)); if (z < K.JUSTO) mal(`En las salas públicas los pases tienen que ser parejos: de un lado hay ${mm(r1(da))} y del otro ${mm(r1(re))}.`); }
}
function ejecuta(L, o) {
  revisa(L, o); L.C[o.de].din = r1(L.C[o.de].din - o.pl); L.C[o.a].din = r1(L.C[o.a].din + o.pl); o.q.forEach(id => pasa(L, id, o.de)); o.d.forEach(id => pasa(L, id, o.a)); const N = ids => ids.map(id => L.P[id].n).join(' y ');
  novedad(L, `${o.q.length ? `${N(o.q)} pasa${o.q.length > 1 ? 'n' : ''} de ${L.C[o.a].nom} a ${L.C[o.de].nom}` : `${N(o.d)} pasa${o.d.length > 1 ? 'n' : ''} de ${L.C[o.de].nom} a ${L.C[o.a].nom}`}${o.q.length && o.d.length ? ` a cambio de ${N(o.d)}` : ''}${o.pl ? ` ${o.q.length && o.d.length ? 'más' : 'por'} ${mm(Math.abs(o.pl))}` : ''}.`);
  const tocados = o.q.concat(o.d); L.O = L.O.filter(x => x !== o && !x.q.concat(x.d).some(id => tocados.includes(id)));
}
function pasa(L, id, c) { const p = L.P[id], v = p.c; p.c = c; if (v >= 0) { delete L.C[v].lis[id]; const i = L.C[v].x.indexOf(id); if (i >= 0) L.C[v].x[i] = null; } }
// Qué dice un equipo de la máquina: { si } o { no, pide }
function opinaMaquina(L, o) {
  const S = plantel(L, o.a).sort((x, y) => y.r - x.r), rk = id => S.findIndex(p => p.id === id), m14 = media(L, o.a), quiere = o.q.reduce((a, id) => { const k = rk(id), li = L.C[o.a].lis[id]; return a + valor(L.P[id]) * (li ? 1 : k < 3 ? 1.6 : k < 11 ? 1.35 : 1.12); }, 0), da = o.d.reduce((a, id) => { const p = L.P[id]; return a + valor(p) * (p.r >= m14 ? 1 : p.r >= m14 - 5 ? .85 : .5); }, 0), falta = r1(quiere - da - o.pl); return falta <= .05 ? { si: 1 } : { pide: r1(o.pl + falta), cerca: falta < quiere * .5 };
}
export function ofrecer(L, u, b, ahora) {
  exige(L, ahora); const c = miClub(L, u), o = { id: 'o' + (++L.oi), de: c, a: b.a, q: b.q || [], d: b.d || [], pl: +b.pl || 0, f: L.fe, t: ahora }; if (!L.C[o.a] || o.a === c) mal('Elegí otro club.'); if (L.O.filter(x => x.de === c).length >= K.OFMAX) mal(`Ya tenés ${K.OFMAX} ofertas esperando respuesta.`); revisa(L, o);
  if (L.C[o.a].u) { L.O.push(o); return { r: `Oferta enviada a ${L.C[o.a].un}. Te contesta cuando entre.`, espera: 1 }; }
  const z = opinaMaquina(L, o); if (z.si) { ejecuta(L, o); return { r: `${L.C[o.a].nom} aceptó.`, si: 1 }; } return { r: z.cerca ? `${L.C[o.a].nom} dice que no. Con ${mm(z.pide)} ${o.d.length ? 'y lo mismo ' : ''}cierran.` : `${L.C[o.a].nom} ni lo piensa: pide ${mm(z.pide)}.`, pide: z.pide };
}
export function responder(L, u, b, ahora) {
  const c = miClub(L, u), o = L.O.find(x => x.id === b.of); if (!o) mal('Esa oferta ya no está.'); if (o.de === c && b.que === 'retirar') { L.O = L.O.filter(x => x !== o); return { r: 'Oferta retirada.' }; } if (o.a !== c) mal('Esa oferta no es para vos.');
  if (b.que === 'no') { L.O = L.O.filter(x => x !== o); L.C[o.de].av = (L.C[o.de].av || []).concat(`${L.C[c].un} te rechazó la oferta.`).slice(-5); return { r: 'Oferta rechazada.' }; }
  exige(L, ahora); if (b.que === 'si') { ejecuta(L, o); return { r: 'Trato hecho.', si: 1 }; }
  if (b.que === 'contra') { const n = { id: 'o' + (++L.oi), de: c, a: o.de, q: b.q || o.d, d: b.d || o.q, pl: b.pl === undefined ? -o.pl : +b.pl, f: L.fe, t: ahora, co: 1 }; revisa(L, n); L.O = L.O.filter(x => x !== o); L.O.push(n); return { r: `Contraoferta enviada a ${L.C[o.de].un}.`, espera: 1 }; } mal('No entendí la respuesta.');
}
export function listar(L, u, b) { const c = miClub(L, u), p = L.P[b.p]; if (!p || p.c !== c) mal('Ese jugador no es tuyo.'); if (!b.pr) delete L.C[c].lis[b.p]; else L.C[c].lis[b.p] = r1(cl(+b.pr || 0, .1, 999)); }
export function vender(L, u, b, ahora) { exige(L, ahora); const c = miClub(L, u), p = L.P[b.p]; if (!p || p.c !== c) mal('Ese jugador no es tuyo.'); const e = sirve(L, c, [b.p], []); if (e) mal(e); const v = r1(valor(p) * K.AFUERA); pasa(L, p.id, -2); delete L.P[p.id]; L.C[c].din = r1(L.C[c].din + v); L.O = L.O.filter(o => !o.q.concat(o.d).includes(b.p)); novedad(L, `${L.C[c].nom} vendió a ${p.n} al exterior por ${mm(v)}.`); return { r: `Vendiste a ${p.n} por ${mm(v)}.` }; }
// Los libres: sobre cerrado. A la hora del partido se abren y se lo lleva el que más puso.
export function pujar(L, u, b, ahora) { exige(L, ahora); const c = miClub(L, u), p = L.P[b.p], m = r1(+b.m || 0); if (!p || p.c !== -1) mal('Ese jugador ya no está libre.'); const B = L.B[p.id] || (L.B[p.id] = {}); if (!m) { delete B[c]; return { r: 'Sobre retirado.' }; } if (m < valor(p)) mal(`Por ${p.n} hay que poner ${mm(valor(p))} como mínimo.`); const ot = Object.entries(L.B).reduce((a, [q, z]) => a + (q !== p.id && z[c] || 0), 0); if (ot + m > L.C[c].din) mal(`Entre todos tus sobres pasás de los ${mm(L.C[c].din)} que tenés.`); B[c] = m; return { r: `Sobre por ${p.n}: ${mm(m)}. Se abre a la hora del partido.` }; }
function subasta(L, R) {
  for (const id of mezcla(Object.keys(L.P).filter(id => L.P[id].c === -1), R)) { const p = L.P[id], B = Object.assign({}, L.B[id]); for (let c = 0; c < L.n; c++) if (!L.C[c].u) { const S = plantel(L, c), t = S.filter(q => fit(q, p.p) >= 1).sort((a, b) => b.r - a.r)[0]; if (S.length < 26 && (!t || p.r > t.r + 1) && R() < .35) B[c] = r1(valor(p) * (1 + R() * .25)); }
    const T = tabla(L), pz = c => T.findIndex(t => t.i === +c), O = Object.entries(B).sort((a, b) => b[1] - a[1] || pz(b[0]) - pz(a[0])); for (const [c, m] of O) { if (L.C[c].din < m || sirve(L, +c, [], [id]).includes('pasa de')) continue; L.C[c].din = r1(L.C[c].din - m); p.c = +c; p.en = 100; novedad(L, `${p.n} estaba libre y firmó en ${L.C[c].nom} por ${mm(m)}${O.length > 1 ? `. Hubo ${O.length} sobres` : ''}.`); const nid = 'S' + (L.oi = (L.oi || 0) + 1) + '_'; delete L.P[id]; p.id = nid; L.P[nid] = p; break; } }
}
export function armar(L, u, b) {
  if (L.est !== 'jugando') mal('La liga no está en juego.'); const c = miClub(L, u), C = L.C[c]; if (!FORMAS[b.f]) mal('Esa formación no existe.'); if (!MENT[b.m]) mal('Esa mentalidad no existe.'); if (!Array.isArray(b.x) || b.x.length !== 11) mal('Faltan jugadores en el once.'); const v = b.x.filter(Boolean); if (new Set(v).size !== v.length) mal('Hay un jugador repetido.'); v.forEach(id => { if (!L.P[id] || L.P[id].c !== c) mal('Hay un jugador que no es tuyo.'); }); C.f = b.f; C.m = b.m; C.x = b.x.map(x => x || null); C.au = b.au ? 1 : 0;
}
// ─── lo que ve cada uno ───: ni los sobres ajenos, ni la táctica del rival antes de jugar, ni las cuentas
export function vista(L, u, ahora) {
  const b = { id: L.id, nom: L.nom, pub: L.pub, tipo: L.tipo, n: L.n, vueltas: L.vueltas, hora: L.hora, est: L.est, dueno: L.dueno === u, min: K.MIN, ahora, hist: L.hist || null }; if (L.est === 'abierta') return { ...b, cl: L.cl ? L.cl.map(resumen) : null, M: L.M.map(m => ({ nom: m.nom, k: m.k, cn: clubDe(L, m.k).nom, yo: m.u === u })), soy: L.M.some(m => m.u === u) };
  const y = L.C.findIndex(c => c.u === u), P = {}; for (const p of Object.values(L.P)) P[p.id] = { ...p, v: valor(p), ...(p.c === y && y >= 0 ? { rd: Object.fromEntries(Object.keys(FIT).map(s => [s, r1(rinde(p, s))])) } : {}) };
  return { ...b, yo: y, fe: L.fe, tot: L.F.length, prox: L.est === 'jugando' ? cuando(L, L.fe) : null, cierra: L.est === 'jugando' ? cuando(L, L.fe) - K.CIERRE * K.MS : null, abierto: mercadoAbierto(L, ahora), hum: L.hum, afuera: K.AFUERA, justo: L.pub ? K.JUSTO : 0, camp: L.camp ? { c: L.camp.c, nom: L.camp.nom, un: L.camp.un, yo: !!L.camp.u && L.camp.u === u } : null, goleo: L.goleo || null,
    C: L.C.map((c, i) => ({ nom: c.nom, k: c.k, col: c.col, un: c.un, hu: !!c.u, lis: c.lis, ...(i === y ? { din: c.din, f: c.f, m: c.m, x: c.au ? mejorOnce(L, i, c.f) : c.x, au: c.au ? 1 : 0, av: c.av || [] } : {}) })), P, F: L.F, T: tabla(L), N: L.N, O: y < 0 ? [] : L.O.filter(o => o.de === y || o.a === y), B: y < 0 ? {} : Object.fromEntries(Object.entries(L.B).filter(([, z]) => z[y]).map(([k, z]) => [k, z[y]])) };
}
