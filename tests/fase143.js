// FASE 143 — la cancha, la gente, la hora del partido y las cámaras de cine (3D)
//   NODE_PATH=/opt/node22/lib/node_modules node tests/fase143.js        (~1 minuto, sin placa de video)
const path = require('path'), { chromium } = require('playwright');
let ok = 0, mal = 0; const chk = (n, c, d) => { c ? ok++ : mal++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (d !== undefined ? ' — ' + d : '')); };
const URL = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  const nueva = async (cine, w, h) => { const cx = await b.newContext({ viewport: { width: w || 900, height: h || 520 } }), pg = await cx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
    await pg.addInitScript(c => { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '1'); localStorage.setItem('dt_replay', '0'); if (c) localStorage.setItem('dt_cine', '1'); }, cine); await pg.goto(URL, { waitUntil: 'load' });
    await pg.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); } catch (e) { } closeMod(); G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7;
      window.abre = async w => { startFullMatch(w !== false); for (let i = 0; i < 80 && !_FM3.on; i++) await new Promise(r => setTimeout(r, 200)); cancelAnimationFrame(FM.raf); window.__loop = window.fmLoop; window.fmLoop = () => { }; if (w === false) { fmCloseHelp(); cancelAnimationFrame(FM.raf); } return _FM3.on; }; }); return pg; };
  const [pg, p2] = await Promise.all([nueva(true), nueva(false)]);

  console.log('\n═══ LA PRESENTACIÓN ═══');
  const I = await pg.evaluate(async () => {
    const o = { abre: await abre() }, f = FM; if (!f._intro143) Object.assign(f, { _introOk: false, phase: 'kickoff', phaseT: 0, ticks: 0 });   // con la máquina cargada ya habían pasado cuadros
    const pos0 = f.my.concat(f.opp).map(p => p.x + ',' + p.y).join(); o.real = fm143Intro(f, 16); o.cartel = (document.querySelector('#f3-intro') || {}).innerText || ''; const ks = new Set(); for (const t of [0.5, 2, 4, 6.5]) { f._intro143.t = t; fm143IntroDibuja(f); ks.add(_FM3.cine && _FM3.cine.k); } o.ks = [...ks].join(); o.quietos = pos0 === f.my.concat(f.opp).map(p => p.x + ',' + p.y).join();
    f._intro143.t = 99; o.termina = fm143Intro(f, 16) === false && !document.getElementById('f3-intro'); o.unaVez = fm143Intro(f, 16) === false; return o;
  });
  chk('hay drone y equipos formados, con el cartel', I.abre && I.real && I.ks === 'dron,fila' && /Boca Juniors/.test(I.cartel) && /Saltar/.test(I.cartel), I.ks);
  chk('los 22 vuelven a su lugar: el partido no se entera', I.quietos);
  chk('termina sola y no se repite', I.termina && I.unaVez);
  const NO = await p2.evaluate(async () => { const a = await abre(); return { a, intro: fm143Intro(FM, 16), pref: fmCinePref() }; });
  chk('apagadas no aparecen (dt_cine)', NO.a && !NO.intro && !NO.pref);

  console.log('\n═══ LAS CÁMARAS ═══');
  const C = await pg.evaluate(async () => {
    const o = {}, f = FM, s = f.myAttRight ? 1 : -1, gx = s > 0 ? f.rightGL : f.leftGL, mid = f.VH / 2; f.phase = 'play'; f.restart = null; for (let i = 0; i < 300; i++) fmTick(1);
    const ve = (prep, desde, hasta) => { f.phase = 'play'; f.restart = null; f._cinF = null; f._offLin = null; prep(); const ks = {}; for (let i = 0; i < hasta && f.phase !== 'play'; i++) { fmTick(1); if (i >= desde && i % 6 === 0) { fm3DFrame(); const k = _FM3.cine && _FM3.cine.k; if (k) ks[k] = (ks[k] || 0) + 1; } } return Object.keys(ks); };
    o.falta = ve(() => { const v = f.my[6], q = f.opp[5]; q.x = v.x + 20; q.y = v.y; fmFoul('opp', q, v, 'entrada'); if (!f.restart) fmSetRestart('freekick', 'my', v.x, v.y, 'FALTA'); f._cinF = { v, o: q, r: f.restart, tarj: true }; fmRef().card = { c: 'y', t: 170 }; o.q = q; }, 4, 116);
    o.dOf = Math.hypot(f._cinF.o.x - f._cinF.v.x, f._cinF.o.y - f._cinF.v.y); o.refQuieto = Math.hypot(fmRef().vx, fmRef().vy); delete o.q;
    o.off = ve(() => { const t = f.my[9]; fmSetRestart('freekick', 'opp', t.x, t.y, 'FUERA DE JUEGO'); f._offLin = { x: t.x - 50, t: f.ticks, quien: t }; }, 4, 60); o.linea = !!(_FM3.E._lin143);
    o.tl = ve(() => { f._lastTouch = 'opp'; fmSetRestart('freekick', 'my', gx - s * 22 * 26.4, mid + 80, 'FALTA'); }, 60, 200);
    o.pen = ve(() => fmSetRestart('penalty', 'my', gx, mid, 'PENAL'), 10, 80);
    o.ck = ve(() => fmSetRestart('corner', 'my', gx - s * 16, 20, 'CÓRNER'), 44, 80);
    // el gol
    f.phase = 'play'; f.restart = null; const p = f.my[9]; p.x = gx - s * 220; p.y = mid; [[6, 380, 120], [7, 330, -140], [8, 300, 40]].forEach(([i, a, c]) => { f.my[i].x = gx - s * a; f.my[i].y = mid + c; }); f.ball.x = gx - s * 60; f.ball.y = mid; f.ball.vx = s * 10; f.ball.vy = 0; f.ball.air = 0; f.ball.isShot = 'my'; f._fmScorer = p; f._lastTouch = 'my'; f.opp.forEach(q => { if (q.isGK) q.y = 200; }); for (let i = 0; i < 40 && f.phase === 'play'; i++) fmTick(1); o.golF = f.phase; for (let i = 0; i < 30; i++) { fmTick(1); fm3DFrame(); } o.gol = _FM3.cine && _FM3.cine.k; const cerca0 = 0; for (let i = 0; i < 340 && f.phaseT < 200 && /goal/.test(f.phase); i++) fmTick(1); o.abrazo = f.my.filter(q => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 90).length; o.solo = f.opp.filter(q => Math.hypot(q.x - p.x, q.y - p.y) < 90).length;o.dbg = [f.phase, f.phaseT, f._fmScorer && f._fmScorer.name, p.name, p._cx, p.x, ...f.my.map(q => Math.round(Math.hypot(q.x - p.x, q.y - p.y)))].join();
    o.hud = document.getElementById('fm-ov').classList.contains('en-cine'); return o;
  });
  chk('la falta se ve de cerca y después la tarjeta', C.falta.includes('falta') && C.falta.includes('tarjeta'), C.falta.join());
  chk('el que la hizo se corre y el árbitro la muestra parado', C.dOf > 30 /* Fase 183: arranca más despacio, 36 a 85 px */ && C.refQuieto < 0.4, C.dOf.toFixed(0) + ' px · ' + C.refQuieto.toFixed(2));
  chk('la raya del fuera de juego, pintada en el pasto', C.off.includes('linea') && C.linea);
  chk('tiro libre y penal desde atrás de la pelota; córner desde el banderín', C.tl.includes('pelota') && C.pen.includes('pelota') && C.ck.includes('corner'), [C.tl, C.pen, C.ck].join(' · '));
  chk('el festejo: la cámara va al goleador y los compañeros lo abrazan', C.golF === 'goal_my' && C.gol === 'gol' && C.abrazo >= 2 && C.solo === 0, C.abrazo + ' lo abrazan ' + (C.abrazo ? '' : C.dbg));
  chk('en la toma se esconden los controles', C.hud);

  console.log('\n═══ LA CANCHA ═══');
  const E = await p2.evaluate(async () => {
    const o = {}, S = _FM3.E.S, N = {}; S.traverse(m => { if (m.name) N[m.name] = (N[m.name] || 0) + 1; }); o.N = N; let pasto = 0; S.traverse(m => { if (m.material && m.material.customProgramCacheKey && /^pasto143/.test(m.material.customProgramCacheKey())) pasto++; }); o.pasto = pasto;
    let n = 0; const r0 = Math.random; Math.random = () => { n++; return r0(); }; for (let i = 0; i < 12; i++) fm3DFrame(); Math.random = r0; o.azar = n;
    const gl = _FM3.R.getContext(); o.gl = gl.getError(); o.prog = _FM3.R.info.programs.every(p => !p.diagnostics || p.diagnostics.runnable !== false);
    // el banderín del córner no puede quedar adentro de la tribuna
    const T = THREE, ray = new T.Raycaster(new T.Vector3(52.5, 30, 34), new T.Vector3(0, -1, 0)); S.updateMatrixWorld(true); ray.camera = _FM3.cam; const g = ray.intersectObjects(S.children, true).filter(h => h.object.name !== 'gente143' && h.point.y > 2.2 && h.object.geometry && h.object.geometry.type === 'ExtrudeGeometry'); o.encima = g.length;
    o.pal = [54000, 12000].map(cap => { let k = 0; e3dEstadio({ cap, color: '#123a7c', hora: 'tarde', gente: 1000, asist: 0.8 }).S.traverse(m => { if (m.name === 'palcos143') k++; }); return k; });
    const H = {}; for (let i = 0; i < 300; i++) H[fmHora143({ home: 'A' + i, away: 'B', week: i, comp: 'x' })] = (H[fmHora143({ home: 'A' + i, away: 'B', week: i, comp: 'x' })] || 0) + 1; o.H = H; o.fija = fmHora143({ home: 'Boca', away: 'River', week: 3, comp: 'Liga' }) === fmHora143({ home: 'Boca', away: 'River', week: 3, comp: 'Liga' });
    o.vidrio = [...document.querySelectorAll('#fm-ov *')].filter(e => { const c = getComputedStyle(e); return (c.backdropFilter && c.backdropFilter !== 'none') && /fm-dls|f3-/.test(e.className + ''); }).length; return o;
  });
  chk('pasto, gente en las butacas y el borde del campo', E.pasto === 1 && E.N.gente143 >= 1 && E.N.borde143 === 1, JSON.stringify(E.N));
  chk('un estadio de varias bandejas tiene palcos; uno chico, no', E.pal[0] >= 2 && E.pal[1] === 0, E.pal.join(' y '));
  chk('los sombreadores compilan', E.gl === 0 && E.prog);
  chk('dibujar no gasta azar', E.azar === 0, E.azar);
  chk('la esquina de la cancha queda afuera de la tribuna', E.encima === 0);
  chk('cada partido tiene su hora, siempre la misma', E.fija && ['tarde', 'atardecer', 'noche'].every(k => E.H[k] > 30), JSON.stringify(E.H));
  chk('sin vidrio en los controles del partido', E.vidrio === 0);
  const V = await p2.evaluate(async () => { fmClean(); await new Promise(r => setTimeout(r, 100)); FM143.on = false; window.fmLoop = window.__loop; const a = await abre(); const N = {}; _FM3.E.S.traverse(m => { if (m.name) N[m.name] = 1; }); fm3DFrame(); return { a, n: Object.keys(N).filter(k => /143/.test(k)).length }; });
  chk('FM143.on=false vuelve a los gráficos de antes', V.a && V.n === 0);
  chk('sin errores de página', !errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} ✓ · ${mal} ✗`); process.exit(mal ? 1 : 0);
})();
