// ════════════════════════════════════════════════════
// ¿CON CUÁNTOS SE LLEGA AL ÁREA? (Fase 183)
// ════════════════════════════════════════════════════
// Cada vez que un equipo mete la pelota en los últimos 20 metros: cuántos compañeros
// hay en el área en ese momento, 1 y 2 segundos después, cuántos rivales, si la pelota
// ya había pasado a la última línea y a cuánto del fondo están el 2º, 3º y 5º de arriba.
// Con ± el error de la cuenta: «compañeros en el área» de jugada-real.js promedia por
// segundo y con el MISMO juego da entre 1,6 y 2,2; ésta va por llegada y es la que decide.
//   node tools/llegadas.js [semillas=1,5,9,13] [--set=] [--file=]     (4 partidos por semilla, un proceso cada una)
//   node tools/llegadas.js --real=<carpeta>
const { execFile } = require('child_process'), J = require('./jugada-real.js');
const REAL = { 'compañeros al llegar': '1.65 · 1.82', 'compañeros 1 s después': '2.14 · 2.33', 'compañeros 2 s después': '2.36 · 2.61', 'rivales al llegar': '3.73 · 4.29', 'la pelota ya pasó la línea %': '24 · 10', 'el 2º, a (m del fondo)': '17.0 · 16.8', 'el 3º': '20.7 · 19.4', 'el 5º': '28.0 · 26.9', 'llegadas por minuto': '1.99 · 1.64' };
const ms = a => { if (!a.length) return '-'; const m = a.reduce((x, y) => x + y, 0) / a.length; return m.toFixed(2) + ' ± ' + Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length / a.length).toFixed(2); };
function lista(T) {
  const O = {}, ad = (k, v) => (O[k] = O[k] || []).push(v); let viv = 0;
  for (const s of T) {
    if (s.length < 10) continue; viv += s[s.length - 1].t - s[0].t; const { R } = J.tenencias(s); let on = null;
    for (let i = 1; i < s.length; i++) {
      let ow = null; for (const r of R) if (r.i0 <= i) ow = r; if (!ow) continue; const d = (ow.tm === 0 ? 1 : -1) * s[i].d, X = x => d > 0 ? x : 105 - x, bx = X(s[i].bx); if (bx < 76) { on = null; continue; } if (bx < 85 || on === ow.tm) continue; on = ow.tm;
      const q = j => s[Math.min(s.length - 1, j)], n = j => q(j).p.filter(p => p[4] === ow.tm && !p[2] && p[3] !== ow.id && X(p[0]) > 87 && Math.abs(p[1] - 34) < 21).length;
      ad('compañeros al llegar', n(i)); ad('compañeros 1 s después', n(i + 10)); ad('compañeros 2 s después', n(i + 20)); const V = s[i].p.filter(p => p[4] !== ow.tm && !p[2]).map(p => X(p[0])).sort((a, b) => b - a); ad('rivales al llegar', V.filter(x => x > 87).length); ad('la pelota ya pasó la línea %', V[1] < bx ? 100 : 0);
      const a = s[i].p.filter(p => p[4] === ow.tm && !p[2]).map(p => 105 - X(p[0])).sort((x, y) => x - y); ad('el 2º, a (m del fondo)', a[1]); ad('el 3º', a[2]); ad('el 5º', a[4]);
    }
  } return { O, viv };
}
module.exports = { lista };
if (require.main === module) (async () => {
  const A = process.argv.slice(2), op = k => { const a = A.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : ''; };
  if (op('uno')) { const { chromium } = require('playwright'), b = await chromium.launch(), r = await J.jugar(b, { n: 4, seed: +op('uno'), set: op('set'), file: op('file') || undefined }); await b.close(); if (r.errs.length) console.error(r.errs[0]); process.stdout.write(JSON.stringify(lista(r.tramos))); return; }
  if (op('real')) { for (const g of [1, 2]) { const L = lista(J.tramosReales(op('real'), g)); console.log('REAL, partido ' + g, Object.entries(L.O).map(([k, v]) => k + ' ' + ms(v)).join(' | '), 'por minuto', (L.O['el 3º'].length / L.viv * 60).toFixed(2)); } return; }
  const Q = (A.find(a => /^[\d,]+$/.test(a)) || '1,5,9,13').split(','), S = await Promise.all(Q.map(q => new Promise((ok, mal) => execFile(process.execPath, [__filename, '--uno=' + q, '--set=' + op('set'), '--file=' + op('file')], { maxBuffer: 1 << 28 }, (e, o, x) => { if (x) console.error(x.slice(0, 300)); e ? mal(e) : ok(JSON.parse(o)); }))));
  const O = {}; let viv = 0; for (const r of S) { viv += r.viv; for (const k in r.O) O[k] = (O[k] || []).concat(r.O[k]); }
  for (const k in REAL) console.log(k.padEnd(32) + (k === 'llegadas por minuto' ? (O['el 3º'].length / viv * 60).toFixed(2) : ms(O[k])).padEnd(18) + 'real ' + REAL[k]);
})();
