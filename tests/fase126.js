// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 126: la valoración de los árbitros y las cuentas de la liga
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase126.js
//
// Qué blinda:
//  1. Cada partido le deja una nota a su árbitro; la valoración sube o baja
//     con la ventana de 5 partidos (determinista) y una orden cumplida baja la
//     nota.
//  2. En una temporada se mueven para los dos lados sin que el plantel se
//     hunda; al cerrar: premio al mejor, cumplen años, se retiran y suben de
//     la escuela. «Mandarlo al ascenso» lo saca hasta fin de temporada.
//  3. Las cuentas: toda la caja pasa por los rubros, cierran con la
//     temporada; fondo de solidaridad, aumento a los árbitros, el paro.
//  4. Los expedientes nuevos (licencia, postergar) y una gestión de la Fase
//     124 sin los campos nuevos.
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { if (!sessionStorage.getItem('_f126')) { localStorage.clear(); sessionStorage.setItem('_f126', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);
  await pg.evaluate(() => {
    window.confirm = () => true;
    window.__res = () => { while (LP.pend.length) { const e = LP.pend[0], O = LP_EV[e.k].ops(e); let j = O.findIndex(x => x[3] !== 'mal' && !/Pedir|Negarse/.test(x[0]) && (!x[4] || x[4]())); if (j < 0) j = 0; const L0 = LP.pend.length; lpResolver(0, j); if (LP.pend.length === L0) LP.pend.shift(); } };
    ligaPresAbrir();
  });

  console.log('\n═══ LA NOTA DE CADA PARTIDO ═══');
  const N = await pg.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 4040); __res();
    const M = LP.des.m.map(x => x.r), tP0 = M.map(r => LP.arb[r].tP);
    lpJugar(); drCerrarOfer();
    const notas = LP.ult.map(r => r[9]);
    const o = { todas: notas.every(n => typeof n === 'number' && n >= 1.5 && n <= 9.8), cada: M.every((r, k) => LP.arb[r].tP === tP0[k] + 1 && LP.arb[r].nt.length === 1),
      rango: [Math.min(...notas), Math.max(...notas)] };
    // la ventana: determinista
    const A = { n: 'Prueba', niv: 70, hon: 60, nt: [], w: [0.5, 0.5, 0.5, 0.5], tN: 0, tP: 0, vt: 0, vtT: -99 };
    o.sube = lpArbAnota(A, 8, 0.5, 'x') === 1 && A.niv === 71 && A.w.length === 0;
    A.w = [-0.5, -0.5, -0.5, -0.5]; o.baja = lpArbAnota(A, 4, -0.5, 'x') === -1 && A.niv === 70;
    A.w = [0.5, -0.5, 0.5, -0.5]; o.igual = lpArbAnota(A, 6.5, 0.1, 'x') === 0 && A.niv === 70 && A.w.length === 5;
    A.w = [0.5, 0.5, 0.5]; o.pocos = lpArbAnota(A, 8, 0.5, 'x') === 0;
    for (let k = 0; k < 10; k++) lpArbAnota(A, 6, 0, 'p' + k); o.ocho = A.nt.length === 8 && A.nt[7][1] === 'p9';
    // una orden cumplida baja la nota (mismo azar)
    const B = { niv: 70 }, r1 = drRng(9), r2 = drRng(9);
    o.orden = lpArbNota(B, 0.5, false, false, r1).nota - lpArbNota(B, 0.5, false, true, r2).nota;
    const r3 = drRng(9); o.pol = lpArbNota(B, 0.5, false, false, drRng(9)).nota - lpArbNota(B, 0.5, true, false, r3).nota;
    o.esp = [lpArbEsp(60), lpArbEsp(90)];
    return o;
  });
  chk('cada partido le deja una nota a su árbitro', N.todas && N.cada, `entre ${N.rango[0]} y ${N.rango[1]}`);
  chk('5 partidos claramente por encima: sube uno', N.sube);
  chk('5 por debajo: baja uno', N.baja);
  chk('mezclado no se mueve; con menos de 5 tampoco', N.igual && N.pocos);
  chk('guarda las últimas 8 notas', N.ocho);
  chk('una orden cumplida baja la nota; una polémica también', Math.abs(N.orden - 1.1) < 0.05 && Math.abs(N.pol - 1.3) < 0.05, `−${N.orden.toFixed(1)} · −${N.pol.toFixed(1)}`);
  chk('lo que se espera crece con la valoración', N.esp[0] < N.esp[1], N.esp.map(x => x.toFixed(2)).join(' → '));

  console.log('\n═══ UNA TEMPORADA ENTERA ═══');
  const T = await pg.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 777);
    const niv0 = LP.arb.map(a => a.niv), med0 = niv0.reduce((s, x) => s + x, 0) / niv0.length, ed0 = {};
    LP.arb.forEach(a => ed0[a.n] = a.ed);
    const viejo = LP.arb[0]; viejo.ed = 46;
    let sube = 0, baja = 0, g = 0;
    while (LP.temp === 1 && g++ < 120) { __res(); const before = LP.arb.map(a => a.niv); lpJugar(); drCerrarOfer(); if (LP.temp === 1) LP.arb.forEach((a, i) => { if (a.niv > before[i]) sube++; if (a.niv < before[i]) baja++; }); }
    const med1 = LP.arb.reduce((s, a) => s + a.niv, 0) / LP.arb.length;
    return { sube, baja, med0, med1, n: LP.arb.length, base: Math.ceil(LP.clubs.length / 2) + 5, mejor: LP.hist[0].arb, retiro: !LP.arb.some(a => a.n === viejo.n),
      cumple: LP.arb.filter(a => ed0[a.n] != null).every(a => a.ed === ed0[a.n] + 1), resetT: LP.arb.every(a => a.tP === 0 && a.tN === 0),
      noti: LP.noti.some(x => /Mejor árbitro de la temporada/.test(x.x)) && LP.noti.some(x => /Se retiran/.test(x.x)) };
  });
  chk('en una temporada hay árbitros que suben y que bajan', T.sube >= 2 && T.baja >= 2, `${T.sube} subas · ${T.baja} bajas`);
  chk('el plantel no se hunde ni se dispara', Math.abs(T.med1 - T.med0) < 3, `${T.med0.toFixed(1)} → ${T.med1.toFixed(1)}`);
  chk('premio al mejor árbitro de la temporada', !!T.mejor && T.noti, T.mejor);
  chk('cumplen años; el de 47 se retira y sube uno de la escuela', T.cumple && T.retiro && T.n === T.base);
  chk('la temporada nueva arranca con el promedio en cero', T.resetT);
  const A = await pg.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 31); __res();
    const r = LP.des.m[0].r, a = LP.arb[r];
    lpArbAccion('baja', r);
    const o = { est: a.est === LP.fix.length - LP.fecha, fuera: !LP.des.m.some(x => x.r === r) };
    lpTab('arp'); o.dice = /en el ascenso/.test(document.querySelector('#lpOv .lp-arbt').textContent);
    lpArbFicha(r); const m = document.getElementById('drOfer'); o.ficha = m.style.display === 'flex' && /valoración/.test(m.textContent) && /lo que se espera/.test(m.textContent); drCerrarOfer();
    let g = 0; while (LP.temp === 1 && g++ < 120) { __res(); lpJugar(); drCerrarOfer(); }
    const a2 = LP.arb.find(x => x.n === a.n); o.vuelve = !a2 || a2.est === 0;
    return o;
  });
  chk('«mandarlo al ascenso» lo saca hasta el fin de la temporada', A.est && A.fuera && A.dice);
  chk('… y vuelve en la temporada siguiente', A.vuelve);
  chk('la ficha del árbitro', A.ficha);

  console.log('\n═══ LAS CUENTAS ═══');
  const C = await pg.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 88); __res();
    const c0 = LP.m.caja;
    for (let k = 0; k < 6; k++) { __res(); lpJugar(); drCerrarOfer(); }
    const t = lpCtaTot(LP.cta.cur), o = { cuadra: Math.abs((LP.m.caja - c0) - t.s) < 0.6, d: LP.m.caja - c0, s: t.s, rub: Object.keys(LP.cta.cur) };
    // el fondo de solidaridad
    // contra la misma gestión sin el fondo (misma semilla, mismas decisiones)
    const snap = JSON.stringify(LP), chicos = LP.clubs.map((c, i) => i).filter(i => lpChico(i));
    const corre = n => { LP = JSON.parse(snap); lpSol(n); for (let k = 0; k < 4; k++) { __res(); lpJugar(); drCerrarOfer(); } return chicos.reduce((s, i) => s + LP.clubs[i].afi, 0) / chicos.length; };
    const sin = corre(0), con = corre(2);
    o.sol = LP.cta.cur.sol < 0; o.solAfi = con - sin;
    // el aumento: una vez por temporada
    LP.arbPago = 1; const h0 = LP.arb.map(a => a.hon); lpArbAumento(); o.aum = LP.arbPago === 1.1 && LP.arb.every((a, i) => a.hon === Math.min(98, h0[i] + 3)); lpArbAumento(); o.aumUna = LP.arbPago === 1.1;
    // el sueldo crece con el aumento
    o.sueldo = lpArbSueldoFecha(LP.des.m) > 0;
    // cierra con la temporada
    let g = 0; while (LP.temp === 1 && g++ < 120) { __res(); lpJugar(); drCerrarOfer(); }
    o.prev = LP.cta.prev && LP.cta.prev.t === 1 && LP.cta.prev.prem < 0 && Object.keys(LP.cta.cur).length <= 4;
    lpTab('fin'); o.tab = document.querySelectorAll('#lpOv .lp-cr').length >= 8 && /La pasada/.test(document.querySelector('#lpOv .lp-cta').textContent);
    return o;
  });
  chk('toda la plata de la caja pasa por los rubros', C.cuadra, `caja ${C.d.toFixed(1)} · rubros ${C.s.toFixed(1)} (${C.rub.join(', ')})`);
  chk('el fondo de solidaridad cuesta y los chicos lo agradecen', C.sol && C.solAfi > 0, `+${C.solAfi.toFixed(1)} de afinidad media`);
  chk('subirles el sueldo: más honestos, una vez por temporada', C.aum && C.aumUna && C.sueldo);
  chk('las cuentas cierran con la temporada, premios adentro', C.prev);
  chk('la pestaña de finanzas compara con la temporada pasada', C.tab);

  console.log('\n═══ EXPEDIENTES NUEVOS Y EL PARO ═══');
  const E = await pg.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 99); __res();
    const o = {};
    LP.pend = [{ k: 'arbpago' }]; lpResolver(0, 2);
    o.paro = LP.paro === 2;
    lpJugar(); drCerrarOfer();
    o.ascenso = LP.ult.every(r => r[6] === 'un árbitro del ascenso' && r[9] == null) && LP.paro === 1;
    __res(); lpJugar(); drCerrarOfer(); __res(); lpJugar(); drCerrarOfer(); o.fin = LP.paro === 0 && LP.ult.every(r => r[9] != null);
    LP.pend = [{ k: 'arbpago' }]; lpResolver(0, 0); o.quince = LP.arbPago === 1.15;
    const P = LP.fix[LP.fecha], c = P[0][0], r = P[0][1];
    const a0 = LP.clubs[c].afi, b0 = LP.clubs[r].afi; LP.pend = [{ k: 'postergar', c, r }]; lpResolver(0, 0);
    o.post = LP.clubs[c].afi > a0 && LP.clubs[r].afi < b0;
    const pw0 = LP.clubs[5].pw; LP.pend = [{ k: 'licencia', c: 5, multa: 1 }]; lpResolver(0, 2); o.lic = LP.clubs[5].pw < pw0;
    const cj = LP.m.caja; LP.pend = [{ k: 'licencia', c: 6, multa: 1 }]; lpResolver(0, 1); o.multa = Math.abs(LP.m.caja - cj - 1) < 0.11 && LP.cta.cur.multa >= 1;
    return o;
  });
  chk('negarle el aumento a los árbitros: paro de dos fechas', E.paro && E.ascenso && E.fin);
  chk('con el 15%, cobran más', E.quince);
  chk('postergar un partido le gusta a uno y no al otro', E.post);
  chk('la licencia: sin refuerzos se debilita; con multa entra plata', E.lic && E.multa);

  console.log('\n═══ UNA GESTIÓN DE LA FASE 124 ═══');
  const V = await pg.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 12); __res(); lpJugar(); drCerrarOfer();
    const L = JSON.parse(JSON.stringify(LP));
    delete L.cta; delete L.sol; delete L.arbPago; delete L.paro; L.arb.forEach(a => { delete a.ed; delete a.nt; delete a.w; delete a.tN; delete a.tP; delete a.vt; delete a.vtT; });
    localStorage.setItem('dt_liga_pres', JSON.stringify(L)); LP = null; ligaPresAbrir();
    const o = { campos: LP.arb.every(a => a.ed >= 30 && Array.isArray(a.nt)) && LP.cta && LP.sol === 0 && LP.arbPago === 1 };
    __res(); const f0 = LP.fecha; lpJugar(); drCerrarOfer(); o.sigue = LP.fecha === f0 + 1 && LP.ult.every(r => r[9] != null);
    for (const [k] of LP_TABS) lpTab(k);
    return o;
  });
  chk('se completa al abrirla y sigue', V.campos && V.sigue);

  console.log('\n═══ LA PANTALLA ═══');
  const P = await pg.evaluate(() => {
    for (let k = 0; k < 3; k++) { __res(); lpJugar(); drCerrarOfer(); }
    lpTab('arp'); const filas = document.querySelectorAll('#lpOv .lp-arbt .lp-ar').length - 1, rk = /Los mejores/.test(document.getElementById('lpOv').innerText);
    lpTab('fech'); const notas = document.querySelectorAll('#lpOv .l5-ar .lp-nota').length, van = LP.ult.length;
    return { filas, n: LP.arb.length, rk, notas, van, fin: LP_TABS.some(t => t[0] === 'fin') };
  });
  chk('el plantel de árbitros con su forma y el ranking', P.filas === P.n && P.rk);
  chk('los resultados muestran la nota de cada árbitro', P.notas === P.van && P.van > 10, `${P.notas} de ${P.van}`);
  chk('Finanzas está en la Oficina', P.fin);
  await pg.setViewportSize({ width: 360, height: 760 }); await pg.waitForTimeout(100);
  const cel = await pg.evaluate(() => { const r = {}, mal = []; for (const [k] of LP_TABS) { lpTab(k); r[k] = document.getElementById('lpOv').scrollWidth <= innerWidth + 1;
    if (!r[k]) mal.push('sw=' + document.getElementById('lpOv').scrollWidth + ' ' + [...document.querySelectorAll('#lpOv *')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === 'visible').slice(0, 4).map(e => e.tagName + '.' + e.className + ':' + e.scrollWidth + '/' + e.clientWidth).join(',')), [...document.querySelectorAll('#lpOv *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.lp-nb')).slice(0, 3).forEach(e => mal.push(k + ':' + e.tagName + '.' + e.className + ' ' + e.textContent.slice(0, 30))); } return { r, mal }; });
  chk('todo entra en un celular', Object.values(cel.r).every(Boolean), JSON.stringify(cel.r) + ' ' + cel.mal.join(' | '));
  const vidrio = await pg.evaluate(() => [...document.querySelectorAll('#lpOv .lp-ar,#lpOv .lp-cr,#lpOv .lp-nota')].every(e => { const f = getComputedStyle(e).backdropFilter; return !f || f === 'none'; }));
  chk('sin backdrop-filter en filas', vidrio);
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));

  console.log(`\n${ok} ✓   ${fail} ✗`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
