// ¿SE TOCA COMO EN UN PARTIDO DE VERDAD? (Fase 175) Pases al espacio, de primera, paredes,
// desmarques y qué hace el que queda con campo libre. Sale sólo de las posiciones, igual para el
// juego y para los dos partidos reales (Metrica, ver vara-real.js).
//   node tools/pases-real.js [partidos=4] [semilla=1] [--set="FM175.on=false"] [--file=otro.html] | --real=<carpeta>
const J = require('./jugada-real.js'), av = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
function pases(tramos) {
  let vivo = 0, con = 0; const X = { n: 0, ok: 0, ade: 0, esp: 0, espOk: 0, esL: 0, det: 0, detOk: 0, uno: 0, rap: 0, par: 0, atr: 0 }, des = [0, 0], L = [];
  for (const s of tramos) {
    if (s.length < 8) continue; vivo += s[s.length - 1].t - s[0].t; const { R } = J.tenencias(s), at = (i, id) => s[i].p.find(p => p[3] === id);
    R.forEach((r, k) => {
      const nx = R[k + 1], dir = (r.tm === 0 ? 1 : -1) * s[r.i1].d, Q = x => dir > 0 ? x : 105 - x; if (!nx || nx.id === r.id || r.gk) return;
      const a = s[r.i1], b = s[nx.i0], ok = nx.tm === r.tm, len = Math.hypot(b.bx - a.bx, b.by - a.by); if (len < 3 || b.t - a.t > 5) return; X.n++;
      // al espacio: al que la recibe (o al que iba) se la ponen 4 m o más adelante de donde estaba
      const D = a.p.filter(p => p[4] !== r.tm).map(p => Q(p[0])).sort((x, y) => y - x), lin = Math.max(D[1] || 0, Q(a.bx)), fw = Q(b.bx) - Q(a.bx);
      if (fw < -2) X.atr++; let q0 = null; if (ok) q0 = at(r.i1, nx.id); else { let m = 9; for (const p of b.p) if (p[4] === r.tm && !p[2] && p[3] !== r.id) { const d = Math.hypot(p[0] - b.bx, p[1] - b.by); if (d < m) { m = d; q0 = at(r.i1, p[3]); } } }
      if (ok) { X.ok++; if (r.t1 - r.t0 <= 0.35) X.uno++; if (r.t1 - r.t0 <= 0.8) X.rap++; }
      if (q0 && fw > 3) { const g = Q(b.bx) - Q(q0[0]); if (ok) X.ade++; if (g >= 4) { X.esp++; if (ok) X.espOk++; } if (Q(b.bx) > lin + 1 && lin > 50) { X.det++; if (ok) X.detOk++; } }
      const p2 = R[k + 2]; if (ok && p2 && p2.id === r.id && nx.t1 - nx.t0 < 1.3 && p2.t0 - r.t1 < 4.5) { const g = Q(s[p2.i0].bx) - Q(a.bx); if (g >= 4) X.par++; }
    });
    // desmarques: compañeros que pican hacia el arco (más de 5,5 m/s durante 0,8 s) con la pelota de su equipo
    const run = new Map(); let j = 0; for (let i = 5; i < s.length; i++) { while (j + 1 < R.length && R[j + 1].i0 <= i) j++; const o = R[j]; if (!o || o.i0 > i) continue; const dir = (o.tm === 0 ? 1 : -1) * s[i].d, dt = s[i].t - s[i - 5].t; if (dt <= 0 || dt > 1) continue; con += s[i].t - s[i - 1].t;
      for (const p of s[i].p) { if (p[4] !== o.tm || p[2] || p[3] === o.id) continue; const q = at(i - 5, p[3]); if (!q) continue; const v = (p[0] - q[0]) * dir / dt, h = run.get(p[3]) || 0; if (v > 5) { run.set(p[3], h + 1); if (h + 1 === 4) des[0]++; } else run.set(p[3], 0); } }
    // campo libre: la lleva a menos de 60 m del arco, sin nadie (salvo el arquero) entre él y el arco
    R.forEach((r, k) => {
      if (r.gk) return; const dir = (r.tm === 0 ? 1 : -1) * s[r.i0].d, Q = x => dir > 0 ? x : 105 - x; let i = r.i0, i1 = r.i1;
      for (; i <= i1; i++) { const f = s[i], m = at(i, r.id); if (!m) continue; const mx = Q(m[0]); if (mx < 50 || mx > 92) continue; if (f.p.some(p => p[4] !== r.tm && !p[2] && (Q(p[0]) > mx - 0.5 && Math.abs(p[1] - (34 + (m[1] - 34) * (105 - Q(p[0])) / (105 - mx))) < 3 + (Q(p[0]) - mx) * 0.55))) continue; break; }
      if (i > i1) return; const m0 = at(i, r.id), x0 = Q(m0[0]), e = Math.min(i1, i + 25), m1 = at(e, r.id); if (!m1) return; const nx = R[k + 1], fin = i1 - i < 26; let c = 'sigue';
      if (fin) { const b = s[r.i1]; if (!nx) c = 'termina'; else if (nx.tm !== r.tm) c = nx.gk || Q(s[nx.i0].bx) > 99 ? 'remata' : 'la pierde'; else c = Q(s[nx.i0].bx) - Q(b.bx) < -2 ? 'atrás' : 'pasa'; }
      L.push({ v: e > i ? (Q(m1[0]) - x0) / (s[e].t - s[i].t) : null, c });
    });
  }
  const M = vivo / 60 || 1, C = con / 60 || 1, r = x => +x.toFixed(2), pc = (a, b) => +(100 * a / Math.max(1, b)).toFixed(1), v = L.map(l => l.v).filter(x => x !== null), W = k => pc(L.filter(l => l.c === k).length, L.length);
  return { 'pases por minuto': r(X.n / M), 'al espacio, por minuto': r(X.esp / M), 'al espacio, de los que van adelante %': pc(X.espOk, X.ade), 'a la espalda de la línea, por minuto': r(X.det / M), 'a la espalda, llegan %': pc(X.detOk, X.det), 'de primera %': pc(X.uno, X.ok), 'rápidos (menos de 0,8 s) %': pc(X.rap, X.ok), 'para atrás %': pc(X.atr, X.n), 'paredes por minuto': r(X.par / M),
    'desmarques por minuto con la pelota': r(des[0] / C), 'con campo libre, por minuto': r(L.length / M), 'con campo libre, m/s hacia el arco': r(av(v)), 'campo libre: la pasa atrás %': W('atrás'), 'campo libre: la pierde %': W('la pierde'), 'campo libre: remata %': W('remata') };
}
const REAL = { 'pases por minuto': [14.93, 17.92], 'al espacio, por minuto': [1.88, 1.68], 'al espacio, de los que van adelante %': [20.4, 16.3], 'a la espalda de la línea, por minuto': [1.07, 0.69], 'a la espalda, llegan %': [59, 63.2], 'de primera %': [27, 28.1], 'rápidos (menos de 0,8 s) %': [36.6, 37.7], 'para atrás %': [33.9, 35.1], 'paredes por minuto': [0.23, 0.2],
  'desmarques por minuto con la pelota': [5.52, 4.79], 'con campo libre, por minuto': [0.6, 0.4], 'con campo libre, m/s hacia el arco': [3.43, 2.92], 'campo libre: la pasa atrás %': [8.8, 9.1], 'campo libre: la pierde %': [17.6, 4.5], 'campo libre: remata %': [2.9, 4.5] };
module.exports = { pases };
if (require.main === module) (async () => {
  const args = process.argv.slice(2), op = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; })), nu = args.filter(a => /^\d+$/.test(a));
  if (op.real) { const A = pases(J.tramosReales(op.real, 1)), B = pases(J.tramosReales(op.real, 2)); for (const k in A) console.log(k.padEnd(44), `[${A[k]}, ${B[k]}]`); return; }
  const { chromium } = require('playwright'), b = await chromium.launch(), r = await J.jugar(b, { n: +nu[0] || 4, seed: +nu[1] || 1, set: op.set || '', file: op.file }); await b.close(); const P = pases(r.tramos);
  if (op.todo) { const Q = J.jugadas(r.tramos); for (const k in J.REAL) { P[k] = Q[k]; REAL[k] = J.REAL[k]; } }      // y también lo de jugada-real
  for (const k in P) console.log(k.padEnd(44), String(P[k]).padEnd(8), REAL[k] ? 'real: ' + REAL[k].join(' · ') : ''); console.log('goles ' + r.st.goles.toFixed(2) + ' · remates ' + r.st.shots.toFixed(1)); if (r.errs.length) console.log('ERRORES', r.errs.slice(0, 3));
})();
