// FASE 140 — jugadores de verdad (malla con huesos), zancada, la red y jugar de primera
//   NODE_PATH=/opt/node22/lib/node_modules node tests/fase140.js
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
let ok = 0, mal = 0; const chk = (n, c, d) => { c ? ok++ : mal++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (d !== undefined ? ' — ' + d : '')); };
const URL = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [], pide = [];
  const nueva = async (rutas) => { const cx = await b.newContext({ viewport: { width: 900, height: 600 } }), pg = await cx.newPage();
    pg.on('pageerror', e => errs.push(e.message)); pg.on('request', q => { if (!/^(file|data|blob):/.test(q.url())) pide.push(q.url()); });
    if (rutas) await pg.route(rutas, r => r.abort());
    await pg.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); });
    await pg.goto(URL, { waitUntil: 'domcontentloaded' }); return pg; };

  console.log('\n═══ EL ARCHIVO ═══');
  const kb = fs.statSync(path.join(__dirname, '..', 'jugador3d.js')).size / 1024;
  chk('jugador3d.js pesa menos de 600 KB', kb < 600, kb.toFixed(0) + ' KB');
  chk('el service worker lo guarda (sin internet)', /'jugador3d\.js'/.test(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8')));

  const pg = await nueva();
  const R = await pg.evaluate(async () => {
    await new Promise(r => e3dCargar(r)); const T = THREE, S = new T.Scene(), o = {};
    let n = 0; const mr = Math.random; Math.random = () => { n++; return mr(); };
    const F = _e3dSinAzar(() => e3dFab(S, 1)), K = c => _kitBase(c);
    const mk = (nom, num, club, ex) => _e3dSinAzar(() => F.muneco(Object.assign({ name: nom, num, _j3club: club }, ex || {}), K(club)));
    const J = mk('Leandro Paredes', 5, 'Boca Juniors', { nat: 'ARG', _j3f: { height: 180, foot: 'der', nat: 'ARG', age: 32 } });
    o.es = !!F.es140; o.huesos = J.malla.skeleton.bones.length; o.mallas = 0; J.raiz.traverse(m => { if (m.isMesh) o.mallas++; });
    F.lod(J, 5); o.fina = J.malla.geometry.index.count / 3; F.lod(J, 60); o.liviana = J.malla.geometry.index.count / 3; o.somb = J.msom.geometry.index.count / 3;
    // los pesos de cada vértice suman 1 y la malla mide lo que mide una persona
    const g = J.g0, w = g.attributes.skinWeight.array; let malPeso = 0; for (let i = 0; i < w.length; i += 4) if (w[i] + w[i + 1] + w[i + 2] + w[i + 3] !== 255) malPeso++; o.malPeso = malPeso;
    g.computeBoundingBox(); o.alto = g.boundingBox.max.y - g.boundingBox.min.y;
    // parado: los pies en el piso
    for (let i = 0; i < 30; i++) F.posar(J, { x: 0, z: 0, mv: 0, yaw: 0, giro: 1, dts: 0.05 }); J.raiz.updateMatrixWorld(true);
    const v = new T.Vector3(); o.tob = [J.pi.pie, J.pd.pie].map(p => v.setFromMatrixPosition(p.matrixWorld).y / J.cuerpo.scale.y);
    // patinaje: cuánto se corre el pie apoyado contra lo que avanza el cuerpo
    const pat = (mv, ang) => { const Q = mk('Ez' + mv, 8, 'Boca Juniors'), dt = 1 / 60, vel = mv * 59 * 0.0378; let x = 0, pr = [null, null], s = 0, k0 = -1, c = 0;
      for (let i = 0; i < 400; i++) { x += vel * dt; F.posar(Q, { x, z: 0, mv, yaw: Math.PI / 2 - ang, giro: 1, dts: dt }); Q.raiz.updateMatrixWorld(true);
        const ps = [Q.pi.pie, Q.pd.pie].map(p => { v.setFromMatrixPosition(p.matrixWorld); return [v.x, v.y]; }), k = ps[0][1] < ps[1][1] ? 0 : 1;
        if (i > 200 && k === k0 && pr[k] && ps[k][1] < 0.0815 * Q.cuerpo.scale.y) { s += Math.abs(ps[k][0] - pr[k][0]); c++; } k0 = k; pr = ps; } return c ? s / c / (vel * dt) : 9; };
    o.pat = { camina: pat(0.4, 0), trota: pat(1.1, 0), corre: pat(2.2, 0), atras: pat(0.6, Math.PI) };
    // doblan los codos corriendo y la cabeza busca la pelota
    const Q = mk('Cabeza', 9, 'Racing Club'); for (let i = 0; i < 40; i++) F.posar(Q, { x: 0, z: 0, mv: 0, yaw: 0, giro: 1, mira: [8, 3], dts: 0.05 }); o.mira = Q.mir;
    for (let i = 0; i < 20; i++) F.posar(Q, { x: 0, z: i * 0.08, mv: 2.1, dts: 0.016 }); o.codo = Q.bi.userData.codo.rotation.x;
    // al trote con la pelota atrás va de espaldas (no se da vuelta)
    const D = mk('Defensor', 2, 'Racing Club'); D.yaw = Math.PI; for (let i = 0; i < 60; i++) F.posar(D, { x: 0, z: i * 0.03, mv: 0.7, mira: [0, -12], dts: 0.016 }); o.espaldas = Math.abs(Math.atan2(Math.sin(D.yaw), Math.cos(D.yaw)));
    // la patada: la pierna hábil se adelanta y sube
    const P = mk('Zurdo Test', 10, 'Boca Juniors', { _j3f: { foot: 'izq', height: 175, nat: 'ARG', age: 25 } }); o.zurdo = P.A.zurdo === false;
    for (let i = 0; i < 20; i++) F.posar(P, { x: 0, z: 0, mv: 0, yaw: 0, giro: 1, dts: 0.05, toque: { u: 0.35, f: 1 } }); P.raiz.updateMatrixWorld(true);
    o.pieP = v.setFromMatrixPosition(P.pd.pie.matrixWorld).toArray();   // Fase 162: la «D» del esqueleto es la IZQUIERDA de la persona 
    // camisetas y aspecto: cada uno distinto y siempre igual
    o.boca = J.U.uPat.value; o.river = kitDiseno('River Plate', K('River Plate')).pat; o.racing = kitDiseno('Racing Club', K('Racing Club')).pat; o.alterna = kitDiseno('River Plate', { c1: '#111111', c2: '#ffffff' }).pat;
    const asp = ['A B', 'C D', 'E F', 'G H', 'I J', 'K L', 'M N', 'O P'].map(x => JSON.stringify(e3dAspecto({ name: x, nat: 'BRA' }))); o.distintos = new Set(asp).size; o.igual = asp[0] === JSON.stringify(e3dAspecto({ name: 'A B', nat: 'BRA' }));
    o.altos = [mk('Bajo', 1, 'Boca Juniors', { _j3f: { height: 168 } }).cuerpo.scale.y, mk('Alto', 1, 'Boca Juniors', { _j3f: { height: 198 } }).cuerpo.scale.y];
    const G1 = mk('Arquero', 1, 'Boca Juniors', { isGK: true }); o.gk = G1.U.uGK.value; o.gkCol = G1.U.uC1.value.getHex() !== J.U.uC1.value.getHex();
    Math.random = mr; o.azar = n;
    // se ve: dibujarlo cambia los píxeles y el sombreador compila
    const Rd = _e3dSinAzar(() => new T.WebGLRenderer({ preserveDrawingBuffer: true })); Rd.setSize(120, 160); S.background = new T.Color(0x000000); S.add(new T.HemisphereLight(0xffffff, 0x888888, 2));
    [Q, D, P, G1].forEach(j => j.raiz.visible = false); S.children.forEach(c => { if (c.isGroup && c !== J.raiz) c.visible = false; }); const cam = new T.PerspectiveCamera(40, 0.75, 0.1, 50); cam.position.set(0, 1, 3.2); cam.lookAt(0, 0.95, 0); F.lod(J, 1); _e3dSinAzar(() => Rd.render(S, cam));
    const gl = Rd.getContext(), px = new Uint8Array(120 * 160 * 4); gl.readPixels(0, 0, 120, 160, gl.RGBA, gl.UNSIGNED_BYTE, px); let pint = 0, azul = 0, oro = 0; for (let i = 0; i < px.length; i += 4) { const a = px[i], c = px[i + 1], d = px[i + 2]; if (a + c + d > 30) pint++; if (d > a * 1.6 && d > 40) azul++; if (a > 110 && c > 60 && d < 60) oro++; } o.pint = pint; o.azul = azul; o.oro = oro;
    o.prog = Rd.info.programs.length; o.diag = Rd.info.programs.filter(q => q.diagnostics && !q.diagnostics.runnable).length; e3dSoltar140(); Rd.dispose();
    return o;
  });
  console.log('\n═══ EL JUGADOR ═══');
  chk('es una malla con 17 huesos, no piezas sueltas', R.es && R.huesos === 17 && R.mallas === 2, R.huesos + ' huesos, ' + R.mallas + ' mallas (cuerpo y sombra)');
  chk('de cerca la fina, de lejos la liviana, la sombra la mínima', R.fina > 10000 && R.liviana < 4000 && R.somb < 1000, [R.fina, R.liviana, R.somb].join(' / '));
  chk('los pesos de los huesos suman 1 en todos los vértices', R.malPeso === 0);
  chk('mide lo que mide una persona', R.alto > 1.75 && R.alto < 1.9, R.alto.toFixed(2) + ' m');
  chk('parado, los dos tobillos a la altura del piso', R.tob.every(y => Math.abs(y - 0.08) < 0.012), R.tob.map(y => y.toFixed(3)).join(' '));
  for (const k in R.pat) chk('el pie apoyado no patina: ' + k, R.pat[k] < 0.16, (R.pat[k] * 100).toFixed(1) + '% de lo que avanza (el muñeco de antes: 150-460%)');
  chk('la cabeza busca la pelota', R.mira > 0.8, R.mira.toFixed(2) + ' rad');
  chk('corriendo dobla los codos', R.codo < -0.8, R.codo.toFixed(2));
  chk('al trote, con la pelota atrás, va de espaldas sin darse vuelta', R.espaldas > 2.7, R.espaldas.toFixed(2));
  chk('el zurdo patea con la zurda, y la pierna sube', R.zurdo && R.pieP[2] > 0.4 && R.pieP[1] > 0.4, R.pieP.map(x => x.toFixed(2)).join(' '));
  chk('Boca con banda, River con faja, Racing con rayas', R.boca === 2 && R.river === 3 && R.racing === 1);
  chk('la camiseta alternativa va lisa', R.alterna === 0);
  chk('cada uno tiene su cara, y siempre la misma', R.distintos >= 7 && R.igual, R.distintos + ' de 8');
  chk('la altura es la de la ficha', Math.abs(R.altos[1] / R.altos[0] - 198 / 168) < 0.01);
  chk('el arquero con guantes y otra camiseta', R.gk === 1 && R.gkCol);
  chk('se dibuja, con los colores del club', R.pint > 1500 && R.azul > 300 && R.oro > 40 && R.diag === 0, R.pint + ' px, ' + R.azul + ' azules, ' + R.oro + ' dorados');
  chk('0 Math.random() al armar y al mover', R.azar === 0, R.azar);

  console.log('\n═══ EL PARTIDO ═══');
  const M = await pg.evaluate(async () => {
    const W = ms => new Promise(r => setTimeout(r, ms)), o = {}; localStorage.setItem('dt_fm3d', '1'); localStorage.setItem('dt_camJ189', 'dls'); localStorage.setItem('dt_ctrl', 'dls');
    startGame('boca'); autoFill(); await W(700); closeMod(); try { preseasonGarantizar(); } catch (e) { } G.day = 7; startFullMatch(false); await W(500); try { fmCloseHelp(); } catch (e) { }
    for (let i = 0; i < 100 && !(_FM3.on && _FM3.J); i++) await W(100); window.matchWeather = 'soleado'; cancelAnimationFrame(FM.raf); window.fmLoop = () => { };
    const f = FM; f.phase = 'play'; f.restart = null; for (let i = 0; i < 30; i++) fmTick(1); fm3DFrame();
    o.jugs = _FM3.J.jugs.length; o.con = _FM3.J.jugs.every(j => j.malla); o.llam = _FM3.R.info.render.calls; o.motor = f.my.every(p => p._j3club === undefined && p._j3f === undefined);
    _FM3.J.liviano(2); o.sinSombra = _FM3.J.jugs.every(j => !j.msom.visible && j.lod === 1); _FM3.J.liviano(0);
    o.save = JSON.stringify(G).includes('_j3');
    // el gol: la pelota sigue hasta la red, la infla y cae adentro
    const der = f.myAttRight, s = der ? 1 : -1, gl = der ? f.rightGL : f.leftGL, b = f.ball, g0 = f.myG; f.phase = 'play'; f.restart = null; f._ventaja = null; f.opp.forEach(q => { q.y = 90; q.x = f.VW / 2; });
    f.my.forEach(q => { q.x = f.VW / 2; }); Object.assign(b, { x: gl - s * 30, y: f.VH / 2 + 30, vx: s * 7, vy: 0.5, air: 0 }); b._hL = 1.2; b._hLx = b.x - s * 300; b._hLg = gl; b.isShot = 'my'; f._lastTouch = 'my';
    let fondo = 0, alto = 0, red = 0; const K = (f.rightGL - f.leftGL) / 105, tot0 = () => f._rp ? f._rp.tot : 0; let r0 = 0; 
    for (let i = 0; i < 80; i++) { fmTick(1); if (f.phase === 'goal_my') { if (!r0) r0 = tot0(); fondo = Math.max(fondo, (b.x - gl) * s / K); alto = Math.max(alto, b._hB || 0); } _FM3.J.sync(); fm3DRed(); red = Math.max(red, ..._FM3.E.arcos.map(a => a.userData.red.amp)); }
    o.gol = f.myG - g0; o.fondo = fondo; o.alto = alto; o.red = red; o.queda = (b.x - gl) * s / K; o.piso = b._hB || 0; o.graba = tot0() - r0;
    o.festeja = _FM3.J.jugs.some(j => /(gol|festeja)$/.test(j.ke));
    return o;
  });
  chk('los 22 son el jugador nuevo y el motor no se entera', M.jugs === 22 && M.con && M.motor && !M.save);
  chk('menos llamadas de dibujo que antes (363-490)', M.llam < 200, M.llam);
  chk('en un equipo lento: malla liviana y sin sombra proyectada', M.sinSombra);
  chk('la pelota del gol llega a la red y la infla', M.gol === 1 && M.fondo > 1.9 && M.fondo < 2.7 && M.red > 0.1, M.fondo.toFixed(2) + ' m, ' + (M.red * 100).toFixed(0) + ' cm de panza');
  chk('y cae adentro del arco', M.queda > 0.1 && M.piso < 0.3, 'a ' + M.queda.toFixed(2) + ' m de la línea');
  chk('la repetición graba hasta la red', M.graba > 40, M.graba + ' ticks más');
  chk('el equipo festeja', M.festeja);

  console.log('\n═══ DE PRIMERA ═══');
  const P = await pg.evaluate(() => {
    const f = FM, b = f.ball, o = {}; const arma = () => { const s = f.myAttRight ? 1 : -1, gl = f.myAttRight ? f.rightGL : f.leftGL; f.phase = 'play'; f.restart = null; f._ventaja = null; f._offPend = null;
      f.keys = { up: 0, dn: 0, lf: 0, rt: 0, z: 0, x: 0, c: 0, f: 0, e: 0, sprint: 0 }; f.joyVec = null; f._buf = null; f._idleT = 0; f.chargeA = f.chargeC = f.xHold = 0; f._bloqA = f._bloqB = f._bloqC = 0; f.slideRec = 0; f.slide = null;
      f.my.concat(f.opp).forEach((p, i) => { p.x = f.VW / 2 - s * (300 + i * 40); p.y = 60 + i * 66; p.vx = p.vy = 0; p._tiradoT = p._slideT = 0; p._solto = -99; }); const R = f.my[9], Q = f.my[7]; R.x = gl - s * 420; R.y = f.VH / 2 + 60; Q.x = R.x - s * 60; Q.y = R.y - 300;
      f.ctrl = 7; Object.assign(b, { x: Q.x + (R.x - Q.x) * 0.07, y: Q.y + (R.y - Q.y) * 0.07, vx: 0, vy: 0, air: 0, isShot: null, _spin: 0, _hL: null }); f._lastTouch = 'my'; f.possSide = 'my'; f._pase109 = null; f._quite = null;
      const dx = R.x - Q.x, dy = R.y - Q.y, m = Math.hypot(dx, dy); f.joyVec = { x: dx / m, y: dy / m, mag: 0.5 }; f.keys.x = 1; fmTick(1); fmTick(1); f.keys.x = 0; fmTick(1); f.joyVec = null; return R; };
    const corre = (tecla, suelta) => { const R = arma(); if (f.ctrl !== 9) return null; let lleg = -1, sale = -1; for (let t = 0; t < 120; t++) { f.keys[tecla] = t >= 5 && (!suelta || t < 14) ? 1 : 0; const pat0 = R._toqT; const d = Math.hypot(b.x - R.x, b.y - R.y); if (lleg < 0 && d < R.r + 27) lleg = t; if (sale < 0 && R._solto > 0 && f.ticks - R._solto < 3) sale = t; if (sale >= 0) break; fmTick(1); }
      return { lleg, sale, tiro: b.isShot === 'my', carga: f.chargeA, vino: f.ctrl }; };
    const v = (t, s) => { for (let i = 0; i < 6; i++) { const r = corre(t, s); if (r && r.lleg >= 0) return r; } return { lleg: -1, sale: -1 }; };
    o.tiro = v('z', true); o.pase = v('x', true); o.sigue = v('z', false); FM141.on = false; o.antes = v('z', true); FM141.on = true;
    // en defensa sigue sin dispararse solo
    arma(); f._pase109 = null; f.possSide = 'opp'; f._lastTouch = 'opp'; f.keys.z = 1; b.x = f.my[9].x + 300; f.ctrl = 9; fmTick(1); o.defensa = !f._buf && f._bloqA === 1; return o;
  });
  chk('A apretado mientras viene el pase: patea de primera al llegar', P.tiro.sale >= 0 && P.tiro.sale - P.tiro.lleg <= 4 && P.tiro.tiro, 'llega en ' + P.tiro.lleg + ', sale en ' + P.tiro.sale);
  chk('B: la toca de primera', P.pase.sale >= 0 && P.pase.sale - P.pase.lleg <= 4, 'llega en ' + P.pase.lleg + ', sale en ' + P.pase.sale);
  chk('si seguís apretando A no patea: sigue cargando', P.sigue.sale < 0 && P.sigue.carga > 0.5, 'carga ' + (P.sigue.carga || 0).toFixed(2));
  chk('(sin esto, el botón se perdía)', !(P.antes.sale >= 0 && P.antes.sale - P.antes.lleg <= 4));
  chk('lo apretado en defensa sigue sin dispararse al recuperarla', P.defensa);

  console.log('\n═══ LA FICHA Y LA RED DE SEGURIDAD ═══');
  const V = await pg.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)), o = {}; try { fmClean(); } catch (e) { } FM = null; document.getElementById('fm-ov')?.remove(); closeMod(); const p = G.squad[3]; openP(p.id, true); o.btn = !!document.getElementById('btnJug3D');
    abrirJugador3D(p.id); await W(900); o.abre = !!document.querySelector('#e3dOv canvas'); o.info = document.getElementById('e3dInfo')?.textContent; const S = _E3V && _E3V.escena; let sk = 0; S && S.S.traverse(m => { if (m.isSkinnedMesh) sk++; }); o.sk = sk; e3dCerrar(); o.cierra = !document.getElementById('e3dOv'); return o; });
  chk('la ficha tiene «Verlo en 3D» y abre y cierra', V.btn && V.abre && V.sk === 2 && V.cierra, V.info);
  const p2 = await nueva('**/jugador3d.js');
  const Z = await p2.evaluate(async () => { await new Promise(r => e3dCargar(r)); const S = new THREE.Scene(), F = e3dFab(S, 1), J = F.muneco({ name: 'Viejo', num: 4 }, { c1: '#c00', c2: '#fff' }); F.posar(J, { x: 0, z: 0, mv: 2, dt: 1 }); return { viejo: !F.es140, anda: !!J.bi.userData.codo, tres: !!window.THREE }; });
  chk('sin jugador3d.js el 3D anda igual, con el muñeco de antes', Z.viejo && Z.anda && Z.tres);
  chk('0 pedidos a la red', pide.length === 0, pide.slice(0, 2).join(' '));
  chk('0 errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log('\n' + (mal ? '❌ ' : '✅ ') + ok + ' en verde · ' + mal + ' en rojo'); await b.close(); process.exit(mal ? 1 : 0);
})();
