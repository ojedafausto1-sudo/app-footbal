// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 123: las sesiones de la Comisión Directiva
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase123.js
//
// Qué blinda:
//  1. Hay sesión cada CD_CADA semanas jugando la temporada de verdad, no frena
//     el club, y si no vas se vota sin vos.
//  2. Las 12 bancas: tu propuesta sale con mayoría, los favores mueven bancas,
//     prometer cargos compra votos a cambio de sospecha.
//  3. La sospecha alta termina en escándalo; la auditoría la limpia.
//  4. En modo DT no hay sesiones; un save viejo sin `G.cd` carga; nada de
//     funciones en G; la tarjeta en la pestaña Presidente sin vidrio en las filas.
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
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);

  console.log('\n═══ LA SESIÓN APARECE JUGANDO ═══');
  const A = await pg.evaluate(() => {
    startGame('boca'); autoFill(); closeMod();
    const drenar = () => { for (let k = 0; k < 6; k++) { const dd = dilemaBloqueante(); if (dd) { dilemaResolver(dd.id, 0); continue; } if (prensaPend()) { prensaResolver(0); continue; } break; } closeMod(); };
    let ses = 0, ultId = null, frenos = 0, antes = !!G.cdSesion;
    for (let i = 0; i < 30; i++) {
      drenar(); const mm = G.calendar.find(x => !x.played); if (!mm) break;
      G.day = 7; G.week = Math.max(G.week, mm.week);
      const w0 = G.week, pj0 = G.calendar.filter(x => x.played).length;
      simMatch(true); closeMod();
      if (G.calendar.filter(x => x.played).length === pj0) frenos++;
      if (G.cdSesion && G.cdSesion.id !== ultId) { ses++; ultId = G.cdSesion.id; }
    }
    return { ses, frenos, semana: G.week, temas: G.cdSesion ? G.cdSesion.temas.length : 0, pend: cdPendiente(), oficina: fPendientes().oficina, msg: (G.phoneMsgs || []).some(m => /Comisión Directiva/.test(m.body)), antes };
  });
  chk('jugando aparecen sesiones', A.ses >= 2, `${A.ses} sesiones hasta la semana ${A.semana}`);
  chk('no frena el club', A.frenos <= 2, `${A.frenos} partidos sin jugar`);
  chk('avisa al celular y cuenta en Oficina', A.msg && (!A.pend || A.oficina >= 1));

  console.log('\n═══ LAS BANCAS Y LA VOTACIÓN ═══');
  const V = await pg.evaluate(() => {
    const o = {};
    const nueva = () => { G.cdSesion = null; cdEstado().ult = null; cdArmarSesion(); return G.cdSesion; };
    // con la CD contenta, tu propuesta sale
    G.cd = { ofi: 6, ind: 3, opo: 3, sosp: 0, ult: null, terreno: false, esc: 0 };
    G.boardConf = 80; G.autoridad = 70; G.fanMood = 70;
    let S = nueva(); const pres0 = G.budget;
    const si = cdCuenta(cdVotos(CD_PROPS.penias.int, false, S.id + 'penias'), 0);
    const f0 = G.fanMood; cdProponer('penias');
    o.sale = { si, aprobada: S.temas[0].si >= CD_MAYORIA, fan: G.fanMood - f0, caja: Math.round((pres0 - G.budget) * 10) / 10 };
    // con la CD en contra y la oposición con mayoría, no sale
    G.cd = { ofi: 2, ind: 3, opo: 7, sosp: 0, ult: null, terreno: false, esc: 0 };
    G.boardConf = 25; G.autoridad = 30; G.fanMood = 30;
    S = nueva(); const fee0 = cuotaSocio(); cdProponer('cuota');
    o.noSale = { si: S.temas[0].si, fee: cuotaSocio() === fee0 };
    // prometer cargos: más votos y más sospecha
    G.cd = { ofi: 5, ind: 3, opo: 4, sosp: 0, ult: null, terreno: false, esc: 0 };
    G.boardConf = 50; G.autoridad = 50; G.fanMood = 55;
    S = nueva(); const v0 = cdCuenta(cdVotos(CD_PROPS.cuota.int, false, S.id + 'cuota'), 0);
    cdOperar(0); cdOperar(0);
    const sin = cdCuenta(cdVotos(CD_PROPS.cuota.int, false, S.id + 'cuota'), 0);
    o.operar = { v0: sin, v1: cdCuenta(cdVotos(CD_PROPS.cuota.int, false, S.id + 'cuota'), S.temas[0].op), sosp: cdEstado().sosp };
    // los favores mueven bancas
    G.cd = { ofi: 6, ind: 3, opo: 3, sosp: 0, ult: null, terreno: false, esc: 0 };
    G.cdSesion = { id: 'x1', sem: cdSemAbs(), temas: [{ k: 'proveedor', quien: 'Fulano Test', banca: 'ind', m: 0.5, hecho: false }], res: [] };
    const b0 = G.budget; cdResolver(0, 0);
    o.favorSi = { ofi: G.cd.ofi, ind: G.cd.ind, sosp: G.cd.sosp, plata: Math.round((b0 - G.budget) * 10) / 10 };
    G.cd = { ofi: 6, ind: 3, opo: 3, sosp: 0, ult: null, terreno: false, esc: 0 };
    G.cdSesion = { id: 'x2', sem: cdSemAbs(), temas: [{ k: 'sobrino', quien: 'Mengano Test', banca: 'ofi', m: 0, hecho: false }], res: [] };
    const a0 = autoridad(); cdResolver(0, 1);
    o.favorNo = { ofi: G.cd.ofi, opo: G.cd.opo, aut: autoridad() - a0 };
    return o;
  });
  chk('con la comisión contenta, tu propuesta sale', V.sale.aprobada && V.sale.fan > 0 && V.sale.caja >= 0.5, `${V.sale.si} votos · hinchada +${V.sale.fan}`);
  chk('con la oposición en mayoría, no sale y no se aplica', V.noSale.si < 7 && V.noSale.fee, `${V.noSale.si} votos`);
  chk('prometer cargos: más votos, más sospecha', V.operar.v1 === V.operar.v0 + 2 && V.operar.sosp === 10, `${V.operar.v0} → ${V.operar.v1}`);
  chk('aceptar el favor: dos independientes a tu lado, plata y sospecha', V.favorSi.ofi === 8 && V.favorSi.ind === 1 && V.favorSi.sosp === 10 && V.favorSi.plata === 0.5);
  chk('rechazarlo: el directivo se pasa a la oposición', V.favorNo.ofi === 5 && V.favorNo.opo === 4 && V.favorNo.aut === 2);

  console.log('\n═══ SOSPECHA, ESCÁNDALO Y AUDITORÍA ═══');
  const E = await pg.evaluate(() => {
    const o = {};
    G.cd = { ofi: 6, ind: 3, opo: 3, sosp: 80, ult: cdSemAbs(), terreno: false, esc: 0 };
    G.cdSesion = null; G.boardConf = 70; G.fanMood = 70;
    const r0 = Math.random; let k = 0; Math.random = () => 0.01; // fuerza el dado
    try { weeklyCD(); } finally { Math.random = r0; }
    o.esc = { n: G.cd.esc, conf: G.boardConf, fan: G.fanMood, sosp: G.cd.sosp, opo: G.cd.opo };
    // la auditoría la limpia
    G.cd.sosp = 50; G.cd.ofi = 8; G.cd.ind = 2; G.cd.opo = 2; G.boardConf = 70; G.cd.ult = null; G.cdSesion = null; cdArmarSesion(); cdProponer('auditoria');
    o.aud = G.cd.sosp;
    // con la sospecha baja no estalla nunca
    G.cd.sosp = 30; const e0 = G.cd.esc; for (let i = 0; i < 50; i++) weeklyCD(); o.bajo = G.cd.esc === e0;
    return o;
  });
  chk('con mucha sospecha estalla: CD, hinchada, bancas', E.esc.n === 1 && E.esc.conf === 55 && E.esc.fan === 58 && E.esc.sosp === 50 && E.esc.opo === 5);
  chk('la auditoría limpia las sospechas', E.aud === 25);
  chk('con la sospecha baja no estalla', E.bajo);

  console.log('\n═══ SI NO VAS, SE VOTA SIN VOS ═══');
  const X = await pg.evaluate(() => {
    G.cd = { ofi: 6, ind: 3, opo: 3, sosp: 0, ult: null, terreno: false, esc: 0 };
    G.cdSesion = { id: 'x3', sem: cdSemAbs() - CD_VENCE, temas: [{ k: 'prop', hecho: false }, { k: 'viaje', hecho: false }], res: [] };
    const c0 = G.boardConf = 60; weeklyCD();
    return { conf: c0 - G.boardConf, ses: G.cdSesion ? G.cdSesion.id : null };
  });
  chk('la sesión vence: la CD se enoja y arranca otra', X.conf >= 3 && X.ses !== 'x3');

  console.log('\n═══ MODO DT, SAVE VIEJO, PANTALLA ═══');
  const M = await pg.evaluate(() => {
    const o = {};
    // la tarjeta
    G.cd = { ofi: 6, ind: 3, opo: 3, sosp: 20, ult: null, terreno: false, esc: 0 }; G.cdSesion = null; cdArmarSesion();
    irTab('pres'); updateUI();
    const box = document.getElementById('presCdBox');
    o.ui = { vis: !!box && box.style.display !== 'none' && box.offsetParent !== null, bancas: box ? box.querySelectorAll('.cd-bancas i').length : 0, botones: box ? box.querySelectorAll('.cd-op').length : 0 };
    o.sinVidrio = [...document.querySelectorAll('#presCdBox .cd-op,#presCdBox .cd-tema')].every(e => { const f = getComputedStyle(e).backdropFilter; return !f || f === 'none'; });
    // tocar un botón resuelve
    const bt = box && box.querySelector('.cd-op'); if (bt) bt.click();
    o.click = G.cdSesion.temas[0].hecho;
    // funciones en G
    const fns = []; const ver = (x, p) => { if (typeof x === 'function') fns.push(p); else if (x && typeof x === 'object') for (const k in x) ver(x[k], p + '.' + k); };
    ver(G.cd, 'cd'); ver(G.cdSesion, 'cdSesion'); o.fns = fns;
    // save viejo
    saveGame(); const s = JSON.parse(localStorage.getItem('dtg_v7')); delete s.cd; delete s.cdSesion; localStorage.setItem('dtg_v7', JSON.stringify(s));
    G = null; loadGame(); o.viejo = { carga: !!G, cd: JSON.stringify(cdEstado()), pend: cdPendiente() };
    try { weeklyCD(); updateUI(); o.viejo.anda = true; } catch (e) { o.viejo.anda = e.message; }
    // modo DT: no hay sesiones
    localStorage.setItem('dt_modo', 'dt'); setModo && setModo('dt');
    startGame('lanus'); closeMod();
    o.dt = { modo: G.modo, hay: cdHay() };
    for (let i = 0; i < 12; i++) { G.week = 2 + i; weeklyCD(); }
    o.dt.ses = !!G.cdSesion; o.dt.html = cdHTML();
    return o;
  });
  chk('la tarjeta en la pestaña Presidente', M.ui.vis && M.ui.bancas === 12 && M.ui.botones >= 4, `${M.ui.botones} botones`);
  chk('sin backdrop-filter en los temas ni los botones', M.sinVidrio);
  chk('tocar resuelve', M.click);
  chk('nada de funciones en G', M.fns.length === 0, M.fns.join(','));
  chk('un save viejo sin G.cd carga y sigue', M.viejo.carga && M.viejo.anda === true && /"ofi":6/.test(M.viejo.cd));
  chk('en modo DT no hay sesiones', M.dt.modo === 'dt' && !M.dt.hay && !M.dt.ses && M.dt.html === '');
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));

  console.log(`\n${ok} ✓   ${fail} ✗`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
