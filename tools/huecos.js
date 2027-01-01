// ¿DEFIENDEN ORDENADOS, LA PASAN A ALGUIEN Y ATAJA DE VERDAD? (Fase 192)
// Tres cuentas: (1) el hueco más grande que deja la defensa entre la pelota y su arco, (2) los pases que
// no van a nadie, y (3) por dónde le pasa al arquero la que entra. Las dos primeras salen sólo de las
// posiciones, igual para el juego y para los dos partidos reales (Metrica, ver vara-real.js).
//   node tools/huecos.js [partidos=4] [semilla=1] [--jugar] [--set="FM192.on=false"] [--file=otro.html] | --real=<carpeta>
const J = require('./jugada-real.js'), path = require('path');
const av = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, pq = (a, q) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * q))] : 0; };
// quien: 0 / 1 = sólo cuando defiende ese equipo; sin eso, los dos
function huecos(tramos, quien) {
  const hue = [], sep = [], esc = [], atras = [], libre = [], cen = [], lejos = []; let M = 0, n = 0, grande = 0; const P = { n: 0, mal: 0, nadie: 0, fuera: 0, cn: 0 };
  for (const s of tramos) {
    if (s.length < 8) continue; const { R } = J.tenencias(s); let j = -1;
    for (let i = 0; i < s.length; i++) {
      while (j + 1 < R.length && R[j + 1].i0 <= i) j++; const o = R[j]; if (!o) continue; const f = s[i]; if (i % 3) continue;
      const dir = (o.tm === 0 ? 1 : -1) * f.d, X = x => dir > 0 ? 105 - x : x;       // metros hasta el arco que defienden
      if (quien !== undefined && o.tm === quien) continue; const bx = X(f.bx); if (bx < 14 || bx > 45) continue;
      const D = f.p.filter(p => p[4] !== o.tm && !p[2]).map(p => [X(p[0]), p[1]]).sort((a, b) => a[0] - b[0]), A = f.p.filter(p => p[4] === o.tm && !p[2]).map(p => [X(p[0]), p[1]]); if (D.length < 8) continue; n++;
      // el círculo vacío más grande entre la pelota y el arco, por el medio
      let m = 0; for (let x = 7; x <= Math.min(bx, 32); x += 2.5) for (let y = 16; y <= 52; y += 2.5) { let d = 99; for (const q of D) d = Math.min(d, Math.hypot(q[0] - x, q[1] - y)); d = Math.min(d, x + 3); if (d > m) m = d; } hue.push(m); if (m > 13) grande++;
      const L = D.slice(0, 4).sort((a, b) => a[1] - b[1]); sep.push(Math.max(L[1][1] - L[0][1], L[2][1] - L[1][1], L[3][1] - L[2][1])); esc.push(D[3][0] - D[0][0]); atras.push(D.filter(q => q[0] < bx).length); cen.push(D.filter(q => q[0] < bx && Math.abs(q[1] - 34) < 16).length);
      libre.push(A.filter(a => a[0] < 30 && Math.abs(a[1] - 34) < 20 && Math.hypot(a[0] - X(f.bx), a[1] - f.by) > 3 && D.every(q => Math.hypot(q[0] - a[0], q[1] - a[1]) > 5)).length);
    }
    M += s[s.length - 1].t - s[0].t;
    R.forEach((r, k) => { if (r.gk || quien !== undefined && r.tm !== quien) return; const nx = R[k + 1]; if (nx && nx.id === r.id) return; const a = s[r.i1], e = nx ? s[nx.i0] : s[s.length - 1], len = Math.hypot(e.bx - a.bx, e.by - a.by); if (len < 6) return;
      const dir = (r.tm === 0 ? 1 : -1) * a.d, Q = x => dir > 0 ? x : 105 - x, fin = Math.abs(105 - Q(e.bx)), fue = !nx && (e.bx < 2 || e.bx > 103); if (Q(a.bx) > 73 && (fin < 9 && Math.abs(e.by - 34) < 14 || fue)) return;   // eso fue un remate, o la sacó el arquero al córner
      if (!k && (a.by < 4 || a.by > 64) && Q(a.bx) > 100 || fue && Q(a.bx) < 20) return;   // un córner, y el defensor que la tira afuera en su área
      const mate = e.p.filter(p => p[4] === r.tm && p[3] !== r.id && !p[2]).reduce((m, p) => Math.min(m, Math.hypot(p[0] - e.bx, p[1] - e.by)), 99); P.n++;
      if (!nx) { if (e.by < 2 || e.by > 66 || e.bx < 2 || e.bx > 103) { P.fuera++; P.mal++; if (mate > 5) P.nadie++; } else P.n--; return; }
      if (nx.tm !== r.tm) { P.mal++; lejos.push(mate); if (mate > 5) P.nadie++; } });
  }
  const r = x => +x.toFixed(2), pc = (a, b) => +(100 * a / Math.max(1, b)).toFixed(1); M /= 60;
  return { 'el hueco más grande (radio, m)': r(av(hue)), 'hueco, el 10% peor (m)': r(pq(hue, 0.9)), 'tiempo con un hueco de más de 13 m %': pc(grande, n), 'separación máxima en la línea (m)': r(av(sep)), 'línea despareja: del último al cuarto (m)': r(av(esc)), 'defensores entre la pelota y el arco': r(av(atras)), '… por el medio': r(av(cen)), 'rivales sueltos cerca del área': r(av(libre)),
    'pases por minuto': r(P.n / M), 'pases que no llegan %': pc(P.mal, P.n), 'pases a nadie (el más cercano a más de 5 m) %': pc(P.nadie, P.n), 'pases que se van afuera %': pc(P.fuera, P.n) };
}
async function jugar(b, { file, seed = 1, n = 4, set = '', hum = false } = {}) {
  const pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto('file://' + path.resolve(file || path.join(__dirname, '..', 'director-tecnico.html'))); await pg.waitForTimeout(250);
  const r = await pg.evaluate(({ N, SEED, SET, HUM }) => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(SEED * 7919 + 13); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } if (SET) (0, eval)(SET);
    let sem = 0; const oI = window.fmInit; window.fmInit = function () { Math.random = rng(sem); return oI.apply(this, arguments); }; const raf = window.requestAnimationFrame, T = [], st = { gF: 0, gC: 0, shots: 0, sot: 0, pass: 0, foul: 0 }, R = x => Math.round(x * 100) / 100, K = [];
    const oG = window.fm163Gk; window.fm163Gk = function (p, k, P) { if (FM && P && k !== 5) { const t = Math.max(0, (p.x - P[0]) / (P[2] || 1)), y = P[1] + P[3] * t, L = P[6] - P[5], q = P[4] > 0 ? Math.max(0, Math.min(1.3, (p.x - P[5]) / (L || 1))) : 0; K.push({ k, d: R((y - p.y) / 23.5), h: P[4] > 0 ? R(P[4] * (1.6 * q - 0.6 * q * q)) : 0, v: R(Math.hypot(P[2], P[3])), my: FM.my.includes(p) ? 1 : 0, t: FM.ticks, g: 0 }); } return oG.apply(this, arguments); };
    for (let m = 0; m < N; m++) {
      try { let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (prensaPend()) prensaResolver(0); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); if (!nx) break; G.week = nx.week; G.day = 7; sem = (SEED * 100003 + m * 7717) >>> 0;
      let arm = 0; window.requestAnimationFrame = cb => { if (!arm) { arm = 1; cb(performance.now()); arm = 0; } return 0; }; startFullMatch(!HUM); window.requestAnimationFrame = raf; const f = FM; window.matchWeather = 'soleado'; let t = 0, s = []; if (HUM) { try { fmCloseHelp(); } catch (e) { } cancelAnimationFrame(f.raf); f.raf = 0; if (f.phase === 'help') f.phase = 'kickoff'; }
      let cru = null, hold = 0, holdB = 0, sold = 0, g0 = 0; const P = (p, i, e) => [R((p.x - f.leftGL) / 26.4), R(p.y / 23.5), !!p.isGK, i + 'ab'[e], e], L = (a, e) => a.map((p, i) => [p, i]).filter(z => !z[0]._sentOff).map(z => P(z[0], z[1], e));
      while (FM === f && f.phase !== 'done' && t < 60000) {
        if (HUM) { const k = f.keys; Object.keys(k).forEach(q => k[q] = 0); f.joyVec = null; const p = f.my[f.ctrl], B = f.ball; if (p && (f.phase === 'play' || f.phase === 'restart')) { const gx = f.myAttRight ? f.rightGL : f.leftGL, mid = f.VH / 2, tengo = Math.hypot(B.x - p.x, B.y - p.y) < 40 && f.possSide !== 'opp'; let tx = B.x + (B.vx || 0) * 8, ty = B.y + (B.vy || 0) * 8; if (tengo) { tx = gx; ty = mid + (p.y - mid) * 0.35; } const dx = tx - p.x, dy = ty - p.y, dd = Math.hypot(dx, dy) || 1; f.joyVec = { x: dx / dd, y: dy / dd, mag: tengo && t % 400 < 200 ? 1 : 0.8 };
          if (tengo) { const D = Math.abs(gx - p.x), ri = f.opp.reduce((a, o) => Math.min(a, o.isGK ? 1e9 : Math.hypot(o.x - p.x, o.y - p.y)), 1e9); if (D < 470) { if (hold < 24) { k.z = 1; hold++; } else hold = 0; } else if (holdB > 0 || (ri < 105 && t - sold > 70)) { if (holdB < 9) { k.x = 1; holdB++; } else { holdB = 0; sold = t; } } } else { hold = 0; holdB = 0; } } }
        const X0 = f.ball.x, Y0 = f.ball.y, G0 = [f.my, f.opp].map(E => E.find(q => q.isGK)).map(q => q && [q.x, q.y]); fmTick(1); t++; if (f.phase === 'play') for (const [j, q] of G0.entries()) if (q && f._lastTouch === (j ? 'my' : 'opp') && (X0 - q[0]) * (f.ball.x - q[0]) <= 0 && f.ball.x !== X0 && Math.abs(f.ball.y - q[1]) < 200) { const u = (q[0] - X0) / (f.ball.x - X0), h = f.ball._d3 ? f.ball._d3.h : 0; cru = { d: R((Y0 + (f.ball.y - Y0) * u - q[1]) / 23.5), h: R(h), t: f.ticks }; } const g = f.myG + f.oppG; if (g > g0) { const q = K[K.length - 1]; if (q && f.ticks - q.t < 160) q.g = 1; else K.push({ k: 9, g: 1, d: cru && f.ticks - cru.t < 160 ? cru.d : 9, h: cru ? cru.h : 0 }); if (q && q.g) q.c = cru && f.ticks - cru.t < 160 ? cru.d : 9; g0 = g; }
        if (f.phase !== 'play') { if (s.length) T.push(s); s = []; continue; }
        if (t % 6 === 0) s.push({ t: R(t / 59), bx: R((f.ball.x - f.leftGL) / 26.4), by: R(f.ball.y / 23.5), p: L(f.my, 0).concat(L(f.opp, 1)), d: f.myAttRight ? 1 : -1 }); } if (s.length) T.push(s);
      ['my', 'opp'].forEach(q => ['shots', 'sot', 'pass', 'foul'].forEach(k => { st[k] += (f.stat[q][k] || 0) / N; })); st.gF += f.myG / N; st.gC += f.oppG / N;
      try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0';
    } return { T, st, K };
  }, { N: n, SEED: seed, SET: set, HUM: hum });
  await pg.close(); return { tramos: r.T, st: r.st, K: r.K, errs };
}
// por dónde le pasó: d = metros a lo ancho entre el arquero y la pelota cuando la cruza
function arquero(K) { const A = K.filter(k => k.k !== 9), G = A.filter(k => k.g), pc = (a, b) => +(100 * a / Math.max(1, b)).toFixed(1), S = {}; const tr = [[0, 0.5], [0.5, 1], [1, 1.5], [1.5, 2], [2, 2.5], [2.5, 9]];
  for (const [a, b] of tr) { const q = A.filter(k => Math.abs(k.d) >= a && Math.abs(k.d) < b); S[`a ${a}-${b} m`] = `${q.length} remates, ataja ${pc(q.filter(k => !k.g && k.k !== 4).length, q.length)}%, goles ${q.filter(k => k.g).length}`; }
  return { 'goles que le pasan a menos de 0,9 m': `${G.concat(K.filter(k => k.k === 9)).filter(k => Math.min(Math.abs(k.d), Math.abs(k.c === undefined ? 9 : k.c)) < 0.9 && k.h < 2.3).length} de ${G.length + K.filter(k => k.k === 9).length}`, 'ataja %': pc(A.filter(k => !k.g && k.k !== 4).length, A.length), ...S }; }
