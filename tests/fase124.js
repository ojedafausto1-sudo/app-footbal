// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 124: Presidente de la liga, como rol
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase124.js
//
// Qué blinda:
//  1. Se juega fecha por fecha con «Continuar», que primero te manda a los
//     expedientes; siete secciones, cada una con lo suyo.
//  2. El comité de árbitros: una designación por partido sin repetir, «los
//     mejores» a los partidos grandes, cambiar el árbitro y darle una orden;
//     el honesto no obedece, el maleable sí; capacitación, escuela, suspender
//     y «acercarte».
//  3. El torneo: el fondo de premios se paga al final y le pega a la caja.
//  4. Lo comercial: la TV dura dos temporadas y se puede pedir más; la pelota
//     y la bebida oficial se firman por una temporada.
//  5. Los clubes: reuniones (una por fecha, cada 6 fechas por club) y favores.
//  6. Los goleadores salen de los planteles de verdad.
//  7. Una gestión de la Fase 122 (v:1) se completa al abrirla y sigue.
//  8. La pantalla de inicio: el rol en «Tu rol» y «Seguir tu gestión».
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
  const red = []; pg.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) red.push(u); });
  await pg.addInitScript(() => { try { if (!sessionStorage.getItem('_f124')) { localStorage.clear(); sessionStorage.setItem('_f124', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);
  const resolver = `while (LP.pend.length) { const e = LP.pend[0], O = LP_EV[e.k].ops(e); let j = O.findIndex(x => x[3] !== 'mal' && !/Pedir/.test(x[0]) && (!x[4] || x[4]())); if (j < 0) j = 0; const L0 = LP.pend.length; lpResolver(0, j); if (LP.pend.length === L0) LP.pend.shift(); }`;

  console.log('\n═══ FECHA POR FECHA, CON CONTINUAR ═══');
  const A = await pg.evaluate((resolver) => {
    window.confirm = () => true;
    ligaPresAbrir(); LP = null; lpEmpezar('Liga ARG', 2024);
    const o = { v: LP.v, arb: LP.arb.length, pend: LP.pend.length, fecha: LP.fecha };
    o.nav = document.querySelectorAll('#lpOv .lo-nav button').length;
    o.badge = (document.querySelector('#lpOv .lo-nav em') || {}).textContent;
    lpTab('fech'); lpContinuar();
    o.frena = LP.fecha === 0 && _lpTab === 'desp' && /esperando tu respuesta/.test(LP.msg);
    eval(resolver);
    o.contTxt = document.querySelector('#lpOv .lp-cont').textContent;
    lpContinuar(); drCerrarOfer();
    o.jugo = LP.fecha === 1 && LP.ult.length === 14 && LP.clubs.filter(c => c.pj === 1).length === 28;
    o.tabs = {};
    for (const [k] of LP_TABS) { lpTab(k); o.tabs[k] = document.querySelector('#lpOv main').innerText.length; }
    return o;
  }, resolver);
  chk('arranca como v2 con un plantel de árbitros', A.v === 2 && A.arb === 20, `${A.arb} árbitros para 15 partidos`);
  chk('las cinco secciones de la carrera (Fase 185), con el aviso de lo que espera', A.nav === 5 && A.badge === '2');
  chk('Continuar con expedientes pendientes te manda a resolverlos', A.frena);
  chk('resueltos, Continuar juega UNA fecha', /Continuar/.test(A.contTxt) && !/respuesta/.test(A.contTxt) && A.jugo);
  chk('cada sección tiene contenido', Object.keys(A.tabs).length === 16 && Object.values(A.tabs).every(n => n > 180), JSON.stringify(A.tabs));

  console.log('\n═══ EL COMITÉ DE ÁRBITROS ═══');
  const R = await pg.evaluate((resolver) => {
    const o = {};
    LP = null; lpEmpezar('Liga ARG', 77); eval(resolver);
    lpDesignar(true); const M = LP.des.m;
    o.una = M.length === lpPartidosFecha().length && M.length === 14 && new Set(M.map(x => x.r)).size === 14 && M.every(x => LP.arb[x.r] && LP.arb[x.r].est <= 0);
    // los mejores a los partidos grandes
    lpRef('merito'); const P = lpPartidosFecha();
    const imp = P.map((p, i) => i).sort((a, b) => (LP.clubs[P[b][0]].pw + LP.clubs[P[b][1]].pw) - (LP.clubs[P[a][0]].pw + LP.clubs[P[a][1]].pw));
    const nivMax = Math.max(...LP.arb.filter(a => a.est <= 0).map(a => a.niv));
    o.merito = LP.arb[LP.des.m[imp[0]].r].niv === nivMax;
    // cambiar el árbitro: se intercambian
    const r0 = LP.des.m[0].r, r1 = LP.des.m[1].r; lpDesSet(0, r1); o.swap = LP.des.m[0].r === r1 && LP.des.m[1].r === r0;
    // el honesto no obedece; el maleable sí
    const prueba = hon => {
      LP = null; lpEmpezar('Liga ARG', 77); eval(resolver); lpDesignar(true);
      LP.arb[LP.des.m[0].r].hon = hon; const s0 = LP.m.sosp; lpDesOrden(0, 1); lpJugar(); drCerrarOfer();
      return { cumplio: LP.ult[0][5] === 1, sosp: LP.m.sosp - s0 };
    };
    o.honesto = prueba(95); o.maleable = prueba(5);
    // el atajo a dedo le da los partidos a los más maleables
    LP = null; lpEmpezar('Liga ARG', 78); eval(resolver);
    lpRefClub('fav', 3); const k = lpPartidosFecha().findIndex(p => p.includes(3)), d = LP.des.m[k];
    const honLibres = LP.arb.map(a => a.hon).sort((a, b) => a - b);
    o.dedo = d.o !== 0 && LP.arb[d.r].hon === honLibres[0];
    // capacitación, escuela, suspender, acercarte
    const niv0 = LP.arb.map(a => a.niv), c0 = LP.m.caja; LP.m.caja = 999;
    lpArbAccion('cap'); o.cap = LP.arb.every((a, i) => a.niv === Math.min(92, niv0[i] + 2)) && LP.m.caja < 999;
    const n1 = LP.arb.map(a => a.niv).join(); lpArbAccion('cap'); o.capUna = LP.arb.map(a => a.niv).join() === n1;
    const nA = LP.arb.length; lpArbAccion('esc'); o.esc = LP.arb.length === nA + 3 && LP.arb.slice(-3).every(a => a.hon >= 70);
    const rs = LP.des.m[0].r; lpArbAccion('sus', rs); o.sus = LP.arb[rs].est === 3 && !lpArbLibres().includes(rs) && !LP.des.m.some(x => x.r === rs);
    const h0 = LP.arb[2].hon, s0 = LP.m.sosp; lpArbAccion('com', 2); o.com = LP.arb[2].hon === Math.max(5, h0 - 40) && LP.m.sosp > s0;
    // tabla del plantel en la pantalla
    lpTab('arp'); o.filas = document.querySelectorAll('#lpOv .lp-arbt .lp-ar').length - 1 === LP.arb.length; lpTab('arb'); o.filas = o.filas && document.querySelectorAll('#lpOv .lp-desr').length === 14;
    return o;
  }, resolver);
  chk('una designación por partido, sin repetir ni suspendidos', R.una);
  chk('«los mejores»: el árbitro de más nivel al partido más grande', R.merito);
  chk('cambiar el árbitro de un partido los intercambia', R.swap);
  chk('el árbitro honesto no cumple la orden', !R.honesto.cumplio, `sospecha ${R.honesto.sosp.toFixed(1)}`);
  chk('el maleable cumple, y la sospecha sube', R.maleable.cumplio && R.maleable.sosp > R.honesto.sosp, `+${R.maleable.sosp.toFixed(1)}`);
  chk('el atajo a dedo usa al más maleable', R.dedo);
  chk('capacitación: todos +2, una vez por temporada', R.cap && R.capUna);
  chk('escuela: tres árbitros nuevos y honestos', R.esc);
  chk('suspender lo saca de las designaciones', R.sus);
  chk('«acercarte» le baja la honestidad y sube la sospecha', R.com);
  chk('la pantalla muestra los partidos y el plantel entero', R.filas);

  console.log('\n═══ PREMIOS, TELE, SPONSORS Y CLUBES ═══');
  const C = await pg.evaluate((resolver) => {
    const o = {};
    const temporada = () => { let g = 0; const t = LP.temp; while (LP.temp === t && !LP.fin && g++ < 120) { eval(resolver); lpJugar(); drCerrarOfer(); } };
    // premios: fondo del 10%, al podio
    LP = null; lpEmpezar('Premier', 31); eval(resolver);
    lpPremios(0.10, 'top'); o.prem = LP.prem.f === 0.10 && LP.prem.rep === 'top';
    o.tv0 = LP.tv.hasta;
    // la pelota oficial
    const cj = LP.m.caja; lpSpxFirmar('pelota', 0); o.spx = !!LP.spx.pelota && LP.spx.pelota.m > 0;
    const b0 = LP.m.bolsa, s0 = LP.m.sosp; lpSpxFirmar('bebida', 1, true); o.spxSucio = LP.m.bolsa > b0 && LP.m.sosp > s0;
    // reuniones
    const i = 5, a0 = LP.clubs[i].afi; lpReunion(i); o.reu = LP.clubs[i].afi > a0;
    const a1 = LP.clubs[6].afi; lpReunion(6); o.reuUna = LP.clubs[6].afi === a1;
    // favor
    const a2 = LP.clubs[7].afi, c2 = LP.m.caja; lpFavor(7); o.favor = LP.clubs[7].afi > a2 + 10 && LP.m.caja < c2;
    LP.m.caja = 9999;
    const caja0 = LP.m.caja, F = lpPremFondo();
    temporada();
    o.temp2 = LP.temp === 2; o.pagado = LP.hist.length === 1;
    o.spxFin = !LP.spx.pelota && !LP.spx.bebida;
    o.tvT2 = LP.pend.some(e => e.k === 'tv');
    o.F = F;
    // goleadores con nombres de los planteles
    const G = LP.hist[0].gol; o.gol = !!G;
    // segunda temporada: la tele sigue; en la tercera se negocia
    temporada(); o.tvT3 = LP.temp === 3 && LP.pend.some(e => e.k === 'tv');
    // pedir más: vuelve la oferta, más alta o más baja
    const e = LP.pend.find(x => x.k === 'tv'), i2 = LP.pend.indexOf(e), O = LP_EV.tv.ops(e), j = O.findIndex(x => /Pedir/.test(x[0]));
    const v0 = e.v; lpResolver(i2, j); const e2 = LP.pend.find(x => x.k === 'tv');
    o.pide = j >= 0 && !!e2 && e2.v !== v0;
    return o;
  }, resolver);
  chk('el fondo de premios se fija en el torneo', C.prem);
  chk('pelota oficial firmada', C.spx);
  chk('con sobre: plata para vos y sospecha', C.spxSucio);
  chk('una reunión sube la afinidad, una sola por fecha', C.reu && C.reuUna);
  chk('un favor con plata de la liga', C.favor);
  chk('la temporada termina con su resumen y el goleador', C.temp2 && C.pagado && C.gol);
  chk('los sponsors oficiales se vuelven a negociar cada temporada', C.spxFin);
  chk('la tele firmada dura dos temporadas', !C.tvT2 && C.tvT3);
  chk('en la negociación de la tele se puede pedir más', C.pide);
  const P = await pg.evaluate((resolver) => {
    LP = null; lpEmpezar('Liga ARG', 5); eval(resolver);
    LP.prem.f = 0.15; LP.m.caja = 1; const F = lpPremFondo();
    const cr = LP.m.cred; let g = 0; while (LP.temp === 1 && g++ < 120) { eval(resolver); lpJugar(); drCerrarOfer(); }
    const noAlcanzo = LP.noti.some(n => /No alcanzó la caja para los premios/.test(n.x));
    LP = null; lpEmpezar('Liga ARG', 5); eval(resolver); LP.prem.f = 0.10; LP.m.caja = 5000;
    g = 0; let antes = 0; while (LP.temp === 1 && g++ < 120) { eval(resolver); if (LP.fecha === LP.fix.length - 1) antes = LP.m.caja; lpJugar(); drCerrarOfer(); }
    return { noAlcanzo, F, pago: antes - LP.m.caja, F2: lpR1(LP.tvBase * 0.10) };
  }, resolver);
  chk('sin caja, los premios se pagan a medias y lo dice', P.noAlcanzo);
  chk('con caja, el fondo sale de la caja al final', P.pago > P.F2 * 0.8, `${P.pago.toFixed(1)} de ${P.F2}`);

  console.log('\n═══ GOLEADORES, SEMILLA Y v1 ═══');
  const G2 = await pg.evaluate((resolver) => {
    LP = null; lpEmpezar('Liga ARG', 8); let mr = 0; const o0 = Math.random; Math.random = function () { mr++; return o0(); };
    for (let f = 0; f < 8; f++) { eval(resolver); lpJugar(); drCerrarOfer(); }
    Math.random = o0;
    const G = lpGoleadores(5), db = window.PLAYERS_DB;
    const deVerdad = G.every(g => db.some(r => r[1] === g.j && r[5] === g.c));
    return { G, deVerdad, mr };
  }, resolver);
  chk('los goleadores son jugadores de su club', G2.G.length === 5 && G2.deVerdad, G2.G.slice(0, 3).map(g => `${g.j} ${g.g}`).join(' · '));
  chk('8 fechas sin Math.random', G2.mr === 0);
  const V1 = await pg.evaluate((resolver) => {
    LP = null; lpEmpezar('Liga ARG', 9); eval(resolver); lpJugar(); drCerrarOfer();
    // una gestión como las guardaba la Fase 122
    const L = JSON.parse(JSON.stringify(LP));
    L.v = 1; L.bloque = 3; L.tt = 2; delete L.arb; delete L.arbPol; delete L.des; delete L.prem; delete L.spx; delete L.gol; delete L.propT; delete L.arbHecho;
    delete L.reglas.fair; delete L.reglas.cupo; delete L.tv.hasta; L.clubs.forEach(c => { delete c.at; delete c.reu; }); L.pool.forEach(c => delete c.at);
    localStorage.setItem('dt_liga_pres', JSON.stringify(L)); LP = null;
    ligaPresAbrir();
    const o = { v: LP.v, arb: Array.isArray(LP.arb) && LP.arb.length > 10, at: LP.clubs.every(c => Array.isArray(c.at)), prem: !!LP.prem, sinBloque: LP.bloque === undefined };
    const f0 = LP.fecha; eval(resolver); lpJugar(); drCerrarOfer(); o.sigue = LP.fecha === f0 + 1;
    return o;
  }, resolver);
  chk('una gestión de la Fase 122 se completa al abrirla', V1.v === 2 && V1.arb && V1.at && V1.prem && V1.sinBloque);
  chk('… y se sigue jugando', V1.sigue);

  console.log('\n═══ LA PANTALLA DE INICIO ═══');
  await pg.evaluate(() => { lpGuardar(); ligaPresCerrar(); const t = document.getElementById('teamSelect'); if (t) t.style.display = 'flex'; });
  const S = await pg.evaluate(() => {
    const bt = document.getElementById('tsLigaBtn'), sec = bt.closest('.ts-grupo');
    const seg = document.getElementById('lpSeguir');
    const o = { rol: /Tu rol/.test(sec.querySelector('h3').textContent), noModo: !bt.classList.contains('modo-btn'), roles: document.querySelectorAll('.modo-btn').length,
      seguir: getComputedStyle(seg).display !== 'none', lbl: document.getElementById('lpSeguirLbl').textContent };
    LP = null; lpGuardar(); o.oculto = getComputedStyle(seg).display === 'none';
    return o;
  });
  chk('«Presidente de la liga» está en «Tu rol» (sin tocar los otros tres)', S.rol && S.noModo && S.roles === 3);
  chk('«Seguir tu gestión» aparece con una gestión en curso', S.seguir && /AFA, temporada 1, fecha/.test(S.lbl), S.lbl);
  chk('… y se va cuando no hay', S.oculto);
  await pg.evaluate(() => { LP = null; ligaPresAbrir(); }); await pg.waitForTimeout(150);
  await pg.evaluate(() => { const bt = [...document.querySelectorAll('#lpOv .lp-liga')].find(x => /Liga Profesional/.test(x.textContent)); bt.click(); });
  await pg.waitForFunction(() => LP && LP.clubs && document.querySelector('#lpOv .lp-cont'), null, { timeout: 8000 });
  await pg.setViewportSize({ width: 360, height: 760 }); await pg.waitForTimeout(100);
  const cel = await pg.evaluate(() => { const r = {}; for (const [k] of LP_TABS) { lpTab(k); const ov = document.getElementById('lpOv'); r[k] = ov.scrollWidth <= innerWidth + 1; } return r; });
  chk('todas las secciones entran en un celular', Object.values(cel).every(Boolean), JSON.stringify(cel));
  const vidrio = await pg.evaluate(() => [...document.querySelectorAll('#lpOv .lp-desr,#lpOv .lp-club,#lpOv .lo-nav button,#lpOv .t7-r,#lpOv .li7>*')].every(e => { const f = getComputedStyle(e).backdropFilter; return !f || f === 'none'; }));
  chk('sin backdrop-filter en filas', vidrio);
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  chk('no sale a internet', red.length === 0, red.slice(0, 3).join(' '));

  console.log(`\n${ok} ✓   ${fail} ✗`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
