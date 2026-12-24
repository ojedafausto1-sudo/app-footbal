// ════════════════════════════════════════════════════
// ¿A QUÉ RITMO SE JUEGA? (Fase 153)
// ════════════════════════════════════════════════════
// En SEGUNDOS DE PANTALLA (como se ve en 3D): cuánto corren, qué tan rápido va la
// pelota, y cuánto del rato que mirás es juego y cuánto espera. La misma cuenta para
// los dos partidos reales de Metrica Sports (ver vara-real.js).
//
//   node tools/ritmo11.js [partidos=6] [semilla=1] [--set="FM153.on=false"] [--file=otro.html]
//   node tools/ritmo11.js --real=<carpeta>
const path = require('path'), fs = require('fs');
const q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a.length ? +a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(1) : 0; };
// tramos de juego vivo: [{t, bx, by, p:[[x, y, arquero, id]]}] a ~10 por segundo, en metros
function ritmo(tramos) {
  const v = [], ac = [], bal = [], golpes = [], tops = {}, picos = []; let sprint = 0, vivo = 0, mov = 0, n = 0;
  for (const s of tramos) {
    if (s.length < 6) continue; vivo += s[s.length - 1].t - s[0].t; const run = {};
    for (let i = 2; i < s.length; i += 2) {
      const a = s[i - 2], b = s[i], dt = b.t - a.t; if (dt <= 0 || dt > 0.5) continue;
      const vb = Math.hypot(b.bx - a.bx, b.by - a.by) / dt; if (vb < 45) bal.push(vb);
      const A = new Map(a.p.map(p => [p[3], p]));
      for (const p of b.p) { if (p[2]) continue; const w = A.get(p[3]); if (!w) continue; const x = Math.hypot(p[0] - w[0], p[1] - w[1]) / dt; if (x > 11) continue;
        v.push(x); n++; if (x > 2) mov++; (tops[p[3]] = tops[p[3]] || []).push(x); const r = run[p[3]]; if (r !== undefined && x > r && x > 2) ac.push((x - r) / dt);
        run[p[3]] = x; if (x > 6) sprint++; }
    }
    // cada golpe a la pelota: salto de velocidad; se mide la velocidad con que sale
    for (let i = 3; i < s.length - 2; i++) { const V = (j, k) => Math.hypot(s[k].bx - s[j].bx, s[k].by - s[j].by) / (s[k].t - s[j].t || 1), v0 = V(i - 2, i), v1 = V(i, i + 2); if (v1 - v0 > 4 && v1 > 6 && v1 < 40) { golpes.push(v1); i += 3; } }
  }
  Object.values(tops).forEach(a => { if (a.length > 200) picos.push(q(a, 0.998)); });
  const M = vivo / 60 || 1;
  return { 'velocidad media (m/s)': +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2), 'p50 · p90 · p99': [q(v, .5), q(v, .9), q(v, .99)].join(' · '), 'pico de cada jugador (m/s)': q(picos, .5),
    '% del tiempo a más de 6 m/s': +(100 * sprint / n).toFixed(1), 'arranque p90 (m/s²)': q(ac, .9), 'pelota p50 · p90 · p99 (m/s)': [q(bal, .5), q(bal, .9), q(bal, .99)].join(' · '),
    'golpes a la pelota por minuto': +(golpes.length / M).toFixed(1), 'sale a (p25 · p50 · p75 · p95)': [q(golpes, .25), q(golpes, .5), q(golpes, .75), q(golpes, .95)].join(' · ') };
}
async function jugar(b, { file, seed = 1, n = 6, set = '' }) {
  const pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto('file://' + path.resolve(file || path.join(__dirname, '..', 'director-tecnico.html'))); await pg.waitForTimeout(250);
  const r = await pg.evaluate(({ N, SEED, SET }) => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(SEED * 7919 + 13); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } if (SET) (0, eval)(SET);
    const TS = 107.53 * FM3_TIEMPO; let sem = 0; const oI = window.fmInit; window.fmInit = function () { Math.random = rng(sem); return oI.apply(this, arguments); };
    const raf = window.requestAnimationFrame, T = [], esp = {}, st = {}, R = x => Math.round(x * 100) / 100; let tot = 0, viv = 0;
    for (let m = 0; m < N; m++) {
      try { let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (prensaPend()) prensaResolver(0); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); if (!nx) break; G.week = nx.week; G.day = 7; sem = SEED * 100003 + m * 77;
      let arm = 0; window.requestAnimationFrame = cb => { if (!arm) { arm = 1; cb(performance.now()); arm = 0; } return 0; }; startFullMatch(true); window.requestAnimationFrame = raf; const f = FM; window.matchWeather = 'soleado';
      let t = 0, s = [], par = 0, tip = '';
      const P = (p, i, e) => [R((p.x - f.leftGL) / 26.4), R(p.y / 23.5), !!p.isGK, m + '_' + i + 'ab'[e]], L = (a, e) => a.map((p, i) => [p, i]).filter(z => !z[0]._sentOff).map(z => P(z[0], z[1], e));
      while (FM === f && f.phase !== 'done' && t < 60000) { fmTick(1); t++; tot++;
        if (f.phase !== 'play') { if (s.length) T.push(s); s = []; par++; tip = f.restart && f.restart.type || f.restart && f.restart.kind || f.phase; continue; }
        if (par) { (esp[tip] = esp[tip] || []).push(par / TS); par = 0; } viv++;
        if (t % 6 === 0) s.push({ t: t / TS, bx: R((f.ball.x - f.leftGL) / 26.4), by: R(f.ball.y / 23.5), p: L(f.my, 0).concat(L(f.opp, 1)) }); } if (s.length) T.push(s);
      ['my', 'opp'].forEach(k => ['shots', 'sot', 'corner', 'foul', 'pass'].forEach(z => { st[z] = (st[z] || 0) + (f.stat[k][z] || 0) / N; })); st.goles = (st.goles || 0) + (f.myG + f.oppG) / N;
      try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0';
    } return { T, st, esp, tot: tot / TS / N, viv: viv / tot };
  }, { N: n, SEED: seed, SET: set });
  await pg.close(); r.errs = errs; return r;
}
function deReal(D) {
  for (const g of [1, 2]) {
    const rd = f => fs.readFileSync(path.join(D, 'g' + g + '_' + f), 'utf8').split('\n'), H = rd('RawTrackingData_Home_Team.csv'), A = rd('RawTrackingData_Away_Team.csv');
    const col = L => { const h = L[2].split(','), r = []; h.forEach((x, i) => { if (/^Player/.test(x)) r.push([x, i]); }); return { r, b: h.indexOf('Ball') }; }, cH = col(H), cA = col(A), T = []; let s = [];
    for (let i = 3; i < H.length; i++) { const fr = +H[i].slice(0, 20).split(',')[1]; if (fr % 5 !== 0 && fr % 5 !== 2) continue; const h = H[i].split(','), a = (A[i] || '').split(','); if (h.length < 10 || a.length < 10) continue;
      const t = +h[2], bx = +h[cH.b], by = +h[cH.b + 1]; if (isNaN(bx) || bx < 0 || bx > 1 || by < 0 || by > 1) { if (s.length) T.push(s); s = []; continue; }
      const P = (v, c, k, e) => c.r.map(([n, j]) => [+v[j] * 105, +v[j + 1] * 68, n === k, n + e]).filter(p => !isNaN(p[0])); if (s.length && t - s[s.length - 1].t > 0.5) { T.push(s); s = []; }
      s.push({ t, bx: bx * 105, by: by * 68, p: P(h, cH, 'Player11', 0).concat(P(a, cA, 'Player25', 1)) }); } T.push(s);
    console.log('REAL, partido', g, JSON.stringify(ritmo(T), null, 1));
  }
}
if (require.main === module) (async () => {
  const args = process.argv.slice(2), op = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; })), nu = args.filter(a => !a.startsWith('--'));
  if (op.real) return deReal(op.real);
  const { chromium } = require('playwright'), b = await chromium.launch(), r = await jugar(b, { n: +nu[0] || 6, seed: +nu[1] || 1, set: op.set || '', file: op.file }); await b.close();
  console.log(JSON.stringify(ritmo(r.T), null, 1)); console.log(`partido entero en pantalla: ${Math.round(r.tot)} s · pelota en juego ${(100 * r.viv).toFixed(0)}%`);
  console.log('esperas: ' + Object.entries(r.esp).map(([k, a]) => `${k} ${(a.length / (+nu[0] || 6)).toFixed(1)} × ${q(a, .5)} s`).join(' · '));
  console.log('por partido: ' + Object.entries(r.st).map(([k, v]) => k + ' ' + v.toFixed(1)).join(' · ')); if (r.errs.length) console.log('ERRORES', r.errs.slice(0, 3));
})();
module.exports = { ritmo, jugar };
