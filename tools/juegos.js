#!/usr/bin/env node
// LOS DATOS DE LOS JUEGOS DEL DÍA (Fase 197). Arma `juegos-db.js` con los jugadores de las cartas del Draft
// (media 78 o más en algún año), por dónde pasó cada uno según las temporadas de la carpeta, los planteles
// conocidos y cuánto valían. Correrla después de `draft-cartas.js`:
//   node --max-old-space-size=6000 tools/juegos.js [--info]
const fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.resolve(__dirname, '..'), INFO = process.argv.includes('--info');
const lee = (f, k) => { const c = { window: {} }; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(REPO, f), 'utf8'), c); return c.window[k]; };
const D = lee('draft-cartas.js', 'DRAFT_CARTAS');
const anios = fs.readdirSync(REPO).map(f => (f.match(/^players-hist-(\d{4})\.js$/) || [])[1]).filter(Boolean).map(Number).filter(y => y < 2026).sort();
const H = {}; for (const y of anios) H[y] = lee(`players-hist-${y}.js`, 'PLAYERS_DB_HIST')[y];
H[2026] = lee('players-db.js', 'PLAYERS_DB');
const ys = anios.concat([2026]);
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\b(fc|cf|afc|sc|cd|ac|ca|club|sad)\b/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

// ── los jugadores: nombre + nacimiento (±2), con su mejor media ──
const J = [], porNom = {};
for (const c of D.c) {
  const [n, pos, pos2, med, nac, nac2, cl, lg, ed, an, alt, na] = c;
  let j = (porNom[n] || []).find(x => Math.abs(x.na - na) <= 2);
  if (!j) { j = { n, pos, pos2, med: 0, nac, nac2, alt, na, t: [], val: [] }; (porNom[n] = porNom[n] || []).push(j); J.push(j); }
  if (med > j.med) { j.med = med; j.pos = pos; }
  if (!j.alt && alt) j.alt = alt; if (!j.nac2 && nac2) j.nac2 = nac2;
}
// ── y los del fútbol argentino: los 15 de más valor de cada club grande, cada año (no llegaron a 78: van con 76) ──
const ARG = ['Racing Club', 'Independiente', 'San Lorenzo', 'Vélez Sarsfield', 'Lanús', "Newell's", 'Rosario Central', 'Estudiantes LP', 'Boca Juniors', 'River Plate', 'Argentinos Jrs.', 'Banfield', 'Huracán', 'CA Talleres', 'Belgrano', 'Godoy Cruz', 'Gimnasia'].map(norm);
let suma = 0; for (const y of ys) { const C = {}; for (const r of H[y]) if (r && r[6] === 'Liga ARG' && r[7] >= .3 && ARG.includes(norm(r[5]))) (C[r[5]] = C[r[5]] || []).push(r);
  for (const c in C) for (const r of C[c].sort((a, b) => b[7] - a[7]).slice(0, 15)) { const na = y - r[3], L = porNom[r[1]] = porNom[r[1]] || []; if (L.some(x => Math.abs(x.na - na) <= 2)) continue; const j = { n: r[1], pos: r[2], pos2: r[11] || '', med: 76, nac: r[4], nac2: r[16] || '', alt: r[10] || 0, na, t: [], val: [] }; L.push(j); J.push(j); suma++; } }
