#!/usr/bin/env node
// ═══ LA EDAD DE CADA UNO, A LA MISMA FECHA (Fase 192) ═══
// Transfermarkt no da la edad siempre al mismo día: en las ligas europeas es la del 30 de junio en que TERMINA la
// temporada (Cristiano 2024 = 40) y en las que juegan de enero a diciembre, la del 1 de enero (Messi 2024 = 36).
// Medido con los 35.000 que pasaron por las siete ligas grandes: es exacto, liga por liga y año por año. Acá se
// lleva todo al 30 de junio del año de la temporada (39 y 37). La europea se corrige restando uno, sin anotar
// nada; donde eso (o el +1 de las de año calendario) no alcanza, la edad va en r[24]. Lee `edadDeFila` en el juego.
//   node --max-old-space-size=6000 tools/edades.js [--escribir] [--out=<carpeta>]
// Correrla al final, después de trayectoria-nivel.js. Idempotente. r[3] no se toca: de ahí salen las medias.
const fs = require('fs'), path = require('path'), REPO = path.resolve(__dirname, '..'), COL = 24;
const HTML = fs.readFileSync(path.join(REPO, 'director-tecnico.html'), 'utf8'), CAL = new Set(eval(HTML.match(/const EDAD_CAL=new Set\((\[[^\]]*\])\)/)[1]));
const EU = new Set(['España', 'Premier', 'Italia', 'Alemania', 'Francia', 'Portugal', 'Holanda']), B = {}, CAB = {};
for (const f of fs.readdirSync(REPO)) { const m = f.match(/^players-hist-(\d{4})\.js$/); if (!m || +m[1] > 2025) continue; const y = +m[1], src = fs.readFileSync(path.join(REPO, f), 'utf8'), w = {}; new Function('window', src)(w); B[y] = w.PLAYERS_DB_HIST[y]; CAB[y] = src.slice(0, src.indexOf('(window.PLAYERS_DB_HIST')); }
// c = el año en que nació, contado de junio a junio: la edad al 30/6 de la temporada y es y − c
const cuenta = new Map(); for (const y in B) for (const r of B[y]) if (EU.has(r[6]) && y < 2025) { const k = r[1] + '|' + r[4], m = cuenta.get(k) || cuenta.set(k, {}).get(k), c = y - r[3] + 1; m[c] = (m[c] || 0) + 1; }
// de qué fecha es la edad en cada liga y año: 'eu' (fin de temporada), 'cal' (1 de enero) o 'hoy' (el día que se bajó)
const tipo = {}; let n = 0, ex = 0;
for (const y in B) { const H = {}; for (const r of B[y]) { const m = cuenta.get(r[1] + '|' + r[4]); if (!m) continue; const L = Object.keys(m); if (L.length !== 1) continue; const d = r[3] - (y - L[0]); if (Math.abs(d) < 3) { const h = H[r[6]] || (H[r[6]] = {}); h[d] = (h[d] || 0) + 1; } }
  const ls = new Set(B[y].map(r => r[6])); for (const l of ls) { const h = H[l] || {}, t = Object.values(h).reduce((a, b) => a + b, 0); tipo[y + l] = t < 8 ? (CAL.has(l) ? (+y === 2025 ? 'hoy' : 'cal') : 'eu') : ((h[-1] || 0) + (h[0] || 0)) / t > 0.6 ? 'cal' : (h[2] || 0) / t > 0.07 ? 'hoy' : 'eu'; } }
for (const y in B) for (const r of B[y]) {
  const a = r[3]; if (!(a > 0)) continue; const t = tipo[y + r[6]], op = t === 'eu' ? [a - 1] : t === 'cal' ? [a + 1, a] : [a - 1, a - 2], m = cuenta.get(r[1] + '|' + r[4]) || {}, sab = op.filter(e => m[y - e]);
  const e = Math.max(14, sab.length === 1 ? sab[0] : op[0]), def = CAL.has(r[6]) ? a + 1 : a - 1;
  if (e !== def) { while (r.length < COL) r.push(r.length === 11 || r.length === 16 || r.length === 22 ? '' : 0); r[COL] = e; n++; } else if (r.length > COL) { r.length = COL; if (!r[23]) { r.length = 23; if (!r[22]) { r.length = 22; if (!(r[21] > 0)) { r.length = 21; if (!(r[19] > 0) && !r[20]) { r.length = 19; if (!(r[17] > 0) && !(r[18] > 0)) r.length = 17; } } } } }
  if (sab.length === 1 && t !== 'eu') ex++; }
const g = {}; for (const k in tipo) if (tipo[k] !== 'eu') (g[k.slice(4)] = g[k.slice(4)] || []).push(k.slice(0, 4) + (tipo[k] === 'hoy' ? '*' : '')); for (const l in g) console.log(l.padEnd(18), g[l].join(' '));
console.log(`${n} edades anotadas · ${ex} confirmadas con su paso por Europa`);
for (const y of [2012, 2018, 2024]) if (B[y]) console.log(y, B[y].filter(r => /^(Cristiano Ronaldo|Lionel Messi|Neymar|Edinson Cavani|Luis Suárez)$/.test(r[1])).map(r => `${r[1]} ${r[24] || (CAL.has(r[6]) ? r[3] + 1 : r[3] - 1)} (${r[5]})`).join(' · '));
const out = (process.argv.find(x => x.startsWith('--out=')) || '').slice(6) || (process.argv.includes('--escribir') ? REPO : '');
if (out) { for (const y in CAB) fs.writeFileSync(path.join(out, `players-hist-${y}.js`), CAB[y] + `(window.PLAYERS_DB_HIST=window.PLAYERS_DB_HIST||{})[${y}]=[\n` + B[y].map(r => JSON.stringify(r)).join(',\n') + '\n];\n'); console.log('✍️  escrito'); }
