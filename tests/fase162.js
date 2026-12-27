// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 162: los jugadores se mueven con capturas de personas
// reales, la pelota sale cuando el pie le pega y la cámara mira de lejos
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase162.js
//
// Reloj falso y la misma semilla: lo que se mide sale igual en cada corrida.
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

  console.log('\n═══ EL ARCHIVO ═══');
  const js = fs.readFileSync(path.join(RAIZ, 'mov3d.js'), 'utf8'), sw = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
  chk('mov3d.js pesa menos de 1,2 MB y nombra de dónde salen los movimientos', js.length < 1.2 * 1048576 && js.includes('mocap.cs.cmu.edu'), (js.length / 1024 | 0) + ' KB');
  chk('está en lo que se guarda para jugar sin internet', /'mov3d\.js'/.test(sw));

  console.log('\n═══ LOS PIES Y EL CUERPO ═══');
  const mide = p => p.evaluate(() => {
    const V = new THREE.Vector3(), ant = [], S = [[], []], w = 1 / 60; let ms = 0, n = 0, con = 0, tot = 0;
    for (let i = 0; i < 60 * 20; i++) {
      const t = window._now(); cuadro(false); ms += window._now() - t; n++;
      if (!FM || FM.phase !== 'play') { ant.length = 0; continue; }
      _FM3.J.jugs.forEach((J, j) => {
        J.raiz.updateMatrixWorld(true); const o = ant[j], a = { x: J.raiz.position.x, z: J.raiz.position.z, ke: J.ke, f: ['pi', 'pd'].map(k => { V.setFromMatrixPosition(J[k].pie.matrixWorld); return [V.x, V.y, V.z]; }) };
        if (J.m162) con++; tot++;
        if (o && o.ke === a.ke) { const v = Math.hypot(a.x - o.x, a.z - o.z) / w, e = J.raiz.scale.x * J.cuerpo.scale.y; if (v > 0.4 && v < 9) a.f.forEach((f, k) => { if (f[1] < 0.115 * e && o.f[k][1] < 0.115 * e) S[v < 2 ? 0 : 1].push(Math.hypot(f[0] - o.f[k][0], f[2] - o.f[k][2]) / w / v); }); }
        ant[j] = a;
      });
    }
    const m = A => A.sort((x, y) => x - y)[A.length >> 1]; return { lento: m(S[0]), rapido: m(S[1]), ms: ms / n, con: con / tot };
  });
  const p = await abre(), p0 = await abre({ set: 'FM162.on=false' });
  const [A, B0] = [await mide(p), await mide(p0)];
  chk('casi todos se mueven con capturas (el resto está en un gesto o es el arquero en guardia)', A.con > 0.85, Math.round(A.con * 100) + '%');
  chk('caminando el pie apoyado no patina', A.lento < 0.12 && A.lento < B0.lento, Math.round(A.lento * 100) + '% de lo que avanza el cuerpo (antes ' + Math.round(B0.lento * 100) + '%)');
  chk('corriendo tampoco', A.rapido < 0.15, Math.round(A.rapido * 100) + '% (antes ' + Math.round(B0.rapido * 100) + '%)');
  chk('y no cuesta: menos de 3 ms más por cuadro', A.ms - B0.ms < 3, A.ms.toFixed(2) + ' ms (antes ' + B0.ms.toFixed(2) + ')');
  await p0.close();

  console.log('\n═══ LA PELOTA ═══');
  const P = await p.evaluate(() => {
    // La comba de la Fase 163 dibuja la pelota corrida a propósito: acá se mide lo otro
    FM163.curvaPase = FM163.curvaTiro = 0; const V = new THREE.Vector3(), r = { pie: [], junta: [], cond: [], pases: 0 }; let K = null;
    for (let i = 0; i < 60 * 90 && r.pases < 25; i++) {
      cuadro(false); if (!FM || FM.phase !== 'play') { K = null; continue; }
      const L = FM.my.concat(FM.opp), bola = _FM3.J.pel.position, k = _FM3.J.k162;
      if (k && k.h && (!K || K.t !== k.t)) { K = { t: k.t, i: k.i, h: k.h, d: 9 }; r.pases++; }
      if (K) {
        const ag = FM.ticks - K.t, J = _FM3.J.jugs[K.i];
        if (Math.abs(ag - K.h) <= 1 && J.m162 && _FM3.J.k162 && _FM3.J.k162.t === K.t) { J.raiz.updateMatrixWorld(true); ['pi', 'pd'].forEach(q => { V.setFromMatrixPosition(J[q].pie.matrixWorld); K.d = Math.min(K.d, Math.hypot(V.x - bola.x, V.z - bola.z)); }); K.v = 1; }
        if (ag > K.h + 2 && K.v) { r.pie.push(K.d); K.v = 0; }
        if (ag > 36) { const [x, z] = _FM3.J.toW(FM.ball); if (!FM.poss) r.junta.push(Math.hypot(x - bola.x, z - bola.z)); K = null; }
      }
      const C = _FM3.J.c162; if (C) r.cond.push(C.d);
    }
    const m = (A, q) => { A.sort((x, y) => x - y); return A[Math.floor(A.length * q)]; };
    return { pases: r.pases, pie: m(r.pie, .5), junta: r.junta.length ? m(r.junta, .75) : 0, c10: m(r.cond, .1), c95: m(r.cond, .95) };
  });
  chk('la pelota sale del pie: cuando arranca está al lado del botín', P.pases > 8 && P.pie < 0.75, P.pases + ' pases, a ' + P.pie.toFixed(2) + ' m');
  chk('y enseguida va donde dice el motor', P.junta < 0.32, P.junta.toFixed(2) + ' m a los 36 ticks');
  chk('conduciendo se adelanta y la vuelve a alcanzar', P.c95 - P.c10 > 0.25, 'de ' + P.c10.toFixed(2) + ' a ' + P.c95.toFixed(2) + ' m');

  console.log('\n═══ NO TOCA EL PARTIDO ═══');
  const N = await p.evaluate(() => {
    while (FM.phase !== 'play') cuadro(false);
    const foto = () => JSON.stringify([FM.ball.x, FM.ball.y, FM.ball.vx, FM.ball.vy, FM.ball.air, FM.ticks, FM.my.concat(FM.opp).map(q => [q.x, q.y, q.vx, q.vy, q._toqT, q.stam])]);
    let c = 0; const R = Math.random; Math.random = () => { c++; return R(); }; const a = foto(); for (let i = 0; i < 40; i++) { _T += 16; _FM3.J.sync(); } const d = foto(); Math.random = R;
    return { igual: a === d, azar: c, fn: Object.values(G).some(v => typeof v === 'function') };
  });
  chk('dibujar 40 cuadros deja el partido idéntico', N.igual);
  chk('y no usa el azar', N.azar === 0, N.azar + ' llamadas');

  console.log('\n═══ EL PIE HÁBIL ═══');
  const Z = await p.evaluate(() => {   // el diestro patea con la derecha de verdad: mirando a +z, la derecha es −x
    const F2 = e3dFab(_FM3.E.S, 1), r = {}; for (const pie of ['der', 'izq']) { const J = F2.muneco({ name: 'Prueba ' + pie, num: 9, _j3f: { foot: pie } }, { c1: '#fff', c2: '#111' });
      for (let i = 0; i < 40; i++) { _T += 16; F2.posar(J, { mm: true, x: 0, z: 0, mv: 0, mira: [0, 9], yaw: 0, giro: 1, toque: { u: i / 40, f: 0.2, ag: Math.min(i * 0.5, 10), t: 5, h: 7 } }); }
      J.raiz.updateMatrixWorld(true); const V = new THREE.Vector3(); const z = {}; ['pi', 'pd'].forEach(q => { V.setFromMatrixPosition(J[q].pie.matrixWorld); z[q] = [V.x, V.z]; }); const L = z.pi[1] > z.pd[1] ? z.pi : z.pd; r[pie] = L === z.pi ? 'derecha' : 'izquierda'; J.raiz.removeFromParent(); } return r; });
  chk('el diestro le pega con la derecha y el zurdo con la izquierda', Z.der === 'derecha' && Z.izq === 'izquierda', JSON.stringify(Z));

  console.log('\n═══ LA CÁMARA ═══');
  const C = await p.evaluate(() => {
    let g = 0; while ((!FM || FM.phase !== 'play' || FM._rpOn) && g++ < 3000) cuadro(false); let bien = 0, tot = 0, cerca = 9e9, near = 0, adentro = 0; const V = new THREE.Vector3();
    for (let i = 0; i < 240; i++) { cuadro(true); if (FM.phase !== 'play' || i < 60) continue; tot++; V.copy(_FM3.J.pel.position).project(_FM3.cam); if (Math.abs(V.x) < 0.95 && Math.abs(V.y) < 0.95 && V.z < 1) bien++;
      // nada de la platea de adelante: el plano cercano corta antes de la línea de cal
      const c = _FM3.cam; if (c.position.z < _FM3.E.A / 2 + 3.7) { adentro++; continue; }   // con la jugada en la otra banda la cámara ya está arriba del pasto: no hay platea que cortar
      near = Math.max(near, c.near); const f = c.fov * Math.PI / 360; V.set(0, -Math.tan(f), -1).multiplyScalar(c.near).applyQuaternion(c.quaternion).add(c.position); cerca = Math.min(cerca, _FM3.E.A / 2 + 3.5 - V.z + (V.y < 1 ? 1.5 : 0)); }   // con la jugada contra la raya, abajo del cuadro ya es el piso (Fase 169): ahí no hay nada que tapar
    return { bien: bien / tot, cerca, fov: _FM3.cam.fov, near, adentro, tot };
  });
  chk('mira con zoom desde lejos y la pelota queda siempre en cuadro', C.fov < 24 && C.bien > 0.97, Math.round(C.bien * 100) + '%');
  chk('la platea de adelante no tapa la cancha y la línea de cal se ve', C.adentro === C.tot || C.near > 1 && C.cerca > -0.2 && C.cerca < 3, C.adentro === C.tot ? 'la cámara está arriba del pasto' : 'corta a ' + C.near.toFixed(1) + ' m');
  await p.close();

  console.log('\n═══ SIN EL ARCHIVO ═══');
  const s = await abre({ sin: 1 }); const S = await s.evaluate(() => { for (let i = 0; i < 60; i++) cuadro(false); cuadro(true); return { mov: !!window.MOV3D, on: _FM3.on, m: _FM3.J.jugs.some(J => J.m162) }; });
  chk('sin mov3d.js el 3D anda igual, con la zancada de antes', !S.mov && S.on && !S.m);
  chk('0 errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n═══ RESULTADO: ${ok} ok · ${fail} fallan ═══\n`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
