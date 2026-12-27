// Fase 171: cada uno se para donde se para uno de verdad (tablas de dos partidos reales) y no
// persigue la pelota desde 40 metros: corren mucho menos y al área llegan más.
//   NODE_PATH=/opt/node22/lib/node_modules node tests/fase171.js
const path = require('path'), { chromium } = require('playwright'), { jugadas, jugar } = require('../tools/jugada-real.js');
let v = 0, x = 0; const chk = (n, c, d) => { c ? v++ : x++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (d !== undefined ? ' — ' + d : '')); };
// qué parte del tiempo van entre v0 y v1 m/s los que no tienen la pelota
const van = (tr, v0, v1) => { let a = 0, n = 0; for (const s of tr) for (let i = 5; i < s.length; i += 2) { const f = s[i], g = s[i - 5], dt = f.t - g.t; if (dt <= 0 || dt > 1) continue; const m = new Map(g.p.map(p => [p[3], p])); for (const p of f.p) { const q = m.get(p[3]); if (p[2] || !q) continue; const w = Math.hypot(p[0] - q[0], p[1] - q[1]) / dt; if (w > 12) continue; n++; if (w > v0 && w <= v1) a++; } } return +(100 * a / n).toFixed(1); };
(async () => {
  const b = await chromium.launch(), errs = [], pg = await b.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); } catch (e) { } }); await pg.goto('file://' + path.join(__dirname, '..', 'director-tecnico.html'));
  await pg.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } G.day = 7; startFullMatch(true); }); await pg.waitForTimeout(1200);
  const M = await pg.evaluate(() => { const f = FM, o = {}; cancelAnimationFrame(f.raf); f.phase = 'play';
    // las tablas: de atrás para adelante y con la pelota, cada vez más arriba
    o.orden = [true, false].every(d => { for (let bD = 4; bD < 102; bD += 7) { let a = -1; for (let r = 0; r <= 9; r += 0.5) { const z = fm171X(d, bD, r); if (z < a - 1e-6) return false; a = z; } } return true; });
    o.sube = [0, 4, 9].every(r => { let a = -1; for (let bD = 4; bD < 102; bD += 7) { const z = fm171X(false, bD, r); if (z < a - 1e-6) return false; a = z; } return true; });
    const E = f.my, aR = f.myAttRight, own = aR ? f.leftGL : f.rightGL, s = aR ? 1 : -1, m = fmPxM, L = (bx, def, prof) => { f._ps171 = { my: def ? 0 : 1, opp: def ? 1 : 0, myA: def ? 0 : 1, oppA: def ? 1 : 0, t: f.ticks }; return E.filter(p => !p.isGK).map(p => fm171Lugar(f, p, 'my', E, aR, { x: own + s * bx * m, y: f.VH / 2 }, def, prof || { line: 0.5, width: 0.5 })).map(q => (q[0] - own) * s / m).sort((a, b) => a - b); };
    const A = L(80, false), D = L(35, true); o.largoA = A[9] - A[0]; o.area = A.filter(z => z > 105 - 27).length; o.largoD = D[9] - D[0]; o.fondo = D[0];
    const p0 = JSON.stringify(E.map(p => p._ord)); const alta = L(50, true, { line: 0.9, width: 0.5 }), baja = L(50, true, { line: 0.1, width: 0.5 }); o.linea = alta[0] - baja[0];
    // jugando vos, el rival no se queda esperando a los que vienen atrás
    o.hum = [f.watch = true, f.watch = false].map(w => { f.watch = w; f._auto = false; return [fm171Hum(f, 'opp'), fm171Hum(f, 'my')].join(); }).join(' | '); f.watch = true; return o; });
  chk('el lugar de cada uno va en orden y sube con la pelota', M.orden && M.sube);
  chk('atacando hay gente arriba; defendiendo, un bloque corto', M.area >= 3 && M.largoD < 38 && M.fondo > 5, `${M.area} a 27 m del arco · bloque de ${M.largoD.toFixed(0)} m`);
  chk('la línea del técnico se sigue notando', M.linea > 4, M.linea.toFixed(1) + ' m');
  chk('el rival de una persona sabe que lo es', M.hum === 'false,false | true,false', M.hum); await pg.close();
  const R = []; for (const l of [[1, 2, 3], [4, 5, 6]]) R.push(...await Promise.all(l.flatMap(seed => ['', 'FM171.on=false'].map(set => jugar(b, { n: 4, seed, set })))));
  const de = i => { const r = R.filter((_, k) => k % 2 === i), T = r.flatMap(z => z.tramos), J = jugadas(T); J.corre = van(T, 4, 13); J.camina = van(T, 0.6, 2); J.goles = r.reduce((a, z) => a + z.st.goles, 0) / 6; J.rem = r.reduce((a, z) => a + z.st.shots, 0) / 6; return J; }, A = de(0), B = de(1), K = 'compañeros en el área con la pelota a ';
  R.forEach(r => errs.push(...r.errs)); const C = (n, k, f, real) => chk(n, f(A[k], B[k]), B[k] + ' → ' + A[k] + ' (real ' + real + ')');
  C('corren mucho menos', 'corre', (a, z) => a < z * 0.93 /* Fase 183: con más peso, sin la 171 también corren menos (32%; eran 40) */ && a < 31, '13%');
  C('y caminan más: el que está lejos de la jugada no trota', 'camina', (a, z) => a > z - 4 && a > 24, '42%');
  C('con la pelota a 16 m del arco no llegan menos', K + '16 m', (a, z) => a > z - 0.25 && a > 1.4 /* cada tanda de 12 partidos da entre 1,4 y 2,1 con el mismo código (60 partidos: 1,76); acá sólo se ve que no se caiga */, '2,8-3');
  C('ni a 27 m', K + '27 m', (a, z) => a > z - 0.2 && a > 0.75, '1,8');
  C('los pases siguen llegando', 'pases que llegan %', a => a > 75, '85');
  C('se sigue jugando por las bandas', 'por las bandas %', a => a > 38 && a < 62, '50');
  chk('y se sigue pateando y haciendo goles', A.rem > 5.5 && A.goles > 0.9 && A.goles < 3.4, A.rem.toFixed(1) + ' remates · ' + A.goles.toFixed(2) + ' goles (antes ' + B.goles.toFixed(2) + ')');
  chk('0 errores de página', !errs.length, errs[0]);
  await b.close(); console.log(x ? `❌ ${v} en verde · ${x} en rojo` : `✅ ${v} en verde · 0 en rojo`); process.exit(x ? 1 : 0);
})();