const REAL = { 'el hueco más grande (radio, m)': [14.98, 14.83], 'hueco, el 10% peor (m)': [19.14, 18.26], 'tiempo con un hueco de más de 13 m %': [68.5, 70.5], 'separación máxima en la línea (m)': [12.28, 13.34], 'línea despareja: del último al cuarto (m)': [4.4, 4.42], 'defensores entre la pelota y el arco': [6.05, 6.54], '… por el medio': [4.51, 4.65], 'rivales sueltos cerca del área': [0.67, 0.66], 'pases por minuto': [13.37, 15.5], 'pases que no llegan %': [11.8, 9.1], 'pases a nadie (el más cercano a más de 5 m) %': [5.3, 3.5], 'pases que se van afuera %': [2.6, 2] };
module.exports = { huecos, jugar, arquero, REAL };
if (require.main === module) (async () => {
  const args = process.argv.slice(2), op = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; })), nu = args.filter(a => /^\d+$/.test(a));
  if (op.real) { const A = huecos(J.tramosReales(op.real, 1)), B = huecos(J.tramosReales(op.real, 2)); for (const k in A) console.log(`  '${k}': [${A[k]}, ${B[k]}],`); return; }
  const { chromium } = require('playwright'), b = await chromium.launch(), r = await jugar(b, { n: +nu[0] || 4, seed: +nu[1] || 1, set: op.set || '', file: op.file, hum: !!op.jugar }); await b.close();
  const P = op.jugar ? [huecos(r.tramos, 0), huecos(r.tramos, 1)] : [huecos(r.tramos)]; if (op.json) require('fs').writeFileSync(op.json, JSON.stringify({ P, K: r.K, st: r.st }));
  for (const k in P[0]) console.log(k.padEnd(50), P.map(p => String(p[k]).padEnd(8)).join(' '), REAL[k] ? 'real: ' + REAL[k].join(' · ') : ''); const A = arquero(r.K); for (const k in A) console.log(k.padEnd(50), A[k]);
  console.log(Object.entries(r.st).map(([k, v]) => k + ' ' + v.toFixed(2)).join(' · ')); if (r.errs.length) console.log('ERRORES', r.errs.slice(0, 3));
})();
