// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 125: el partido de a poco (Draft, escalera, duelo,
// desafío y Mundial)
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase125.js
//
// Qué blinda:
//  1. Con el relato prendido, jugar abre el partido minuto a minuto: el reloj
//     corre, los goles aparecen de a uno y el marcador final es el de verdad.
//  2. Es sólo presentación: el resultado ya está guardado y cerrar no cambia
//     nada. No usa Math.random.
//  3. Saltar al resultado, la velocidad, el alargue y los penales.
//  4. Anda en la copa, la escalera, el duelo, el desafío (de a uno, con
//     "Siguiente partido") y el Mundial (sólo tu partido; "hasta el final" no).
//  5. Se apaga y se prende desde el inicio del Draft; en las pruebas
//     automáticas va apagado salvo que se pida (los tests viejos no se tapan).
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
  await pg.addInitScript(() => { try { if (!sessionStorage.getItem('_f125')) { localStorage.clear(); sessionStorage.setItem('_f125', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);

  console.log('\n═══ PRENDIDO O APAGADO ═══');
  const O = await pg.evaluate(() => {
    const r = { def: drRelatoOn() };
    localStorage.setItem('dt_relato', '1'); r.uno = drRelatoOn();
    localStorage.setItem('dt_relato', '0'); r.cero = drRelatoOn();
    localStorage.removeItem('dt_relato'); return r;
  });
  chk('en las pruebas automáticas va apagado salvo que se pida', O.def === false && O.uno === true && O.cero === false);

  console.log('\n═══ LA COPA DEL DRAFT ═══');
  await pg.click('#tsDraftBtn');
  await pg.waitForFunction(() => window.DRAFT_CARTAS && document.querySelector('#drOv .dr-btn'), null, { timeout: 8000 });
  const T = await pg.evaluate(() => {
    const cs = drCartas();
    DR = null; drNuevo(4242); drElegirForma(drFormas(DR)[0]); drElegirCapitan(drCapitanes(DR)[0]);
    for (let s = 0; s < 11; s++) { if (DR.xi[s] != null) continue; const o = drOfertas(DR, s).filter(id => !drUsados(DR, s).includes(cs[id].k)); drElegirCarta(s, o[0]); }
    drAlTorneo();
    // la home tiene el interruptor
    return { torneo: DR.paso === 'torneo' };
  });
  chk('se arma un equipo y va a la copa', T.torneo);
  await pg.evaluate(() => { localStorage.setItem('dt_relato', '1'); localStorage.setItem('dt_relato_vel', '1'); });
  const J = await pg.evaluate(() => {
    let mr = 0; const o = Math.random; Math.random = function () { mr++; return o(); };
    const n0 = DR.res.length; drJugar(); const x = DR.ult;
    window.__mr = () => { const v = mr; Math.random = o; return v; };
    const ov = document.getElementById('drVivo');
    return { guardado: DR.res.length === n0 + 1, ga: x.ga, gb: x.gb, pen: !!x.pen, vis: ov && getComputedStyle(ov).display === 'flex', sc: document.getElementById('rlSc').textContent, min: document.getElementById('rlMin').textContent, tit: ov.querySelector('.rl-tit').textContent };
  });
  chk('jugar abre el partido en vivo', J.vis, J.tit);
  chk('el resultado ya está guardado antes de verlo', J.guardado);
  chk('arranca 0 a 0 en el minuto 0', /0 – 0/.test(J.sc) && /^0'/.test(J.min));
  await pg.waitForTimeout(2600);
  const M = await pg.evaluate(() => ({ min: parseInt(document.getElementById('rlMin').textContent), feed: document.querySelectorAll('#rlFeed p').length }));
  chk('el reloj corre (a ×1, unos 20 minutos en 2,6 s)', M.min >= 8 && M.min <= 40 && M.feed >= 1, `minuto ${M.min}, ${M.feed} jugadas`);
  // a ×4 llega solo al final
  await pg.evaluate(() => drRelatoVel(4));
  await pg.waitForFunction(() => _rl && _rl.fin, null, { timeout: 12000 });
  const Fin = await pg.evaluate(() => {
    const x = DR.ult, goles = [...document.querySelectorAll('#rlFeed p.rl-gol')].length;
    return { sc: document.getElementById('rlSc').textContent, min: document.getElementById('rlMin').textContent, goles, esperados: x.goles.length, final: !!document.querySelector('#rlFeed p.rl-pit') && /Final/.test(document.getElementById('rlFeed').textContent),
      boton: document.querySelector('#rlCtl .dr-btn') && document.querySelector('#rlCtl .dr-btn').textContent, mr: window.__mr() };
  });
  chk('termina con el marcador de verdad', Fin.sc === `${J.ga} – ${J.gb}` && Fin.min === 'Final', `${Fin.sc}`);
  chk('cada gol aparece una vez', Fin.goles === Fin.esperados, `${Fin.goles} goles`);
  chk('dice el final y deja seguir', Fin.final && /Seguir/.test(Fin.boton || ''));
  chk('el relato no usa Math.random', Fin.mr === 0, `${Fin.mr}`);
  const C = await pg.evaluate(() => { const h = JSON.stringify(DR.res); drRelatoCerrar(); return { cerrado: getComputedStyle(document.getElementById('drVivo')).display === 'none', igual: JSON.stringify(DR.res) === h }; });
  chk('cerrar deja todo como estaba', C.cerrado && C.igual);

  console.log('\n═══ SALTAR, ALARGUE Y PENALES ═══');
  const P = await pg.evaluate(() => {
    // un partido con alargue y penales, armado a mano
    const A = { nombre: 'Uno', jug: [{ n: 'Arquero Uno', sp: 'ARQ' }, { n: 'Nueve Uno', sp: 'DC' }, { n: 'Central Uno', sp: 'DFC' }] };
    const B = { nombre: 'Dos', jug: [{ n: 'Arquero Dos', sp: 'ARQ' }, { n: 'Nueve Dos', sp: 'DC' }, { n: 'Central Dos', sp: 'DFC' }] };
    const x = { ga: 1, gb: 1, ht: [1, 0], goles: [{ lado: 0, min: 20, n: 'Nueve Uno' }, { lado: 1, min: 88, n: 'Nueve Dos' }], pro: true, pen: { a: 4, b: 3, gana: 0 }, gana: 0, xa: 1.2, xb: 1.1 };
    drRelato(x, A, B, { titulo: 'Prueba', seed: 'p1', mio: 0 });
    const ev = drRelatoEventos(x, A, B, 'p1'), ev2 = drRelatoEventos(x, A, B, 'p1');
    drRelatoSaltar();
    const txt = document.getElementById('rlFeed').textContent;
    const r = { igual: JSON.stringify(ev) === JSON.stringify(ev2), fin: ev.fin, alargue: /alargue/.test(txt), pen: /Penales: Uno 4 – 3 Dos/.test(txt), sc: document.getElementById('rlSc').textContent, flash: document.getElementById('rlFlash').textContent,
      orden: ev.E.findIndex(e => /Entretiempo/.test(e.t)) > ev.E.findIndex(e => e.min === 20 && e.k === 'gol') };
    drRelatoCerrar(); return r;
  });
  chk('el relato de un partido es siempre el mismo', P.igual);
  chk('alargue: el reloj llega a 120 y lo dice', P.fin === 120 && P.alargue);
  chk('los penales al final', P.pen && P.sc === '1 – 1' && /Ganaste/.test(P.flash), P.flash);
  chk('el entretiempo va después de los goles del primer tiempo', P.orden);

  console.log('\n═══ LA ESCALERA, EL DUELO, EL DESAFÍO Y EL MUNDIAL ═══');
  const E = await pg.evaluate(() => {
    const vis = () => getComputedStyle(document.getElementById('drVivo')).display === 'flex';
    const o = {};
    const cs = drCartas();
    // la escalera
    DR = null; drNuevo(777, { modo: 'esc' }); drElegirForma(drFormas(DR)[0]); drElegirCapitan(drCapitanes(DR)[0]);
    for (let s = 0; s < 11; s++) { if (DR.xi[s] != null) continue; const of = drOfertas(DR, s).filter(id => !drUsados(DR, s).includes(cs[id].k)); drElegirCarta(s, of[0]); }
    drAlTorneo(); drRelatoCerrar(); drEscJugar(); o.esc = vis() && /escalón 1/.test(document.querySelector('#drVivo .rl-tit').textContent); drRelatoCerrar();
    // el duelo
    DU = null; duNuevo('Uno', 'Dos', 55); duForma(DU.formOf[0]); duCap(DU.capOf[0]); duCap(DU.capOf[1]);
    let g = 0; while (DU.paso === 'arma' && g++ < 60) { const s = DU.orden[DU.r]; duElegir(duOfertas(s).filter(i => !duUsados().includes(cs[i].k))[0]); }
    duPlanteo('eq'); duPlanteo('eq'); o.duelo = vis() && /Duelo · partido 1/.test(document.querySelector('#drVivo .rl-tit').textContent); drRelatoCerrar();
    return o;
  });
  chk('la escalera se ve de a poco', E.esc);
  chk('el duelo se ve de a poco', E.duelo);
  // el desafío: dos equipos guardados, la serie partido por partido
  const D = await pg.evaluate(() => new Promise(res => {
    const cs = drCartas(), codigo = seed => { DR = null; drNuevo(seed); drElegirForma(drFormas(DR)[0]); drElegirCapitan(drCapitanes(DR)[0]);
      for (let s = 0; s < 11; s++) { if (DR.xi[s] != null) continue; const of = drOfertas(DR, s).filter(id => !drUsados(DR, s).includes(cs[id].k)); drElegirCarta(s, of[0]); }
      drGuardar(); return drCodigo(DR); };
    const c2 = codigo(9001), c1 = codigo(9002);
    drVsAbrir(); _drVs.sel = 9002; drRender(); const inp = document.getElementById('drVsRival'); if (inp) inp.value = c2;
    drVsJugar();
    setTimeout(() => {
      const ov = document.getElementById('drVivo'), n = _drVs.res ? _drVs.res.par.length : 0;
      const r = { vis: getComputedStyle(ov).display === 'flex', n, t1: ov.querySelector('.rl-tit').textContent };
      drRelatoSaltar(); r.boton = document.querySelector('#rlCtl .dr-btn').textContent;
      drRelatoCerrar(); r.t2 = getComputedStyle(ov).display === 'flex' ? ov.querySelector('.rl-tit').textContent : '';
      while (getComputedStyle(ov).display === 'flex') { drRelatoSaltar(); drRelatoCerrar(); }
      res(r);
    }, 50);
  }));
  chk('el desafío: la serie partido por partido', D.vis && /partido 1/.test(D.t1) && (D.n === 1 || (/Siguiente/.test(D.boton) && /partido 2/.test(D.t2))), `${D.n} partidos`);
  const W = await pg.evaluate(() => new Promise(res => mdArmarAnio(2006, E => {
    mdNuevo(2006, E, 77); MD.mi = 3; const ov = document.getElementById('drVivo');
    mdJugar(); const r = { vis: getComputedStyle(ov).display === 'flex', tit: ov.querySelector('.rl-tit').textContent, mio: _rl && _rl.o.mio != null };
    drRelatoCerrar(); mdHastaElFinal(); r.final = getComputedStyle(ov).display === 'none' && MD.fin;
    res(r);
  })));
  chk('el Mundial: tu partido se ve de a poco', W.vis && W.mio && /Mundial 2006/.test(W.tit), W.tit);
  chk('el Mundial "hasta el final" no muestra nada', W.final);

  console.log('\n═══ EL INTERRUPTOR Y EL CELULAR ═══');
  const I = await pg.evaluate(() => {
    drVsCerrar && drVsCerrar(); DR = null; drRender();
    const bt = document.querySelector('#drOv .dr-relato');
    const r = { hay: !!bt, on: bt && /Encendido/.test(bt.textContent) };
    bt.click(); r.apagado = localStorage.getItem('dt_relato') === '0' && !drRelatoOn();
    const bt2 = document.querySelector('#drOv .dr-relato'); r.dice = /Apagado/.test(bt2.textContent);
    bt2.click(); r.prendido = drRelatoOn();
    return r;
  });
  chk('en el inicio del Draft se prende y se apaga', I.hay && I.on && I.apagado && I.dice && I.prendido);
  await pg.setViewportSize({ width: 360, height: 720 });
  const Cel = await pg.evaluate(() => {
    const A = { nombre: 'Un equipo de nombre largo', jug: [] }, B = { nombre: 'Otro equipo también largo', jug: [] };
    drRelato({ ga: 2, gb: 1, ht: [1, 1], goles: [{ lado: 0, min: 10, n: 'X' }, { lado: 1, min: 30, n: 'Y' }, { lado: 0, min: 80, n: 'Z' }], gana: 0 }, A, B, { titulo: 'Celular', seed: 'c' });
    const box = document.querySelector('#drVivo .rl-box').getBoundingClientRect(), ctl = document.querySelector('#rlCtl').getBoundingClientRect();
    const r = { ancho: box.width <= 360, dentro: ctl.bottom <= innerHeight, scroll: document.documentElement.scrollWidth <= 360 };
    drRelatoCerrar(); return r;
  });
  chk('en un celular entra entero', Cel.ancho && Cel.dentro && Cel.scroll);
  const vidrio = await pg.evaluate(() => [...document.querySelectorAll('.rl-feed p,.rl-box')].every(e => { const f = getComputedStyle(e).backdropFilter; return !f || f === 'none'; }));
  chk('sin backdrop-filter', vidrio);
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));

  console.log(`\n${ok} ✓   ${fail} ✗`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
