// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 127: los formatos del torneo y la asamblea con más variables
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase127.js
//
// Qué blinda:
//  1. Los cuatro formatos (una rueda, ida y vuelta, Apertura y Clausura, dos
//     zonas) arman el fixture que corresponde y se juegan de punta a punta.
//  2. El playoff de 4 o de 8 y la final entre zonas; dos campeones en
//     Apertura y Clausura, con el Clausura arrancando de cero.
//  3. El descenso por promedios y la historia que guarda.
//  4. La asamblea: el cambio de formato queda en cola para la temporada que
//     viene, transición, compensaciones, voto secreto, argumento, reunión
//     previa por bloque, y derogar una regla.
//  5. Una gestión anterior (playoff booleano, sin formato) se completa al leer.
//  6. Sin Math.random y la pantalla (zonas, Apertura/Clausura, el modal).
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
  await pg.addInitScript(() => { try { if (!sessionStorage.getItem('_f127')) { localStorage.clear(); sessionStorage.setItem('_f127', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);
  await pg.evaluate(() => {
    window.confirm = () => true;
    window.__res = () => { while (LP.pend.length) { const e = LP.pend[0], O = LP_EV[e.k].ops(e); let j = O.findIndex(x => x[3] !== 'mal' && !/Pedir|Negarse/.test(x[0]) && (!x[4] || x[4]())); if (j < 0) j = 0; const L0 = LP.pend.length; lpResolver(0, j); if (LP.pend.length === L0) LP.pend.shift(); } };
    // juega hasta cerrar la temporada sin que lo echen (no es lo que se prueba acá)
    window.__temp = () => { const t = LP.temp; let g = 0, res = null; const o = window.drModal; window.drModal = (x) => { res = x; };
      try { while (LP.temp === t && g++ < 200 && !LP.fin) { __res(); LP.m.sosp = 0; LP.m.cred = 90; LP.m.caja = Math.max(LP.m.caja, 30); lpJugar(); } } finally { window.drModal = o; } return res; };
    // sólo las fechas de la liga: desde la Fase 185 también hay copa y las rondas del playoff
    window.__L = () => LP.fix.filter((f, i) => LP.fd[i].k === 'L');
    window.__nuevo = (lg, seed, R) => { LP = null; lpEmpezar(lg, seed); Object.assign(LP.reglas, { playoff: 0, vueltas: 2, doble: false, promedios: false, var: false }, R || {}); LP.clubs.forEach(c => c.afi = 80); lpNuevaTemporada(); LP.turno--; LP.pend = []; lpNuevaFecha(); };
    ligaPresAbrir();
  });

  console.log('\n═══ EL FORMATO DE ARRANQUE ═══');
  const A = await pg.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 3); const arg = { f: LP.reglas.formato, po: LP.reglas.playoff, n: __L().length, z: LP.zonas.length };
    LP = null; lpEmpezar('Premier', 3); const pre = { f: LP.reglas.formato, n: __L().length };
    return { arg, pre };
  });
  chk('la Liga ARG arranca con su formato de verdad: dos torneos con zonas y playoff desde octavos (Fase 185)', A.arg.f === 'argz' && A.arg.po === 16 && A.arg.n === 32 && A.arg.z === 2, JSON.stringify(A.arg));
  chk('la Premier (20) arranca ida y vuelta', A.pre.f === 'ida' && A.pre.n === 38);

  console.log('\n═══ LOS FIXTURES ═══');
  const X = await pg.evaluate(() => {
    const cuenta = () => { const v = {}; __L().forEach(f => f.forEach(([h, a]) => { const k = Math.min(h, a) + '-' + Math.max(h, a); v[k] = (v[k] || 0) + 1; })); return v; };
    const out = {};
    __nuevo('Liga ARG', 11, { formato: 'ida' }); let v = cuenta(); out.ida = { n: __L().length, pares: Object.keys(v).length, dos: Object.values(v).every(x => x === 2) };
    __nuevo('Liga ARG', 11, { formato: 'apcl' }); v = cuenta();
    const espejo = __L().slice(0, 29).every((f, k) => f.every(([h, a], j) => { const g = __L()[k + 29][j]; return g && g[0] === a && g[1] === h; }));
    out.apcl = { n: __L().length, mitad: LP.fd.slice(0, LP.mitad).filter(d => d.k === 'L').length, dos: Object.values(v).every(x => x === 2), espejo };
    __nuevo('Liga ARG', 11, { formato: 'zonas' }); v = cuenta();
    const Z = LP.zonas, zde = {}; Z.forEach((z, q) => z.forEach(i => zde[i] = q));
    const cruzan = Object.keys(v).some(k => { const [a, b] = k.split('-').map(Number); return zde[a] !== zde[b]; });
    const pw = z => z.reduce((s, i) => s + LP.clubs[i].pw, 0) / z.length;
    out.zonas = { n: __L().length, za: Z[0].length, zb: Z[1].length, cruzan, dos: Object.values(v).every(x => x === 2), pares: Object.keys(v).length, dpw: Math.abs(pw(Z[0]) - pw(Z[1])), grandes: Z.map(z => z.filter(i => lpGrande(i)).length) };
    return out;
  });
  chk('ida y vuelta: 58 fechas, cada pareja dos veces', X.ida.n === 58 && X.ida.pares === 435 && X.ida.dos);
  chk('Apertura y Clausura: dos ruedas de 29, la segunda con las localías dadas vuelta', X.apcl.n === 58 && X.apcl.mitad === 29 && X.apcl.dos && X.apcl.espejo);
  chk('dos zonas de 15, ida y vuelta adentro, nadie cruza de zona', X.zonas.za === 15 && X.zonas.zb === 15 && !X.zonas.cruzan && X.zonas.dos && X.zonas.pares === 210, `${X.zonas.n} fechas`);
  chk('las zonas salen parejas (serpentina por fuerza)', X.zonas.dpw < 1.2 && Math.abs(X.zonas.grandes[0] - X.zonas.grandes[1]) <= 1, `diferencia de fuerza ${X.zonas.dpw.toFixed(2)} · grandes ${X.zonas.grandes.join('/')}`);

  console.log('\n═══ APERTURA Y CLAUSURA ═══');
  const C = await pg.evaluate(() => {
    __nuevo('Liga ARG', 21, { formato: 'apcl', playoff: 0 });
    let g = 0; while (LP.fecha < LP.mitad && g++ < 120) { __res(); LP.m.sosp = 0; LP.m.cred = 90; lpJugar(); }
    const T = lpTablaFase(), lider = T[0], campA = LP.campA, cero = lpEnClausura() && LP.clubs.every((c, i) => lpFila(i, LP.snapA).pts === 0 && lpFila(i, LP.snapA).pj === 0);
    // el campeón del Apertura sin playoff es el primero de esa tabla (la anual hasta ahí)
    const primero = lpTablaDe(LP.clubs.map((c, i) => i), null)[0];
    const res = __temp(); const h = LP.hist[LP.hist.length - 1];
    return { campA, primero, cero, res, h: h.camp, nuevo: LP.campA === null && LP.snapA === null && __L().length === 58 };
  });
  chk('a la mitad se corona el Apertura', C.campA != null && C.campA === C.primero);
  chk('el Clausura arranca de cero', C.cero);
  chk('al final, dos campeones en el resumen y en la historia', /Apertura/.test(C.h) && /Clausura/.test(C.h) && /Terminó la temporada/.test(C.res || ''), C.h);
  chk('la temporada siguiente vuelve a empezar el Apertura', C.nuevo);

  console.log('\n═══ PLAYOFF Y ZONAS ═══');
  const P = await pg.evaluate(() => {
    const out = {};
    for (const [F, k] of [['rueda', 4], ['rueda', 8], ['zonas', 8], ['zonas', 4], ['zonas', 0]]) {
      __nuevo('Liga ARG', 31 + k, { formato: F, playoff: k });
      const ulL = LP.fd.map(d => d.k).lastIndexOf('L');
      let g = 0; while (LP.fecha <= ulL && g++ < 120) { __res(); LP.m.sosp = 0; LP.m.cred = 90; lpJugar(); }
      const T = lpTabla(), Z = LP.zonas, top2 = F === 'zonas' ? Z.map(z => lpTablaDe(z).slice(0, Math.max(1, k / 2))).flat() : T.slice(0, k);
      // el playoff se juega fecha por fecha; el cuadro queda en LP.ll
      const ll = LP.ll; while (LP.ll === ll && !(ll.u && ll.u.ch != null) && g++ < 160) { __res(); LP.m.sosp = 0; LP.m.cred = 90; lpJugar(); }
      const sem = ll.u.r[0].map(t => [t.a, t.b]), D = { rondas: ll.u.r, camp: ll.u.ch };
      const top = top2;
      out[F + k] = { cruces: sem ? sem.length : 0, rondas: D.rondas.length, enTop: top.includes(D.camp), mezcla: F === 'zonas' ? sem.every(([a, b]) => Z[0].includes(a) !== Z[0].includes(b)) : true };
    }
    return out;
  });
  chk('playoff de 4: semis y final, el campeón es de los cuatro', P.rueda4.cruces === 2 && P.rueda4.rondas === 2 && P.rueda4.enTop);
  chk('playoff de 8: cuartos, semis y final', P.rueda8.cruces === 4 && P.rueda8.rondas === 3 && P.rueda8.enTop);
  chk('zonas con playoff de 8: cuatro por zona, cruces de zona a zona', P.zonas8.cruces === 4 && P.zonas8.rondas === 3 && P.zonas8.mezcla && P.zonas8.enTop);
  chk('zonas con playoff de 4: dos por zona, cruzados', P.zonas4.cruces === 2 && P.zonas4.mezcla && P.zonas4.enTop);
  chk('zonas sin playoff: final entre los dos primeros de zona', P.zonas0.cruces === 1 && P.zonas0.rondas === 1 && P.zonas0.mezcla && P.zonas0.enTop);

  console.log('\n═══ EL DESCENSO POR PROMEDIOS ═══');
  const D = await pg.evaluate(() => {
    __nuevo('Liga ARG', 41, { promedios: true, desc: 2 });
    // un club con historia mala y otro con buena: el promedio manda, no la tabla de hoy
    const T = lpTabla(), a = T[0], z = T[29];
    LP.clubs.forEach((c, i) => { c.pts = 30; c.pj = 20; c.gf = c.gc = 20; });
    LP.clubs[a].pts = 31; LP.clubs[z].pts = 29;
    LP.promH = {}; LP.clubs.forEach(c => LP.promH[c.n] = [[50, 38], [50, 38]]);
    LP.promH[LP.clubs[a].n] = [[20, 38], [20, 38]];        // el de arriba hoy, con dos años malos
    LP.promH[LP.clubs[z].n] = [[80, 38], [80, 38]];        // el de abajo hoy, con dos años buenos
    const nuevo = LP.clubs.findIndex((c, i) => i !== a && i !== z); delete LP.promH[LP.clubs[nuevo].n]; LP.clubs[nuevo].pts = 32;
    const TD = lpTablaDesc(), baja = TD.slice(28);
    const g = { aBaja: baja.includes(a), zSalva: !baja.includes(z), prom: lpProm(a).toFixed(3), nuevoT: lpPromTemps(nuevo) };
    LP.reglas.promedios = false; g.sinProm = lpTablaDesc()[29] === z; LP.reglas.promedios = true;
    // una temporada real: la historia queda de a lo sumo dos temporadas y los que bajan la pierden
    __nuevo('Liga ARG', 42, { promedios: true });
    __temp(); const h1 = Object.values(LP.promH).map(x => x.length);
    const bajaron = LP.hist[LP.hist.length - 1].bajan;
    __temp(); __temp(); const h3 = Object.values(LP.promH).map(x => x.length);
    return { g, h1: Math.max(...h1), h3: Math.max(...h3), bajaron: bajaron.every(n => !LP.clubs.some(c => c.n === n) || !LP.promH[n] || LP.promH[n].length <= 2), fin: LP.fin && LP.fin.motivo };
  });
  chk('con promedios baja el de peor promedio, aunque hoy esté arriba', D.g.aBaja && D.g.zSalva, `promedio ${D.g.prom}`);
  chk('el recién ascendido cuenta sólo esta temporada', D.g.nuevoT === 1);
  chk('sin promedios, baja el último del año', D.g.sinProm);
  chk('la historia guarda dos temporadas como mucho', D.h1 === 1 && D.h3 === 2 && D.bajaron);

  console.log('\n═══ LA ASAMBLEA ═══');
  const S = await pg.evaluate(() => {
    const out = {};
    // el formato va a la cola y entra al arrancar la temporada siguiente
    __nuevo('Liga ARG', 51); LP.clubs.forEach(c => c.afi = 95);
    lpProponer('formato'); lpAsSet('v', 'zonas'); lpVotar('formato');
    out.cola = { prox: JSON.stringify(LP.prox), ahora: LP.reglas.formato, enLista: lpPropOk('formato') };
    __temp(); out.cola.despues = LP.reglas.formato; out.cola.zonas = !!LP.zonas && __L().length === 30; out.cola.vacia = LP.prox.length === 0;
    // transición: el VAR entra recién la temporada que viene
    LP.prop = null; LP.clubs.forEach(c => c.afi = 95);
    lpProponer('var'); lpAsSet('trans'); lpVotar('var'); out.trans = { ahora: LP.reglas.var, cola: LP.prox.length === 1 && LP.prox[0].temp === LP.temp + 1 };
    __temp(); out.trans.despues = LP.reglas.var;
    // derogar: con el VAR puesto, la propuesta es sacarlo
    LP.prop = null; LP.clubs.forEach(c => c.afi = 95);
    out.derogar = { nombre: lpPropNombre('var', lpPropDef('var')) }; lpProponer('var'); lpVotar('var'); out.derogar.var = LP.reglas.var;
    // los que pierden protestan la mitad con transición; con compensación se suman; cuesta caja si sale
    __nuevo('Liga ARG', 52); LP.clubs.forEach(c => c.afi = 50);
    const si = o => lpPrediccion('rep_igual', Object.assign(lpAsDef('rep_igual'), o)).filter(v => v.v === 'si').length;
    const sNo = o => lpPrediccion('rep_igual', Object.assign(lpAsDef('rep_igual'), o)).filter(v => v.it < 0).reduce((s, v) => s + v.s, 0);
    out.var = { base: si({}), trans: si({ trans: true }), comp: si({ comp: true }), sNo0: sNo({}), sNoT: sNo({ trans: true }), sNoC: sNo({ comp: true }),
      bien: si({ disc: 'igual' }), mal: si({ disc: 'plata' }), lobby: si({ lobby: 'g' }) };
    // la reunión previa con los chicos: los chicos suben, los grandes no
    const sc = (o, f) => lpPrediccion('rep_igual', Object.assign(lpAsDef('rep_igual'), o)).filter(v => f(v.i)).reduce((s, v) => s + v.s, 0);
    out.lob = { c0: sc({}, lpChico), c1: sc({ lobby: 'c' }, lpChico), g0: sc({}, lpGrande), g1: sc({ lobby: 'c' }, lpGrande) };
    // la reunión se gasta al votar
    LP.fx.reu = 0; lpProponer('rep_igual'); lpAsSet('lobby', 'c'); lpAsSet('comp'); const caja0 = LP.m.caja; LP.clubs.forEach(c => c.afi = 95); lpVotar('rep_igual');
    out.gasta = { reu: LP.fx.reu, sale: LP.reglas.reparto === 'igual', comp: LP.cta.cur.comp || 0, caja: lpR1(caja0 - LP.m.caja) };
    // voto secreto: a un presidente querido le conviene a mano alzada; a uno odiado, secreto
    __nuevo('Liga ARG', 53); LP.clubs.forEach(c => c.afi = 90);
    const sv = (v) => lpPrediccion('tope', Object.assign(lpAsDef('tope'), { voto: v })).filter(x => x.v === 'si').length;
    out.sec = { qPub: sv('pub'), qSec: sv('sec') };
    LP.clubs.forEach(c => c.afi = 15); out.sec.oPub = sv('pub'); out.sec.oSec = sv('sec');
    // por defecto, la predicción es la de siempre (a mano alzada, sin nada)
    LP.clubs.forEach(c => c.afi = 60);
    out.igual = lpPrediccion('var').every((v, i) => Math.abs(v.s - (LP.clubs[i].afi - 50 + v.it + lpJit(i, 'propvar' + LP.temp))) < 1e-9);
    // el playoff: por defecto proponer el de 4; con el de 4 puesto se ofrece 8 o sacarlo
    out.po = { def: lpPropDef('playoff') }; LP.reglas.playoff = 4; out.po.opts = lpPropOpts('playoff').map(o => o.v).join(','); out.po.def4 = lpPropDef('playoff');
    return out;
  });
  chk('el formato aprobado queda en cola y no cambia el torneo en marcha', S.cola.ahora === 'argz' && /zonas/.test(S.cola.prox) && !S.cola.enLista, S.cola.prox);
  chk('al arrancar la temporada siguiente se juega con zonas', S.cola.despues === 'zonas' && S.cola.zonas && S.cola.vacia);
  chk('con transición, el VAR entra la temporada que viene', !S.trans.ahora && S.trans.cola && S.trans.despues === true);
  chk('con el VAR puesto, la asamblea vota sacarlo', S.derogar.nombre === 'Sacar el VAR' && S.derogar.var === false);
  chk('transición y compensación suman a los que pierden', S.var.sNoT > S.var.sNo0 && S.var.sNoC > S.var.sNo0 && S.var.comp >= S.var.base, `${S.var.base} → transición ${S.var.trans} · compensando ${S.var.comp}`);
  chk('el argumento importa: el que pega suma, el que no, resta', S.var.bien > S.var.base && S.var.mal <= S.var.base, `igualdad ${S.var.bien} · la plata ${S.var.mal} · sin nada ${S.var.base}`);
  chk('reunirte con los chicos mueve a los chicos y no a los grandes', S.lob.c1 > S.lob.c0 && S.lob.g1 === S.lob.g0);
  chk('al votar se gasta la reunión y se pagan las compensaciones', S.gasta.reu === 1 && S.gasta.sale && S.gasta.comp < 0 && S.gasta.caja > 0, `compensaciones ${S.gasta.comp}`);
  chk('voto secreto: al querido le conviene a mano alzada, al odiado el secreto', S.sec.qPub >= S.sec.qSec && S.sec.oSec >= S.sec.oPub && (S.sec.qPub > S.sec.qSec || S.sec.oSec > S.sec.oPub), `querido ${S.sec.qPub}/${S.sec.qSec} · odiado ${S.sec.oPub}/${S.sec.oSec}`);
  chk('sin tocar nada, la predicción es la de antes', S.igual);
  chk('el playoff: se propone el de 4; con el de 4, otro más largo o sacarlo', S.po.def === 4 && S.po.opts === '0,8,16' && S.po.def4 === 0, JSON.stringify(S.po));

  console.log('\n═══ ÁRBITROS DE AFUERA ═══');
  const E = await pg.evaluate(() => {
    __nuevo('Liga ARG', 61, { arbExt: true });
    let ext = 0, extOk = 0, otros = 0, g = 0;
    while (LP.fecha < 12 && g++ < 120) { __res(); lpDesignar(); LP.des.m.forEach(d => d.o = 1); LP.arb.forEach(a => a.hon = 5); LP.m.sosp = 0; LP.m.cred = 90; lpJugar();
      LP.ult.forEach(r => { const gg = lpGrande(r[1]) && lpGrande(r[2]); if (gg) { ext += r[6] === 'un árbitro extranjero' ? 1 : 0; extOk += r[5]; } else otros += r[5]; }); }
    return { ext, extOk, otros, arb: LP.cta.cur.arb };
  });
  chk('los partidos entre grandes los dirige uno de afuera y no obedece', E.ext > 0 && E.extOk === 0 && E.otros > 0, `${E.ext} partidos de grandes · órdenes cumplidas en los otros ${E.otros}`);

  console.log('\n═══ UNA GESTIÓN ANTERIOR ═══');
  const V = await pg.evaluate(() => {
    __nuevo('Liga ARG', 71, { formato: 'rueda' });
    const L = JSON.parse(JSON.stringify(LP)); L.reglas.playoff = true; delete L.reglas.formato; delete L.reglas.promedios; delete L.reglas.juveniles; delete L.reglas.arbExt; delete L.prox; delete L.promH;
    // como la guardaba la 184: sólo las fechas de la liga, sin ficha ni cuadros
    L.fix = L.fix.filter((f, i) => L.fd[i].k === 'L'); ['fd', 'fases', 'll', 'res', 'camps', 'int', 'asc', 'clasif', 'campeones', 'char', 'prom'].forEach(k => delete L[k]);
    localStorage.setItem('dt_liga_pres', JSON.stringify(L)); LP = null; LP = lpNormalizar(lpLeer());
    const r = { po: LP.reglas.playoff, f: LP.reglas.formato, prox: Array.isArray(LP.prox), ph: typeof LP.promH };
    __temp(); r.temp = LP.temp; r.fin = LP.fin;
    return r;
  });
  chk('el playoff booleano pasa a 4, sin formato queda «una rueda», y se juega', V.po === 4 && V.f === 'rueda' && V.prox && V.ph === 'object' && V.temp === 2 && !V.fin, JSON.stringify(V));

  console.log('\n═══ LA SEMILLA ═══');
  const R = await pg.evaluate(() => {
    const jugar = () => { __nuevo('Liga ARG', 81, { formato: 'apcl', playoff: 8, promedios: true }); let mr = 0; const o = Math.random; Math.random = function () { mr++; return o(); };
      try { __temp(); } finally { Math.random = o; }
      return { h: JSON.stringify([LP.hist, LP.clubs.map(c => [c.n, c.afi]), LP.promH]), mr }; };
    const a = jugar(), b = jugar(); return { igual: a.h === b.h, mr: a.mr + b.mr };
  });
  chk('misma semilla, misma temporada (Apertura, Clausura, playoff de 8, promedios)', R.igual);
  chk('jugar no llama a Math.random', R.mr === 0, `${R.mr} llamadas`);

  console.log('\n═══ LA PANTALLA ═══');
  const U = await pg.evaluate(() => {
    const T = z => { _lpTab = 'fech'; _lpCo.v = 'liga'; _lpCo.z = z; lpRender(); return document.querySelectorAll('#lpOv .lp-tab .t7-r').length; };
    __nuevo('Liga ARG', 91, { formato: 'zonas', playoff: 8 });
    const z = { a: T('A'), b: T('B'), an: T('an') };
    __nuevo('Liga ARG', 92, { formato: 'apcl' }); _lpCo.z = ''; T('');
    const a = { txt: document.getElementById('lpOv').innerText, fe: lpFdTx(LP.fecha) };
    _lpTab = 'asam'; lpRender(); const grupos = document.querySelectorAll('#lpOv .lp-pg').length;
    return { z, a, grupos };
  });
  chk('Torneo con zonas: dos tablas de 15 y la del año', U.z.a === 15 && U.z.b === 15 && U.z.an === 30);
  chk('Apertura y Clausura: el mando dice en qué torneo y fecha', /Apertura/.test(U.a.txt) && /Apertura/.test(U.a.fe) && /1/.test(U.a.fe), U.a.fe);
  chk('la asamblea agrupa las propuestas (torneo, plata, juego)', U.grupos === 3);
  await pg.setViewportSize({ width: 360, height: 760 });
  const M = await pg.evaluate(() => {
    LP.prop = null; lpProponer('formato'); const d = document.getElementById('drOfer');
    const chips = d.querySelectorAll('.lp-as').length, vidrio = [...d.querySelectorAll('.lp-as,.lp-asg,.lp-bloqs,.lp-vt')].some(x => getComputedStyle(x).backdropFilter !== 'none');
    const ancho = d.querySelector('.dr-ofer-in').scrollWidth <= d.querySelector('.dr-ofer-in').clientWidth + 1;
    lpAsSet('v', 'zonas'); const tit = d.querySelector('.dr-tit').textContent; drCerrarOfer();
    _lpTab = 'torn'; lpRender(); const ov = document.getElementById('lpOv'); const ancho2 = ov.scrollWidth <= ov.clientWidth + 1;
    return { chips, vidrio, ancho, tit, ancho2 };
  });
  chk('el modal de la propuesta tiene las opciones y cambia al tocarlas', M.chips >= 12 && /Dos zonas/.test(M.tit), M.tit);
  chk('sin backdrop-filter en las filas y sin scroll de costado a 360', !M.vidrio && M.ancho && M.ancho2);
  await pg.evaluate(() => { LP = null; lpGuardar(); });

  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(`\n${ok} ✓   ${fail} ✗`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
