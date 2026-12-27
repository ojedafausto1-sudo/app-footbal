// tests/fase153.js — el modo jugable con las teclas de verdad: recuperar, correr,
// rematar, las pelotas paradas y el arquero en tus manos, el cambio automático, el
// duelo aéreo, y el partido que no va en cámara lenta en un equipo flojo.
const path = require('path');
const { chromium } = require('playwright');
const URL = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let v = 0, x = 0;
const chk = (n, c, d) => { c ? v++ : x++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (d !== undefined ? ' — ' + d : '')); };

const PREP = () => {
  const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  Math.random = rng(77); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { }
  G.day = 7; const raf = window.requestAnimationFrame; let a = 0; window.requestAnimationFrame = cb => { if (!a) { a = 1; cb(performance.now()); a = 0; } return 0; }; startFullMatch(false); window.requestAnimationFrame = () => 0;
  try { fmCloseHelp(); } catch (e) { } window.matchWeather = 'soleado'; const f = FM; let n = 0; while (f.phase !== 'play' && n++ < 500) fmTick(1);
  const K = f.keys, off = () => { Object.keys(K).forEach(k => K[k] = 0); f.joyVec = null; };
  const s = () => f.myAttRight ? 1 : -1;
  const limpia = () => { off(); f.minute = 10; f._minT = 0; f.half = 1; f.phase = 'play'; f.restart = null; f._gkHold = f._buf = f._pase109 = f.slide = f._varQ = f._var = f._due142 = f.poss = f._gkPass = f._blanco153 = null; f.slideRec = 0; f.chargeA = f.chargeC = f.xHold = 0; f._auto = false; f._idleT = 0; f._cont130 = 0; f._sw130 = 0; f._bloqA = f._bloqB = f._bloqC = 0;
    [...f.my, ...f.opp].forEach(q => { q._cb = q._rg = q._aer = q._car = null; q._desT = q._tiradoT = q._yc = 0; q._solto = -999; q._recvTick = 0; q._toq109 = null; q._pk = 0; q._pkE = 1; q._pkC = 0; q._qH = 0; q.stam = 95; q.vx = q.vy = 0; }); const b = f.ball; b.air = 0; b.isShot = b._hL = null; b.vx = b.vy = 0; b._quiteDe = null; };
  const lejos = (yo, el) => { f.my.forEach((q, j) => { if (j !== yo && !q.isGK) { q.x = f.VW / 2 + s() * (500 + j * 30); q.y = 100 + j * 130; } }); f.opp.forEach((q, j) => { if (q !== el && !q.isGK) { q.x = f.VW / 2 + s() * (650 + j * 10); q.y = 80 + j * 140; } }); };
  window.T = { f, K, off, s, limpia, lejos };
};

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), errs = [];
  const nueva = async (o = {}) => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); if (!window.__con3d) localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); }); await p.goto(URL); return p; };

  const defensa = async () => { const p = await nueva(); await p.evaluate(PREP); return p.evaluate(() => { const { f, K, off, s, limpia, lejos } = T;
    const quite = modo => { let g = 0, N = 150; for (let i = 0; i < N; i++) { limpia(); const c = f.opp.find(q => !q.isGK && !q._sentOff), me = f.my.findIndex(q => !q.isGK && !q._sentOff), m = f.my[me]; f.ctrl = me; lejos(me, c);
      c.x = f.VW / 2; c.y = f.VH / 2; c.vx = -s() * 1.5; m.x = c.x - s() * 130; m.y = c.y + (i % 5 - 2) * 10; f.ball.x = c.x - s() * 20; f.ball.y = c.y; f._lastTouch = 'opp'; f.possSide = 'opp'; f.poss = c; [c, m].forEach(q => ['pac', 'dri', 'def', 'phy', 'VEL', 'REG', 'DEF', 'FIS'].forEach(k => q.attrs[k] = 74)); c.spd = m.spd = 1.9;
      let mio = 0; for (let t = 0; t < 260 && f.phase === 'play' && mio < 30; t++) { off(); const dx = f.ball.x - m.x, dy = f.ball.y - m.y, d = Math.hypot(dx, dy) || 1; if (modo === 'A') K.z = 1; else f.joyVec = { x: dx / d, y: dy / d, mag: 1 }; f.ctrl = me; f._sw130 = f.ticks + 50; fmTick(1); mio = f.possSide === 'my' ? mio + 1 : 0; }
      if (mio >= 30) g++; } return Math.round(100 * g / N); };
    // el quite que ganás se la saca de verdad
    let queda = 0, gan = 0; for (let i = 0; i < 60; i++) { limpia(); const c = f.opp.find(q => !q.isGK && !q._sentOff), me = f.my.findIndex(q => !q.isGK && !q._sentOff), m = f.my[me]; f.ctrl = me; lejos(me, c); c.x = f.VW / 2; c.y = f.VH / 2; m.x = c.x - s() * 44; m.y = c.y; f.ball.x = c.x - s() * 18; f.ball.y = c.y; f._lastTouch = 'opp'; for (let t = 0; t < 6; t++) { f._sw130 = f.ticks + 50; fmTick(1); } if (f.phase !== 'play') continue; f.poss = c; f._due142 = c; if (!fmQuite130(f, m, c)) continue; gan++; for (let t = 0; t < 10; t++) { f.ctrl = me; f._sw130 = f.ticks + 50; fmTick(1); } if (f._lastTouch === 'my') queda++; }
    return { A: quite('A'), corre: quite('corre'), gan, queda }; }); };

  const ataque = async () => { const p = await nueva(); await p.evaluate(PREP); return p.evaluate(() => { const { f, K, off, s, limpia, lejos } = T, o = {};
    const punta = (sp, joy) => { limpia(); const me = f.my.findIndex(q => !q.isGK && !q._sentOff), m = f.my[me]; f.opp.forEach((q, j) => { q.y = 60 + j * 30; q.x = f.VW / 2 - s() * 800; }); m.x = f.VW / 2 - s() * 600; m.y = 1200; let V = 0; for (let t = 0; t < 200; t++) { off(); if (joy) f.joyVec = { x: s(), y: 0, mag: joy }; else { K.rt = s() > 0 ? 1 : 0; K.lf = s() > 0 ? 0 : 1; K.sprint = sp; } f.ctrl = me; f.ball.x = m.x; f.ball.y = 200; f.ball.vx = f.ball.vy = 0; f._pase109 = { i: me, hasta: f.ticks + 99 }; f._lastTouch = 'my'; const x0 = m.x; fmTick(1); V = Math.max(V, Math.abs(m.x - x0)); } return V * 59.1 / 26.4; };
    o.trote = punta(0); o.pique = punta(1); o.borde = punta(0, 1); { const m = f.my[f.ctrl]; o.aire = m._pkE; }
    for (const D of [12, 34]) { let pat = 0, lle = 0, gol = 0; const N = 40; for (let i = 0; i < N; i++) { limpia(); const me = f.my.reduce((z, q, k) => !q.isGK && !q._sentOff && (z < 0 || at142(q, 'sho') > at142(f.my[z], 'sho')) ? k : z, -1) /* el que mejor le pega: con el primero de la lista pateaba un lateral */, m = f.my[me], gx = f.myAttRight ? f.rightGL : f.leftGL; f.ctrl = me; f.my.forEach((q, j) => { if (j !== me && !q.isGK) { q.x = f.VW / 2 - s() * 400; q.y = 100 + j * 130; } }); f.opp.forEach((q, j) => { if (!q.isGK) { q.x = f.VW / 2 - s() * 500; q.y = 80 + j * 140; } else { q.x = gx - s() * 30; q.y = f.VH / 2; } }); const gk = f.opp.find(q => q.isGK);
      m.x = gx - s() * D * 26.4; m.y = f.VH / 2 + (i % 7 - 3) * 30; m.vx = s() * 1.5; f.ball.x = m.x + s() * 22; f.ball.y = m.y; f._lastTouch = 'my'; f.poss = m; f.possSide = 'my'; const g0 = f.myG, sh0 = f.stat.my.shots; let ll = 0;
      for (let t = 0; t < 260 && f.phase === 'play'; t++) { off(); f.joyVec = { x: s(), y: 0, mag: 1 }; if (t > 3 && t < 22) K.z = 1; fmTick(1); if (!ll && f.stat.my.shots > sh0 && Math.abs(f.ball.x - gx) < 110) { ll = 1; lle++; } } if (f.stat.my.shots > sh0) pat++; if (f.myG > g0) gol++; } o['r' + D] = { pat, lle, gol }; }
    { let ll = 0; for (let i = 0; i < 20; i++) { limpia(); const me = f.my.findIndex(q => !q.isGK && !q._sentOff), m = f.my[me], gx = f.myAttRight ? f.rightGL : f.leftGL, sh0 = f.stat.my.shots; f.ctrl = me; lejos(me, null); f.opp.forEach(q => { q.x = f.VW / 2 - s() * 700; q.y = q.isGK ? 60 : q.y; }); f.my.forEach((q, j) => { if (j !== me) q.x = f.VW / 2 - s() * 500; }); m.x = gx - s() * 33 * 26.4; m.y = 800; f.ball.x = m.x + s() * 22; f.ball.y = 800; f._lastTouch = 'my'; f.poss = m; f.possSide = 'my'; let ok = 0; for (let t = 0; t < 240 && f.phase === 'play'; t++) { off(); if (t > 3 && t < 22) K.z = 1; const x0 = f.ball.x; fmTick(1); if (f.stat.my.shots > sh0 && Math.abs(x0 - gx) < 40) ok = 1; } if (ok || f.phase !== 'play') ll++; } o.lle = ll; }
    // corriendo a fondo, con la pelota un metro adelante, el remate no se cancela
    { let ok = 0; for (let i = 0; i < 20; i++) { limpia(); const me = f.my.findIndex(q => !q.isGK && !q._sentOff), m = f.my[me], sh0 = f.stat.my.shots; f.ctrl = me; lejos(me, null); m.x = f.VW / 2 + s() * 300; m.y = f.VH / 2; m.vx = s() * 2.4; f.opp.forEach(q => { if (!q.isGK) q.x = f.VW / 2 - s() * 700; }); f.ball.x = m.x + s() * 62; f.ball.y = m.y; f.ball.vx = s() * 2.2; f._lastTouch = 'my'; m._toq109 = f.ticks; for (let t = 0; t < 90 && f.phase === 'play'; t++) { off(); f.joyVec = { x: s(), y: 0, mag: 1 }; if (t < 8) K.z = 1; f._sw130 = f.ticks + 50; fmTick(1); } if (f.stat.my.shots > sh0) ok++; } o.adelantada = ok; }
    // cambio automático: el rival la lleva hacia el otro lado y agarrás al que mejor llega
    { limpia(); const c = f.opp.find(q => !q.isGK && !q._sentOff); const L = f.my.map((q, i) => i).filter(i => !f.my[i].isGK && !f.my[i]._sentOff); lejos(-1, c); c.x = f.VW / 2; c.y = 800; f.ball.x = c.x - s() * 18; f.ball.y = 800; f._lastTouch = f.possSide = 'opp'; f.poss = c; f._swT = -99; f.ctrl = L[0]; f.my[L[0]].x = c.x + s() * 600; f.my[L[1]].x = c.x - s() * 170; f.my[L[1]].y = 800; f.my[L[2]].x = c.x + s() * 130; f.my[L[2]].y = 800; let q = -1; for (let t = 0; t < 12 && q < 0; t++) { fmTick(1); if (f.ctrl !== L[0]) q = f.ctrl; } o.cambio = q === L[1] ? 'el que está entre el rival y el arco' : 'otro (' + [L.indexOf(q)] + ')'; }
    return o; }); };

  const paradas = async () => { const p = await nueva(); await p.evaluate(PREP); return p.evaluate(() => { const { f, K, off, s, limpia } = T, o = {};
    const caso = (tipo, x, y, btn, dir) => { limpia(); f._auto = true; f._idleT = 200;      // estabas mirando: el piloto venía prendido
      f.ball.x = Math.max(f.leftGL, Math.min(f.rightGL, x)); f.ball.y = y; f._lastTouch = 'opp'; fmSetRestart(tipo, 'my', x, y, ''); const autoYa = f._auto; let t = 0, listo = -1, sola = false;
      for (; t < 420 && f.phase === 'restart'; t++) { off(); if (dir) f.joyVec = { x: dir[0] * s(), y: dir[1], mag: 0.8 }; fmTick(1); const r = f.restart; if (r && r._h0 !== undefined && listo < 0) listo = t; if (listo >= 0 && t - listo > 100) break; }
      if (f.phase !== 'restart') sola = true; const r0 = f.restart, bl = f._blanco153 && { x: f._blanco153.x, y: f._blanco153.y, i: f._blanco153.i };
      const n = btn === 'z' ? 26 : 3; for (let i = 0; i < n && f.phase === 'restart'; i++) { off(); if (dir) f.joyVec = { x: dir[0] * s(), y: dir[1], mag: 0.8 }; K[btn] = 1; fmTick(1); } let e = 0; while (f.phase === 'restart' && e++ < 90) { off(); fmTick(1); }
      const b = f.ball; return { auto: autoYa, espera: listo, sola, salio: f.phase === 'play', v: +Math.hypot(b.vx, b.vy).toFixed(1), aire: Math.round(b.air), haciaX: Math.sign(b.vx) * s(), ctrl: f.ctrl, bl, r: !!r0 }; };
    const gx = f.myAttRight ? f.rightGL : f.leftGL, own = f.myAttRight ? f.leftGL : f.rightGL;
    o.lateral = caso('throw', f.VW / 2, 8, 'x', [0.6, 0.8]);
    o.cornerA = caso('corner', gx, 12, 'z', [-0.3, 0.6]); o.cornerB = caso('corner', gx, 12, 'x');
    o.arcoB = caso('goalkick', own + s() * 130, f.VH / 2, 'x', [0.8, -0.6]); o.arcoA = caso('goalkick', own + s() * 130, f.VH / 2, 'z', [1, 0]);
    o.tlLejos = caso('freekick', f.VW / 2 - s() * 300, 800, 'z', [1, 0]); o.tlCostado = caso('freekick', gx - s() * 700, 200, 'z');
    // nadie toca nada: a los dos segundos y pico la juega la IA
    { limpia(); f._auto = true; f._idleT = 900; f.ball.x = gx; f.ball.y = 12; fmSetRestart('corner', 'my', gx, 12, ''); let t = 0; while (f.phase === 'restart' && t++ < 900) { off(); fmTick(1); } o.solo = t; }
    // el arquero
    const arq = (btn, dir) => { limpia(); f._auto = true; f._idleT = 200; const g = f.my.find(q => q.isGK); g.x = own + s() * 60; g.y = 800; f.ball.x = g.x + s() * 15; f.ball.y = 800; f.ball.vx = f.ball.vy = 0; f._lastTouch = 'my'; f.opp.forEach((q, j) => { if (!q.isGK) { q.x = f.VW / 2 + s() * 200; q.y = 100 + j * 130; } }); f._gkHold = { gk: g, until: f.ticks + 100, t0: f.ticks, pausa: 34 }; const x0 = g.x;
      for (let t = 0; t < 130; t++) { off(); f.joyVec = { x: dir[0] * s(), y: dir[1], mag: 0.8 }; fmTick(1); } const tiene = !!f._gkHold && f.my[f.ctrl] === g, camino = Math.abs(g.x - x0) + Math.abs(g.y - 800); for (let i = 0; i < (btn === 'z' ? 30 : 3); i++) { off(); f.joyVec = { x: dir[0] * s(), y: dir[1], mag: 0.8 }; K[btn] = 1; fmTick(1); if (!f._gkHold) break; } off(); if (f._gkHold) fmTick(1); return { tiene, camino: Math.round(camino), salio: !f._gkHold, v: +Math.hypot(f.ball.vx, f.ball.vy).toFixed(1), aire: Math.round(f.ball.air), ctrl: f.my[f.ctrl] !== g }; };
    o.arqB = arq('x', [0.7, 0.7]); o.arqA = arq('z', [1, 0]); return o; }); };

  const aire = async () => { const p = await nueva(); await p.evaluate(PREP); return p.evaluate(() => { const { f, limpia } = T; limpia(); f.watch = true; let sal = 0, toca = 0, cur = 0; const vis = new Map(); let a0 = 0;
      for (let t = 0; t < 40000; t++) { a0 = f.ball.air; const v0 = Math.hypot(f.ball.vx, f.ball.vy); fmTick(1); if (f.minute > 80) f.minute = 10; if (f.phase !== 'play') { if (cur) { toca++; cur = 0; } continue; }
        const J = [...f.my, ...f.opp].filter(q => q._saT && vis.get(q) !== q._saT); if (J.length) { if (!cur) sal++; J.forEach(q => vis.set(q, q._saT)); cur = 1; }
        // la tocó alguien si el vuelo se cortó o cambió de golpe; si llegó sola al piso, saltaron al aire
        if (cur && (a0 > 3 && f.ball.air < a0 - 2 || f.ball.air > a0 || Math.abs(Math.hypot(f.ball.vx, f.ball.vy) - v0) > 0.6)) { toca++; cur = 0; } else if (cur && f.ball.air <= 1) cur = 0; }
      return { sal, cab: toca }; }); };

  const duelo = async () => { const p = await nueva(); await p.evaluate(PREP); return p.evaluate(() => { const { f, off, s, limpia, lejos } = T; let mia = 0, disp = 0, salto = 0, dos = 0; const N = 60;
      for (let i = 0; i < N; i++) { limpia(); const c = f.opp.find(q => !q.isGK && !q._sentOff), me = f.my.findIndex(q => !q.isGK && !q._sentOff), m = f.my[me]; f.ctrl = me; lejos(me, c); const X = f.VW / 2 - s() * 100, Y = 800; [c, m].forEach(q => { ['phy', 'def', 'sho', 'pac', 'rat'].forEach(k => q.attrs[k] = 74); q.rat = 74; q.alt = 182; q.spd = 1.9; });
        const a = i * 1.7; m.x = X + Math.cos(a) * 95; m.y = Y + Math.sin(a) * 95; c.x = X - Math.cos(a) * 95; c.y = Y - Math.sin(a) * 95; f.ball.x = X + s() * 62 * 6; f.ball.y = Y; f.ball.vx = -s() * 6; f.ball.vy = 0; f.ball.air = 62 + 8; f.ball._air0 = 70; f._lastTouch = 'opp'; f._swT = f.ticks + 200;
        const h0 = f._aer146 ? f._aer146.my + f._aer146.opp : 0, m0 = f._aer146 ? f._aer146.my : 0; let hP = null, k0 = 0, kc = 0; for (let t = 0; t < 85 && f.phase === 'play'; t++) { if (b0()) { const h = fmAlturaPelota(f); if (hP != null && hP > 1.4) salto = Math.max(salto, hP - h); hP = h; } if (c._toqK === TOQ106.cabeza && c._toqT !== k0) { if (k0 && c._toqT - k0 < 40) kc++; k0 = c._toqT; } off(); f.ctrl = me; f._sw130 = f.ticks + 50; f._auto = false; f._idleT = 0; fmTick(1); }
        const A = f._aer146 || { my: 0, opp: 0 }; if (A.my + A.opp > h0) disp++; if (A.my > m0) mia++; if (kc) dos++; } return { N, disp, mia, salto: +salto.toFixed(2), dos }; function b0() { return f.ball.air > 3 && !f._gkHold; } }); };

  const lento = async () => { const p = await nueva({ viewport: { width: 1920, height: 950 } }); await p.evaluate(() => { localStorage.removeItem('dt_fm3d'); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } G.day = 7; startFullMatch(true); }); await p.waitForTimeout(9000);
    return p.evaluate(() => new Promise(ok => { let n = 0, c = 0; const t0 = performance.now(), o = fmTick, r3 = fm3DFrame; window.fmTick = function () { n++; return o.apply(this, arguments); }; window.fm3DFrame = function () { c++; return r3.apply(this, arguments); }; setTimeout(() => { const s = (performance.now() - t0) / 1000; ok({ ritmo: n / s / (107.53 * FM3_TIEMPO), fps: c / s, lite: _FM3.lite, guardada: localStorage.getItem('dt_3dq') }); }, 7000); })); };

  const [D, A, P, H, U] = await Promise.all([defensa(), ataque(), paradas(), aire(), duelo()]);
  chk('el quite que ganás le saca la pelota de verdad', D.gan > 15 && D.queda >= D.gan * 0.9, D.queda + ' de ' + D.gan);
  chk('manteniendo A la recuperás la mayoría de las veces (antes 43%)', D.A >= 55, D.A + '%');
  chk('y corriéndole al rival también (antes 23%)', D.corre >= 34, D.corre + '%');
  chk('Shift y el borde del stick son un pique: un tercio más rápido', A.pique > A.trote * 1.22 && A.borde > A.trote * 1.22, [A.trote, A.pique, A.borde].map(z => z.toFixed(1)).join(' · ') + ' m/s');
  chk('el pique se gasta', A.aire < 0.75, A.aire.toFixed(2));
  chk('el remate sale siempre y de 30 metros LLEGA (antes, ninguno)', A.r12.pat === 40 && A.r34.pat >= 38 && A.lle >= 18, A.lle + ' de 20 (sin arquero)');
  chk('pero de lejos no es gol fácil', A.r34.gol <= 10 && A.r12.gol >= 8, A.r12.gol + ' de cerca · ' + A.r34.gol + ' de lejos, de 40');
  chk('con la pelota un metro adelante el remate no se cancela', A.adelantada >= 17, A.adelantada + ' de 20');
  chk('el cambio automático elige al que mejor llega', /entre/.test(A.cambio), A.cambio);
  const T = P, ok = z => !z.auto && z.espera >= 0 && !z.sola && z.salio && z.v > 2;
  chk('lateral: te espera aunque vinieras sin tocar, y sale con tu botón', ok(T.lateral), JSON.stringify(T.lateral));
  chk('córner: movés el blanco y mandás el centro', ok(T.cornerA) && T.cornerA.aire > 20 && T.cornerA.bl && T.cornerA.bl.x != null, JSON.stringify(T.cornerA));
  chk('córner en corto', ok(T.cornerB) && T.cornerB.aire < 5, JSON.stringify(T.cornerB));
  chk('saque de arco: corto o largo, lo decidís vos', ok(T.arcoB) && ok(T.arcoA) && T.arcoB.aire < 5 && T.arcoA.aire > 40, T.arcoB.aire + ' / ' + T.arcoA.aire);
  chk('tiro libre lejano y de costado, también', ok(T.tlLejos) && ok(T.tlCostado) && T.tlCostado.aire > 10, T.tlLejos.aire + ' / ' + T.tlCostado.aire);
  chk('si no tocás nada, a los pocos segundos la juega la IA', T.solo > 150 && T.solo < 700, T.solo + ' ticks');
  chk('tu arquero con la pelota: caminás y la jugás corta', T.arqB.tiene && T.arqB.camino > 30 && T.arqB.salio && T.arqB.v > 2 && T.arqB.aire < 5 && T.arqB.ctrl, JSON.stringify(T.arqB));
  chk('o la mandás larga', T.arqA.tiene && T.arqA.salio && T.arqA.aire > 40, JSON.stringify(T.arqA));
  chk('el que salta, la toca', H.sal >= 8 && H.cab >= H.sal * 0.72 /* son 15-20 saltos: 13 de 16 y 15 de 18 con el mismo código */, H.cab + ' de ' + H.sal + ' saltos');
  chk('tu jugador va a buscar la pelota alta, la pelea y gana la mitad (antes ni saltaba)', U.disp >= 48 && U.mia >= U.disp * 0.3, 'disputa ' + U.disp + ' de ' + U.N + ' · gana ' + U.mia);
  chk('la pelota cabeceada sale de la cabeza, no del pasto, y nadie salta dos veces', U.salto < 0.6 && U.dos === 0, 'mayor caída en un cuadro ' + U.salto + ' m · saltos dobles ' + U.dos);
  const L = await lento();
  chk('sin placa y en Full HD el partido va a su velocidad (antes, a un quinto)', L.ritmo > 0.88 && L.ritmo < 1.12, 'ritmo ×' + L.ritmo.toFixed(2) + ' · ' + L.fps.toFixed(1) + ' cuadros/s');
  chk('y la calidad que le anduvo queda guardada', L.lite === 1 && /"lite":1/.test(L.guardada || ''), L.guardada);
  chk('0 errores de página', !errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(x ? `❌ ${v} en verde · ${x} en rojo` : `✅ ${v} en verde · 0 en rojo`); process.exit(x ? 1 : 0);
})();
