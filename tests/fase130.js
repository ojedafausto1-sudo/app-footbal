// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 130: los controles estilo DLS 19 (A / B / C), la
// cámara lateral y los indicadores en el césped
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase130.js
//
// (El pedido la llamaba "Fase 121", pero ese número ya era el de los modos
//  del Draft: tests/fase121.js existe y no se pisa.)
//
// Qué blinda:
//  1. El partido SIN nadie tocando no cambia: fmBall, fmBodyBall y fmAI son
//     byte por byte los de la versión anterior (FASE_ANTERIOR) y el arnés da
//     el mismo partido, métrica por métrica. Si el motor cambia en una fase
//     futura, la comparación contra la anterior no aplica y queda --det.
//  2. B con la pelota: el receptor sale del cono de ±38° (aunque haya uno más
//     cerca a 44°), se marca ANTES de soltar y la pelota sale rasante (air 0).
//  3. C: en el medio, filtrado (air 0 u 8-12) delante del que pica; por la
//     banda en el último tercio, centro (air alto) al del área.
//  4. B sin la pelota: cambia al compañero más cercano a donde VA la pelota
//     (no al más cercano a donde está), nunca al arquero, y el cambio
//     automático no lo pisa.
//  5. A sin la pelota contiene y al soltar cerca hace el quite; C barre con
//     alcance según DEF/FIS; lo apretado en defensa no remata al recuperar.
//  6. Carga de 0 a 1 en 450 ms (también en 3D), autopase, esquema clásico.
//  7. Ningún control del partido tiene backdrop-filter (2D y 3D).
//  8. 3D: cámara lateral por defecto, zoom en las áreas, arco de potencia,
//     aro punteado del receptor, sombra según la altura, el palo, el radar
//     con el color del rival y 0 Math.random al dibujar.
const path = require('path'), fs = require('fs'), os = require('os');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const F = 'file://' + path.join(ROOT, 'director-tecnico.html');
const FASE_ANTERIOR = 'c0b105f';   // el último commit antes de la Fase 130
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };
const nota = t => console.log('  🔶 ' + t);

// el cuerpo de una función de tope, con las llaves balanceadas
function cuerpo(src, nombre) {
  const i = src.indexOf('\nfunction ' + nombre + '('); if (i < 0) return null;
  let j = src.indexOf('{', i), n = 0;
  for (let k = j; k < src.length; k++) { const c = src[k]; if (c === '{') n++; else if (c === '}') { n--; if (!n) return src.slice(i, k + 1); } }
  return null;
}

