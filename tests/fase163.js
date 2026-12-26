// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 163: la pelota pesa (pica, dobla, gira) y el arquero se
// tira, la agarra con las manos, cae y se levanta
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase163.js
//
// Es dibujo: el partido tiene que ser el mismo con la fase apagada.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..'), F = 'file://' + path.resolve(RAIZ, 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];
  const abre = async (o = {}) => {
    const p = await b.newPage({ viewport: { width: o.w || 640, height: o.h || 360 } });
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    if (o.sin) await p.route('**/mov3d.js', r => r.abort());
    await p.addInitScript(() => { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_cine', '0'); localStorage.setItem('dt_fm3dcamW', 'dls'); });
    await p.goto(F);
    await p.evaluate(({ set }) => {
      const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
      window._rng = rng; Math.random = rng(77); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played && x.home === G.teamName); G.week = nx.week; G.day = 7;
      window.fmHora143 = () => 'tarde'; window.weatherPick = () => { window.matchWeather = 'soleado'; return 'soleado'; }; if (set) (0, eval)(set);
      const oI = window.fmInit; window.fmInit = function () { Math.random = rng(4242); return oI.apply(this, arguments); };
      window.requestAnimationFrame = cb => { if (!window._arm) { window._arm = 1; cb(performance.now()); window._arm = 0; } return 0; };
      startFullMatch(true);
    }, o);
    await p.waitForFunction(() => _FM3.on && _FM3.J, null, { timeout: 20000, polling: 150 });
    await p.evaluate(() => {
      window._loop = fmLoop; window.fmLoop = () => { }; window._now = performance.now.bind(performance); window._T = 50000; performance.now = () => _T;
      window.avanza = n => { for (let i = 0; i < n; i++) fmTick(1); };
      // un cuadro de 1/60 s con el partido corriendo; sin `dib` sólo se mueven los cuerpos
      const D = fm3DFrame; window.cuadro = dib => { window.fm3DFrame = dib ? D : () => _FM3.J.sync(); _T += 1000 / 60; _FM3.gaps = []; _FM3.prev = 0; window._loop(_T); };
      Math.random = _rng(900); avanza(2500); Math.random = _rng(5151); FM.lastTs = _T;
    });
    return p;
  };
  // la pelota sola en la cancha: nadie la toca
  const suelta = `window.solo = () => { const f = FM; let k = 0; while ((f.phase !== 'play' || f._gkHold) && k++ < 6000) fmTick(1); window._ai = window.fmAI; window._bb = window.fmBodyBall; window._ca = window.fm142Carreras; window.fmAI = () => {}; window.fmBodyBall = () => false;
      f.my.concat(f.opp).forEach((q, i) => { q.x = f.leftGL + 60 + (i % 11) * 20; q.y = i < 11 ? 60 : f.VH - 60; q.vx = q.vy = 0; q._dvT0 = 0; q._slideT = 0; }); f.poss = null; f._due142 = null; f._cb = null; f._gkHold = null; f._offPend = null; };`;

  console.log('\n═══ LA PELOTA ═══');
  const p = await abre(); await p.evaluate(suelta);
  const B = await p.evaluate(() => {
    solo(); const f = FM, b = f.ball, o = {}, K = (f.GM || 86) / 3.66;
    const tira = (cl, air, v, n) => { window.matchWeather = cl; b.x = f.leftGL + 900; b.y = f.VH / 2; b.vx = b.vy = 0; b.air = 0; b._hL = null; b.isShot = null; b._hB = 0; b._bote = null; b._d3 = null; for (let i = 0; i < 8; i++) fm163Bola(f); const H = [], Q = f.my[5]; Q.x = b.x; Q.y = b.y; b.vx = v; b.air = air; b._air0 = air; f._pt163 = Q; for (let i = 0; i < n; i++) { f.ticks++; fmBall(1); if (b.air > 0) { } fm163Bola(f); H.push(b._d3.h); } return H; };
    const piques = H => { const P = []; let max = 0, cae = false; for (let i = 1; i < H.length; i++) { if (H[i] < 0.012 && H[i - 1] >= 0.012) { P.push(+max.toFixed(2)); max = 0; } max = Math.max(max, H[i]); } return P; };
    const S = tira('soleado', 90, 3.2, 420), L = tira('barro', 90, 3.2, 420); o.sol = piques(S); o.barro = piques(L); o.salto = 0; for (let i = 1; i < S.length; i++) o.salto = Math.max(o.salto, Math.abs(S[i] - S[i - 1])); o.fin = S[S.length - 1];
    window.matchWeather = 'soleado';
    // un pase largo: dobla en el aire y termina donde dice el motor
    const recto = []; b._d3 = null; b.x = f.leftGL + 700; b.y = f.VH / 2; b.vx = b.vy = 0; b.air = 0; for (let i = 0; i < 6; i++) fm163Bola(f); const Q = f.my[6]; Q.x = b.x; Q.y = b.y; b.vx = 5.5; b.air = 100; b._air0 = 100; f._pt163 = Q; for (let i = 0; i < 150; i++) { f.ticks++; fmBall(1); fm163Bola(f); recto.push(Math.hypot(b._d3.x - b.x, b._d3.y - b.y) / K); } o.panza = Math.max(...recto.slice(10, 90)); o.llega = recto[125]; o.giro = Math.hypot(...b._d3.w);
    return o;
  });
  chk('cae de un pelotazo y pica, cada vez menos', B.sol.length >= 3 && B.sol[1] < B.sol[0] * 0.5 && B.sol[2] < B.sol[1] && B.sol[1] > 0.2, B.sol.slice(0, 5).join(' · ') + ' m');
  chk('en el barro casi no pica', (B.barro[1] || 0) < B.sol[1] * 0.45, 'segundo salto ' + (B.barro[1] || 0) + ' m, con sol ' + B.sol[1]);
  chk('y se queda quieta en el pasto, sin saltos', B.fin < 0.01 && B.salto < 0.2, 'mayor cambio por tick ' + B.salto.toFixed(3) + ' m');
  chk('el pelotazo dobla en el aire y cae donde dice el motor', B.panza > 0.1 && B.panza < 1.3 && B.llega < 0.12, 'panza ' + B.panza.toFixed(2) + ' m, al caer ' + B.llega.toFixed(2));
  await p.close();

  console.log('\n═══ EL ARQUERO ═══');
  const g = await abre();
  const tiro = (s) => g.evaluate(async s => {
    const f = FM; let k = 0; while ((f.phase !== 'play' || f._gkHold) && k++ < 8000) fmTick(1);
    const K = (f.GM || 86) / 3.66, a = f.opp.find(q => q.isGK), izq = a.x < f.VW / 2, gx = izq ? f.leftGL : f.rightGL, d = izq ? 1 : -1, b = f.ball; window._ai = window._ai || window.fmAI; window._bb = window._bb || window.fmBodyBall;
    f.my.concat(f.opp).forEach((q, i) => { if (q !== a) { q.x = gx + d * (1100 + (i % 6) * 60); q.y = 200 + i * 55; q.vx = q.vy = 0; } q._dvT0 = 0; q._toqK = 0; q._slideT = q._tiradoT = q._diveT = 0; q._fu154 = 0; });
    a.x = gx + d * 1.6 * K; a.y = f.VH / 2; a.vx = a.vy = 0; const t = f.my.find(q => !q.isGK); t.x = gx + d * (s.D * K + 18); t.y = f.VH / 2 + 40; t.vx = t.vy = 0; b.x = gx + d * s.D * K; b.y = f.VH / 2 + 40; b.vx = b.vy = 0; b.air = 0; b._hB = 0; b._bote = null; b._hL = null; f._gkHold = f._gkPass = f._offPend = f._cb = null; f.poss = t;
    window.fmAI = function (q) { if (q !== a) return; return window._ai.apply(this, arguments); };
    window.fmBodyBall = function (q, b, team) { if (q !== a || !b.isShot) return window._bb(q, b, team); const R = Math.random, dice = window.fmSay; window.fmSay = () => { }; let n = 0; const S = { atrapa: [0, 0], rechaza: [0, .99, .99], gol: [.9999] }[s.r]; Math.random = () => { const v = S[n++]; return v === undefined ? R() : v; }; try { return window._bb(q, b, team); } finally { Math.random = R; window.fmSay = dice; } };
    const J = _FM3.J, j = J.jugs[f.my.length + f.opp.indexOf(a)], V = new THREE.Vector3(), W = new THREE.Vector3(), P = q => j.B[q].getWorldPosition(new THREE.Vector3()), manos = Object.keys(j.B).filter(q => /^(mano|muneca|ante)/i.test(q));
    for (let i = 0; i < 3; i++) cuadro(false);
    const yT = f.VH / 2 + s.y * K, dx = gx - b.x, dy = yT - b.y, L = Math.hypot(dx, dy); b.vx = dx / L * s.v; b.vy = dy / L * s.v; b.isShot = 'my'; f._lastTouch = 'my'; f._fmScorer = t; t._solto = f.ticks; f._due142 = null; f.poss = null; fmPatea(t); fmRemateAlto(f, 'my', s.h);
    const o = { mano: 9, aire: 0, piso: 9, pie: 0, pecho: 9, salto: 0, saltoB: 0, k: 0, huesos: manos.length }; let u = null, ub = null, t0 = 0;
    for (let i = 0; i < 260; i++) { cuadro(false); if (f.phase !== 'play') break; j.raiz.updateMatrixWorld(true); const c = P('pecho'), pv = P('pelvis'), bo = J.pel.position; if (u) o.salto = Math.max(o.salto, c.distanceTo(u)); if (ub) o.saltoB = Math.max(o.saltoB, Math.abs(bo.y - ub.y)); u = c; ub = bo.clone();
      if (a._dvR) { o.k = a._dvR; if (!t0) t0 = i; } manos.forEach(q => { o.mano = Math.min(o.mano, P(q).distanceTo(bo)); }); o.aire = Math.max(o.aire, Math.min(...['pi', 'pd'].map(q => V.setFromMatrixPosition(j[q].pie.matrixWorld).y))); if (t0) { o.piso = Math.min(o.piso, c.y); if (f._gkHold) o.hold = (o.hold || 0) + 1; if (o.k === 1 && i > t0 + 30 && i < t0 + 70) o.pecho = Math.min(o.pecho, c.distanceTo(bo)); } o.pie = c.y; }
    window.fmAI = window._ai; window.fmBodyBall = window._bb; return o;
  }, s);
  const A1 = await tiro({ D: 18, y: 2.9, h: 1.9, v: 7.2, r: 'atrapa' }), A2 = await tiro({ D: 17, y: 0.2, h: 1.1, v: 6.6, r: 'atrapa' }), A3 = await tiro({ D: 16, y: -2.9, h: 0.3, v: 7.4, r: 'rechaza' });
  chk('al ángulo: vuela y las manos llegan a la pelota', A1.huesos > 0 && A1.mano < 0.3 && A1.aire > 0.15, 'manos a ' + A1.mano.toFixed(2) + ' m, pies a ' + A1.aire.toFixed(2) + ' m del piso');
  chk('cae al piso, se la guarda contra el pecho y se levanta', A1.piso < 0.65 && A1.pecho < 0.45 && A1.pie > 1.05, A1.hold + ' cuadros en las manos, pecho a ' + A1.piso.toFixed(2) + ' m, pelota a ' + A1.pecho.toFixed(2) + ', termina a ' + A1.pie.toFixed(2));
  chk('al cuerpo: no se tira, la agarra parado', A2.piso > 0.75 && A2.mano < 0.35 && A2.pie > 1.05, 'pecho nunca abajo de ' + A2.piso.toFixed(2) + ' m');
  chk('abajo al otro palo: la saca con la mano', A3.mano < 0.35 && A3.piso < 0.65, 'manos a ' + A3.mano.toFixed(2) + ' m');
  chk('en ninguna se teletransporta', Math.max(A1.salto, A2.salto, A3.salto) < 0.35, 'mayor paso del cuerpo ' + Math.max(A1.salto, A2.salto, A3.salto).toFixed(2) + ' m en 1/60 s');
  await g.close();

  console.log('\n═══ EL PARTIDO NO SE ENTERA ═══');
  const corre = async set => { const q = await abre({ set }); const r = await q.evaluate(() => { const h = []; let H = 2166136261, az = 0; for (let i = 0; i < 9000; i++) { fmTick(1); if (i % 60 === 0) { const R = Math.random; Math.random = () => { az++; return R(); }; _FM3.J.sync(); Math.random = R; } const f = FM; if (!f) break; const v = f.ball.x + f.ball.y * 3 + f.my.reduce((a, x) => a + x.x + x.y * 7, 0) + f.opp.reduce((a, x) => a + x.x + x.y * 7, 0); H = Math.imul(H ^ Math.round(v * 100), 16777619); } return { H, az, sc: JSON.stringify(FM.sc) }; }); await q.close(); return r; };
  const [X, Y] = [await corre('{ const o = fmBodyBall; window.fmBodyBall = function () { const r = o.apply(this, arguments); if (FM && FM._gkHold) FM._gkHold.vuela = 0; return r; }; }'), await corre('FM163.on=false')];
  chk('mismo partido con la fase apagada, 9.000 pasos', X.H === Y.H && X.sc === Y.sc, X.sc + ' · ' + X.H);
  chk('0 Math.random al dibujar', X.az === 0 && Y.az === 0);

  chk('0 errores de página', !errs.length, errs.slice(0, 2).join(' | '));
  console.log(`\n${fail ? '❌' : '✅'} ${ok} en verde · ${fail} en rojo`);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
