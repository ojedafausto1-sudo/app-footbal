// ═══════════════════════════════════════════════════════════════════════
// QUIÉN ESTÁ A PRÉSTAMO Y DE QUIÉN ES (Fase 158)
// ═══════════════════════════════════════════════════════════════════════
//   node --max-old-space-size=4096 tools/prestamos.js [--info]     → escribe prestamos.js
// Dos fuentes, y la primera manda:
//  1. El DATO: r[22] de players-hist-AÑO.js («a préstamo de…», lo baja el extractor desde
//     la Fase 158 con el Worker 2026.12-prestamos).
//  2. Lo que se DEDUCE de dónde jugó: estaba en A, un año en B, y al siguiente otra vez en A.
//     ⚠️ Eso también lo hace una venta con recompra (Bonucci, Lukaku) o uno que quedó libre y
//     volvió, así que sólo cuenta con 28 años o menos, sin que nadie haya pagado un pase de
//     verdad, y si B no es un club más fuerte que A (nadie le presta un jugador al más grande).
//     El que se fue a préstamo y no volvió no se ve: es a propósito, no se inventa.
// La temporada en curso no se puede deducir (nadie volvió todavía): necesita la fuente 1.
const fs = require('fs'), path = require('path'), vm = require('vm'), RAIZ = path.join(__dirname, '..'), INFO = process.argv.includes('--info');
const lee = f => { const c = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), c); return c.window; };
const H = {}, ys = fs.readdirSync(RAIZ).map(f => (f.match(/^players-hist-(\d{4})\.js$/) || [])[1]).filter(Boolean).map(Number).sort(); ys.forEach(y => H[y] = lee(`players-hist-${y}.js`).PLAYERS_DB_HIST[y]); const HOY = 2026, dato26 = H[HOY]; H[HOY] = lee('players-db.js').PLAYERS_DB; if (!ys.includes(HOY)) ys.push(HOY);
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\b(fc|cf|afc|sc|cd|ac|ca|club|sad)\b/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const { CORTES, RESCATE } = require('./fusionar-base.js'), PAIS = Object.assign({ 'Primera Nacional': 'Liga ARG' }, require('./nombres-clubes.js').PAIS_DIV); Object.keys(CORTES).forEach(l => CORTES[l].forEach(x => { if (x[1]) PAIS[x[1]] = l; })); Object.keys(RESCATE).forEach(l => PAIS[RESCATE[l]] = l);
const clave = r => (PAIS[r[6]] || r[6]) + '|' + norm(r[5]);      // con el país: hay dos Arsenal, tres Nacional…
const filial = (a, b) => { a = a.split('|')[1]; b = b.split('|')[1]; const x = a.replace(/ (ii|b|u\d\d|sub \d\d|castilla)$/, ''), y = b.replace(/ (ii|b|u\d\d|sub \d\d|castilla)$/, ''); return x === y || x.startsWith(y) || y.startsWith(x); };
const F = {}, NOM = {}, J = {}, out = {}; let ded = 0, dat = 0;
for (const y of ys) { const c = {}, n = NOM[y] = {}; H[y].forEach(r => { const k = clave(r); (c[k] = c[k] || []).push(r[7]); if (!n[k]) n[k] = [r[5], r[6]]; const L = J[r[1]] = J[r[1]] || []; let g = L.find(q => Math.abs(q[0].b - (y - r[3])) <= 1 && q[0].nat === r[4]); const z = { y, b: y - r[3], nat: r[4], k, r }; if (g) g.push(z); else L.push([z]); }); F[y] = {}; Object.keys(c).forEach(k => F[y][k] = c[k].sort((a, b) => b - a).slice(0, 15).reduce((a, v) => a + v, 0)); }
// Fase 181: primero el nombre tal cual (y si hay dos, el de su país o el más fuerte). `norm` le saca «SC» y «FC»: el pase de Araújo aparecía en el Barcelona de Ecuador.
const EX = {}, exacto = (y, s, pais) => { if (!EX[y]) { EX[y] = {}; Object.keys(NOM[y]).forEach(k => (EX[y][NOM[y][k][0]] = EX[y][NOM[y][k][0]] || []).push(k)); } const L = EX[y][s]; return L ? NOM[y][L.find(k => k.split('|')[0] === pais) || L.slice().sort((a, b) => F[y][b] - F[y][a])[0]] : null; };
const anota = (y, nom, B, A, lg) => { (out[y] = out[y] || []).push([nom, B, A, lg]); };
ys.forEach(y => { const H2 = y === HOY ? (dato26 || []).concat(H[HOY]) : H[y]; H2.forEach(r => { if (!r[22]) return; const k = norm(r[22]), b = clave(r), A = exacto(y, r[22], PAIS[r[6]] || r[6]) || NOM[y][(PAIS[r[6]] || r[6]) + '|' + k] || NOM[y][Object.keys(NOM[y]).find(z => z.split('|')[1] === k)], B = NOM[y][b]; if ((out[y] || []).some(q => q[0] === r[1] && q[1] === (B ? B[0] : r[5]))) return; anota(y, r[1], B ? B[0] : r[5], A ? A[0] : r[22], A ? A[1] : ''); dat++; }); });
const conDato = new Set(Object.keys(out).map(Number));
for (const nom in J) for (const P of J[nom]) for (const x of P) {
  if (x.y >= HOY || conDato.has(x.y) || x.y - x.b > 28) continue; const ant = P.filter(q => q.y === x.y - 1), aca = P.filter(q => q.y === x.y), vu = P.filter(q => q.y === x.y + 1); if (aca.length > 1) continue;
  const v = vu.find(z => z.k !== x.k && !filial(z.k, x.k) && ant.some(a => a.k === z.k)); if (!v || ant.some(a => a.k === x.k)) continue; const a = ant.find(q => q.k === v.k);
  if (x.r[20] === 1 || (x.r[19] || 0) >= Math.max(0.5, x.r[7] * 0.35)) continue;                       // pagaron por él
  if ((v.r[19] || 0) > Math.max(0.5, v.r[7] * 0.35) && !(a.r[19] > 0)) continue;                       // y a la vuelta también
  if ((F[x.y][x.k] || 0) > 1.05 * Math.max(F[x.y][v.k] || 0, F[x.y - 1][v.k] || 0)) continue;           // B es más fuerte que A
  const A = NOM[x.y][v.k] || [a.r[5], a.r[6]]; anota(x.y, nom, x.r[5], A[0], A[1]); ded++;
}
console.log(`${ded} deducidos · ${dat} con dato`); console.log(Object.keys(out).map(y => y + ':' + out[y].length).join(' '));
if (INFO) { const q = n => Object.entries(out).flatMap(([y, L]) => L.filter(x => x[0].includes(n)).map(x => y + ' ' + x.join(' ← '))); ['Şahin', 'Balotelli', 'Pedro León', 'Bonucci', 'Lukaku', 'Casemiro', 'Coutinho', 'Conor Gallagher', 'Coentrão', 'Szczesny', 'Hugo Ibarra', 'Saliba'].forEach(n => console.log(n, q(n))); process.exit(0); }
fs.writeFileSync(path.join(RAIZ, 'prestamos.js'), `// Quién está a préstamo cada temporada: [jugador, dónde juega, de quién es, liga del dueño] (Fase 158).
// Lo genera tools/prestamos.js: no lo edites a mano. ${ded} deducidos de las trayectorias, ${dat} con el dato de Transfermarkt.
window.PRESTAMOS=${JSON.stringify(out)};
`); console.log('prestamos.js', Math.round(fs.statSync(path.join(RAIZ, 'prestamos.js')).size / 1024) + ' KB');
