// ════════════════════════════════════════════════════
// LO QUE SE SIENTE AL MIRARLO (Fase 205)
// ════════════════════════════════════════════════════
// La pelota que se dibuja (¿queda colgada en el aire? ¿pica?), cuánto caminan con
// ella en los pies, cuántos se desmarcan y a qué ritmo va, en segundos de pantalla.
// La segunda parte es la misma cuenta para los dos partidos reales de Metrica Sports.
//
//   node tools/sensaciones.js [partidos=4] [semilla=1] [--set="FM205.x=1"] [--file=otro.html] [--jugar]
//   node tools/sensaciones.js --real=<carpeta con los csv>
const path = require('path'), { tramosReales } = require('./jugada-real.js');
const q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0; }, r1 = x => Math.round(x * 10) / 10;
// tramos: [{t, bx, by, p:[[x, y, arquero, id…a|b]]}] a ~10 por segundo, en metros
function juego(T) {
  let viv = 0, conP = 0, lento = 0, trote = 0, corre = 0, largas = 0, carr = 0, pos = {}, runs = 0, prof = 0, pie = []; const dur = [], met = [], libres = [];
  for (const s of T) { if (s.length < 8) continue; viv += s[s.length - 1].t - s[0].t; let due = null, ult = null, t0 = 0, x0 = 0, y0 = 0; const on = {};
    const cierra = (t, e) => { if (due && t - t0 > 0.35) { const d = t - t0; dur.push(d); carr++; if (d > 3) largas++; met.push(Math.hypot(e[0] - x0, e[1] - y0)); } due = null; };
    for (let i = 2; i < s.length; i++) { const a = s[i - 2], b = s[i], dt = b.t - a.t; if (!(dt > 0 && dt < 0.5)) { cierra(a.t, [a.bx, a.by]); ult = null; continue; } const A = new Map(a.p.map(p => [p[3], p])); let c = null, bd = 1.35;
      for (const p of b.p) { const d = Math.hypot(p[0] - b.bx, p[1] - b.by); if (d < bd) { bd = d; c = p; } } const vb = Math.hypot(b.bx - a.bx, b.by - a.by) / dt;
      if (c && vb < 9 && !c[2]) { if (due !== c[3]) { cierra(b.t, [b.bx, b.by]); due = c[3]; t0 = b.t; x0 = b.bx; y0 = b.by; } const w = A.get(c[3]); if (w) { const v = Math.hypot(c[0] - w[0], c[1] - w[1]) / dt, h = b.t - s[i - 1].t; conP += h; if (v < 2) lento += h; else if (v < 4) trote += h; else corre += h; } ult = c[3].slice(-1); }
      else if (!c || vb >= 9) cierra(b.t, [b.bx, b.by]);
      if (!ult) continue; pos[ult] = (pos[ult] || 0) + b.t - s[i - 1].t;
      // desmarques: uno del equipo que la tiene, sin ella, que pasa los 5 m/s durante medio segundo
      const dir = Math.sign(b.p.filter(p => p[2] && p[3].slice(-1) !== ult)[0]?.[0] - 52.5) || 1;
      for (const p of b.p) { if (p[2] || p[3].slice(-1) !== ult || p[3] === due) { on[p[3]] = 0; continue; } const w = A.get(p[3]); if (!w) continue; const v = Math.hypot(p[0] - w[0], p[1] - w[1]) / dt, ad = (p[0] - w[0]) * dir / dt; if (v > 4.5 && v < 11) { if (on[p[3]] >= 0) { on[p[3]] = (on[p[3]] || 0) + (b.t - s[i - 1].t); if (on[p[3]] > 0.5) { runs++; if (ad > 2.5) prof++; on[p[3]] = -1; } } } else if (v < 3.5) on[p[3]] = 0; }
      if (i % 5 === 0 && due) { const D = b.p.filter(p => p[3].slice(-1) !== ult), me = b.p.find(p => p[3] === due); let n = 0; if (me) { b.p.forEach(p => { if (p[2] || p === me || p[3].slice(-1) !== ult) return; const dd = Math.hypot(p[0] - me[0], p[1] - me[1]); if (dd < 30 && D.every(o => Math.hypot(o[0] - p[0], o[1] - p[1]) > 4)) n++; }); libres.push(n); } }
    } cierra(s[s.length - 1].t, [s[s.length - 1].bx, s[s.length - 1].by]); }
  const M = viv / 60, P = Object.values(pos).reduce((a, b) => a + b, 0) / 60; return { 'con la pelota: caminando · trotando · corriendo (%)': [lento, trote, corre].map(x => Math.round(100 * x / conP)).join(' · '), 'la tiene, segundos (p50 · p90)': [r1(q(dur, .5)), r1(q(dur, .9))].join(' · '), 'la tiene más de 3 s (%)': r1(100 * largas / carr), 'del tiempo de juego, en los pies de alguien (%)': Math.round(100 * conP / viv),
    'desmarques por minuto con la pelota': r1(runs / P), 'hacia adelante': r1(prof / P), 'compañeros libres a menos de 30 m': r1(libres.reduce((a, b) => a + b, 0) / (libres.length || 1)), 'recepciones por minuto': r1(carr / M) };
}
async function medir(b, { file, seed = 1, n = 4, set = '', jugar = false } = {}) {
  const pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto('file://' + path.resolve(file || path.join(__dirname, '..', 'director-tecnico.html'))); await pg.waitForTimeout(250);
  const r = await pg.evaluate(({ N, SEED, SET, JUG }) => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; Math.random = rng(SEED * 7919 + 13);
    document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } if (SET) (0, eval)(SET);
    const TS = 107.53 * FM3_TIEMPO, R = x => Math.round(x * 100) / 100, raf = window.requestAnimationFrame, T = [], X = { colg: 0, colgT: [], lev: 0, pic: [], sin: 0, caidas: 0, ej: [] }, st = {}; let sem = 0, tot = 0; const oI = window.fmInit; window.fmInit = function () { Math.random = rng(sem); return oI.apply(this, arguments); };
    for (let m = 0; m < N; m++) { try { let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (prensaPend()) prensaResolver(0); } catch (e) { } G.calendar.forEach(x => { if (x.friendly) x.played = true; }); const nx = G.calendar.find(x => !x.played); if (!nx) break; G.week = nx.week; G.day = 7; sem = SEED * 100003 + m * 77;
      let arm = 0; window.requestAnimationFrame = cb => { if (!arm) { arm = 1; cb(performance.now()); arm = 0; } return 0; }; startFullMatch(!JUG); window.requestAnimationFrame = raf; const f = FM; window.matchWeather = 'soleado'; if (JUG) fmCloseHelp(); let t = 0, s = [], h0 = 0, x0 = 0, y0 = 0, quieta = 0, pico = 0, cae = null;
      const P = (p, i, e) => [R((p.x - f.leftGL) / 26.4), R(p.y / 23.5), !!p.isGK, m + '_' + i + 'ab'[e]], L = (a, e) => a.map((p, i) => [p, i]).filter(z => !z[0]._sentOff).map(z => P(z[0], z[1], e));
      while (FM === f && f.phase !== 'done' && t < 60000) { if (JUG) { const K = f.keys, c = f.my[f.ctrl], b = f.ball, s = f.myAttRight ? 1 : -1, gx = s > 0 ? f.rightGL : f.leftGL; for (const k in K) K[k] = 0; f.joyVec = null; if (c && f.phase === 'play') { if (f.poss === c) { const D = Math.abs(gx - c.x) / 26.4; f.joyVec = { x: s * .9, y: (f.VH / 2 - c.y) / 900, mag: 1 }; if (D < 20) K.z = t % 40 < 18 ? 1 : 0; else if (t % 160 < 8) K.x = 1; } else { const d = Math.hypot(b.x - c.x, b.y - c.y) || 1; f.joyVec = { x: (b.x - c.x) / d, y: (b.y - c.y) / d, mag: 1 }; if (f.possSide === 'opp' && d < 60) K.z = 1; } } }
        fmTick(1); t++; tot++; if (f.phase !== 'play') { if (s.length) T.push(s); s = []; quieta = 0; cae = null; pico = 0; const d = f.ball._d3; if (d) { h0 = d.h; x0 = d.x; y0 = d.y; } continue; }
        const d = f.ball._d3, mano = f._gkHold && f._gkHold.enMano; if (d && !mano) { const v = Math.hypot(d.x - x0, d.y - y0), vh = d.h - h0;
          if (d.h > 0.35 && v < 1.0) { quieta++; X.hm = quieta === 1 ? d.h : Math.max(X.hm, d.h); if (quieta === 30) { X.colg++; if (X.ej.length < 12) X.ej.push([m, t, R(d.h), R(f.ball.air || 0), R(f.ball._hL || 0), f._ev163 && f._ev163.k, f.poss ? 1 : 0].join('/')); } } else { if (quieta >= 30) X.colgT.push(R(quieta / TS)); quieta = 0; }
          if (vh < -0.001) { if (cae === null) cae = h0; } if (h0 > 0.03 && d.h <= 0.03 && cae !== null) { if (cae > 1.1) { X.caidas++; pico = 1e-9; X._d = cae; X._t = t; } cae = null; } if (pico) { if (d.h > pico) pico = d.h; if (t - X._t > 34) { const c = f.poss && Math.hypot(f.poss.x - f.ball.x, f.poss.y - f.ball.y) < 46; if (!c) { X.pic.push(R(pico / X._d)); if (pico / X._d < 0.06) X.sin++; } pico = 0; } } }
        if (d) { h0 = d.h; x0 = d.x; y0 = d.y; } if (t % 6 === 0) s.push({ t: t / TS, bx: R((f.ball.x - f.leftGL) / 26.4), by: R(f.ball.y / 23.5), p: L(f.my, 0).concat(L(f.opp, 1)) }); } if (s.length) T.push(s);
      ['my', 'opp'].forEach(k => ['shots', 'pass'].forEach(z => { st[z] = (st[z] || 0) + (f.stat[k][z] || 0) / N; })); st.goles = (st.goles || 0) + (f.myG + f.oppG) / N; try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0'; }
    return { T, X, st, tot: tot / TS / N }; }, { N: n, SEED: seed, SET: set, JUG: jugar }); await pg.close(); r.errs = errs; return r;
}
module.exports = { juego, medir };
if (require.main === module) (async () => { const args = process.argv.slice(2), op = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; })), nu = args.filter(a => !a.startsWith('--'));
  if (op.real) { for (const g of [1, 2]) console.log('REAL, partido', g, JSON.stringify(juego(tramosReales(op.real, g)), null, 1)); return; }
  const n = +nu[0] || 4, b = await require('playwright').chromium.launch(), r = await medir(b, { n, seed: +nu[1] || 1, set: op.set || '', file: op.file, jugar: !!op.jugar }); await b.close();
  console.log(JSON.stringify(juego(r.T), null, 1)); console.log(`colgada en el aire ${r1(r.X.colg / n)} por partido, ${q(r.X.colgT, .5)} s la mediana y ${q(r.X.colgT, .95)} la peor · caídas altas ${r1(r.X.caidas / n)}, pican (parte de la altura) p50 ${q(r.X.pic, .5)}, muertas ${r.X.sin} de ${r.X.pic.length}`); console.log(r.X.ej.join('  ')); console.log(`${Math.round(r.tot)} s · ` + Object.entries(r.st).map(([k, v]) => k + ' ' + r1(v)).join(' · ')); if (r.errs.length) console.log(r.errs.slice(0, 3)); })();
