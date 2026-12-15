// ═══════════════════════════════════════════════════════════════════════
// FASE 131 — EL TRAVESAÑO Y LOS PALOS, DE VERDAD
// ═══════════════════════════════════════════════════════════════════════
// Verifica, con fmBall de verdad y la pelota puesta a mano (sin estadística):
//  1. Contra el travesaño de lleno rebota a la cancha; abajo y rozando entra;
//     arriba y rozando se va; por arriba del travesaño es saque de arco.
//  2. Contra el palo de lleno rebota; rozando por adentro entra ("palo y
//     adentro"); rozando por afuera se va.
//  3. Un pelotazo que cruza la línea entre los palos a 3 m no es gol.
//  4. Con FM131.on=false el motor es el de antes (una pelota a 3 m es gol).
//  5. Las alturas: la IA apunta casi siempre abajo y a veces la tira por
//     arriba; tu remate (DLS) sube con la carga y a fondo se va por arriba.
//  6. El arquero no toca lo que le pasa por arriba del alcance, el de campo lo
//     que le pasa por arriba de la cabeza, y cualquier patada borra la altura.
//  7. El dibujo: el remate sube en el aire, y si lo cortan cae desde ahí.
//  8. El arnés sigue siendo determinista y sin errores.
// ═══════════════════════════════════════════════════════════════════════
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const F = 'file://' + path.join(ROOT, 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pg = await br.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' }); await pg.waitForTimeout(400);

  const R = await pg.evaluate(() => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(7);
    document.getElementById('teamSelect').style.display = 'none';
    startGame('boca'); try { autoFill(); preseasonSaltear(); closeMod(); } catch (e) { }
    let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (prensaPend()) prensaResolver(0);
    G.calendar.forEach(x => { if (x.friendly) x.played = true; });
    const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7;
    const raf0 = window.requestAnimationFrame;
    window.requestAnimationFrame = cb => { if (!window._arm) { window._arm = 1; cb(performance.now()); window._arm = 0; } return 0; };
    try { startFullMatch(true); } finally { window.requestAnimationFrame = raf0; }
    const f = FM; cancelAnimationFrame(f.raf); f.raf = 0; window.matchWeather = 'soleado';
    const o = {};
    const dir = f.myAttRight ? 1 : -1, gl = f.myAttRight ? f.rightGL : f.leftGL, mid = f.VH / 2, GM = f.GM || FM76.GM;
    const K = fm131PxM(f), PC = GM + FM131.paloR * K, rP = (FM131.paloR + FM131.bolaR) * K, T = FM131.trav, rT = FM131.paloR + FM131.bolaR;
    // la pelota a 5 px de la línea, yendo derecho al arco, cruza en `y` a `h` m
    const tiro = (y, h, remate = true) => {
      f.phase = 'play'; f.restart = null; f._gkHold = null; f._golpe131 = null; f._lastTouch = 'my';
      const b = f.ball;
      Object.assign(b, { x: gl - dir * 5, y, vx: dir * 8, vy: 0, air: 0, _air0: 0, isShot: remate ? 'my' : null, _spin: 0, _hL: null, _hLx: null });
      if (remate) { b._hL = h; b._hLx = gl - dir * 400; b._hLg = gl; }
      const g0 = f.myG;
      fmBall(1);
      return { gol: f.myG > g0, fase: f.phase, rest: f.restart && f.restart.type, vuelve: b.vx * dir < 0, enCancha: (b.x - gl) * dir < 0, golpe: f._golpe131 && f._golpe131.tipo, x: b.x };
    };
    o.travLleno = tiro(mid, T);
    o.travAbajo = tiro(mid + 20, T - 0.8 * rT);
    o.travArriba = tiro(mid - 20, T + 0.8 * rT);
    o.arriba = tiro(mid, 2.9);
    o.abajo = tiro(mid + 30, 1.0);
    o.paloLleno = tiro(mid + PC, 1.0);
    o.paloAdentro = tiro(mid + PC - 0.8 * rP, 1.0);
    o.paloAfuera = tiro(mid - PC - 0.8 * rP, 1.0);
    o.afuera = tiro(mid + GM + 30, 1.0);
    // un pelotazo (no es remate) que cruza entre los palos en lo alto del vuelo
    f.phase = 'play'; f.restart = null; f._lastTouch = 'my';
    { const b = f.ball; Object.assign(b, { x: gl - dir * 5, y: mid, vx: dir * 8, vy: 0, air: 31, _air0: 60, isShot: null, _hL: null, _hLx: null });
      o.altoH = +fmAlturaM(30, 60).toFixed(2); const g0 = f.myG; fmBall(1); o.pelotazo = { gol: f.myG > g0, rest: f.restart && f.restart.type }; }
    // apagado: el motor de antes
    (0, eval)('FM131.on=false');
    o.apagado = tiro(mid, 2.9);
    o.apagadoPalo = tiro(mid + PC - 0.8 * rP, 1.0);
    (0, eval)('FM131.on=true');
    // las alturas
    const p = f.my.find(q => !q.isGK);
    Math.random = rng(99);
    const H = []; for (let i = 0; i < 3000; i++) H.push(fmAlturaIA(f, p, 75, 500, i % 3 ? 'area' : 'lejos'));
    H.sort((a, c) => a - c);
    o.ia = { med: +H[1500].toFixed(2), arriba: +(H.filter(h => h > T + rT).length / H.length * 100).toFixed(1), bajo: +(H.filter(h => h < 1).length / H.length * 100).toFixed(1) };
    const C = c => { const a = []; for (let i = 0; i < 400; i++) a.push(fmAlturaCarga(c, 80, 400, f)); a.sort((x, y) => x - y); return +a[200].toFixed(2); };
    o.carga = [C(0.1), C(0.5), C(0.8), C(1)];
    // el arquero y el de campo
    const gk = f.opp.find(q => q.isGK), b = f.ball;
    const enCamino = (q, h) => { f.phase = 'play'; f._gkHold = null; f._gkPass = null; Object.assign(b, { x: q.x - dir * 3, y: q.y, vx: dir * 7, vy: 0, air: 0, isShot: 'my', _hL: h, _hLx: q.x - dir * 600, _hLg: gl }); };
    enCamino(gk, 3.6); o.gkAlto = { toca: fmBodyBall(gk, b, 'opp'), sigue: b._hL === 3.6 };
    const de = f.opp.find(q => !q.isGK);
    enCamino(de, 2.9); de.x = gl - dir * 60; b.x = de.x - dir * 3; b.y = de.y; b._hLx = de.x - dir * 600;
    o.campoAlto = { toca: fmBodyBall(de, b, 'opp'), sigue: b._hL === 2.9, h: +fmRemateH(b, de.x).toFixed(2) };
    // (el bloqueo con el cuerpo es una tirada: se prueba hasta que la toque)
    o.campoBajo = { toca: false, borra: false, nunca: true };
    for (let i = 0; i < 40 && !o.campoBajo.toca; i++) {
      enCamino(de, 0.5); b.x = de.x - dir * 3; b.y = de.y; b._hLx = de.x - dir * 600;
      const t = fmBodyBall(de, b, 'opp'); if (t) o.campoBajo = { toca: true, borra: !(b._hL > 0) };
      else if (!(b._hL > 0)) o.campoBajo.nunca = false;   // no la tocó pero borró: mal
    }
    b._hL = 2; fmPatea(p); o.pateaBorra = !(b._hL > 0);
    // el dibujo: el remate sube en el aire y, si lo cortan, cae desde donde estaba
    f.phase = 'play'; f._gkHold = null;
    Object.assign(b, { x: gl - dir * 200, y: mid, vx: dir * 8, vy: 0, air: 0, _air0: 0, isShot: 'my', _hL: 2.0, _hLx: gl - dir * 600, _hLg: gl, _bote: null, _hB: 0 });
    f._kq = []; f._kqA = []; fm106Post(f);
    o.dibujo = { h: +fmAlturaPelota(f).toFixed(2), esperado: +fmRemateH(b).toFixed(2) };
    b._hL = null; b.isShot = null; fm106Post(f);
    o.cae = { h: +fmAlturaPelota(f).toFixed(2), bote: !!b._bote };
    // el evento para el 3D
    tiro(mid, T); o.evento = f._golpe131 ? { tipo: f._golpe131.tipo, gol: f._golpe131.gol } : null;
    return o;
  });

  console.log('\n═══ 1 · EL TRAVESAÑO ═══');
  chk('de lleno contra el travesaño: rebota y sigue en juego', !R.travLleno.gol && R.travLleno.vuelve && R.travLleno.enCancha && R.travLleno.fase === 'play' && R.travLleno.golpe === 'trav', JSON.stringify(R.travLleno));
  chk('pega abajo del travesaño, rozando: entra', R.travAbajo.gol && R.travAbajo.golpe === 'trav');
  chk('pega arriba del travesaño, rozando: se va (saque de arco)', !R.travArriba.gol && R.travArriba.rest === 'goalkick' && R.travArriba.golpe === 'trav');
  chk('por arriba del travesaño: no es gol, saque de arco', !R.arriba.gol && R.arriba.rest === 'goalkick' && !R.arriba.golpe);
  chk('a 1 m entre los palos: gol', R.abajo.gol && !R.abajo.golpe);

  console.log('\n═══ 2 · LOS PALOS ═══');
  chk('de lleno contra el palo: rebota y sigue en juego', !R.paloLleno.gol && R.paloLleno.vuelve && R.paloLleno.fase === 'play' && R.paloLleno.golpe === 'palo', JSON.stringify(R.paloLleno));
  chk('rozando el palo por adentro: palo y adentro', R.paloAdentro.gol && R.paloAdentro.golpe === 'palo');
  chk('rozando el palo por afuera: se va', !R.paloAfuera.gol && R.paloAfuera.rest === 'goalkick' && R.paloAfuera.golpe === 'palo');
  chk('a 30 px del palo: afuera, sin tocar nada', !R.afuera.gol && R.afuera.rest === 'goalkick' && !R.afuera.golpe);

  console.log('\n═══ 3 · EL PELOTAZO Y EL MOTOR DE ANTES ═══');
  chk('un pelotazo que cruza entre los palos a ' + R.altoH + ' m no es gol', R.altoH > 2.7 && !R.pelotazo.gol && R.pelotazo.rest === 'goalkick');
  chk('con FM131.on=false, a 2,9 m entre los palos es gol (el motor de antes)', R.apagado.gol && !R.apagado.golpe);
  chk('y rozando el palo por adentro también, sin choque', R.apagadoPalo.gol && !R.apagadoPalo.golpe);

  console.log('\n═══ 4 · LAS ALTURAS ═══');
  chk('la IA apunta casi siempre abajo: mediana bajo 1,6 m', R.ia.med < 1.6, 'mediana ' + R.ia.med + ' m · ' + R.ia.bajo + '% por debajo de 1 m');
  chk('y a veces la tira por arriba del travesaño (2-20%)', R.ia.arriba >= 2 && R.ia.arriba <= 20, R.ia.arriba + '%');
  chk('tu remate sube con la carga', R.carga[0] < R.carga[1] && R.carga[1] < R.carga[2] && R.carga[2] < R.carga[3], R.carga.join(' → ') + ' m');
  chk('un toque va abajo y a fondo se va por arriba del travesaño', R.carga[0] < 0.5 && R.carga[3] > 2.44 + 0.17);

  console.log('\n═══ 5 · QUIÉN LA TOCA ═══');
  chk('el arquero no toca lo que le pasa más alto que su alcance', !R.gkAlto.toca && R.gkAlto.sigue);
  chk('el de campo no toca lo que le pasa por arriba de la cabeza', !R.campoAlto.toca && R.campoAlto.sigue, R.campoAlto.h + ' m');
  chk('lo que le pasa a la altura del cuerpo sí, y borra la altura', R.campoBajo.toca && R.campoBajo.borra);
  chk('cualquier patada nueva borra la altura del remate', R.pateaBorra);

  console.log('\n═══ 6 · EL DIBUJO ═══');
  chk('el remate se dibuja subiendo en el aire', R.dibujo.h > 0.5 && Math.abs(R.dibujo.h - R.dibujo.esperado) < 0.01, JSON.stringify(R.dibujo));
  chk('si lo cortan, cae desde donde estaba (no aparece en el pasto)', R.cae.bote && R.cae.h > 0.3, JSON.stringify(R.cae));
  chk('el choque deja el evento para el 3D (vibra el arco)', R.evento && R.evento.tipo === 'trav' && !R.evento.gol);

  console.log('\n═══ 7 · EL ARNÉS ═══');
  if (process.env.F131_SIN_ARNES) console.log('  🔶 arnés salteado (F131_SIN_ARNES)');
  else try {
    const out = execFileSync('node', [path.join(ROOT, 'tools', 'arnes11.js'), '2', '3', '--det'], { encoding: 'utf8', env: process.env, timeout: 400000 });
    chk('el arnés es determinista', /DETERMINISTA\? SÍ/.test(out));
    chk('y sin errores de página', !/ERRORES DE PÁGINA/.test(out));
  } catch (e) { chk('el arnés corre', false, String(e).slice(0, 300)); }

  chk('0 errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await br.close();
  console.log(`\n${ok} ✓ · ${fail} ✗`);
  process.exit(fail ? 1 : 0);
})();
