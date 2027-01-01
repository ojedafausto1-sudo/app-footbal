// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 183: aceleran casi como personas, se anticipan a la jugada
// (nadie llega tarde), y se elige cuánto dura el partido
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase183.js
const path = require('path'), { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..'), H = path.resolve(RAIZ, 'director-tecnico.html'), F = 'file://' + H, C = require('../tools/cinematica.js'), J = require('../tools/jugada-real.js');
let ok = 0, fail = 0; const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };
const nums = s => String(s).split(' · ').map(Number), errs = [];
// un proceso por tanda: dos pestañas del mismo navegador se turnan
const con = async f => { const b = await chromium.launch(); try { return await f(b); } finally { await b.close(); } };
(async () => {
  const cin = con(b => C.jugar(b, { file: H, seed: 5, n: 4 })), jug = [1, 9].map(q => con(b => J.jugar(b, { file: H, seed: q, n: 4 })));
  const b = await chromium.launch(), abre = async (w, h, tact) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!tact }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { if (!sessionStorage.x) { localStorage.clear(); sessionStorage.x = 1; } localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); }); await p.goto(F); await p.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } G.calendar.forEach(x => { if (x.friendly) x.played = true; }); const n = G.calendar.find(x => !x.played); G.week = n.week; G.day = 7; }); return p; };
  const p = await abre(1100, 760);

  console.log('\n═══ CUÁNTO DURA EL PARTIDO ═══');
  const D = await p.evaluate(async () => {
    const o = {}, arma = () => { let a = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = cb => { if (!a) { a = 1; cb(performance.now()); a = 0; } return 0; }; startFullMatch(true); window.requestAnimationFrame = raf; return FM; };
    o.def = fm183Dur(); showPreMatch(G.calendar.find(x => !x.played)); const g = document.querySelector('[aria-label="Duración del partido"]'), B = [...g.children]; o.n = B.length; o.tx = B.map(x => x.textContent); o.on0 = B.findIndex(x => x.classList.contains('on'));
    B[2].click(); o.on1 = [...g.children].map(x => x.getAttribute('aria-pressed')).join(); o.g = localStorage.getItem('dt_dur'); closeMod(); showPreMatch(G.calendar.find(x => !x.played)); o.on2 = [...document.querySelector('[aria-label="Duración del partido"]').children].findIndex(x => x.classList.contains('on')); closeMod();
    o.t = {}; for (const k of ['corto', 'normal', 'largo']) { localStorage.setItem('dt_dur', k); const f = arma(); o.t[k] = f.tpm; const q = f.my[5]; q.stam = 95; o['st' + k] = fm183K() * f.tpm; try { fmClean(); } catch (e) { } FM = null; }
    localStorage.setItem('dt_dur', 'cualquiera'); o.malo = fm183Dur(); localStorage.removeItem('dt_dur'); return o;
  });
  chk('sin tocar nada, el normal', D.def === 'normal' && D.on0 === 1);
  chk('se elige en la previa, y queda para el próximo', D.n === 3 && D.on1 === 'false,false,true' && D.g === 'largo' && D.on2 === 2, D.tx.join(' · '));
  chk('corto, normal y largo duran distinto de verdad', D.t.corto < D.t.normal && D.t.normal < D.t.largo && D.t.largo > D.t.corto * 2, JSON.stringify(D.t));
  chk('el cansancio es por partido, no por reloj', Math.abs(D.stcorto - D.stlargo) < 1e-6 && Math.abs(D.stnormal - D.stcorto) < 1e-6);
  chk('un valor raro guardado no rompe nada', D.malo === 'normal');
  for (const [w, h] of [[360, 740], [1280, 720]]) { const q = await abre(w, h, w < 500), r = await q.evaluate(() => { showPreMatch(G.calendar.find(x => !x.played)); const e = document.querySelector('[aria-label="Duración del partido"]'), k = [...e.children].map(x => x.getBoundingClientRect()); return { al: Math.min(...k.map(x => x.height)), an: Math.min(...k.map(x => x.width)), sale: document.documentElement.scrollWidth - innerWidth }; }); chk('los botones entran y se pueden tocar a ' + w, r.al >= 32 && r.an >= 60 && r.sale <= 0, JSON.stringify(r)); await q.context().close(); }

  console.log('\n═══ SE ANTICIPAN ═══');
  const A = await p.evaluate(() => {
    let a = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = cb => { if (!a) { a = 1; cb(performance.now()); a = 0; } return 0; }; startFullMatch(true); window.requestAnimationFrame = raf; const f = FM; for (let i = 0; i < 400; i++) fmTick(1);
    const s = f.myAttRight ? 1 : -1, own = f.myAttRight ? f.leftGL : f.rightGL, M = 26.4, pr = f.myProfEff || f.myProf || {}, B = f.ball, o = {}; B.x = own + s * 50 * M; B.y = f.VH / 2; f.possSide = 'opp'; f._ps171 = { my: 0, opp: 1, myA: 0, oppA: 1, t: f.ticks };
    const cen = f.my.filter(q => !q.isGK).sort((x, y) => (x.hx - y.hx) * s)[0], del = f.my.filter(q => !q.isGK).sort((x, y) => (y.hx - x.hx) * s)[0], L = (q, v, def) => { f._an183 = { t: f.ticks, x: B.x, v }; const r = fm171Lugar(f, q, 'my', f.my, f.myAttRight, B, def, pr); return Math.abs(r[0] - own) / M; };
    const v = 5 * M / 59; o.def = [L(cen, 0, true), L(cen, -s * v, true), L(cen, s * v, true)]; f._ps171 = { my: 1, opp: 0, myA: 1, oppA: 0, t: f.ticks }; o.at = [L(del, 0, false), L(del, s * v, false)];
    o.fn = Object.keys(G).filter(k => typeof G[k] === 'function').length; try { fmClean(); } catch (e) { } FM = null; return o;
  });
  chk('se les viene encima: el central ya está yendo para atrás', A.def[1] < A.def[0] - 3, A.def.map(x => x.toFixed(1)).join(' · ') + ' m de su arco (quieta · viene · se va)');
  chk('la jugada avanza: el de arriba sale antes', A.at[1] > A.at[0] + 3, A.at.map(x => x.toFixed(1)).join(' → '));

  console.log('\n═══ SE MUEVEN COMO PERSONAS ═══');
  const k = await cin; errs.push(...k.errs); const v = C.cuenta(k.S), g = q => nums(v[Object.keys(v).find(z => z.startsWith(q))]);
  chk('la aceleración, cerca de la de un partido real', g('acelera')[1] < 3.1, `p90 ${g('acelera')[1]} m/s² (en la 182, 3,8; real 2)`);
  // Fase 192: ahora se pueden dar vuelta corriendo; arrancan un poco antes y el camino es un poco menos recto
  chk('de caminar a correr, lo que tarda una persona', g('de 2 a 5')[1] > 1.22, `${g('de 2 a 5')[1]} s (en la 182, 1,1; real 1,7)`);
  chk('casi no se dan vuelta de golpe', g('se da vuelta')[0] < 0.42, `${g('se da vuelta')[0]} por minuto (en la 182, 0,8; real 0,14)`);
  chk('corren derecho', g('camino derecho')[0] >= 91, g('camino derecho')[0] + '%');

  console.log('\n═══ EL PARTIDO (8, tamaño normal) ═══');
  const R = await Promise.all(jug), T = R.flatMap(r => r.tramos), Q = J.jugadas(T); R.forEach(r => errs.push(...r.errs)); const st = q => R.reduce((a, r) => a + r.st[q], 0) / R.length; let pas = 0; for (const s of T) { if (s.length < 5) continue; const { R: L } = J.tenencias(s); L.forEach((r, i) => { const n = L[i + 1]; if (n && n.id !== r.id && n.tm === r.tm) pas++; }); }
  chk('hay más pases por partido', pas / 8 > 46, (pas / 8).toFixed(0) + ' que llegan por partido');
  chk('llegan compañeros al área', Q['compañeros en el área con la pelota a 16 m'] > 1.5, Q['compañeros en el área con la pelota a 16 m'] + ' (real 2,8-3)');
  chk('los goles, los de un partido', st('goles') > 1 && st('goles') < 5, st('goles').toFixed(1) + ' con ' + st('shots').toFixed(0) + ' remates');
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})();
