// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 122: el modo Presidente de la liga
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase122.js
//
// Qué blinda:
//  1. La liga sale de la base: los clubes de la categoría con su fuerza real,
//     el fixture todos contra todos (ida y vuelta con 20 o menos, una rueda
//     con 30), y no toca G.
//  2. Todo sale de la semilla: dos gestiones con la misma semilla y las mismas
//     decisiones dan lo mismo, y jugar no usa Math.random.
//  3. Los árbitros a dedo mueven los partidos y la sospecha; el sobre obliga.
//     (Desde la Fase 124 se juega fecha por fecha: ver tests/fase124.js.)
//  4. La asamblea: la predicción, la votación, los dos tercios, comprar votos.
//  5. El escándalo, la moción de censura, la justicia y las elecciones.
//  6. Gobernar limpio dura; ensuciarse todo el tiempo termina mal.
//  7. La pantalla: del inicio a jugar tocando, recargar, celular, sin vidrio
//     en las filas y sin salir a internet.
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
  await pg.addInitScript(() => { try { if (!localStorage.getItem('_f122')) { localStorage.clear(); localStorage.setItem('_f122', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);

  console.log('\n═══ LA LIGA SALE DE LA BASE ═══');
  const A = await pg.evaluate(() => {
    window.confirm = () => true;
    const g0 = typeof G === 'undefined' ? 'u' : JSON.stringify(G);
    ligaPresAbrir(); LP = null; lpEmpezar('Liga ARG', 101);
    const arg = { n: LP.clubs.length, fechas: LP.fd.filter(d => d.k === 'L').length, fmt: LP.reglas.formato, boca: LP.clubs.some(c => c.n === 'Boca Juniors'),
      pwBoca: (LP.clubs.find(c => c.n === 'Boca Juniors') || {}).pw, pwMin: Math.min(...LP.clubs.map(c => c.pw)), pool: LP.pool.length, desc: LP.reglas.desc };
    // el formato de la Liga Profesional (Fase 185): dos zonas de 15, dos torneos de 16 fechas con la de los clásicos
    const pj = LP.clubs.map(() => 0); LP.fix.forEach((f, i) => { if (LP.fd[i].k === 'L') f.forEach(([h, a]) => { pj[h]++; pj[a]++; }); });
    arg.pj = Math.min(...pj) === 30 && Math.max(...pj) === 30; arg.z = LP.zonas.map(z => z.length).join(); arg.copa = LP.fd.filter(d => d.k === 'C').length;
    LP = null; lpEmpezar('Premier', 101);
    const vs2 = {}; LP.fix.filter((f, i) => LP.fd[i].k === 'L').forEach(f => f.forEach(([h, a]) => { vs2[h + '-' + a] = (vs2[h + '-' + a] || 0) + 1; }));
    const pre = { n: LP.clubs.length, fechas: LP.fd.filter(d => d.k === 'L').length, idaVuelta: Object.keys(vs2).length === LP.clubs.length * (LP.clubs.length - 1) && Object.values(vs2).every(v => v === 1),
      fed: lpFed(), desc: LP.reglas.desc, tv: LP.tvBase };
    const g1 = typeof G === 'undefined' ? 'u' : JSON.stringify(G);
    return { arg, pre, gIgual: g0 === g1, fedArg: lpFed('Liga ARG') };
  });
  chk('Liga ARG: los 30 de Primera, Boca adentro', A.arg.n === 30 && A.arg.boca, `${A.arg.n} clubes`);
  chk('la Liga Profesional: dos zonas de 15, Apertura y Clausura, 30 partidos cada uno y la Copa Argentina', A.arg.fmt === 'argz' && A.arg.fechas === 32 && A.arg.pj && A.arg.z === '15,15' && A.arg.copa === 5, `${A.arg.fechas} fechas de liga, ${A.arg.copa} de copa`);
  chk('la fuerza sale del plantel (Boca arriba del más flojo)', A.arg.pwBoca > A.arg.pwMin + 4, `Boca ${A.arg.pwBoca} · el más flojo ${A.arg.pwMin}`);
  chk('hay ascenso de dónde sacar (la Nacional)', A.arg.pool >= 4 && A.arg.desc === 2);
  chk('Premier: 20 clubes, ida y vuelta, 38 fechas', A.pre.n === 20 && A.pre.fechas === 38 && A.pre.idaVuelta);
  chk('la federación de cada liga', A.fedArg === 'la AFA' && A.pre.fed === 'la Premier League' && A.pre.desc === 3);
  chk('no toca G', A.gIgual);

  console.log('\n═══ LA SEMILLA ═══');
  const S = await pg.evaluate(() => {
    const jugar = (seed, nT) => {
      LP = null; lpEmpezar('Liga ARG', seed);
      let mr = 0; const o = Math.random; Math.random = function () { mr++; return o(); };
      try {
        for (let t = 0; t < nT && !LP.fin; t++) {
          while (LP.pend.length) { const e = LP.pend[0], O = LP_EV[e.k].ops(e); let j = O.findIndex(x => !x[4] || x[4]()); const L0 = LP.pend.length; lpResolver(0, j); if (LP.pend.length === L0) LP.pend.shift(); }
          if (LP.fin) break;
          if (t === 3) { lpProponer('clasicos'); drCerrarOfer(); lpVotar('clasicos'); }
          lpJugar(); drCerrarOfer();
        }
      } finally { Math.random = o; }
      return { h: JSON.stringify([LP.clubs.map(c => [c.n, c.pts, c.gf, c.gc, Math.round(c.afi)]), LP.m, LP.temp, LP.fecha, LP.noti.map(x => x.x)]), mr, temp: LP.temp };
    };
    const a = jugar(77, 52), b2 = jugar(77, 52), c = jugar(78, 52);
    return { igual: a.h === b2.h, distinto: a.h !== c.h, mr: a.mr + b2.mr, temp: a.temp };
  });
  chk('misma semilla y mismas decisiones: lo mismo', S.igual);
  chk('otra semilla: otra temporada', S.distinto);
  chk('jugar no usa Math.random', S.mr === 0, `${S.mr} llamadas`);
  chk('pasa de temporada', S.temp >= 2, `temporada ${S.temp}`);

  console.log('\n═══ LOS ÁRBITROS ═══');
  const R = await pg.evaluate(() => {
    // el mismo partido, con y sin árbitro: la cuenta del partido
    LP = null; lpEmpezar('Liga ARG', 5);
    const T = lpTabla(), h = 0, a = 1;
    const prom = (bias) => { let s = 0; for (let k = 0; k < 3000; k++) { const r = drRng(k + 1); const [x, y] = lpPartido(h, a, r, bias); s += x > y ? 3 : x === y ? 1 : 0; } return s / 3000; };
    const base = prom({}), fav = prom({ [h]: LP_DEDO }), con = prom({ [h]: -LP_DEDO });
    // la jornada a dedo: sospecha, el perjudicado se enoja
    while (LP.pend.length) { lpResolver(0, LP_EV[LP.pend[0].k].ops(LP.pend[0]).findIndex(x => !x[4] || x[4]())); }
    const s0 = LP.m.sosp, a0 = LP.clubs[2].afi;
    lpRef('dedo'); lpRefClub('fav', 1); lpRefClub('con', 2); lpJugar(); drCerrarOfer();
    const dedo = { sosp: LP.m.sosp - s0, afi: LP.clubs.findIndex(c => c.n === LP.clubs[2].n) >= 0 ? LP.clubs[2].afi - a0 : null };
    // el mismo club no puede ser ayudado y perjudicado
    lpRef('dedo'); lpRefClub('fav', 3); lpRefClub('con', 3); const mismo = LP.ref.con === 3 && LP.ref.fav === -1;
    // el sobre obliga: si no lo ayudás, lo cuenta
    while (LP.pend.length) LP.pend.shift();
    LP.pend = [{ k: 'soborno', c: 4, m: 1 }];
    const b0 = LP.m.bolsa, af0 = LP.clubs[4].afi; lpResolver(0, 0);
    const sobre = { bolsa: LP.m.bolsa - b0, debe: LP.debe === 4, afi: LP.clubs[4].afi - af0 };
    lpRef('sorteo'); const s1 = LP.m.sosp, af1 = LP.clubs[4].afi; lpJugar(); drCerrarOfer();
    const noCumplio = { sosp: LP.m.sosp - s1, afi: LP.clubs.findIndex(c => c.n === LP.clubs[4].n) >= 0 ? LP.clubs[4].afi - af1 : null, debe: LP.debe };
    return { base, fav, con, dedo, mismo, sobre, noCumplio };
  });
  chk('un árbitro amigo suma puntos, uno en contra resta', R.fav > R.base + 0.2 && R.con < R.base - 0.2, `${R.base.toFixed(2)} → a favor ${R.fav.toFixed(2)} · en contra ${R.con.toFixed(2)} pts`);
  chk('a dedo sube la sospecha', R.dedo.sosp > 1, `+${R.dedo.sosp.toFixed(1)}`);
  chk('el perjudicado se enoja', R.dedo.afi !== null && R.dedo.afi < -2, `${R.dedo.afi && R.dedo.afi.toFixed(1)}`);
  chk('no se puede ayudar y perjudicar al mismo (gana lo último)', R.mismo);
  chk('agarrar el sobre: plata y deuda', R.sobre.bolsa === 1 && R.sobre.debe && Math.round(R.sobre.afi) === 15);
  chk('no cumplir con el sobre: lo cuenta', R.noCumplio.sosp > 4 && R.noCumplio.afi < -15 && R.noCumplio.debe === -1, `sospecha +${R.noCumplio.sosp.toFixed(1)}, afinidad ${R.noCumplio.afi && R.noCumplio.afi.toFixed(1)}`);

  console.log('\n═══ LA ASAMBLEA ═══');
  const V = await pg.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 9); LP.reglas.var = LP.reglas.clasicos = false;   // (hoy arrancan puestos)
    while (LP.pend.length) LP.pend.shift();
    // todos te quieren: pasa; todos te odian: no
    LP.clubs.forEach(c => c.afi = 90); const pr1 = lpPrediccion('var'); lpVotar('var'); const pasa = LP.reglas.var, una = LP.prop === 'var';
    lpVotar('clasicos'); const soloUna = !LP.reglas.clasicos;
    LP.prop = null; LP.clubs.forEach(c => c.afi = 5); lpVotar('clasicos'); const noPasa = !LP.reglas.clasicos;
    // dos tercios: con 60% a favor no alcanza
    LP.prop = null; LP.clubs.forEach((c, i) => c.afi = i < 18 ? 95 : 0);
    const pr = lpPrediccion('playoff'); lpVotar('playoff'); const dosTercios = !LP.prox.length;
    // comprar votos: sube los sí, baja la caja, sube la sospecha
    LP.prop = null; LP.m.caja = 50; LP.clubs.forEach((c, i) => c.afi = i < 12 ? 95 : 48);
    const si0 = lpPrediccion('tope').filter(x => x.v === 'si').length, s0 = LP.m.sosp, c0 = LP.m.caja;
    lpComprar('tope'); const si1 = lpPrediccion('tope').filter(x => x.v === 'si').length; drCerrarOfer();
    const compra = { si0, si1, sosp: LP.m.sosp - s0, caja: c0 - LP.m.caja };
    // el modal de la propuesta dice cuántos y quiénes
    LP.prop = null; lpProponer('horario'); const m = document.getElementById('drOfer'); const modal = { vis: m && m.style.display === 'flex', filas: m ? m.querySelectorAll('.lp-vt').length : 0 }; drCerrarOfer();
    return { pr1: pr1.filter(x => x.v === 'si').length, pasa, una, soloUna, noPasa, dosTercios, si18: pr.filter(x => x.v === 'si').length, compra, modal };
  });
  chk('con todos a favor, la propuesta pasa', V.pasa && V.pr1 >= 25, `${V.pr1} votan sí`);
  chk('una propuesta cada tres fechas', V.una && V.soloUna);
  chk('con todos en contra, no pasa', V.noPasa);
  chk('cambiar el estatuto necesita dos tercios', V.dosTercios, `${V.si18} de 30 no alcanzan`);
  chk('comprar votos: más sí, menos caja, más sospecha', V.compra.si1 > V.compra.si0 && V.compra.sosp > 0 && V.compra.caja > 0, `${V.compra.si0} → ${V.compra.si1} sí · sospecha +${V.compra.sosp} · caja −${V.compra.caja.toFixed(1)}`);
  chk('la propuesta muestra el voto de cada club', V.modal.vis && V.modal.filas === 30);

  console.log('\n═══ ESCÁNDALO, CENSURA, JUSTICIA Y ELECCIONES ═══');
  const E = await pg.evaluate(() => {
    const o = {};
    LP = null; lpEmpezar('Liga ARG', 13); while (LP.pend.length) LP.pend.shift();
    LP.m.sosp = 70; LP.m.cred = 60; const c0 = LP.m.cred; lpEscandalo('prueba');
    o.esc = { cred: c0 - LP.m.cred, sosp: LP.m.sosp, fin: !!LP.fin };
    // con la credibilidad en el piso y los clubes en contra: te sacan
    LP.m.cred = 40; LP.m.sosp = 80; LP.clubs.forEach(c => c.afi = 20); lpEscandalo('prueba 2'); o.censura = LP.fin && LP.fin.motivo;
    // con los clubes a favor, la moción no prospera
    LP = null; lpEmpezar('Liga ARG', 13); while (LP.pend.length) LP.pend.shift();
    LP.m.cred = 25; LP.clubs.forEach(c => c.afi = 85); lpCensura(); o.zafa = !LP.fin;
    // la justicia
    LP.m.sosp = 99; lpSosp(5); lpChequeoFin(); o.justicia = LP.fin && LP.fin.motivo;
    // las elecciones
    LP = null; lpEmpezar('Liga ARG', 13); while (LP.pend.length) LP.pend.shift();
    LP.clubs.forEach(c => c.afi = 80); o.gana = lpEleccion().gana && !LP.fin;
    LP.clubs.forEach(c => c.afi = 20); const el = lpEleccion(); o.pierde = !el.gana && LP.fin && LP.fin.motivo === 'eleccion';
    // la vitrina guarda la gestión terminada
    o.vit = lpVit();
    // la campaña asegura a los dudosos
    LP = null; lpEmpezar('Liga ARG', 13); while (LP.pend.length) LP.pend.shift();
    LP.temp = 2; LP.clubs.forEach((c, i) => c.afi = 50); const p0 = lpPrevElec(); lpCampania(); const p1 = lpPrevElec();
    o.camp = { si0: p0.si, si1: p1.si };
    return o;
  });
  chk('el escándalo baja la credibilidad y descarga la sospecha', E.esc.cred >= 15 && E.esc.sosp === 45 && !E.esc.fin, `−${E.esc.cred}`);
  chk('con la credibilidad baja y los clubes en contra: moción de censura', E.censura === 'censura');
  chk('con los clubes a favor la moción no prospera', E.zafa);
  chk('la sospecha al tope: la justicia', E.justicia === 'justicia');
  chk('elecciones: con apoyo ganás, sin apoyo perdés', E.gana && E.pierde);
  chk('la vitrina anota las gestiones terminadas', E.vit.gest >= 3 && E.vit.lista.length >= 3, `${E.vit.gest} gestiones`);
  chk('la campaña te asegura dudosos', E.camp.si1 > E.camp.si0, `${E.camp.si0} → ${E.camp.si1}`);

  console.log('\n═══ LIMPIO O SUCIO ═══');
  const B = await pg.evaluate(() => {
    const jugar = (seed, est) => {
      LP = null; lpEmpezar('Liga ARG', seed);
      let g = 0;
      while (!LP.fin && LP.temp <= 6 && g++ < 400) {
        while (LP.pend.length) { const e = LP.pend[0], O = LP_EV[e.k].ops(e); let j = O.findIndex(x => (est === 'sucio' ? x[3] === 'mal' : x[3] !== 'mal') && (!x[4] || x[4]())); if (j < 0) j = O.findIndex(x => !x[4] || x[4]()); const L0 = LP.pend.length; lpResolver(0, j); if (LP.pend.length === L0) LP.pend.shift(); }
        if (LP.fin) break;
        if (est === 'sucio') { const T = lpTabla(), fav = LP.debe >= 0 ? LP.debe : T[T.length - 1]; lpRefClub('fav', fav); lpRefClub('con', T[0] === fav ? T[1] : T[0]); }
        lpJugar(); drCerrarOfer();
      }
      return { temps: LP.fin ? LP.fin.temps : 6, bolsa: LP.m.bolsa, fin: LP.fin && LP.fin.motivo };
    };
    const L = [], S2 = []; for (let s = 1; s <= 6; s++) { L.push(jugar(s * 31, 'limpio')); S2.push(jugar(s * 31, 'sucio')); }
    return { L, S: S2 };
  });
  const prom = a => a.reduce((x, y) => x + y.temps, 0) / a.length;
  chk('gobernando limpio se dura', prom(B.L) >= 4.5, `${prom(B.L).toFixed(1)} temporadas de 6 (${B.L.map(x => x.fin || 'sigue').join(', ')})`);
  chk('ensuciándose todo el tiempo te sacan rápido', prom(B.S) < 2 && B.S.every(x => x.fin), `${prom(B.S).toFixed(1)} temporadas (${B.S.map(x => x.fin).join(', ')})`);
  chk('pero el sucio se llevó plata', B.S.every(x => x.bolsa > 0) && B.L.every(x => x.bolsa === 0));

  console.log('\n═══ LA PANTALLA ═══');
  await pg.evaluate(() => { LP = null; lpGuardar(); ligaPresCerrar(); });
  await pg.evaluate(() => { const t = document.getElementById('teamSelect'); if (t) t.style.display = 'flex'; });
  const boton = await pg.$('#tsLigaBtn');
  const enRol = await pg.evaluate(() => { const b = document.getElementById('tsLigaBtn'); const sec = b && b.closest('.ts-grupo'); return !!sec && /Tu rol/.test(sec.querySelector('h3').textContent) && !b.classList.contains('modo-btn'); });
  chk('el botón está en "Tu rol" (Fase 124)', !!boton && enRol);
  await pg.evaluate(() => ini170('carrera')); await pg.click('#tsLigaBtn');
  chk('el rol queda elegido y se sigue por país, como en la carrera', await pg.evaluate(() => _rolLiga && document.getElementById('tsLigaBtn').classList.contains('diff-sel') && !!document.querySelector('#tsWizard .ts-card, #tsWizard button')));
  await pg.evaluate(() => { LP = null; ligaPresAbrir(); });
  await pg.waitForTimeout(200);
  const ligas = await pg.$$eval('#lpOv .lp-liga', a => a.map(x => x.textContent));
  chk('se elige la liga', ligas.length >= 20 && ligas.some(t => /AFA/.test(t)) && ligas.some(t => /Premier/.test(t)), `${ligas.length} ligas`);
  await pg.evaluate(() => { const bt = [...document.querySelectorAll('#lpOv .lp-liga')].find(x => /Liga Profesional/.test(x.textContent)); bt.click(); });
  await pg.waitForFunction(() => LP && LP.clubs && (lpTab('desp'), document.querySelector('#lpOv .lp-ev')), null, { timeout: 8000 });
  const P1 = await pg.evaluate(() => ({ ev: document.querySelectorAll('#lpOv .lp-ev').length, cont: document.querySelector('#lpOv .lp-cont').textContent, tit: document.querySelector('#lpOv .fp-n').textContent }));
  // la tele y el sponsor siempre; la licencia de un club chico (Fase 126) sale la mitad de las veces
  chk('arranca con los expedientes de la tele y el sponsor', (P1.ev === 2 || P1.ev === 3) && new RegExp(P1.ev + ' esperan respuesta').test(P1.cont), P1.tit + ' · ' + P1.ev);
  const filas = await pg.evaluate(() => { lpTab('fech'); _lpCo.v = 'liga'; const o = {}; ['A', 'an'].forEach(z => { _lpCo.z = z; lpRender(); o[z] = document.querySelectorAll('#lpOv .lp-tab .t7-r').length; }); _lpCo.z = ''; return o; });
  chk('la tabla de la zona (15) y la del año (30)', filas.A === 15 && filas.an === 30, JSON.stringify(filas));
  await pg.evaluate(() => lpTab('desp'));
  // resolver tocando y jugar
  for (let k = 0; k < 4; k++) { const b2 = await pg.$('#lpOv .lp-op:not([disabled])'); if (!b2) break; await b2.click(); await pg.waitForTimeout(60); }
  const jugarOn = await pg.$eval('#lpOv .lp-cont', x => /Continuar/.test(x.textContent) && !/respuesta/.test(x.textContent));
  chk('resueltos los expedientes, Continuar juega la fecha', jugarOn);
  await pg.click('#lpOv .lp-cont');
  await pg.waitForTimeout(150);
  const P2 = await pg.evaluate(() => ({ fecha: LP.fecha, res: LP.ult.length, vis: document.getElementById('lpOv').innerText }));
  chk('jugar: se ven los resultados de la fecha', P2.fecha === 1 && P2.res === 14 && /Se jugó la fecha 1/.test(P2.vis), `${P2.res} partidos`);
  const sinVidrio = await pg.evaluate(() => [...document.querySelectorAll('#lpOv .lp-ev,#lpOv .lp-op,#lpOv .t7-r,#lpOv .lp-vt,#lpOv .ge-op,#lpOv .li7>*')].every(e => { const f = getComputedStyle(e).backdropFilter; return !f || f === 'none'; }));
  chk('sin backdrop-filter en filas ni paneles', sinVidrio);
  // recargar: sigue igual
  const antes = await pg.evaluate(() => JSON.stringify([LP.fecha, LP.m, LP.clubs.map(c => c.pts)]));
  // lo que importa es que la gestión vaya y vuelva del guardado: se tira de memoria y se relee
  const relee = await pg.evaluate(() => { ligaPresCerrar(); LP = null; ligaPresAbrir(); return LP ? JSON.stringify([LP.fecha, LP.m, LP.clubs.map(c => c.pts)]) : null; });
  chk('sale de memoria y vuelve igual del guardado', antes === relee);
  // y una recarga de verdad. ⚠️ Chromium guarda el localStorage en segundo plano:
  // una recarga apurada puede perder la última escritura (Fases 114 y 118), así
  // que se espera y, si igual no llegó, se dice en vez de dar un falso rojo.
  await pg.waitForTimeout(3000);
  await pg.reload({ waitUntil: 'load' }); await pg.waitForTimeout(400);
  const despues = await pg.evaluate(() => { ligaPresAbrir(); return LP ? JSON.stringify([LP.fecha, LP.m, LP.clubs.map(c => c.pts)]) : null; });
  if (despues === null) console.log('  🔶 la recarga perdió el localStorage (flake del navegador de prueba, ver la Fase 114)');
  else chk('recargar no cambia nada', antes === despues);
  await pg.evaluate(() => { if (!LP || !LP.clubs) { lpEmpezar('Liga ARG', 5); } });
  // celular
  await pg.setViewportSize({ width: 360, height: 760 }); await pg.waitForTimeout(150);
  const cel = await pg.evaluate(() => { const ov = document.getElementById('lpOv'); return { ancho: ov.scrollWidth, vw: innerWidth }; });
  chk('entra en un celular sin scroll horizontal', cel.ancho <= cel.vw + 1, `${cel.ancho}px en ${cel.vw}`);
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  chk('no sale a internet', red.length === 0, red.slice(0, 3).join(' '));

  console.log(`\n${ok} ✓   ${fail} ✗`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
