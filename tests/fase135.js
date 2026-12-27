// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 135: el ancla lejana de la reconstrucción de valores
// ═══════════════════════════════════════════════════════════════════════
// Suárez 2017 tenía 86 y Arnautovic 88. Su valor no era de Transfermarkt sino
// la reconstrucción de la Fase 103, y la promediaba con sus €0,8M del
// Groningen de 2006 proyectados 11 años. Ahora un ancla a más de 4 años, o la
// de un pibe proyectada a su madurez, no cuenta.
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase135.js
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const R = path.resolve(__dirname, '..');
const F = 'file://' + path.join(R, 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const tool = fs.readFileSync(path.join(R, 'tools/hist-valores.js'), 'utf8');
  chk('la herramienta descarta las anclas lejanas', /if \(Math\.abs\(d\) > ANCLA_MAX\) continue;/.test(tool) && /const ANCLA_MAX = 4;/.test(tool));
  chk('y la de un pibe proyectada más de 2 años', /if \(d > 2 && q\.a <= 21\) continue;/.test(tool));
  const v = execFileSync('node', [path.join(R, 'tools/hist-valores.js'), '--verdad'], { encoding: 'utf8' });
  // Fase 158: la verdad es la base de hoy, que se renueva (con la de julio daba
  // 0,43; con la de diciembre, medio año más lejos, 0,51). Lo que se exige es que
  // las anclas acerquen, no un número de una base que ya no está.
  const m = v.match(/verdad 2026, todos: n (\d+) · con anclas sesgo (-?[\d.]+) \|err\| ([\d.]+) · sólo traspaso -?[\d.]+\/([\d.]+)/);
  chk('contra el valor real de hoy, las anclas acercan', m && +m[1] > 1000 && +m[3] <= +m[4] - 0.04, m ? `sesgo ${m[2]} · |err| ${m[3]} contra ${m[4]} sin anclas · n ${m[1]}` : v.slice(0, 200));

  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pg = await b.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(F, { waitUntil: 'load' }); await pg.waitForTimeout(400);
  const r = await pg.evaluate(async () => {
    await new Promise(res => cargarTemporada(2017, res)); aplicarTemporada(2017);
    const P = n => PLAYERS_DB.filter(r => r[1] === n).map(r => { const p = _filaAJugador(r); return { c: r[5], r: p.rat, v: p.val }; });
    const L = PLAYERS_DB.map(r => _filaAJugador(r).rat);
    return { s: P('Luis Suárez').find(x => x.c === 'Barcelona'), a: P('Marko Arnautovic')[0], n91: L.filter(x => x >= 90).length };
  });
  chk('Suárez 2017 (Barcelona) queda arriba de 88', r.s && r.s.r >= 88, r.s && `${r.s.r} (€${r.s.v}M)`);
  chk('Arnautovic 2017 queda abajo de Suárez', r.a && r.s && r.a.r < r.s.r, r.a && `${r.a.r} (€${r.a.v}M)`);
  chk('2017 no se llena de figuras de 90 (Fase 184)', r.n91 >= 3 && r.n91 <= 14, r.n91 + ' jugadores');
  const c = await pg.evaluate(async () => {
    await new Promise(res => { const s = document.createElement('script'); s.src = 'draft-cartas.js'; s.onload = res; document.head.appendChild(s); });
    const D = window.DRAFT_CARTAS, i = D.cols.indexOf('nombre'), a = D.cols.indexOf('anio'), md = D.cols.indexOf('media');
    const s = D.c.filter(x => x[i] === 'Luis Suárez' && x[a] >= 2014 && x[a] <= 2018);
    return { v: D.v, s: s.map(x => x[a] + ':' + x[md]) };
  });
  chk('las cartas del Draft se regeneraron con versión nueva', c.v >= 3, 'v' + c.v);
  chk('y Suárez tiene su carta de figura en esos años', c.s.some(x => +x.split(':')[1] >= 88), c.s.join(' '));
  chk('sin errores de página', errs.length === 0, errs.slice(0, 2).join(' | '));
  console.log(`\n${ok} ok · ${fail} fallan`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