// ── por dónde pasó ──
const clubes = [], cIdx = {};
const clubDe = (nom, lg, y) => {
  const k = norm(nom) + '|' + (lg === 'Primera Nacional' ? 'Liga ARG' : lg); let i = cIdx[k];
  if (i === undefined) { i = cIdx[k] = clubes.length; clubes.push({ n: nom, lg, y }); } else if (y >= clubes[i].y) Object.assign(clubes[i], { n: nom, lg, y }); return i;
};
const filas = {};   // club|año → filas con su jugador
for (const y of ys) for (const r of H[y]) {
  if (!r || !r[1] || !(r[3] > 0) || !r[5] || r[5] === 'Libre') continue;
  const L = porNom[r[1]]; if (!L) continue;
  const b = y - r[3], j = L.find(x => Math.abs(x.na - b) <= 2 && (!r[4] || !x.nac || r[4] === x.nac || r[4] === x.nac2)); if (!j) continue;
  const c = clubDe(r[5], r[6], y);
  j.t.push([c, y, r[7] || 0]);
  if (y === 2026) j.na = y - r[3];
  if ((r[20] >= 3 || y === 2026) && r[7] >= 5) j.val.push([y, r[7]]);
  (filas[c + '|' + y] = filas[c + '|' + y] || []).push([j, r[2], r[7] || 0]);
}
for (const j of J) {
  // dos clubes el mismo año y uno vale monedas: ése es un tocayo
  const top = {}; for (const [, y, v] of j.t) top[y] = Math.max(top[y] || 0, v); j.t = j.t.filter(([, y, v]) => !(top[y] >= 3 && v <= top[y] * .12));
  j.t.sort((a, b) => a[1] - b[1] || a[0] - b[0]); const P = [];
  for (const [c, y] of j.t) { const u = P.find(p => p[0] === c && y - p[2] <= 2); if (u) u[2] = Math.max(u[2], y); else P.push([c, y, y]); }
  j.p = P;
}
const V = J.filter(j => j.p.length).sort((a, b) => b.med - a.med || a.n.localeCompare(b.n));
V.forEach((j, i) => { j.i = i; });
// ── los planteles conocidos: los once de más media de un club en un año, uno por puesto ──
const PU = ['ARQ', 'DFD', 'DFC', 'DFC', 'DFI', 'MCD', 'MC', 'MCO', 'ED', 'DC', 'EI'];
const GR = { ARQ: 'A', DFC: 'D', DFD: 'D', DFI: 'D', MCD: 'M', MC: 'M', MCO: 'M', MD: 'M', MI: 'M', ED: 'F', EI: 'F', DC: 'F', SD: 'F' };
const medAnio = {}; for (const c of D.c) medAnio[c[0] + '|' + c[9]] = Math.max(medAnio[c[0] + '|' + c[9]] || 0, c[3]);
let PL = [];
for (const k in filas) {
  const [c, y] = k.split('|').map(Number); const vis = new Set();
  const L = filas[k].map(([j, pos, v]) => ({ j, pos, m: medAnio[j.n + '|' + y] || Math.min(j.med - 4, 77) - (y - j.na < 21 ? 5 : 0), v })).filter(x => !vis.has(x.j) && vis.add(x.j)).sort((a, b) => b.m - a.m || b.v - a.v);
  const por = g => L.filter(x => GR[x.pos] === g);
  const e = [por('A').slice(0, 1), por('D').slice(0, 4), por('M').slice(0, 3), por('F').slice(0, 3)];
  if (e[0].length < 1 || e[1].length < 4 || e[2].length < 3 || e[3].length < 3) continue;
  const on = e.flat(); PL.push({ c, y, m: on.reduce((s, x) => s + x.m, 0) / 11, on });
}
PL.sort((a, b) => b.m - a.m);
// no más de 5 años del mismo club y nunca dos seguidos; los argentinos y sudamericanos entran con menos media
const SUD = new Set(['Liga ARG', 'Brasil']); const ya = {}, EL = [];
for (const p of PL) {
  const lg = clubes[p.c].lg, min = lg === 'Liga ARG' ? 72.6 : SUD.has(lg) ? 76.6 : 80.2; if (p.m < min) continue;
  const A = ya[p.c] = ya[p.c] || []; if (A.length >= (SUD.has(lg) ? 6 : 5) || A.some(y => Math.abs(y - p.y) < 2)) continue; A.push(p.y); EL.push(p);
}
// ── afuera ──
const usados = new Set(); V.forEach(j => j.p.forEach(p => usados.add(p[0]))); const nu = {}, cl = [];
[...usados].sort((a, b) => a - b).forEach(i => { nu[i] = cl.length; cl.push([clubes[i].n, clubes[i].lg]); });
const out = {
  v: 1, hoy: 2026, clubs: cl,
  j: V.map(j => [j.n, j.pos, j.nac, j.nac2 || '', j.alt || 0, j.na, j.med, j.p.flatMap(p => [nu[p[0]], p[1] - 2000, p[2] - 2000])]),
  pl: EL.map(p => [nu[p.c], p.y, p.on.map(x => [x.j.i, x.pos])]),
  va: V.filter(j => j.med >= 84 && j.val.length).flatMap(j => { const L = j.val, s = []; for (let i = 0; i < L.length; i += 4) s.push(L[i]); return s.slice(0, 3).map(([y, v]) => [j.i, y, v]); }),
};
const js = '// Los datos de los juegos del día (Fase 197). Lo genera tools/juegos.js: no lo edites a mano.\n// ' + `${out.j.length} jugadores, ${cl.length} clubes, ${out.pl.length} planteles, ${out.va.length} precios.` + '\nwindow.JUEGOS_DB=' + JSON.stringify(out) + ';\n';
console.log(suma, 'sumados del fútbol argentino'); console.log(out.j.length, 'jugadores ·', cl.length, 'clubes ·', out.pl.length, 'planteles ·', out.va.length, 'precios ·', (js.length / 1e6).toFixed(2), 'MB');
const ver = n => { const j = V.find(x => x.n === n); console.log(' ', n, j ? j.med + ' ' + j.na + ' ' + j.p.map(p => clubes[p[0]].n + ' ' + p[1] + '-' + p[2]).join(' · ') : '—'); };
['Juan Román Riquelme', 'Carlos Tevez', 'Zinédine Zidane', 'Ronaldo', 'Andrés Iniesta', 'Zlatan Ibrahimović', 'Martín Palermo', 'Diego Forlán'].forEach(ver);
for (const p of EL.filter((x, i) => i % 25 === 0).concat(EL.filter(p => /Boca|River/.test(clubes[p.c].n)))) console.log(' ', clubes[p.c].n, p.y, p.m.toFixed(1), p.on.map(x => x.j.n.split(' ').pop()).join(', '));
if (!INFO) fs.writeFileSync(path.join(REPO, 'juegos-db.js'), js);
