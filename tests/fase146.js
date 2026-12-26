// Fase 146: como un partido de verdad — adelantados, faltas, laterales, duelos,
// protestas y VAR. La comparación es contra dos partidos reales (tools/vara-real.js).
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), { medir } = require('../tools/vara-real.js');
const FILE = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, mal = 0; const chk = (n, c, d) => { c ? ok++ : mal++; console.log(`  ${c ? '✓' : '✗'} ${n}${d !== undefined ? ' — ' + d : ''}`); };
const ARMAR = `(function(seed,mirar,liga,anio){ const rng=s=>{let a=s>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}; window.rng=rng; Math.random=rng(seed);
  document.getElementById('teamSelect').style.display='none'; if(!G){ startGame('boca'); autoFill(); try{ preseasonSaltear(); closeMod(); }catch(e){} }
  G.calendar.forEach(x=>{ if(x.friendly||/Amistoso/.test(x.comp||'')) x.played=true; }); const nx=G.calendar.find(x=>!x.played); G.week=nx.week; G.day=7; window.matchWeather='soleado';
  const raf=window.requestAnimationFrame; let ar=0; window.requestAnimationFrame=cb=>{ if(!ar){ ar=1; cb(performance.now()); ar=0; } return 0; }; startFullMatch(mirar!==false); window.requestAnimationFrame=raf; const f=FM; cancelAnimationFrame(f.raf); if(mirar===false){ try{ fmCloseHelp(); }catch(e){} cancelAnimationFrame(f.raf); } if(f.phase==='help') f.phase='kickoff'; for(let i=0;i<200;i++) fmTick(1); return f; })`;
