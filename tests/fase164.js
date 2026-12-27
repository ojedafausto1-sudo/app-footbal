// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 164: regates por arriba, el que queda sentado, festejos
// propios, la repetición en tres cámaras, el primer plano del que la erró,
// la guía de tu tiro libre y los tiros libres que pasan la barrera
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase164.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];
  const abre = async (o = {}) => {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } });
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.addInitScript(o => { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_cine', '1'); if (o.d2) localStorage.setItem('dt_fm3d', '0'); }, o);
    await p.goto(F);
    await p.evaluate(({ jugar }) => {
      window._rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
      Math.random = _rng(77); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played && x.home === G.teamName); G.week = nx.week; G.day = 7;
      window.weatherPick = () => { window.matchWeather = 'soleado'; return 'soleado'; };
      const oI = window.fmInit; window.fmInit = function () { Math.random = _rng(4242); return oI.apply(this, arguments); };
      window.requestAnimationFrame = cb => { if (!window._arm) { window._arm = 1; cb(performance.now()); window._arm = 0; } return 0; };
      startFullMatch(!jugar); if (jugar) try { fmCloseHelp(); } catch (e) { }
    }, o);
    if (!o.d2) await p.waitForFunction(() => _FM3.on && _FM3.J, null, { timeout: 60000, polling: 150 });
    await p.evaluate(() => {
      window._loop = fmLoop; window.fmLoop = () => { }; window._T = 50000; performance.now = () => _T;
      window.cuadro = () => { _T += 1000 / 30; _FM3.gaps = []; _FM3.prev = 0; window._loop(_T); };
      for (let i = 0; i < 8; i++) { cuadro(); if (FM._intro143) FM._intro143.t = 99; }
      let k = 0; while (FM.phase !== 'play' && k++ < 1500) fmTick(1); FM.lastTs = _T; FM.acc = 0;
      // cuenta los dados que tira el DIBUJO (lo que se llama con la cancha quieta)
      window.dados = fn => { const R = Math.random; let n = 0; Math.random = () => { n++; return R(); }; try { fn(); } finally { Math.random = R; } return n; };
    });
    return p;
  };

  console.log('\n═══ LOS REGATES ═══');
  const p = await abre();
  const R = await p.evaluate(() => {
    const f = FM, b = f.ball, K = fmPxM, o = {}; let k = 0; while ((f.phase !== 'play' || f._gkHold) && k++ < 6000) fmTick(1);
    o.nuevos = ['elastica', 'sombrero', 'lambreta'].every(k => RG142[k]);
    // uno contra uno en el medio, el resto lejos y quieto
    const t = f.my.find(q => !q.isGK), d = f.opp.find(q => !q.isGK), s = f.myAttRight ? 1 : -1, ai = window.fmAI; window.fmAI = function (q) { if (q !== t && q !== d) return; return ai.apply(this, arguments); };
    f.my.concat(f.opp).forEach((q, i) => { if (q === t || q === d) return; q.x = f.VW / 2 - s * (900 + i * 8); q.y = 80 + i * 60; q.vx = q.vy = 0; });
    const pone = () => { t.x = f.VW / 2; t.y = f.VH / 2; t.vx = s * 1.6; t.vy = 0; d.x = t.x + s * 62; d.y = t.y + 6; d.vx = d.vy = 0; b.x = t.x + s * 14; b.y = t.y; b.vx = s; b.vy = 0; b.air = 0; b.isShot = null; f.poss = t; f.possSide = 'my'; f._lastTouch = 'my'; f._gkHold = f._offPend = null; t._desT = d._desT = 0; t._cb = t._rg = null; t._v164 = null; d._fu154 = 0; f.phase = 'play'; };
    const C = { dirF: s, tgx: s > 0 ? f.rightGL : f.leftGL, rivals: f.opp }; pone(); o.lugar = fm164Lugar(t, f, d, C); d.y = t.y + 80; o.sinRival = fm164Lugar(t, f, d, C); pone(); const z = f.opp.filter(q => q !== d && !q.isGK)[0], zx = z.x, zy = z.y; z.x = t.x + s * FM164.D * K; z.y = t.y; o.tapado = fm164Lugar(t, f, d, C); z.x = zx; z.y = zy;
    let ganada = 0; o.alto = 9; for (let n = 0; n < 12; n++) { Math.random = _rng(300 + n); pone(); d._desT = FM142.desb; d._fu154 = f.ticks + FM154.fuera; fm164Alto(t, f, 'my', { k: 'sombrero', s: 1, d }, C); let la = 0; for (let i = 0; i < 90; i++) { fmTick(1); if (Math.abs(b.x - d.x) < 8 && b.air > 0 && i < 40) o.alto = Math.min(o.alto, fmAlturaPelota(f)); if (!(b.air > 0) && f.poss === t) { la = 1; break; } if (f.phase !== 'play') break; } ganada += la; }
    o.ganada = ganada; window.fmAI = ai;
    // el que queda sentado: una de cada cuatro, siempre la misma para el mismo caso, nunca con un amague
    let n = 0; const T0 = f.ticks, F = i => { d._desT = 0; f.ticks = T0 + i * 37; fm164Sienta(d, f, { k: 'croqueta' }); return d._desT > 0; }, A = []; for (let i = 0; i < 600; i++) A.push(F(i)); o.sienta = A.filter(Boolean).length / 600; o.fijo = A.slice(0, 80).every((v, i) => F(i) === v); let am = 0; for (let i = 0; i < 300; i++) { d._desT = 0; f.ticks = T0 + i; fm164Sienta(d, f, { k: 'amague' }); if (d._desT > 0) am++; } o.amague = am; FM164.on = false; let off = 0; for (let i = 0; i < 300; i++) if (F(i)) off++; o.off = off; FM164.on = true; f.ticks = T0; d._desT = 0; d._toqK = 0;
    // cada uno festeja siempre igual
    const L = G.market.slice(0, 600).map(q => ({ full: q.name, name: q.name, ratF: q.rat, attrs: { dri: q.rat, pac: q.rat } })), v = L.map(fest164); o.fest = new Set(v).size; o.igual = L.every((q, i) => fest164(q) === v[i]); return o;
  });
  chk('hay tres regates más: elástica, sombrero y lambreta', R.nuevos);
  chk('el sombrero sólo si hay lugar atrás del rival', R.lugar === true && !R.sinRival && !R.tapado);
  chk('la pelota le pasa por arriba al defensor', R.alto > 1.8 && R.alto < 9, R.alto.toFixed(2) + ' m');
  chk('y el que la tiró la va a buscar', R.ganada >= 8, R.ganada + ' de 12');
  chk('al defensor engañado a veces lo sientan', R.sienta > 0.15 && R.sienta < 0.33 && R.fijo, Math.round(R.sienta * 100) + '%');
  chk('con un amague no, ni con la fase apagada', R.amague === 0 && R.off === 0);
  chk('cada jugador tiene su festejo, siempre el mismo', R.fest >= 7 && R.igual, R.fest + ' distintos');

  console.log('\n═══ EL GOL: FESTEJO Y REPETICIÓN ═══');
  const Go = await p.evaluate(() => {
    const f = FM, b = f.ball, o = {}; Math.random = _rng(31); let k = 0; while ((f.phase !== 'play' || f._gkHold) && k++ < 6000) fmTick(1); for (let i = 0; i < 320; i++) fmTick(1); k = 0; while (f.phase !== 'play' && k++ < 3000) fmTick(1);
    const s = f.myAttRight ? 1 : -1, gx = s > 0 ? f.rightGL : f.leftGL, t = f.my.filter(q => !q.isGK).sort((a, c) => Math.abs(a.x - gx) - Math.abs(c.x - gx))[0], g0 = f.myG;
    f._gkHold = null; f._offPend = null; t.x = gx - s * 200; t.y = f.VH / 2 + 60; b.x = gx - s * 180; b.y = f.VH / 2 + 60; b.vx = s * 9; b.vy = 0; b.air = 0; b.isShot = 'my'; f._fmScorer = t; f._lastTouch = 'my'; b._hL = null; f._due142 = null; b._v164 = null; const bb = window.fmBodyBall, ai = window.fmAI; window.fmBodyBall = () => false; window.fmAI = () => { }; k = 0; while (!/^goal/.test(f.phase) && k++ < 90) fmTick(1); window.fmBodyBall = bb; window.fmAI = ai; if (!/^goal/.test(f.phase)) return { mal: f.phase };
    f.lastTs = _T; f.acc = 0; o.gol = f.myG - g0; const i = f.my.indexOf(t); o.quien = t.name; let fest = 0, mira = 0, cartel = '', tomas = new Set(), v0 = null, igual = true, n = 0, rp = 0; o.dados = 0;
    while (n++ < 900 && /^goal/.test(f.phase)) { cuadro(); const J = _FM3.J.jugs[i]; if (J.fe164 && J.fe164.t0) { fest++; o.cual = J.fe164.v; } const e = document.querySelector('.f3-cartel.v'); if (e && !cartel) cartel = e.textContent;
      if (f._rpOn) { rp++; const P = f._rpOn; if (P.tomas) { o.nTomas = P.tomas.length; tomas.add(P.k); } if (!v0) v0 = JSON.stringify([f.minute, f.ticks, f.my.map(q => [q.x, q.y])]); else if (JSON.stringify([f.minute, f.ticks, f.my.map(q => [q.x, q.y])]) !== v0) igual = false; if (rp === 40) o.dados = dados(() => { for (let z = 0; z < 5; z++) fm3DFrame(); }); } }
    o.esperado = fest164(t); o.fest = fest; o.cartel = cartel; o.tomas = tomas.size; o.igual = igual; o.rp = rp; o.fin = f.phase; o.n = n; const c = document.querySelector('.f3-cartel'); o.blur = c ? getComputedStyle(c).backdropFilter || 'none' : '?'; return o;
  });
  chk('el que lo hizo festeja como festeja él', Go.gol === 1 && Go.fest > 20 && Go.cual === Go.esperado, Go.quien + ': ' + Go.cual);
  chk('sale su nombre', !!Go.cartel && /Gol/.test(Go.cartel), Go.cartel);
  chk('la repetición pasa por todas sus cámaras', Go.nTomas >= 2 && Go.tomas === Go.nTomas, Go.tomas + ' de ' + Go.nTomas);
  chk('el partido no se mueve mientras tanto y después se saca del medio', Go.igual && Go.rp > 60 && !/^goal/.test(Go.fin), Go.fin);
  chk('dibujarla no tira ni un dado', Go.dados === 0, String(Go.dados));
  chk('el cartel no lleva vidrio', Go.blur === 'none', Go.blur);

  console.log('\n═══ LA QUE SE ERRÓ ═══');
  const L = await p.evaluate(() => {
    const f = FM, o = {}; Math.random = _rng(8); let k = 0; while ((f.phase !== 'play' || f._gkHold) && k++ < 6000) fmTick(1); const s = f.myAttRight ? 1 : -1, gx = s > 0 ? f.rightGL : f.leftGL, t = f.my.find(q => !q.isGK);
    f._lam164 = null; f._tir164 = { p: t, t: f.ticks, n: 0, eq: 'my', x: gx - s * 18 * fmPxM, y: f.VH / 2 }; fmSetRestart('goalkick', 'opp', gx - s * 40, f.VH / 2, 'SAQUE DE ARCO'); fmTick(1); o.lam = !!f._lam164 && f._lam164.p === t; f.lastTs = _T; f.acc = 0; for (let i = 0; i < 14; i++) cuadro(); o.cine = _FM3.cine && _FM3.cine.k; const e = document.querySelector('.f3-cartel.v'); o.txt = e ? e.textContent : ''; for (let i = 0; i < 60; i++) cuadro(); o.despues = !_FM3.cine || _FM3.cine.k !== 'lamento';
    // el saque de arco que no viene de un remate no enfoca a nadie
    k = 0; while (f.phase !== 'play' && k++ < 3000) fmTick(1); f._tir164 = null; fmSetRestart('goalkick', 'opp', gx - s * 40, f.VH / 2, 'SAQUE DE ARCO'); fmTick(1); o.nada = !f._lam164; return o;
  });
  chk('después de un remate errado lo enfocan, con el nombre', L.lam && L.cine === 'lamento' && /La erró, desde 18 m/.test(L.txt), L.txt);
  chk('dura un momento y sólo si hubo remate', L.despues && L.nada);
  await p.close();

  console.log('\n═══ TU TIRO LIBRE ═══');
  const q = await abre({ jugar: 1 });
  const T = await q.evaluate(() => {
    const f = FM, o = {}; let k = 0;
    const pone = (tipo, x, y, ay, c) => { k = 0; while (f.phase !== 'play' && k++ < 1500) { f._idleT = 999; f._auto = true; fmTick(1); } const s = f.myAttRight ? 1 : -1; f.minute = 20; fmSetRestart(tipo, 'my', tipo === 'penalty' ? (s > 0 ? f.rightGL : f.leftGL) - s * 11 * fmPxM : s > 0 ? x * f.VW : (1 - x) * f.VW, tipo === 'penalty' ? f.VH / 2 : y * f.VH, 'TIRO'); const R = f.restart; k = 0; while (R._h0 === undefined && f.restart === R && k++ < 900) { f._idleT = 0; f._auto = false; R._toco = 1; fmTick(1); } R._ay = ay; R._ax = 0; f.keys.z = 1; k = 0; while ((f.chargeA || 0) < c && k++ < 200) { R._ay = ay; f._idleT = 0; fmTick(1); } return R; };
    // la guía contra la pelota de verdad, sin error de pegada
    const prueba = (tipo, ay, c) => { Math.random = _rng(60); const R = pone(tipo, 0.80, 0.40, ay, c), g = fm164Guia(f); if (!g) return { mal: 1 }; const vis = () => { _FM3.J.sync(); return !!(_FM3.J.guia164 && _FM3.J.guia164.G.visible); }; const v1 = vis(), dd = dados(() => { for (let i = 0; i < 4; i++) _FM3.J.sync(); }); f.keys.z = 0; const M = Math.random; Math.random = () => 0.5; const at = x => { for (let i = 1; i < g.P.length; i++) if ((g.P[i][0] - x) * (g.P[i - 1][0] - x) <= 0) return [g.P[i - 1], g.P[i]]; return null; }; let max = 0, n = 0, on = 0; k = 0; while (k++ < 300) { fmTick(1); if (f.ball.isShot) { on = 1; const a = at(f.ball.x); if (a && n > 0) { const y0 = Math.min(a[0][1], a[1][1]), y1 = Math.max(a[0][1], a[1][1]); max = Math.max(max, y0 - f.ball.y, f.ball.y - y1); } n++; } else if (on) break; } Math.random = M; return { max, n, v1, dd, v2: vis(), panza: Math.max(...g.P.map(P => { const A = g.P[0], B = g.P[g.P.length - 1], u = (P[0] - A[0]) / (B[0] - A[0]); return Math.abs(P[1] - (A[1] + (B[1] - A[1]) * u)); })) }; };
    o.tl = prueba('freekick', -1, 0.55); o.pen = prueba('penalty', 1, 0.6); f.watch = true; o.mirando = fm164Guia(f); f.watch = false;
    // cuántos pasan la barrera
    const cuenta = (N, sem = 700) => { const R = { gol: 0, barrera: 0, otro: 0 }; for (let n = 0; n < N; n++) { Math.random = _rng(sem + n); for (let i = 0; i < 20; i++) fmTick(1); const Z = pone('freekick', 0.80, 0.36 + 0.28 * ((n * 0.37) % 1), n % 2 ? 1 : -1, 0.45 + 0.3 * ((n * 0.61) % 1)), s = f.myAttRight ? 1 : -1, gx = s > 0 ? f.rightGL : f.leftGL; f.keys.z = 0; Z._ay = n % 2 ? 1 : -1; let on = 0, x1 = 0, post = 0, r = 'otro'; k = 0; while (k++ < 400) { fmTick(1); if (f.ball.isShot === 'my') { on = 1; x1 = f.ball.x; continue; } if (!on) continue; post++; if (f.phase === 'goal_my') { r = 'gol'; break; } if (Math.abs(x1 - Z.x) < 11.5 * fmPxM) { r = 'barrera'; if (post > 12) break; continue; } if (f.phase !== 'play' || f._gkHold || post > 70) break; } R[r]++; } return R; };
    o.con = [700, 1700, 2700].map(z => cuenta(40, z)).reduce((a, x) => ({ gol: a.gol + x.gol, barrera: a.barrera + x.barrera, otro: a.otro + x.otro }));   // con 40 solos el número es una moneda: 0, 2 y 2 goles
     FM164.on = false; o.sin = cuenta(16); FM164.on = true; return o;
  });
  chk('mientras apuntás se ve por dónde va', T.tl.v1 && T.pen.v1 && !T.tl.v2, 'tiro libre y penal');
  chk('la pelota va por la guía', T.tl.n > 8 && T.tl.max < 1.5 && T.pen.n > 8 && T.pen.max < 1.5, 'desvío ' + T.tl.max.toFixed(1) + ' y ' + T.pen.max.toFixed(1) + ' px');
  chk('el tiro libre va con comba', T.tl.panza > 6 && T.pen.panza < 1, (T.tl.panza / 28).toFixed(2) + ' m');
  chk('mirando no hay guía, y dibujarla no tira dados', !T.mirando && T.tl.dd === 0);
  chk('los tiros libres pasan la barrera', T.con.barrera <= 72 && T.con.gol >= 3, JSON.stringify(T.con) + ' de 120');
  chk('(antes morían todos ahí)', T.sin.barrera >= 14, JSON.stringify(T.sin) + ' de 16');
  await q.close();

  const w = await abre({ d2: 1 });
  const D = await w.evaluate(() => { Math.random = _rng(3); let k = 0; while (FM.phase !== 'done' && k++ < 9000) fmTick(1); FM.lastTs = _T; for (let i = 0; i < 30; i++) cuadro(); return { m: FM.minute, on: _FM3.on, nan: FM.my.concat(FM.opp, [FM.ball]).some(q => !isFinite(q.x) || !isFinite(q.y)) }; });
  chk('en 2D también corre', !D.on && D.m > 20 && !D.nan, "minuto " + D.m);
  await w.close();
  const y = await b.newPage({ viewport: { width: 390, height: 700 } }); await y.goto(F);
  const A = await y.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } G.calendar.forEach(x => { if (x.friendly) x.played = true; }); G.week = G.calendar.find(x => !x.played).week; G.day = 7; const R = window.requestAnimationFrame; window.requestAnimationFrame = cb => { if (!window._arm) { window._arm = 1; cb(performance.now()); window._arm = 0; } return 0; }; startFullMatch(false); window.requestAnimationFrame = R; const e = document.getElementById('fm-help'); e.scrollTop = 0; return { top: e.firstElementChild.getBoundingClientRect().top - e.getBoundingClientRect().top, alto: e.scrollHeight, ve: e.clientHeight }; });
  chk('la ayuda de los controles se lee entera en el celular', A.alto > A.ve && A.top >= 0, 'arranca en ' + A.top.toFixed(0) + ' px');
  await y.close();
  chk('0 errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${fail ? '❌' : '✅'} ${ok} en verde · ${fail} en rojo`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
