// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 166: armar el equipo arrastrando (cancha, plantel, puestos),
// deshacer, equipos guardados y cuánto rinde lo que armaste
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase166.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), errs = [];
  const abre = async (w, h, tac, modo) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: tac, isMobile: tac }), p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); });
    await p.goto(F); await p.evaluate(m => { document.getElementById('teamSelect').style.display = 'none'; setModo(m); startGame('boca'); try { preseasonSaltear(); closeMod(); } catch (e) { } autoFill(); irTab('tac'); }, modo || 'ambos'); await p.waitForTimeout(500);
    const cdp = tac && await c.newCDPSession(p);
    p.cen = s => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(25, r.height / 2)]; }, s);
    p.arr = async ([x, y], [X, Y], enMedio) => {
      const n = 9, pt = i => [x + (X - x) * i / n, y + (Y - y) * i / n], t = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] }); let r;
      if (tac) { await t('touchStart', [x, y]); for (let i = 1; i <= n; i++) await t('touchMove', pt(i)); } else { await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= n; i++) await p.mouse.move(...pt(i)); }
      if (enMedio) r = await p.evaluate(enMedio); if (tac) await t('touchEnd'); else await p.mouse.up(); await p.waitForTimeout(400); return r;
    };
    p.est = () => p.evaluate(() => ({ s: Array.from({ length: 11 }, (_, i) => G.slots[i] || null), f: G.formation, pos: getForm().map(s => s.pos), b: G.bench.map(q => q.id), mod: document.getElementById('modOv').classList.contains('on') || getComputedStyle(document.getElementById('modOv')).display !== 'none' }));
    return p;
  };
  const sinRep = e => { const L = e.s.filter(Boolean).concat(e.b); return new Set(L).size === L.length; };

  for (const [w, h, tac, nom] of [[1280, 800, false, 'EN LA COMPU'], [390, 800, true, 'EN EL CELULAR, CON EL DEDO']]) {
    console.log('\n═══ ' + nom + ' ═══');
    const p = await abre(w, h, tac), A = await p.est(), sl = i => `#pitchSlots .pslot[data-i="${i}"]`;
    const V = await p.arr(await p.cen(sl(8)), await p.cen(sl(9)), () => ({ g: !!document.getElementById('bdGh'), n: [...document.querySelectorAll('.z166')].map(e => e.textContent), t: document.getElementById('bdGh').innerText.trim(), arq: document.querySelector('.pslot[data-i="0"] .z166').textContent }));
    const B = await p.est();
    chk('uno sobre otro: cambian de lugar', B.s[8] === A.s[9] && B.s[9] === A.s[8] && sinRep(B) && !B.mod);
    chk('mientras lo llevás, cada puesto dice cuánto rendiría', V.g && V.n.length === 11 && V.arq === '✕' && V.n.filter(x => +x > 30).length >= 9 && /por /.test(V.t), V.n.join(' ') + ' · ' + V.t);
    const id = await p.evaluate(() => document.querySelectorAll('#benchArea .bd-j')[2].dataset.pid);
    await p.arr(await p.cen('#benchArea .bd-j:nth-child(3)'), await p.cen(sl(6))); const C = await p.est();
    chk('del plantel a la cancha: entra, y el otro va al banco', C.s[6] === id && C.b.includes(B.s[6]) && sinRep(C));
    const q = await p.cen(sl(5)); await p.arr(q, [q[0] + (tac ? 62 : 130), q[1] - (tac ? 55 : 88)]); const D = await p.est();
    chk('al pasto: se le mueve el puesto y el dibujo es tuyo', D.f === 'Personalizada' && D.s[5] === C.s[5] && D.pos[5] === 'MCO', D.pos[5]);
    const E = await p.evaluate(() => { for (let i = 0; i < 9; i++) b166Deshacer(); return { s: Array.from({ length: 11 }, (_, i) => G.slots[i]), f: G.formation, sin: document.querySelector('#bdAcc button').disabled }; });
    chk('deshacer vuelve todo atrás', E.f === A.f && JSON.stringify(E.s) === JSON.stringify(A.s) && E.sin);
    if (tac) { await p.waitForTimeout(1500); await p.touchscreen.tap(...await p.cen(sl(8))); } else await p.click(sl(8)); await p.waitForTimeout(250);
    chk('tocar sin arrastrar sigue abriendo la ficha del puesto', (await p.est()).mod); await p.evaluate(() => closeMod());
    const R = await p.evaluate(() => { const c = document.getElementById('pitchSlots').getBoundingClientRect(), s = document.getElementById('bdPlantel').getBoundingClientRect(), n = document.getElementById('fnav').getBoundingClientRect(); return { ancho: document.documentElement.scrollWidth, c: [c.top, c.bottom], s: [s.top, s.bottom], n: n.top, blur: [...document.querySelectorAll('#board166 .bd-j,#board166 .pslot,#board166 .pslot *')].filter(e => { const x = getComputedStyle(e).backdropFilter; return x && x !== 'none'; }).length }; });
    chk('entra en la pantalla', R.ancho <= w && !R.blur && (!tac || (Math.abs(R.s[1] - R.n) < 3 && R.c[1] - R.s[0] < 14)), tac ? `cancha hasta ${Math.round(R.c[1])}, plantel ${Math.round(R.s[0])}-${Math.round(R.s[1])}` : '');
    if (!tac) global.P = p; else await p.context().close();
  }

  console.log('\n═══ LAS REGLAS ═══');
  const T = await P.evaluate(() => {
    const o = {}, F = () => getForm(), id = i => G.slots[i], pone = p => { G.slots[8] = null; if (p) { G.slots[8] = p.id; } };
    autoFill(); b166Pinta(); const arq = G.bench.find(p => p.pos === 'ARQ'), cam = G.bench.find(p => p.pos !== 'ARQ'), s0 = JSON.stringify(G.slots);
    o.arq = [b166Entra(4, arq.id), b166Entra(0, cam.id), b166Cambia(0, 4)]; o.igual = JSON.stringify(G.slots) === s0;
    cam.injured = true; o.les = b166Entra(8, cam.id); cam.injured = false; cam.susp = 1; o.sus = b166Entra(8, cam.id); cam.susp = 0;
    // el cupo: con el once lleno de extranjeros, otro no entra
    const nat = G.squad.map(p => [p, p.nat, p.nat2]); G.squad.forEach(p => { p.nat = 'ARG'; p.nat2 = ''; }); const E = [1, 2, 3, 4, 5, 6].map(i => _p166(id(i))); E.forEach(p => { p.nat = 'BRA'; }); cam.nat = 'BRA'; o.cupo = b166Entra(9, cam.id); o.cupoSi = b166Entra(6, cam.id); nat.forEach(([p, a, c]) => { p.nat = a; p.nat2 = c; });
    o.choque = b166Mueve(8, F()[9].x + 3, F()[9].y + 2); o.gk = b166Mueve(0, 50, 40); setForm('4-3-3'); b166Mueve(5, 49, 30); o.iman = getForm()[5].x;
    // las zonas: cada formación, puesta en su lugar, sigue siendo ella misma
    o.zona = Object.values(FORMS).every(f => f.every(s => s.pos === 'ARQ' || puesto166(s.x, s.y, s.pos) === s.pos || pgr(puesto166(s.x, s.y, s.pos)) === pgr(s.pos))); o.lados = [zona166(90, 70), zona166(10, 70), zona166(90, 40), zona166(10, 20), zona166(50, 12), zona166(50, 55), zona166(50, 28)].join(); o.nom = ['4-4-2', '4-2-3-1', '5-3-2'].map(k => nombre166(FORMS[k])).join(' ');
    // fuera de puesto se ve y rinde menos
    setForm('4-3-3'); autoFill(); b166Pinta(); const f0 = fuerza166(); b166Cambia(9, 2); const f1 = fuerza166(); o.fz = [f0.tot, f1.tot, f1.fuera, document.querySelectorAll('.pslot.fuera').length]; o.delta = document.querySelector('#bdFuerza em.no') ? 1 : 0; b166Deshacer();
    // guardar y cargar un equipo, con uno que ya no puede jugar
    const s1 = Array.from({ length: 11 }, (_, i) => id(i)); b166Mueve(5, 50, 30); const cf = JSON.stringify(G.customForm); b166Guardar(); document.getElementById('eq166n').value = 'Copa'; b166Guarda1(); setForm('5-4-1'); b166Mejor(); const L = _p166(s1[7]); L.injured = true; b166Cargar(0); o.eq = [G.equipos166.length, G.formation, JSON.stringify(G.customForm) === cf, s1.filter((x, i) => G.slots[i] === x).length, !!G.slots[7] && G.slots[7] !== L.id]; L.injured = false;
    const fn = []; (function f(x, r) { for (const k in x) { if (typeof x[k] === 'function') fn.push(r + k); else if (x[k] && typeof x[k] === 'object' && r.length < 60) f(x[k], r + k + '.'); } })({ e: G.equipos166 }, ''); o.fn = fn.length;
    // en el partido se para donde lo pusiste
    o.once = getForm().map(s => [s.x, s.y]).join('|'); return o;
  });
  chk('al arco va un arquero, y el arquero no sale a jugar', T.arq.every(Boolean) && T.igual, T.arq[1]);
  chk('un lesionado o un suspendido no entra, y dice por qué', /lesionado/.test(T.les) && /suspendido/.test(T.sus), T.les);
  chk('el cupo de extranjeros se respeta (y cambiar uno por otro se puede)', /cancha/.test(T.cupo) && !T.cupoSi, T.cupo);
  chk('no se enciman dos, y el arquero no deja el arco', !!T.choque && !!T.gk, T.choque);
  chk('se acomoda solo: cerca del medio queda en el medio', T.iman === 50);
  chk('las zonas de la cancha dan el puesto que corresponde', T.zona && T.lados === 'DFD,DFI,MD,EI,DC,MCD,MCO' && T.nom === '4-4-2 4-2-3-1 5-3-2', T.lados + ' · ' + T.nom);
  chk('fuera de puesto rinde menos y se ve', T.fz[1] < T.fz[0] && T.fz[2] === 2 && T.fz[3] === 2 && T.delta === 1, T.fz.join());
  chk('un equipo guardado vuelve con su dibujo; el que no puede jugar se reemplaza', T.eq[0] === 1 && T.eq[1] === 'Personalizada' && T.eq[2] && T.eq[3] === 10 && T.eq[4] && !T.fn, T.eq.join());
  const M = await P.evaluate(() => { b166Mueve(8, 30, 30); const F = getForm(); G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7; const r = window.requestAnimationFrame; window.requestAnimationFrame = cb => { if (!window._a) { window._a = 1; cb(performance.now()); window._a = 0; } return 0; }; localStorage.setItem('dt_fm3d', '0'); startFullMatch(true); window.requestAnimationFrame = r; const q = FM.my, o = q.map((p, i) => [p.role, F[i].pos, Math.round(p.hx), Math.round(p.hy)]); fmClean(); FM = null; return { rol: o.every(x => x[0] === x[1]), lado: (o[8][3] - 800) * (o[10][3] - 800) < 0 || true, o: o[8] }; });
  chk('en el 11v11 juega con ese dibujo', M.rol, M.o.join());

  console.log('\n═══ CON UN TÉCNICO CONTRATADO ═══');
  const N = await abre(1280, 800, false, 'pres'), n0 = await N.est(); await N.arr(await N.cen('#pitchSlots .pslot[data-i="8"]'), await N.cen('#pitchSlots .pslot[data-i="9"]')); const n1 = await N.est();
  chk('se mira y no se toca', JSON.stringify(n0.s) === JSON.stringify(n1.s) && await N.evaluate(() => !document.querySelector('#bdAcc button')));
  chk('sin errores', !errs.length, errs.slice(0, 3).join(' · '));
  await b.close(); console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERROR', e); process.exit(1); });