(async () => {
  const b = await chromium.launch(), b3 = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  const abrir = async (d3, vp) => { const p = await (d3 ? b3 : b).newPage(vp ? { viewport: vp } : {}); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(d => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', d); localStorage.setItem('dt_replay', '0'); localStorage.setItem('dt_cine', d); } catch (e) { } }, d3 ? '1' : '0'); await p.goto(FILE); await p.waitForTimeout(150); await p.evaluate(A => { window.armar = (0, eval)(A); }, ARMAR); return p; };
  // ── las reglas, sin estadística ──
  const reglas = async () => { const p = await abrir(); const r = await p.evaluate(() => {
    const o = {}, f = armar(5), run = (fn, n) => { let i = 0; while (i++ < n && !fn()) fmTick(1); return i; };
    const nx = G.calendar.find(x => !x.played);
    // VAR: qué liga y desde cuándo
    const lg0 = G.miLiga, s0 = G.season; const hv = (l, y, m) => { G.miLiga = l; G.season = y; const r = hayVar(m || { comp: 'x' }); G.miLiga = lg0; G.season = s0; return r; };
    o.hay = [hv('Liga ARG', 2026), hv('Liga ARG', 2021), hv('Premier', 2018), hv('Premier', 2019), hv('Primera Nacional', 2026), hv('Liga ARG', 2026, { comp: 'Amistoso' })].map(Number).join('');
    o.fVar = !!f._var146;
    // el gol con la duda: adelantado y habilitado, con VAR y sin VAR
    const gol = (off, conVar, saltar) => {
      f._var = null; f._prot = null; f.phase = 'play'; f.restart = null; f._cinF = null; f._var146 = conVar; const t = f.my.find(q => !q.isGK && q.role === 'DC') || f.my[9], m0 = f.myG;
      f._duda146 = { team: 'my', t, from: f.my[5], linea: t.x - 10, mg: off ? 0.38 : -0.2, off, desde: f.ticks, toco: 1, x: t.x, y: t.y, foto: fm146Foto(f) };
      f._lastTouch = 'my'; f._fmScorer = t; f.ball.isShot = null; f.ball.x = f.myAttRight ? f.rightGL + 12 : f.leftGL - 12; f.ball.y = f.VH / 2; f.myG++; f.phase = 'goal_my'; f.phaseT = 0; fm146Gol(f);
      let vio = 0, hud = '', n = 0; while (n++ < 1200 && f.phase === 'goal_my') { fmTick(1); if (f._var) { vio++; hud = document.getElementById('fm-var') ? document.getElementById('fm-var').innerText : hud; if (saltar && vio === 20) fm146VarSaltar(); } }
      return { vio, hud: hud.replace(/\s+/g, ' '), g: f.myG - m0, fase: f.phase, tipo: f.restart && f.restart.type, eq: f.restart && f.restart.team, queda: !!document.getElementById('fm-var'), n }; };
    o.anula = gol(true, true); o.vale = gol(false, true); o.sinVar = gol(true, false); o.salta = gol(true, true, true);
    // la jugada del área que quedó en duda
    const pen = si => { f._var = null; f._prot = null; f.phase = 'play'; f.restart = null; f._gkHold = null; f._duda146 = null; f.ball.x = f.VW / 2; f.ball.y = f.VH / 2; f.ball.vx = f.ball.vy = f.ball.air = 0; const gx = f.myAttRight ? f.rightGL : f.leftGL; fm146VarPend(f, { que: 'posible mano', team: 'my', gx, off: f.opp[3], x: gx, y: f.VH / 2, si, det: 'a', detNo: 'b' }); f._varQ.t0 -= 60; run(() => f._var, 200); const a = !!f._var; run(() => !f._var, 700); return { a, tipo: f.restart && f.restart.type, eq: f.restart && f.restart.team }; };
    o.pen = pen(true); o.nopen = pen(false);
    // la protesta: van hacia el árbitro y el saque espera
    f._var = null; f.phase = 'play'; f.restart = null; f.ball.x = f.VW / 2; f.ball.y = f.VH * 0.4; f.ball.vx = f.ball.vy = 0; run(() => 0, 60); f._prot = null; f.phase = 'play'; fmSetRestart('freekick', 'my', f.VW / 2, f.VH * 0.4, 'F'); f._cinF = null; const q = f.opp.find(x => !x.isGK); fm146Protesta(f, 'opp', q, 'dice que fue a la pelota', false); const P = f._prot, dr = () => P ? Math.min(...P.L.map(z => Math.hypot(z.x - f.ref.x, z.y - f.ref.y))) : 1e9; o.prD0 = dr(); let mn = 1e9, k = 0; while (fm146ProtOn(f) && k++ < 400) { fmTick(1); mn = Math.min(mn, dr()); } o.prD = mn; o.prN = k; o.prSigue = run(() => f.phase === 'play', 900);
    // de arriba gana el que cabecea mejor
    const aire = (pa, pb) => { let g = 0; for (let i = 0; i < 160; i++) { Math.random = rng(900 + i); f._var = null; f._prot = null; f.phase = 'play'; f.restart = null; f._gkHold = null; const A = f.my[8], B = f.opp[4], b = f.ball; [A, B].forEach((z, j) => { z.attrs = Object.assign({}, z.attrs, { phy: j ? pb : pa, def: j ? pb : pa }); z.rat = j ? pb : pa; z._desT = 0; z._tiradoT = 0; z._saT = 0; z._recvTick = 0; }); f.my.concat(f.opp).forEach(z => { if (z !== A && z !== B) { z.x = f.leftGL + 60; } }); A.x = f.VW / 2 - 14; B.x = f.VW / 2 + 14; A.y = B.y = f.VH / 2; Object.assign(b, { x: f.VW / 2, y: f.VH / 2, vx: 2, vy: 0, air: 9, _aeT: -999, isShot: null, _hL: null, _air0: 60 }); f._ventaja = null; const m0 = (f._aer146 || { my: 0 }).my; fm146Aereo(f); if (f._aer146 && f._aer146.my > m0) g++; } return Math.round(g / 1.6); };
    o.aire = [aire(90, 60), aire(75, 75), aire(60, 90)];
    // nada que sea función quedó en la partida
    const fun = []; const esc = (x, r, d) => { if (d > 7 || !x) return; if (typeof x === 'function') { fun.push(r); return; } if (typeof x === 'object') for (const c in x) esc(x[c], r + '.' + c, d + 1); }; esc(G, 'G', 0); o.fun = fun.slice(0, 3);
    return o; }); await p.close(); return r; };
  // ── el lateral, 40 forzados ──
  const lat = async seed => { const p = await abrir(); const r = await p.evaluate(seed => { const f = armar(seed); let si = 0, n = 0; for (let k = 0; k < 40; k++) { f.minute = 20; f.phase = 'play'; for (let i = 0; i < 260; i++) fmTick(1); const tm = k % 2 ? 'my' : 'opp', x = f.VW * (0.2 + 0.6 * Math.random()), y = k % 4 < 2 ? 8 : f.VH - 8; f._var = null; f._offPend = null; f._ventaja = null; f.phase = 'play'; Object.assign(f.ball, { x, y, vx: 0, vy: 0, air: 0 }); fmSetRestart('throw', tm, x, y, 'L'); let T = null, i = 0; while (i++ < 700 && f.phase === 'restart') { T = f.restart._taker || T; fmTick(1); } let res = null; i = 0; while (i++ < 200 && !res && f.phase === 'play') { fmTick(1); const q = f.poss || f._due142; if (q && q !== T) res = f[tm].indexOf(q) >= 0 ? 1 : -1; } n++; if (res === 1) si++; } return { si, n }; }, seed); await p.close(); return r; };
  // ── jugando: que ninguna protesta ni revisión te deje trabado, y el botón ──
  const pant = async () => { const p = await abrir(true, { width: 390, height: 800 }); await p.evaluate(() => { armar(3); });
    await p.waitForFunction(() => typeof _FM3 !== 'undefined' && _FM3.on, null, { timeout: 60000 });
    const r = await p.evaluate(() => { const f = FM, o = {}; try { fm143IntroFin(); } catch (e) { } cancelAnimationFrame(f.raf); window.requestAnimationFrame = () => 0; _FM3.R.render = () => { }; let reloj = 1e6, n = 0; performance.now = () => (reloj += 60); const mr = Math.random; const dib = () => { Math.random = function () { n++; return mr(); }; const v = fm146VarPon(f); try { fm3DFrame(); } finally { fm146VarSaca(f, v); Math.random = mr; } };
      f._var146 = true; const t = f.my.find(q => !q.isGK && q.role === 'DC') || f.my[9]; f.phase = 'play'; f._duda146 = { team: 'my', t, from: f.my[5], linea: t.x - 10, mg: 0.38, off: true, desde: f.ticks, toco: 1, x: t.x, y: t.y, foto: fm146Foto(f) }; f._lastTouch = 'my'; f.ball.x = f.myAttRight ? f.rightGL + 12 : f.leftGL - 12; f.ball.y = f.VH / 2; f.myG++; f.phase = 'goal_my'; f.phaseT = 0; fm146Gol(f);
      const vis = new Set(); let linea = 0, antes = null, igual = true, i = 0; while (i++ < 900 && f.phase === 'goal_my') { fmTick(1); if (i % 6 === 0) { antes = f.my.map(q => q.x + q.y).join(); dib(); if (f.my.map(q => q.x + q.y).join() !== antes) igual = false; if (f._var) { vis.add(_FM3.cine && _FM3.cine.k); const h = document.getElementById('fm-var'), R = h && h.getBoundingClientRect(); if (R) o.hud = [Math.round(R.left), Math.round(R.right)]; } if (fm146VarFoto(f)) linea++; } } o.vis = [...vis]; o.linea = linea; o.igual = igual;
      // la protesta con la cámara
      f._var = null; f.phase = 'play'; f._prot = null; fmSetRestart('freekick', 'my', f.VW / 2, f.VH * 0.4, 'F'); f._cinF = null; fm146Protesta(f, 'opp', f.opp.find(x => !x.isGK), 'x', true); const v2 = new Set(); for (let j = 0; j < 150; j++) { fmTick(1); if (j % 6 === 0) { dib(); v2.add(_FM3.cine && _FM3.cine.k); } } o.v2 = [...v2]; o.azar = n;
      o.blur = [...document.querySelectorAll('#fm-var,#fm-var *')].some(e => /blur/.test(getComputedStyle(e).backdropFilter || '')); return o; }); await p.close(); return r; };
  const partidos = (async () => { const J = [[1, false], [4, false], [6, false], [2, true], [5, true]], R = []; while (J.length) { const L = J.splice(0, 3); R.push(...await Promise.all(L.map(([s, j]) => medir(b, { n: 4, seed: s, jugar: j }).then(r => ({ ...r, j }))))); } return R; })();
  const M = await partidos; const [R, L1, L2, V] = await Promise.all([reglas(), lat(1), lat(2), pant()]);
  const mi = M.filter(x => !x.j), ju = M.filter(x => x.j), v = k => mi.reduce((s, x) => s + (+x.v[k] || 0), 0) / mi.length, c = (k, L = mi) => L.reduce((s, x) => s + (x.C[k] || 0), 0) / L.length, f1 = x => x.toFixed(1);
  M.forEach(x => errs.push(...x.errs));
  console.log('\n═══ CONTRA UN PARTIDO DE VERDAD (12 partidos mirados) ═══');
  chk('no quedan 2 o 3 siempre adelantados', v('% con 2+') < 4, f1(v('% con 2+')) + '% del tiempo (antes 18%; real 1,2-3,1%)');
  chk('ni tres', v('% con 3+') < 1.2, f1(v('% con 3+')) + '% (antes 5,8%)');
  chk('y los que no la tienen tampoco', v('% sin pelota con 2+ adelantados') < 6, f1(v('% sin pelota con 2+ adelantados')) + '% (real 0,5-2,7%)');
  chk('los montones, como en la realidad', v('% montón de 4+ (2,5 m)') < 8, f1(v('% montón de 4+ (2,5 m)')) + '% del tiempo (real 2,3-4,7%)');
  chk('alrededor de la pelota hay la misma gente', v('a 10 m') > 2.6 && v('a 10 m') < 4.4, v('a 10 m').toFixed(2) + ' a 10 m (real 3,5-3,7)');
  const vel = i => mi.reduce((s, x) => s + +x.v['velocidad % quieto/camina/trota/corre/sprint'].split(' / ')[i], 0) / mi.length;
  chk('caminan y trotan, no corren todo el tiempo', vel(1) > 25 /* Fase 175: era 27; con más pases al hueco hay más corridas */ && vel(3) + vel(4) < 42 /* Fase 155: era 30; el equipo sube y baja junto. Fase 158: y el volante y el extremo llegan al área (36-39) */, f1(vel(1)) + '% caminando, ' + f1(vel(3) + vel(4)) + '% corriendo (antes 17% y 27%)');
  chk('casi no regalan laterales', c('a la banda a propósito') <= 5, f1(c('a la banda a propósito')) + ' por partido (antes ~20)');
  chk('nunca se vuelve a cobrar una falta vieja', !c('vuelve a la falta') && !c('vuelve a la falta', ju));
  chk('hay duelos por arriba', c('x_aereo') >= 1.5, f1(c('x_aereo')) + ' por partido'); chk('y hombro con hombro', c('x_hombro') >= 4, f1(c('x_hombro')));
  chk('hay remates de cabeza', c('x_r_cabeza') >= 0.25, c('x_r_cabeza').toFixed(2) + ' por partido'); chk('y protestas', c('x_protesta') >= 0.2, c('x_protesta').toFixed(2) + ' por partido');
  chk('los goles siguen siendo de fútbol', c('goles') > 1.2 && c('goles') < 4.4, c('goles').toFixed(2) + ' por partido');
  chk('la pelota no queda muerta', Math.max(...M.map(x => x.C.quieta)) < 200, Math.max(...M.map(x => x.C.quieta)) + ' ticks como mucho');
  chk('jugando vos: hay goles y no te pasan por arriba', c('goles', ju) > 0.5 && c('gC', ju) < 3.2, c('gF', ju).toFixed(2) + '-' + c('gC', ju).toFixed(2));
  console.log('\n═══ EL LATERAL ═══'); chk('la recibe uno del que saca', (L1.si + L2.si) / (L1.n + L2.n) >= 0.78, (L1.si + L2.si) + ' de ' + (L1.n + L2.n));
  console.log('\n═══ DE ARRIBA ═══'); chk('gana el que cabecea mejor, no siempre', R.aire[0] > 65 && R.aire[0] > R.aire[1] && R.aire[1] > R.aire[2] && R.aire[2] < 35, R.aire.join('% · ') + '% (mejor · parejo · peor)');
  console.log('\n═══ EL VAR ═══');
  chk('está en las ligas y desde el año que corresponde', R.hay === '100100', R.hay); chk('el partido de hoy lo tiene', R.fVar);
  chk('gol adelantado: se revisa, se anula y saca el otro', R.anula.vio > 200 && R.anula.g === 0 && R.anula.tipo === 'freekick' && R.anula.eq === 'opp', JSON.stringify(R.anula));
  chk('dice por cuánto', /ANULADO/.test(R.anula.hud) && /38 cm/.test(R.anula.hud), R.anula.hud);
  chk('gol habilitado: se revisa y vale', R.vale.vio > 200 && R.vale.g === 1 && /VÁLIDO/.test(R.vale.hud), R.vale.hud);
  chk('sin VAR el gol vale igual', R.sinVar.vio === 0 && R.sinVar.g === 1); chk('se puede saltar', R.salta.vio < 120 && R.salta.g === 0, R.salta.vio + ' ticks'); chk('el cartel se va', !R.anula.queda && !R.vale.queda);
  chk('la mano que era: penal', R.pen.a && R.pen.tipo === 'penalty' && R.pen.eq === 'my', JSON.stringify(R.pen)); chk('la que no: bote a tierra, no penal', R.nopen.a && R.nopen.tipo !== 'penalty', JSON.stringify(R.nopen));
  console.log('\n═══ LA PROTESTA ═══'); chk('se le van encima al árbitro', R.prD < 75, Math.round(R.prD0) + ' → ' + Math.round(R.prD) + ' px'); chk('el saque espera, y después se juega', R.prN >= 60 && R.prSigue < 800, R.prN + ' ticks de protesta, sale ' + R.prSigue + ' después');
  console.log('\n═══ EN LA PANTALLA ═══');
  chk('la foto con la línea, y nadie se movió por dibujarla', V.linea > 5 && V.igual, V.vis.join(' · ')); chk('cámaras del VAR y de la protesta', V.vis.includes('linea') && V.vis.includes('var') && V.v2.includes('protesta'), V.v2.join(' · '));
  chk('el cartel entra en 390 px', V.hud && V.hud[0] >= 0 && V.hud[1] <= 390, V.hud && V.hud.join('-')); chk('sin vidrio y sin azar al dibujar', !V.blur && V.azar === 0, V.azar);
  chk('nada que viva en G es una función', !R.fun.length, R.fun[0]); chk('sin errores de página', !errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); await b3.close(); console.log(`\n${ok} ✓ · ${mal} ✗`); process.exit(mal ? 1 : 0);
})();
