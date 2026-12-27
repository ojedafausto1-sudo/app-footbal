#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════════════
// LA TRAYECTORIA TAMBIÉN CUENTA (Fase 184)
// ═══════════════════════════════════════════════════════════════════════════
// La media sale del precio, y el precio de un veterano cae mucho antes que su juego: Modrić ganó el Balón de Oro
// valiendo €20M. Y al revés, uno que valió caro un solo año no es una figura. Esta herramienta busca al mismo
// jugador (nombre + año de nacimiento ±1) en los años de alrededor (5 para atrás, 4 para adelante), toma sus tres
// mejores niveles —cada año de distancia pesa 0,2 menos— y anota en r[23] cuántos puntos lo acercan a eso: sube
// hasta 5 (70% de la diferencia) o baja hasta 2 (25%). Al que en 2000-2003 no tiene ni precio ni pase (Transfermarkt no
// tasaba) lo puede subir más.
//
//   node --max-old-space-size=6000 tools/trayectoria-nivel.js              → informe, no escribe
//   node --max-old-space-size=6000 tools/trayectoria-nivel.js --escribir   → players-hist-*.js y players-db.js
//
// Las cuentas son LAS DEL JUEGO: se leen de director-tecnico.html, no hay copia. Es idempotente. Corre DESPUÉS de
// fusionar-base / sumar-paises / datos-abiertos / hist-valores, y antes de draft-cartas y online-*.
const fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.resolve(__dirname, '..'), ESCRIBIR = process.argv.includes('--escribir'), COL = 23;
const HTML = fs.readFileSync(path.join(REPO, 'director-tecnico.html'), 'utf8');
function fn(n) { const i = HTML.indexOf('\nfunction ' + n + '('); if (i < 0) throw new Error('falta ' + n); let d = 0; for (let k = HTML.indexOf('{', HTML.indexOf(')', i)); ; k++) { if (HTML[k] === '{') d++; else if (HTML[k] === '}' && !--d) return HTML.slice(i + 1, k + 1); } }
const linea = r => { const m = HTML.match(r); if (!m) throw new Error('falta ' + r); return m[0]; };
const C = { G: null, _DB_SEASON: 0 }; vm.createContext(C);
vm.runInContext([linea(/const RAT_LN0=[^\n]*/), linea(/const INFL_TABLA=\{[^}]*\};/), linea(/const EDAD184=[^\n]*/), linea(/const NIV_G=[^\n]*/), linea(/const STATS_BENCH=[^\n]*/), linea(/const STATS_PESO=[^\n]*/), linea(/const VAL_RELLENO=[^\n]*/)].join('\n').replace(/\bconst /g, 'var ')
  + '\n' + ['getYearInflation', 'anioBase', 'nivVieja', 'nivEdad', 'nivEscala', 'nivBase', 'nivPuesto', 'nivCrudo', 'nivStats', 'nivMedia', '_nivPlata', 'statsAdj', 'valDeFila'].map(fn).join('\n')
  + '\nfunction crudo(r,y){ return nivCrudo(_nivPlata(valDeFila(r,y),y),r[3],r[2])+nivStats(nivCrudo(_nivPlata(valDeFila(r,y),y),r[3],r[2]),r[2],r[13],r[14],r[15]); }', C);
const crudo = C.crudo, vdf = C.valDeFila;

// ── carga ──
const B = {}, CAB = {};
for (const f of fs.readdirSync(REPO)) { const m = f.match(/^players-hist-(\d{4})\.js$/); if (!m) continue; const y = +m[1], src = fs.readFileSync(path.join(REPO, f), 'utf8'), c = { window: {} }; vm.runInNewContext(src, c); B[y] = c.window.PLAYERS_DB_HIST[y]; CAB[y] = src.slice(0, src.indexOf('(window.PLAYERS_DB_HIST')); }
const srcHoy = fs.readFileSync(path.join(REPO, 'players-db.js'), 'utf8'), ch = { window: {} }; vm.runInNewContext(srcHoy, ch); B[2026] = ch.window.PLAYERS_DB;

// ── cada jugador, en todos sus años ──
const J = new Map(); for (const y in B) for (const r of B[y]) { if (!J.has(r[1])) J.set(r[1], []); J.get(r[1]).push({ y: +y, b: y - r[3], r }); }
let n = 0; const sube = {};
for (const L of J.values()) {
  const gr = []; for (const e of L.sort((a, b) => a.b - b.b)) { const g = gr.find(z => Math.abs(z.b - e.b) <= 1); if (g) g.f.push(e); else gr.push({ b: e.b, f: [e] }); }
  for (const g of gr) {
    const Y = {}; for (const e of g.f) { e.c = crudo(e.r, e.y); if (vdf(e.r, e.y) <= 0.1) continue; if (!(Y[e.y] >= e.c)) Y[e.y] = e.c; }
    for (const e of g.f) {
      const w = []; for (const y in Y) { const d = y - e.y; if (d && d >= -5 && d <= 4) w.push(Y[y] - Math.abs(d) * 0.2); }
      let v = 0;
      const toc = !e.r[1].includes(' ') && !(vdf(e.r, e.y) > 0.1) && Y[e.y] !== undefined;   // un tocayo: ese año el de verdad está en otro club
      if (w.length >= 2 && !toc) {
        const m = w.sort((a, b) => b - a).slice(0, 3), d = m.reduce((a, b) => a + b, 0) / m.length - e.c, sin = e.y <= 2003 && !(e.r[7] > 0.1);
        v = Math.max(-2, Math.min(sin ? 14 : 5, d > 0 ? d * (sin && d > 5 ? 0.9 : 0.7) : d * 0.25)); v = Math.abs(v) < 0.3 ? 0 : Math.round(v * 10) / 10;
      }
      const r = e.r; if (v) { while (r.length < COL) r.push(r.length === 11 || r.length === 16 || r.length === 22 ? '' : 0); r[COL] = v; n++; sube[e.y] = (sube[e.y] || 0) + 1; }
      else if (r.length > COL) { r.length = COL; if (!r[22]) { r.length = 22; if (!(r[21] > 0)) { r.length = 21; if (!(r[19] > 0) && !r[20]) { r.length = 19; if (!(r[17] > 0) && !(r[18] > 0)) r.length = 17; } } } }
    }
  }
}
console.log(`${n} filas con trayectoria`, JSON.stringify(sube));
for (const y in B) { const t = B[y].map(r => [r[1], C.nivMedia(crudo(r, +y) + (r[COL] || 0))]).sort((a, b) => b[1] - a[1]).slice(0, 8); console.log(y, t.map(x => x.join(' ')).join(' · ')); }
if (ESCRIBIR) {
  for (const y in CAB) fs.writeFileSync(path.join(REPO, `players-hist-${y}.js`), CAB[y] + `(window.PLAYERS_DB_HIST=window.PLAYERS_DB_HIST||{})[${y}]=[\n` + B[y].map(r => JSON.stringify(r)).join(',\n') + '\n];\n');
  const cab = srcHoy.slice(0, srcHoy.indexOf('window.PLAYERS_DB=[')); fs.writeFileSync(path.join(REPO, 'players-db.js'), cab + 'window.PLAYERS_DB=[\n' + B[2026].map(r => JSON.stringify(r)).join(',\n') + '\n];\n');
  console.log('✍️  escrito');
}
