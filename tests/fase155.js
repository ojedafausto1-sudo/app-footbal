// Fase 155: los de arriba juegan sobre la última línea rival, el equipo sube junto, el que
// la lleva los espera (salvo contra) y al área llegan más.
const path = require('path'), { chromium } = require('playwright'), { jugadas, jugar } = require('../tools/jugada-real.js');
let v = 0, x = 0; const chk = (n, c, d) => { c ? v++ : x++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (d !== undefined ? ' — ' + d : '')); };
(async () => {
  const b = await chromium.launch(), errs = [], pg = await b.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); } catch (e) { } }); await pg.goto('file://' + path.join(__dirname, '..', 'director-tecnico.html'));
  await pg.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } G.day = 7; startFullMatch(true); }); await pg.waitForTimeout(1200);
  const M = await pg.evaluate(() => { FM171.on = false; /* el dibujo de la Fase 155; el de la 171 tiene su prueba */ const f = FM; cancelAnimationFrame(f.raf); f.phase = 'play'; const s = f.myAttRight ? 1 : -1, own = s > 0 ? f.leftGL : f.rightGL, gol = s > 0 ? f.rightGL : f.leftGL, m = 26.4, o = {};
    // la pelota a 50 m del arco rival; la última línea rival a 30
    const arma = (atras, vuelven) => { f.ticks += 40; f._es155 = {}; f._ln146 = {}; f._transSide = null; f.ball.x = gol - s * 50 * m; f.ball.y = 800; f.poss = f.my.find(q => !q.isGK); let i = 0; for (const q of f.my) if (!q.isGK) q.x = q === f.poss ? f.ball.x : gol - s * (30 + atras + (i++) * 0.5) * m; let j = 0; for (const q of f.opp) q.x = q.isGK ? gol : gol - s * (j++ < vuelven ? 30 : 70) * m; };
    const E = () => fm155Espera(f, 'my', f.my, f.ball, 50, s);
    arma(15, 8); o.lejos = E(); arma(1, 8); o.cerca = E(); arma(15, 3); o.contra = E();
    arma(15, 8); const q = f.my.filter(p => !p.isGK).map(p => fm154Lugar(f, p, 'my', f.my, f.myAttRight, f.ball, false, { line: .5, width: .5 })), xs = q.map(z => Math.abs(gol - z[0]) / m); o.arriba = Math.min(...xs); o.atras = Math.max(...xs) - 50; return o; });
  chk('con los de arriba lejos, el que la lleva espera', M.lejos === true);
  chk('si ya llegaron, ataca', M.cerca === false);
  chk('y con pocos rivales atrás es contra: no espera', M.contra === false);
  chk('el lugar del más adelantado es la última línea rival', Math.abs(M.arriba - 32) < 2.5, 'a ' + (M.arriba - 30).toFixed(1) + ' m de ella');
  chk('y el último no queda colgado atrás', M.atras > 10 && M.atras < 24, M.atras.toFixed(1) + ' m detrás de la pelota'); await pg.close();
  const R = []; for (const l of [[1, 2, 3], [4, 5, 6]]) R.push(...await Promise.all(l.flatMap(seed => ['', 'FM155.on=false'].map(set => jugar(b, { n: 4, seed, set })))));
  const de = i => { const r = R.filter((_, k) => k % 2 === i), J = jugadas(r.flatMap(z => z.tramos)); J.goles = r.reduce((a, z) => a + z.st.goles, 0) / 6; J.rem = r.reduce((a, z) => a + z.st.shots, 0) / 6; return J; }, A = de(0), B = de(1), K = 'compañeros en el área con la pelota a ';
  R.forEach(r => errs.push(...r.errs));
  const cmp = (k, f, real) => [k, f, B[k] + ' → ' + A[k] + ' (real ' + real + ')'], C = (n, k, f, real) => chk(n, f(A[k], B[k]), cmp(k, 0, real)[2]);
  C('con la pelota en el área llegan más compañeros', K + '16 m', (a, z) => a > z - 0.35 && a > 1.35 /* Fase 182: los dos lados pesan */, '2,8-3');
  C('y ya están llegando antes', K + '27 m', (a, z) => a > z - 0.2 && a > 0.8, '1,8');
  C('se pierde menos la pelota', 'posesiones por minuto', (a, z) => a < z && a < 8.9, '5,8');
  C('el que la lleva no va siempre al pique', 'velocidad conduciendo (m/s)', (a, z) => a < z - 0.4 && a > 1.9, '2,5');
  C('se juega más por las bandas', 'por las bandas %', (a, z) => a > z + 4 && a < 64, '50');
  C('los pases siguen llegando', 'pases que llegan %', (a, z) => a > 75 && a > z - 1, '85');
  chk('y se sigue pateando y haciendo goles', A.rem > 5 && A.goles > 0.9 && A.goles < 3.6, A.rem.toFixed(1) + ' remates · ' + A.goles.toFixed(2) + ' goles (antes ' + B.goles.toFixed(2) + ')');
  chk('0 errores de página', !errs.length, errs[0]);
  await b.close(); console.log(x ? `❌ ${v} en verde · ${x} en rojo` : `✅ ${v} en verde · 0 en rojo`); process.exit(x ? 1 : 0);
})();
