#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════════════
// LOS EX CLUBES DE CADA JUGADOR (Fase 136)
// ═══════════════════════════════════════════════════════════════════════════
// Arma `trayectorias.js` cruzando las temporadas históricas de la carpeta
// (players-hist-AÑO.js) con la base de hoy (players-db.js). El mismo jugador
// es el mismo NOMBRE con el mismo año de nacimiento ±1 (la misma regla que
// tools/hist-valores.js): con eso un homónimo de otro país y otra edad no se
// cruza.
//
// Para cada jugador guarda los clubes por los que pasó, en orden:
//   [índice del club, primera temporada, última temporada, canterano]
// `canterano` = 1 si fue su primer club y apareció ahí con 19 años o menos.
// Dos temporadas del mismo club separadas por 1 año sin datos son el mismo
// paso (el archivo de un año puede no tenerlo).
//
// Sólo se guardan los que siguen en la base de hoy (players-db.js) y pasaron
// por 2+ clubes o salieron de la cantera de uno. Con todos los de las 26
// temporadas el archivo pesaba 6,3 MB; así, ~1 MB. Una partida histórica ve
// la trayectoria de los que llegan a hoy (cortada en su temporada).
//
// Uso:  node tools/trayectorias.js            → escribe trayectorias.js
//       node tools/trayectorias.js --info     → sólo informe
// ═══════════════════════════════════════════════════════════════════════════
const fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.resolve(__dirname, '..');
const INFO = process.argv.includes('--info');

const H = {};
const anios = fs.readdirSync(REPO).map(f => (f.match(/^players-hist-(\d{4})\.js$/) || [])[1]).filter(Boolean).map(Number).sort();
for (const y of anios) {
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(REPO, `players-hist-${y}.js`), 'utf8'), ctx);
  H[y] = ctx.window.PLAYERS_DB_HIST[y];
}
const c26 = { window: {} }; vm.createContext(c26);
vm.runInContext(fs.readFileSync(path.join(REPO, 'players-db.js'), 'utf8'), c26);
H[2026] = c26.window.PLAYERS_DB;
const ys = anios.concat([2026]);

// El nombre del club normalizado: sin tildes ni afijos de tipo de club. Así
// 'Fc Barcelona' (histórico) y 'Barcelona' (hoy) son el mismo club.
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\b(fc|cf|afc|sc|cd|ac|ca|club|sad)\b/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

// ── índice de clubes: el nombre que se muestra es el más reciente ──
const clubes = [], cIdx = {};
const clubDe = (nom, lg, y) => {
  const k = norm(nom) + '|' + (lg === 'Primera Nacional' ? 'Liga ARG' : lg);
  let i = cIdx[k];
  if (i === undefined) { i = cIdx[k] = clubes.length; clubes.push({ n: nom, lg, y }); }
  else if (y >= clubes[i].y) { clubes[i].n = nom; clubes[i].lg = lg; clubes[i].y = y; }
  return i;
};

// ── jugadores: nombre + año de nacimiento ±1 ──
const porNom = {};
for (const y of ys) for (const r of H[y]) {
  if (!r || !r[1] || !(r[3] > 0)) continue;
  (porNom[r[1]] = porNom[r[1]] || []).push({ y, a: r[3], b: y - r[3], c: clubDe(r[5], r[6], y) });
}
const T = {};
const usados = new Set();
let total = 0, conVarios = 0, canteranos = 0;
for (const n in porNom) {
  const L = porNom[n].sort((p, q) => p.b - q.b);
  const grupos = [];
  for (const e of L) { const g = grupos.find(g => Math.abs(g.b - e.b) <= 1); if (g) { g.f.push(e); } else grupos.push({ b: e.b, f: [e] }); }
  for (const g of grupos) {
    total++;
    if (!g.f.some(e => e.y === 2026)) continue;
    const f = g.f.sort((p, q) => p.y - q.y || p.c - q.c);
    const pasos = [];
    for (const e of f) {
      const u = pasos.find(p => p.c === e.c && e.y - p.h <= 2 && e.y >= p.d);
      if (u) { u.h = Math.max(u.h, e.y); continue; }
      pasos.push({ c: e.c, d: e.y, h: e.y, a: e.a });
    }
    pasos.sort((p, q) => p.d - q.d || p.h - q.h);
    const cant = pasos.length && pasos[0].a <= 19 ? 1 : 0;
    const distintos = new Set(pasos.map(p => p.c)).size;
    if (distintos < 2 && !cant) continue;
    if (distintos >= 2) conVarios++;
    if (cant) canteranos++;
    // el año de nacimiento "central" del grupo (el más repetido)
    // la clave es el año de nacimiento de la base de HOY (2026 − edad), que es
    // con el que el juego lo va a buscar
    const nac = f.find(e => e.y === 2026).b;
    const k = n + '|' + nac;
    T[k] = pasos.map((p, i) => i === 0 && cant ? [p.c, p.d, p.h, 1] : [p.c, p.d, p.h]);
    pasos.forEach(p => usados.add(p.c));
  }
}
// sólo los clubes que aparecen, renumerados; los años van como "año − 2000"
const nuevoIdx = {}, cl = [];
[...usados].sort((p, q) => p - q).forEach(i => { nuevoIdx[i] = cl.length; cl.push([clubes[i].n, clubes[i].lg]); });
const T2 = {};
for (const k in T) T2[k] = T[k].map(p => p.length > 3 ? [nuevoIdx[p[0]], p[1] - 2000, p[2] - 2000, 1] : [nuevoIdx[p[0]], p[1] - 2000, p[2] - 2000]);
const out = { v: 1, base: 2000, desde: ys[0], hasta: ys[ys.length - 1], clubs: cl, t: T2 };
const js = '// Los ex clubes de cada jugador (Fase 136). Lo genera tools/trayectorias.js: no lo edites a mano.\n'
  + `// ${Object.keys(T).length} jugadores, ${cl.length} clubes, temporadas ${ys[0]}-${ys[ys.length - 1]}.\n`
  + 'window.TRAYECTORIAS=' + JSON.stringify(out) + ';\n';
console.log(`${total} jugadores · ${Object.keys(T).length} con trayectoria (${conVarios} con 2+ clubes, ${canteranos} canteranos) · ${cl.length} clubes · ${(js.length / 1e6).toFixed(2)} MB`);
const ej = k => { const [n0] = k.split('|'); const kk = Object.keys(T).find(x => x.startsWith(n0 + '|')); const t = T[kk]; if (!t) return k + ': —'; k = kk; return k + ': ' + t.map(p => clubes[p[0]].n + ' ' + p[1] + (p[2] > p[1] ? '-' + p[2] : '') + (p[3] ? ' (cantera)' : '')).join(' → '); };
['Leandro Paredes|1994', 'Luis Suárez|1987', 'Lionel Messi|1987', 'Ángel Di María|1988', 'Carlos Tevez|1984', 'Juan Román Riquelme|1978'].forEach(k => console.log('  ' + ej(k)));
if (!INFO) { fs.writeFileSync(path.join(REPO, 'trayectorias.js'), js); console.log('✍️  trayectorias.js'); }