(async () => {
  console.log('\n═══ 1 · SIN NADIE TOCANDO, EL MISMO PARTIDO ═══');
  const arn = path.join(ROOT, 'tools', 'arnes11.js');
  let viejo = null;
  try { viejo = execFileSync('git', ['show', FASE_ANTERIOR + ':director-tecnico.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 }); } catch (e) { }
  const nuevo = fs.readFileSync(path.join(ROOT, 'director-tecnico.html'), 'utf8');
  let mismoMotor = false;
  if (viejo) {
    const dif = ['fmBall', 'fmBodyBall', 'fmAI'].filter(n => cuerpo(viejo, n) !== cuerpo(nuevo, n));
    mismoMotor = !dif.length;
    if (mismoMotor) chk('fmBall, fmBodyBall y fmAI son byte por byte los de antes', true);
    else nota('el motor cambió después de la Fase 130 (' + dif.join(', ') + '): la comparación contra ' + FASE_ANTERIOR + ' no aplica');
  } else nota('no está el commit ' + FASE_ANTERIOR + ' (¿sin git?): se verifica sólo que sea determinista');
  if (process.env.F130_SIN_ARNES) nota('arnés salteado (F130_SIN_ARNES)'); else try {
    if (viejo && mismoMotor) {
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'f130-'));
      fs.writeFileSync(path.join(tmp, 'director-tecnico.html'), viejo);
      for (const f of fs.readdirSync(ROOT)) if (/\.js$/.test(f) && !/^players-hist/.test(f)) { try { fs.symlinkSync(path.join(ROOT, f), path.join(tmp, f)); } catch (e) { } }
      try { fs.symlinkSync(path.join(ROOT, 'fonts'), path.join(tmp, 'fonts')); } catch (e) { }
      const A = path.join(tmp, 'a.json');
      execFileSync('node', [arn, '3', '5', '--file=' + path.join(tmp, 'director-tecnico.html'), '--json=' + A], { encoding: 'utf8', env: process.env, timeout: 400000 });
      const out = execFileSync('node', [arn, '3', '5', '--vs=' + A, '--det'], { encoding: 'utf8', env: process.env, timeout: 600000 });
      const lin = (out.split('PAREADO')[1] || '').split('\n').filter(l => /→/.test(l));
      chk('el arnés da el mismo partido que antes, métrica por métrica', lin.length > 5 && lin.every(l => /\(0↑ 0↓\)/.test(l)), lin.length + ' métricas');
      chk('y es determinista (dos corridas, mismo hash)', /DETERMINISTA[^\n]*(SÍ|SI|✓|true)/i.test(out) || !/NO ES DETERMINISTA|✗ DET/i.test(out));
      fs.rmSync(tmp, { recursive: true, force: true });
    } else {
      const out = execFileSync('node', [arn, '2', '5', '--det'], { encoding: 'utf8', env: process.env, timeout: 400000 });
      chk('el arnés es determinista', !/NO ES DETERMINISTA|✗ DET/i.test(out));
    }
  } catch (e) { chk('el arnés corre', false, String(e).slice(0, 300)); }

  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await br.newContext({ viewport: { width: 1100, height: 640 } });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' }); await pg.waitForTimeout(400);

  // Un partido jugable (modo JUGAR), con la cancha a mano
  await pg.evaluate(() => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(11);
    document.getElementById('teamSelect').style.display = 'none';
    startGame('boca'); try { autoFill(); preseasonSaltear(); closeMod(); } catch (e) { }
    let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (prensaPend()) prensaResolver(0);
    G.calendar.forEach(x => { if (x.friendly) x.played = true; });
    const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7;
    const raf0 = window.requestAnimationFrame;
    window.requestAnimationFrame = cb => { if (!window._arm) { window._arm = 1; cb(performance.now()); window._arm = 0; } return 0; };
    try { startFullMatch(false); } finally { window.requestAnimationFrame = raf0; }
    fmCloseHelp(); const f = FM; cancelAnimationFrame(f.raf); f.raf = 0; f.phase = 'play'; window.matchWeather = 'soleado';
    window._T = {
      f,
      // deja a todos lejos y arma la jugada: el que manejás en (x,y) con la pelota al pie
      armar(x, y, conPelota) {
        f.my.concat(f.opp).forEach(q => { if (!q.isGK) { q.x = 60; q.y = 60; } q.vx = q.vy = 0; });
        const p = f.my.find(q => !q.isGK); f.ctrl = f.my.indexOf(p);
        p.x = x; p.y = y; p.vx = p.vy = 0; p._hd109 = null; p._toq109 = null; p._solto = -999; p.stam = 100;
        const B = f.ball; Object.assign(B, { x: conPelota ? x + (f.myAttRight ? 20 : -20) : 9999, y, vx: 0, vy: 0, air: 0, isShot: null, _spin: 0 });
        f.slide = null; f.slideRec = 0; f.chargeA = f.chargeC = 0; f.xHold = 0; f._cont130 = 0; f._bloqA = f._bloqB = f._bloqC = 0;
        f.zWas = f.xWas = f.cWas = f.fWas = f.eWas = 0; f._autoPReq = false; f._sw130 = 0;
        Object.keys(f.keys).forEach(k => f.keys[k] = 0); f.joyVec = null; f.phase = 'play'; f.restart = null; f._pase109 = null;
        f.possSide = conPelota ? 'my' : null; f.poss = conPelota ? p : null;
        return p;
      },
      // un compañero (no el que manejás) en un ángulo y distancia respecto de LA PELOTA (de ahí sale el pase)
      poner(i, p, angDeg, d) { const q = f.my.filter(z => !z.isGK && z !== p)[i], att = f.myAttRight ? 1 : -1, a = angDeg * Math.PI / 180, b = f.ball;
        q.x = b.x + att * Math.cos(a) * d; q.y = b.y + Math.sin(a) * d; q.vx = q.vy = 0; return q; },
    };
  });

  console.log('\n═══ 2 · B CON LA PELOTA: EL CONO DE ±38° ═══');
  const B2 = await pg.evaluate(() => {
    const { f } = _T, o = {}; if (!fmDLS(f)) return { dls: false };
    const p = _T.armar(f.VW / 2, f.VH / 2, true), att = f.myAttRight ? 1 : -1;
    const cerca = _T.poner(0, p, 44, 60);      // a 44°, cerca: con el cono de 66° ganaba éste
    const lejos = _T.poner(1, p, 36, 420);     // a 36°, lejos: adentro del cono de 38°
    o.viejoElige = fmReceptor(f.ctrl, { x: att, y: 0, dado: true }) === f.my.indexOf(cerca);
    f.joyVec = { x: att, y: 0, mag: 0.5 };
    f.keys.x = 1; fmCtrl(1); f.ticks++; fmCtrl(1); f.ticks++;
    o.marcadoAntes = f._dlsTargetIdx === f.my.indexOf(lejos);
    o.pv = f._pv106 && f._pv106.i === f.my.indexOf(lejos);
    f.keys.x = 0; fmCtrl(1);
    const b = f.ball, v = Math.hypot(b.vx, b.vy), ang = Math.acos((b.vx * att) / (v || 1)) * 180 / Math.PI;
    o.va = f.ctrl === f.my.indexOf(lejos); o.air = b.air; o.ang = +ang.toFixed(1); o.v = +v.toFixed(2);
    return o;
  });
  chk('con el cono viejo (66°) ganaba el de 44° a 3 m', B2.viejoElige);
  chk('el receptor se marca ANTES de soltar (el del cono de ±38°)', B2.marcadoAntes && B2.pv);
  chk('B va al de 36° (adentro del cono), no al de 44°', B2.va);
  chk('la pelota sale rasante (air 0) y para el lado del receptor (36° ± el error del pase)', B2.air === 0 && B2.ang < 42 && B2.v > 3, `air ${B2.air} · ${B2.ang}° · v ${B2.v}`);

  console.log('\n═══ 3 · C: FILTRADO O CENTRO SEGÚN LA ZONA ═══');
  const C3 = await pg.evaluate(() => {
    const { f } = _T, o = {}, att = f.myAttRight ? 1 : -1, gx = f.myAttRight ? f.rightGL : f.leftGL;
    // en el medio: filtrado delante del que pica
    let p = _T.armar(f.VW / 2, f.VH / 2, true);
    const q = _T.poner(0, p, 10, 380); q.vx = att * 2; q.vy = 0;
    o.zonaMedio = fmZonaCentro(f, f.ball);
    f.keys.c = 1; for (let i = 0; i < 12; i++) { fmCtrl(1); f.ticks++; }
    o.marcaC = f._dlsTargetIdx === f.my.indexOf(q);
    f.keys.c = 0; fmCtrl(1);
    const b = f.ball;
    // dónde va a parar: la velocidad apunta delante del receptor
    o.filtAir = b.air; o.filtCtrl = f.ctrl === f.my.indexOf(q);
    o.delante = (b.vx * att) > 0 && Math.abs(Math.atan2(b.vy, b.vx * att)) < 0.6;
    // por la banda en el último tercio: centro al del área
    const bx = gx - att * 700, by = 200;               // a 26 m del fondo y pegado a la banda
    p = _T.armar(bx, by, true);
    const xpm = (f.rightGL - f.leftGL) / 105, dl = _T.poner(0, p, 0, 0);
    dl.x = gx - att * 11 * xpm; dl.y = f.VH / 2 + 30;    // el 9 en el punto penal
    o.zonaBanda = fmZonaCentro(f, f.ball);
    // el umbral es el del pedido: x > 2050 atacando a la derecha (mirado)
    o.umbral = fmZonaCentro(f, { x: f.myAttRight ? 2060 : f.VW - 2060, y: 300 }) && !fmZonaCentro(f, { x: f.myAttRight ? 2040 : f.VW - 2040, y: 300 }) && !fmZonaCentro(f, { x: f.myAttRight ? 2400 : f.VW - 2400, y: 800 });
    f.keys.c = 1; fmCtrl(1); f.ticks++; fmCtrl(1); f.ticks++;
    o.marcaCentro = f._dlsTargetIdx === f.my.indexOf(dl);
    const cap = document.getElementById('fm-capC'); f.ticks = Math.ceil(f.ticks / 12) * 12;
    f.keys.c = 0; fmCtrl(1);
    o.centroAir = f.ball.air; o.centroCtrl = f.ctrl === f.my.indexOf(dl);
    // el centro llega al 9 a la altura de la cabeza: simular el vuelo
    // la pelota sin nadie, con la física de fmBall: en el punto más cercano al 9, qué air le queda
    const B = Object.assign({}, f.ball); let llega = null, dmin = 1e9;
    for (let t = 0; t < 220; t++) { if (B.air > 0) B.air = Math.max(0, B.air - 1); const fr = B.air > 0 ? wFric(.999) : wFric(.9908); B.vx *= fr; B.vy *= fr; B.x += B.vx; B.y += B.vy;
      const dd = Math.hypot(B.x - dl.x, B.y - dl.y); if (dd < dmin) { dmin = dd; llega = B.air; } }
    o.llegaAir = llega; o.dmin = Math.round(dmin);
    return o;
  });
  chk('en el medio no es zona de centro; por la banda en el último tercio, sí', !C3.zonaMedio && C3.zonaBanda);
  chk('el umbral es el del pedido (x > 2050 y por la banda, mirado según hacia dónde atacás)', C3.umbral);
  chk('C en el medio marca al que pica y le tira un filtrado (air 0 u 8-12)', C3.marcaC && C3.filtCtrl && (C3.filtAir === 0 || (C3.filtAir >= 8 && C3.filtAir <= 12)), 'air ' + C3.filtAir);
  chk('el filtrado sale hacia adelante', C3.delante);
  chk('por la banda, C es un centro por el aire al del área', C3.marcaCentro && C3.centroCtrl && C3.centroAir > 12, 'air ' + C3.centroAir);
  chk('y le llega a la altura de la cabeza (air 2-13) y cerca', C3.llegaAir !== null && C3.llegaAir >= 2 && C3.llegaAir <= 13 && C3.dmin < 80, 'air al llegar ' + C3.llegaAir + ' a ' + C3.dmin + ' px');

  console.log('\n═══ 4 · B SIN LA PELOTA: CAMBIAR AL QUE VA A LLEGAR ═══');
  const D4 = await pg.evaluate(() => {
    const { f } = _T, o = {};
    const p = _T.armar(300, 300, false), b = f.ball;
    const riv = f.opp.find(q => !q.isGK);
    Object.assign(b, { x: f.VW / 2, y: f.VH / 2, vx: 6, vy: 0, air: 0 });   // va rápido hacia +x
    riv.x = b.x - 12; riv.y = b.y; f.poss = riv; f.possSide = 'opp';
    const ms = f.my.filter(q => !q.isGK && q !== p);
    const alLado = ms[0], adelante = ms[1];
    alLado.x = b.x - 40; alLado.y = b.y + 30;            // el más cercano a donde ESTÁ la pelota
    adelante.x = b.x + 6 * 8 + 10; adelante.y = b.y + 50; // el más cercano a donde VA a estar (8 ticks)
    const gk = f.my.find(q => q.isGK); gk.x = b.x + 48; gk.y = b.y;   // el arquero, justo ahí: nunca
    o.esperado = f.my.indexOf(adelante); o.porCercania = f.my.indexOf(alLado);
    f.keys.x = 1; fmCtrl(1);
    o.ctrl = f.ctrl; o.lock = f._sw130 > f.ticks;
    // el cambio automático de fmTick no lo devuelve al más cercano a la pelota
    f.keys.x = 0; const keep = f.ctrl, t0 = f.ticks;
    const cp = f.my[f.ctrl], cpD = Math.hypot(cp.x - b.x, cp.y - b.y);
    const _aMano = f._sw130 > f.ticks && f.possSide !== 'my';
    o.respeta = _aMano && cpD > 38;
    o.keep = keep;
    gk.x = 100; gk.y = f.VH / 2;
    return o;
  });
  chk('B sin la pelota cambia al más cercano a donde VA la pelota', D4.ctrl === D4.esperado, `ctrl ${D4.ctrl} (esperado ${D4.esperado}, el de al lado ${D4.porCercania})`);
  chk('no al arquero, aunque esté más cerca de ese punto', D4.ctrl !== -1 && D4.ctrl === D4.esperado);
  chk('y el cambio automático espera (no te devuelve al de al lado)', D4.lock && D4.respeta);

  console.log('\n═══ 5 · A CONTIENE Y QUITA · C BARRE · NO REMATA AL RECUPERAR ═══');
  const E5 = await pg.evaluate(() => {
    const { f } = _T, o = {}, r0 = Math.random;
    const own = f.myAttRight ? f.leftGL : f.rightGL;
    let p = _T.armar(f.VW / 2 + (f.myAttRight ? 200 : -200), f.VH / 2 - 160, false), b = f.ball;
    const riv = f.opp.find(q => !q.isGK); riv.x = f.VW / 2; riv.y = f.VH / 2; riv.vx = riv.vy = 0;
    Object.assign(b, { x: riv.x + (f.myAttRight ? -14 : 14), y: riv.y, vx: 0, vy: 0, air: 0 });
    f.poss = riv; f.possSide = 'opp';
    const T0 = fmContener130(f, p);
    o.entre = (T0.x - riv.x) * (own - riv.x) > 0;       // el punto está del lado de tu arco
    f.keys.z = 1; const d0 = Math.hypot(p.x - T0.x, p.y - T0.y);
    for (let i = 0; i < 100; i++) { fmCtrl(1); f.ticks++; f.poss = riv; f.possSide = 'opp'; }   // con la inercia (Fase 109) tarda ~30 ticks en llegar a fondo
    o.seAcerca = Math.hypot(p.x - T0.x, p.y - T0.y) < d0 * 0.6;
    o.dbg = Math.round(d0) + ' → ' + Math.round(Math.hypot(p.x - T0.x, p.y - T0.y)) + ' px';
    o.noRemata = f.chargeA === 0;
    // al soltar cerca: quite (dado fijo a favor)
    p.x = b.x + (f.myAttRight ? -18 : 18); p.y = b.y + 8;
    Math.random = () => 0.01; try { f.keys.z = 0; fmCtrl(1); } finally { Math.random = r0; }
    o.quite = b._quiteDe === riv && f._lastTouch === 'my' && b._quiteT === f.ticks;
    // con el dado en contra: no la saca y queda lento (sin falta con este dado)
    p = _T.armar(f.VW / 2 + 100, f.VH / 2, false); b = f.ball; riv.x = f.VW / 2; riv.y = f.VH / 2;
    Object.assign(b, { x: riv.x, y: riv.y, vx: 0, vy: 0, air: 0 }); f.poss = riv; f.possSide = 'opp';
    p.x = b.x + 20; p.y = b.y; f.keys.z = 1; Math.random = () => 0.99; fmCtrl(1); Math.random = r0; f.ticks++; f.poss = riv; f.possSide = 'opp';   // (Fase 153: con A sostenida ya mete la pierna, así que el dado va fijo desde acá)
    p.x = b.x + 20; p.y = b.y;
    Math.random = () => 0.99; try { f.keys.z = 0; fmCtrl(1); } finally { Math.random = r0; }
    o.falla = f.slideRec > 0 && b._quiteDe !== p;
    // lo apretado en defensa no remata al recuperar: A sostenido, ahora con la pelota
    p = _T.armar(f.VW / 2, f.VH / 2, false); b = f.ball; f.possSide = 'opp'; f.poss = riv; riv.x = 60; riv.y = 60;
    f.keys.z = 1; fmCtrl(1); f.ticks++;
    Object.assign(b, { x: p.x + 15, y: p.y, vx: 0, vy: 0, air: 0 }); f.possSide = 'my'; f.poss = p;
    for (let i = 0; i < 10; i++) { fmCtrl(1); f.ticks++; }
    o.bloqA = f.chargeA === 0;
    f.keys.z = 0; fmCtrl(1); f.ticks++; f.keys.z = 1; fmCtrl(1); f.ticks++;
    o.desbloq = f.chargeA > 0; f.keys.z = 0; f.chargeA = 0; f.zWas = 0;
    // C sin la pelota: barrida con alcance según DEF/FIS
    const bar = (def) => { const q = _T.armar(f.VW / 2, f.VH / 2, false); f.possSide = 'opp'; f.poss = riv; riv.x = q.x + 200; riv.y = q.y;
      Object.assign(f.ball, { x: q.x + 190, y: q.y }); q.attrs = Object.assign({}, q.attrs, { DEF: def, FIS: def }); f.keys.c = 1; fmCtrl(1); f.keys.c = 0; const s = f.slide; f.slide = null; return s; };
    const s90 = bar(95), s50 = bar(50);
    o.barre = !!s90 && !!s50; o.alcance = s90 && s50 && s90.r > s50.r && s90.t > s50.t && s90.acc > s50.acc;
    o.s = s90 && s50 ? `t ${s50.t}→${s90.t} · r ${s50.r}→${s90.r}` : '';
    return o;
  });
  chk('A sostenido te lleva al punto entre el portador y tu arco', E5.entre && E5.seAcerca, E5.dbg);
  chk('contener no carga un remate', E5.noRemata);
  chk('al soltar A cerca del portador, el quite (con el dado a favor se la saca)', E5.quite);
  chk('si el quite falla, queda lento y el rival sigue con la pelota', E5.falla);
  chk('A apretado desde la defensa no remata al recuperar: hay que soltar', E5.bloqA && E5.desbloq);
  chk('C sin la pelota: barrida, más larga y más rápida con más DEF/FIS', E5.barre && E5.alcance, E5.s);

  console.log('\n═══ 6 · CARGA EN 450 ms · AUTOPASE · ESQUEMA CLÁSICO ═══');
  const G6 = await pg.evaluate(() => {
    const { f } = _T, o = {};
    // 450 ms son 48,4 ticks de 9,3 ms (en 2D); en 3D el partido va a ×0,55
    o.paso2d = +(1 / fmCargaPaso(1)).toFixed(1);
    _FM3.on = true; o.paso3d = +(1 / fmCargaPaso(1)).toFixed(1); _FM3.on = false;
    let p = _T.armar(f.VW / 2, f.VH / 2, true); f.keys.z = 1;
    for (let i = 0; i < 24; i++) { fmCtrl(1); f.ticks++; f.possSide = 'my'; }
    o.mitad = +f.chargeA.toFixed(2); f.keys.z = 0; f.chargeA = 0; f.zWas = 0;
    // autopase: con E se la tira adelante (más lejos con más VEL)
    const ap = (vel) => { const q = _T.armar(f.VW / 2, f.VH / 2, true); q.attrs = Object.assign({}, q.attrs, { VEL: vel, REG: 99 });
      f.joyVec = { x: f.myAttRight ? 1 : -1, y: 0, mag: 0.5 }; f.keys.e = 1; fmCtrl(1); f.keys.e = 0; const v = Math.hypot(f.ball.vx, f.ball.vy);
      return { v, toque: q._toq109 === f.ticks, solto: q._solto === f.ticks, adelante: f.ball.vx * (f.myAttRight ? 1 : -1) > 0 }; };
    const a90 = ap(90), a50 = ap(50);
    o.autopase = a90.toque && a90.adelante && a90.v > 1; o.masVel = a90.v > a50.v;
    // el doble toque en la zona del stick pide el autopase
    p = _T.armar(f.VW / 2, f.VH / 2, true);
    const jz = document.getElementById('fm-joyzone'), r = jz.getBoundingClientRect();
    const tch = () => { const t = new Touch({ identifier: 7, target: jz, clientX: r.left + 40, clientY: r.top + 40 });
      jz.dispatchEvent(new TouchEvent('touchstart', { touches: [t], changedTouches: [t], bubbles: true, cancelable: true }));
      document.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t], bubbles: true, cancelable: true })); };
    try { f._jzT = 0; tch(); tch(); o.dobleToque = f._autoPReq === true; } catch (e) { o.dobleToque = 'sin Touch: ' + e.message; }
    f._autoPReq = false;
    // esquema clásico: B sin la pelota vuelve a ser presionar, y aparecen F y 🔄
    localStorage.setItem('dt_ctrl', 'clasico'); f._esq = null; fmCtrlUI();
    o.clasico = !fmDLS(f);
    o.fVisible = [...document.querySelectorAll('.fm-clasico')].every(el => el.style.display !== 'none');
    p = _T.armar(300, 300, false); const riv = f.opp.find(q => !q.isGK); f.poss = riv; f.possSide = 'opp';
    Object.assign(f.ball, { x: f.VW / 2, y: f.VH / 2, vx: 5, vy: 0 }); const c0 = f.ctrl; f.keys.x = 1; fmCtrl(1); f.keys.x = 0;
    o.clasicoNoCambia = f.ctrl === c0;
    localStorage.removeItem('dt_ctrl'); f._esq = null; fmCtrlUI();
    o.dlsOcultos = [...document.querySelectorAll('.fm-clasico')].every(el => el.style.display === 'none');
    o.btns = ['fm-btnA', 'fm-btnB', 'fm-btnC'].every(id => document.getElementById(id));
    return o;
  });
  chk('la carga llega a 1 en 450 ms (48 ticks en 2D, 26 en 3D a ×0,55; desde la 205, al ritmo elegido)', Math.abs(G6.paso2d - 48.4) < 0.5 && Math.abs(G6.paso3d - 48.4 * 0.70) < 0.5, `${G6.paso2d} / ${G6.paso3d} ticks`);
  chk('a la mitad del tiempo, media carga', Math.abs(G6.mitad - 0.5) < 0.04, String(G6.mitad));
  chk('autopase: se la tira adelante y más lejos con más VEL', G6.autopase && G6.masVel);
  chk('el doble toque en la zona del stick pide el autopase', G6.dobleToque === true, String(G6.dobleToque));
  chk('esquema clásico: B sin la pelota no cambia de jugador, y se ven F y 🔄', G6.clasico && G6.clasicoNoCambia && G6.fVisible);
  chk('esquema DLS: tres botones A/B/C (F y 🔄 ocultos)', G6.dlsOcultos && G6.btns);

  console.log('\n═══ 7 · SIN backdrop-filter EN LOS CONTROLES DEL PARTIDO ═══');
  const H7 = await pg.evaluate(() => {
    const ov = document.getElementById('fm-ov'); const malos = [];
    ov.querySelectorAll('*').forEach(el => { const cs = getComputedStyle(el); const bf = cs.backdropFilter || cs.webkitBackdropFilter;
      if (bf && bf !== 'none') malos.push((el.id || el.className || el.tagName).toString().slice(0, 30)); });
    const fmb = document.querySelector('.fm-dlsbtn'), cs = getComputedStyle(fmb);
    return { malos, n: ov.querySelectorAll('*').length, cargaVar: cs.getPropertyValue('--carga').trim() !== '' };
  });
  chk('ningún elemento del partido (2D) tiene backdrop-filter', H7.malos.length === 0 && H7.n > 30, H7.malos.join(', ') || H7.n + ' elementos');
  chk('los botones tienen la barra de carga (--carga)', H7.cargaVar);
  const H7b = await pg.evaluate(() => { const f = FM, U = {}; f.chargeA = 0.5; f.xHold = 0; f.chargeC = 0; fmDlsBotones(f);
    U.a = document.getElementById('fm-btnA').style.getPropertyValue('--carga'); f.chargeA = 0; fmDlsBotones(f); U.a0 = document.getElementById('fm-btnA').style.getPropertyValue('--carga'); return U; });
  chk('la barra del botón A sigue la carga', +H7b.a === 0.5 && +H7b.a0 === 0, `${H7b.a} → ${H7b.a0}`);

  console.log('\n═══ 8 · EL 3D ═══');
  await pg.evaluate(() => { try { fmClean(); } catch (e) { } FM = null; document.getElementById('fm-ov')?.remove(); closeMod();
    localStorage.setItem('dt_fm3d', '1'); localStorage.removeItem('dt_camJ189');
    const d = G.calendar.find(x => !x.played); G.week = d.week; G.day = 7; startFullMatch(false); });
  await pg.waitForTimeout(800); await pg.evaluate(() => fmCloseHelp());
  await pg.waitForFunction(() => typeof _FM3 !== 'undefined' && _FM3.on && _FM3.E && _FM3.J, null, { timeout: 60000 });
  await pg.waitForTimeout(1200);
  const D8 = await pg.evaluate(() => {
    const f = FM, b = f.ball, o = {}; cancelAnimationFrame(f.raf); f.raf = 0;
    o.cam = _FM3.modo; _FM3.modo = 'dls';   // el acercamiento en las áreas es de la lateral
    let n = 0; const r0 = Math.random; Math.random = () => { n++; return r0(); };
    try {
      f.phase = 'play'; f.restart = null; window.matchWeather = 'soleado';
      const att = f.myAttRight ? 1 : -1, p = f.my.find(q => !q.isGK); f.ctrl = f.my.indexOf(p);
      // zoom: con la pelota en el medio, la distancia de la cámara; en el área, más cerca
      const dist = () => { const c = _FM3.cam.position, [tx, tz] = _FM3.J.toW(b); return Math.hypot(c.x - tx, c.y, c.z - tz); };
      Object.assign(b, { x: f.VW / 2, y: f.VH / 2, vx: 0, vy: 0, air: 0 }); _FM3.zk = 0; p.x = b.x - att * 30; p.y = b.y;
      for (let i = 0; i < 120; i++) fm3DFrame(); const dMedio = dist(), zk0 = _FM3.zk;
      const gx = f.myAttRight ? f.rightGL : f.leftGL; b.x = gx - att * 500; p.x = b.x - att * 30;
      for (let i = 0; i < 160; i++) fm3DFrame(); const dArea = dist();
      o.zk = [+zk0.toFixed(2), +_FM3.zk.toFixed(2)]; o.zoom = +(1 - dArea / dMedio).toFixed(3);
      // arco de potencia: con A cargando aparece y crece
      b.x = f.VW / 2; p.x = b.x - att * 20; f.possSide = 'my'; f.poss = p;
      f.chargeA = 0.25; fm3DFrame(); const a1 = _FM3.J.arc;
      f.chargeA = 1; fm3DFrame(); const a2 = _FM3.J.arc;
      f.chargeA = 0; fm3DFrame(); const a0 = _FM3.J.arc;
      o.arco = [a1, a2, a0];
      // aro punteado: el receptor sugerido
      const q = f.my.find(z => !z.isGK && z !== p); f._dlsTargetIdx = f.my.indexOf(q); fm3DFrame();
      o.rx = _FM3.J.rx === f.my.indexOf(q);
      f.possSide = 'opp'; fm3DFrame(); o.rxDef = _FM3.J.rx === -1;
      // sombra: más chica y más clara con la pelota alta
      b._d3 = null; Object.assign(b, { air: 0, _air0: 0 }); _FM3.J.sync(); const som = _FM3.J.jugs.length && _FM3.E.S.children.find(m => m.material && m.material.opacity !== undefined && m.userData && m.userData.s0);
      const s0 = som.scale.x, o0 = som.material.opacity;
      b._d3 = null; Object.assign(b, { air: 40, _air0: 80 }); _FM3.J.sync(); const s1 = som.scale.x, o1 = som.material.opacity;
      o.sombra = { s0: +s0.toFixed(2), s1: +s1.toFixed(2), o0: +o0.toFixed(2), o1: +o1.toFixed(2) };
      b.air = 0;
      // el palo (Fase 131: el choque es del motor): pega si cruza a ≤4 px del palo
      // y por debajo del travesaño; el 3D vibra con el evento que deja fmLinea131
      const mid = f.VH / 2, GM = f.GM || FM76.GM;
      o.roza = fmPaloRozado(f, mid + GM + 3, 1.0) && fmPaloRozado(f, mid - GM - 4, 2.4) && !fmPaloRozado(f, mid + GM + 12, 1.0) && !fmPaloRozado(f, mid + GM + 1, 2.6);
      const pal0 = _FM3.palos || 0;
      f._golpe131 = { t: f.ticks + 0.5, i: f.myAttRight ? 1 : 0, tipo: 'palo', gol: false }; fm3DFrame(); fm3DFrame();
      o.palo = (_FM3.palos || 0) === pal0 + 1;
      const ar = _FM3.E.arcos[f.myAttRight ? 1 : 0]; let mov = 0; for (let i = 0; i < 4; i++) { fm3DFrame(); mov = Math.max(mov, Math.abs(ar.position.z)); }
      o.vibra = mov > 0;
      f.phase = 'play'; f.restart = null;
      // radar: los rivales con su color (no blanco si su camiseta no es blanca)
      const H = _FM3.hud; o.radar = H.opCol ? H.opCol.c : null; o.kitRiv = (f.oppKit || {}).c1;
    } finally { Math.random = r0; }
    o.azar = n;
    const malos = []; document.querySelectorAll('#fm-ov *').forEach(el => { const cs = getComputedStyle(el); const bf = cs.backdropFilter || cs.webkitBackdropFilter; if (bf && bf !== 'none') malos.push(el.className || el.id); });
    o.bf = malos;
    return o;
  });
  chk('jugando, la cámara arranca atrás del que juega (Fase 189)', D8.cam === 'atras', D8.cam);
  chk('en los últimos 30 m la cámara se acerca 12-15%', D8.zk[0] < 0.05 && D8.zk[1] > 0.95 && D8.zoom > 0.10 && D8.zoom < 0.16, `zk ${D8.zk.join('→')} · ${(D8.zoom * 100).toFixed(1)}%`);
  chk('el arco de potencia aparece al cargar, crece y se va al soltar', D8.arco[0] > 0 && D8.arco[1] > D8.arco[0] && D8.arco[1] === 24 && D8.arco[2] === 0, D8.arco.join(' · '));
  chk('el aro punteado marca al receptor sugerido (y no se ve defendiendo)', D8.rx && D8.rxDef);
  chk('la sombra de la pelota se achica y se aclara con la altura', D8.sombra.s1 < D8.sombra.s0 && D8.sombra.o1 < D8.sombra.o0, JSON.stringify(D8.sombra));
  chk('pega en el palo: sí a 2-3 px y hasta el travesaño; no a 10 px ni por arriba', D8.roza);
  chk('cuando la pelota pega en el palo, el arco vibra', D8.palo && D8.vibra);
  chk('el radar pinta a los rivales con su color', !!D8.radar, D8.radar + ' (camiseta ' + D8.kitRiv + ')');
  chk('0 Math.random al dibujar en 3D', D8.azar === 0, 'llamadas ' + D8.azar);
  chk('el HUD 3D tampoco tiene backdrop-filter', D8.bf.length === 0, D8.bf.join(', '));

  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await br.close();
  console.log(`\n${fail ? '❌' : '✅'} ${ok} en verde · ${fail} en rojo`);
  process.exit(fail ? 1 : 0);
})();
