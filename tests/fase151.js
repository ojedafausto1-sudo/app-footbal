// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 151: las inferiores (categorías, torneo, profes, captación,
// contratos, edad) y quién decide en cada rol
//   node tests/fase151.js
// ═══════════════════════════════════════════════════════════════════════
const { chromium } = require('playwright'); const path = require('path');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, mal = 0; const chk = (t, c, d) => { c ? ok++ : mal++; console.log(`  ${c ? '✓' : '✗'} ${t}${!c && d !== undefined ? ' — ' + d : ''}`); };
(async () => {
  const b = await chromium.launch(), err = [];
  const abre = async (modo, club) => { const pg = await (await b.newContext({ viewport: { width: 1200, height: 850 } })).newPage(); pg.on('pageerror', e => err.push(e.message)); pg.on('console', m => m.type() === 'error' && !/ERR_FILE/.test(m.text()) && err.push(m.text()));
    await pg.goto(F, { waitUntil: 'domcontentloaded' }); await pg.evaluate(([m, c]) => { setModo(m); if (c) { setLigaSel(c[0]); startGame(Object.keys(TEAMS).find(k => TEAMS[k].name === c[1])); } else startGame('boca'); autoFill(); preseasonSaltear(); closeMod(); }, [modo, club]); await pg.waitForTimeout(700); await pg.evaluate(() => { closeMod(); G.budget = 50; }); return pg; };
  const P = await abre('pres');
  console.log('═══ CRECER ═══');
  const cr = await P.evaluate(() => { const o = {}, y = G.youth; juvAsegura(); o.neutro = y.players.every(p => juvMul(p) === 1);
    const p = y.players[0], k = juvCat(p).k; y.carga = 'fuerte'; o.fuerte = juvMul(p); y.carga = 'suave'; o.suave = juvMul(p); y.carga = 'normal'; p.prim = 1; o.prim = juvMul(p); p.prim = 0; y.dts = { [k]: { n: 'X', niv: 5, esp: 'formador', mes: 0.1 } }; o.profe = juvMul(p); y.dts = {}; p.les = 3; o.les = juvMul(p); p.les = 0;
    p.foco = juvFocos(p)[1]; const a0 = p.attrs[p.foco], q = y.players[1], b0 = q.attrs[juvFocos(q)[1]]; const w = G.week; for (let i = 0; i < 24; i++) { p.les = 0; juvSemana(); } G.week = w; o.foco = p.attrs[p.foco] - a0; o.sin = q.attrs[juvFocos(q)[1]] - b0; return o; });
  chk('sin tocar nada crecen exactamente como siempre', cr.neutro);
  chk('la carga, el profe y entrenar con Primera cambian el ritmo; el lesionado no crece', cr.fuerte > 1.1 && cr.suave < 0.9 && cr.prim > 1.2 && cr.profe > 1.2 && cr.les === 0, JSON.stringify(cr));
  chk('lo que trabaja aparte sube (y lo que no, no)', cr.foco >= 2 && cr.foco <= 6 && cr.sin === 0, cr.foco + ' ' + cr.sin);

  console.log('═══ EL TORNEO ═══');
  const t = await P.evaluate(() => { const o = {}; G.youth.tor = null; for (let i = 0; i < 25; i++) juvFecha(); const T = G.youth.tor; o.f = T.f; o.pj = JUV_CAT.every(C => T.t[C.k].length === 10 && T.t[C.k].every(x => x[1] === 18)); o.goles = JUV_CAT.every(C => T.t[C.k].reduce((a, x) => a + x[5] - x[6], 0) === 0); o.cam = JUV_CAT.every(C => T.cam[C.k] === juvTabla(C.k)[0].c); o.pg = JUV_CAT.map(C => (T.t[C.k].reduce((a, x) => a + x[5], 0) / 90).toFixed(1)); o.arq = G.youth.players.filter(p => p.pos === 'ARQ').every(p => !p.gol); o.notas = G.youth.players.every(p => !p.pj || (p.nS / p.pj >= 3.5 && p.nS / p.pj <= 10)); o.rep = T.t.s16.map(x => x[0]).length === new Set(T.t.s16.map(x => x[0])).size;
    // mejores pibes, mejor campaña
    const pos = r => { let s = 0; for (let n = 0; n < 14; n++) { G.youth.tor = null; G.youth.players.forEach(p => { if (juvCat(p).k === 's18') p.rat = r; }); for (let i = 0; i < 18; i++) juvFecha(); s += juvTabla('s18').find(x => x.c === G.teamName).pts; } return s / 14; }; o.malos = pos(46); o.buenos = pos(70); return o; });
  chk('diez clubes, 18 fechas y todos con los mismos partidos', t.f === 18 && t.pj && t.goles && t.rep, JSON.stringify(t));
  chk('el campeón es el primero de la tabla', t.cam);
  chk('goles creíbles, notas en rango y ningún gol de arquero', t.pg.every(x => x > 2 && x < 4) && t.arq && t.notas, t.pg.join());
  chk('con mejores pibes se suma más', t.buenos > t.malos + 6, t.malos.toFixed(1) + ' → ' + t.buenos.toFixed(1));

  console.log('═══ LA PLATA: PROFES Y CAPTACIÓN ═══');
  const m = await P.evaluate(() => { const o = {}; G.fin = {}; G.budget = 50; G.youth.dts = {}; G.youth.ace = null; G.youth.mis = []; G.youth.players.forEach(p => { p.pot = Math.min(p.pot, 78); });   // sin clubes atrás de nadie: acá se mide la plata
    const A = juvProfesLibres('s16'), B = juvProfesLibres('s16'); o.fijos = JSON.stringify(A) === JSON.stringify(B); juvContratar('s16', 0); o.dt = G.youth.dts.s16.n === A[0].n; o.pago = +(50 - G.budget).toFixed(2) === A[0].alta; const b1 = G.budget; G.week = 8; juvSemana(); o.mes = +(b1 - G.budget).toFixed(2) === +A[0].mes.toFixed(2);
    o.mundo = juvMision('mundo') === false; o.ok = juvMision('cont') && juvMision('barrio'); o.tope = juvMision('pais') === false; G.youth.mis.forEach(x => { x.fin = semAbs(); }); juvSemana(); o.pru = G.youth.pru.length; const E = G.youth.pru.filter(j => j.ext), L = natsLocales(); o.ext = E.length && E.every(j => !L.includes(j.nat)); o.loc = G.youth.pru.filter(j => !j.ext).every(j => L.includes(j.nat)); o.est = G.youth.pru.every(j => { const [a, b] = intakeRango(j); return j.pot >= a - 1 && j.pot <= b + 1; });
    const j = E[0]; o.sumo = juvSumar(j.id) && G.youth.players.some(p => p.id === j.id); G.week = 14; juvSemana(); o.vencen = !G.youth.pru.length; o.anot = +((G.fin[G.season] || {}).inferiores || 0).toFixed(2) === +(50 - G.budget - 0).toFixed(2);
    promOne(j.id); const s = G.squad.find(p => p.name === j.name); o.sube = s && s.nat === j.nat && s.canterano && pIsForeign(s); o.caro = (() => { G.budget = 0; const r = juvMision('barrio'); G.budget = 50; return r === false; })(); return o; });
  chk('los profes se ofrecen fijos, se pagan al llegar y por mes', m.fijos && m.dt && m.pago && m.mes, JSON.stringify(m));
  chk('la captación tarda, vuelve con pibes y vence', m.ok && m.tope && m.pru >= 4 && m.vencen, m.pru);
  chk('el mundo pide el scouting internacional; sin plata no sale nadie', m.mundo && m.caro);
  chk('de afuera vienen extranjeros, y al subir ocupan plaza', m.ext && m.loc && m.sumo && m.sube);
  chk('el techo es una estimación que contiene al real', m.est);
  chk('todo lo gastado queda en Finanzas (inferiores)', m.anot);

  console.log('═══ EL PRIMER CONTRATO ═══');
  const a = await P.evaluate(() => { const o = {}, y = G.youth; const uno = () => { y.players.push({ id: 'zz', name: 'Joya Prueba', pos: 'DC', age: 17, rat: 62, pot: 88, progress: 0, val: 1, nat: 'ARG', attrs: genA('DC', 62) }); y.ace = { pid: 'zz', club: 'Benfica', monto: 2, fin: semAbs() - 1 }; }, saca = () => { y.players = y.players.filter(p => p.id !== 'zz'); y.ace = null; };
    let ido = 0; for (let i = 0; i < 80; i++) { uno(); juvAcecho(); if (!y.players.some(p => p.id === 'zz')) ido++; saca(); } o.ido = ido; uno(); juvContrato('zz'); o.firma = !y.ace && _yo('zz').firm === G.season + 3; y.ace = { pid: 'zz', club: 'X', monto: 2, fin: 0 }; juvAcecho(); o.queda = !!_yo('zz'); _yo('zz').attrs.TIR = 91; promOne('zz'); const s = G.squad.find(p => p.name === 'Joya Prueba'); o.lleva = s.attrs.TIR === 91 && s.contract >= G.season + 3; uno(); y.ace.fin = semAbs() + 2; const b0 = G.budget; juvVender('zz'); o.vende = +(G.budget - b0).toFixed(1) === 2 && !_yo('zz');
    let n = 0; y.players.forEach(p => { p.firm = 0; p.pot = 74; }); for (let i = 0; i < 200; i++) juvAcecho(); o.nadie = !y.ace; return o; });
  chk('sin contrato, más o menos dos de cada tres se van', a.ido > 35 && a.ido < 68, a.ido + ' de 80');
  chk('con contrato no se lo llevan; vendido, se cobra', a.firma && a.queda && a.vende, JSON.stringify(a));
  chk('al subir lleva lo que entrenó y su contrato', a.lleva);
  chk('sólo vienen por los que prometen', a.nadie);

  console.log('═══ LA EDAD Y LA TEMPORADA ═══');
  const e = await P.evaluate(() => { const o = {}, y = G.youth; y.players.forEach((p, i) => { p.age = i < 2 ? 21 : 17; p.pj = 5; }); const n = y.players.length; juvTemporada(); o.se = n - y.players.length; o.cumple = y.players.every(p => p.age === 18 && !p.pj); const j = { id: 'yi1', name: 'Pibe Pruebas', age: 15, pos: 'MC', rat: 50, pot: 77, potEst: 75, err: 4, nat: 'ARG', lg: 'Liga ARG', val: 0.2 }; G.youthIntake = [j]; intakeInferiores('yi1'); o.inf = y.players.some(p => p.name === 'Pibe Pruebas') && !G.youthIntake.length && !G.squad.some(p => p.name === 'Pibe Pruebas'); while (y.players.length < F151.MAX) y.players.push(Object.assign({}, y.players[0], { id: 'r' + y.players.length })); y.pru = [Object.assign({ vence: 9e9 }, j)]; o.lleno = juvSumar('yi1') === false; return o; });
  chk('cumplen años y a los 22 el que no subió se va', e.se === 2 && e.cumple, JSON.stringify(e));
  chk('los de las pruebas anuales también pueden ir a inferiores', e.inf);
  chk('hay un lugar máximo', e.lleno);

  console.log('═══ CADA ROL, LO SUYO ═══');
  const D = await abre('dt');
  const d = await D.evaluate(() => { const o = {}, y = G.youth, b0 = G.budget, p = y.players[0]; juvMision('pais'); juvContratar('s16', 0); juvContrato(p.id); o.no = !(y.mis || []).length && !(y.dts && y.dts.s16) && !p.firm && G.budget === b0; closeMod(); juvFocoPone(p.id, 'FIS'); juvCargaPone('fuerte'); juvPrim(p.id); o.si = p.foco === 'FIS' && y.carga === 'fuerte' && p.prim === 1;
    _jT = 'capta'; irTab('juv'); rJuv(); o.txt = /Pedirlo/.test(document.getElementById('juvBox').innerText); let ok = 0; presIA().rel = 95; for (let i = 0; i < 12; i++) { y.mis = []; G.budget = 50; G.pedidosDT = [{ k: 'juv', a: 'mision', arg: 'pais', costo: 0.2, titulo: 'Captación', desde: -5, d0: -5, season: G.season, estado: 'espera' }]; pedDia(); if (y.mis.length) ok++; } o.ok = ok; const n = G.squad.length; promOne(p.id); o.sube = G.squad.length === n + 1; return o; });
  chk('DT: entrena, elige la carga y sube pibes', d.si && d.sube, JSON.stringify(d));
  chk('DT: la plata la pide, y el presidente a veces dice que sí', d.no && d.txt && d.ok >= 5, d.ok);
  const dl = await P.evaluate(() => { const o = {}, y = G.youth; y.players = y.players.slice(0, 8); y.pru = [{ id: 'q1', name: 'Bueno', age: 16, pos: 'DC', rat: 50, pot: 85, potEst: 88, err: 4, nat: 'ARG', val: 0.2, pide: 0, vence: 9e9 }, { id: 'q2', name: 'Flojo', age: 16, pos: 'DC', rat: 50, pot: 58, potEst: 58, err: 4, nat: 'ARG', val: 0.2, pide: 0, vence: 9e9 }]; juvSemana(); o.sin = y.pru.length === 2; delegacion().juv = true; juvSemana(); o.con = y.players.some(p => p.name === 'Bueno') && !y.players.some(p => p.name === 'Flojo'); delegacion().juv = false; return o; });
  chk('delegado, el coordinador se queda con los que prometen', dl.sin && dl.con, JSON.stringify(dl));

  console.log('═══ OTRA LIGA, LAS PÁGINAS Y EL GUARDADO ═══');
  const M = await abre('pres', ['España', 'Real Madrid']);
  const r = await M.evaluate(() => { const o = {}; const L = juvProspectos('cont'); o.nat = L.filter(j => j.ext).map(j => j.nat); o.sud = o.nat.some(n => ['ARG', 'BRA', 'URU', 'CHI', 'COL'].includes(n)); juvFecha(); o.club = G.youth.tor.t.s16.map(x => x[0]); o.lar = {}; for (const t of ['plantel', 'capta', 'profes', 'predio']) { _jT = t; irTab('juv'); rJuv(); o.lar[t] = document.getElementById('juvBox').innerText.length; } juvFicha(G.youth.players[0].id); o.fi = document.getElementById('modBody').innerText.length; closeMod(); juvTorneoModal('s18'); o.to = document.querySelectorAll('#modBody .jv-tb tr').length; closeMod();
    let fn = 0; (function sc(x, k) { if (k > 7 || !x || typeof x !== 'object') return; for (const i in x) { if (typeof x[i] === 'function') fn++; else sc(x[i], k + 1); } })(G, 0); o.fn = fn; saveGame(); const T = JSON.stringify(G.youth.tor); G = null; loadGame(); o.gua = JSON.stringify(G.youth.tor) === T;
    const s = JSON.parse(leerSave()); ['dts', 'carga', 'mis', 'pru', 'ace', 'tor', 'tit'].forEach(k => delete s.youth[k]); s.youth.players.forEach(p => ['attrs', 'foco', '_fa', 'pj', 'gol', 'nS', 'prim', 'firm', 'les', 'desde'].forEach(k => delete p[k])); localStorage.setItem(SAVE_KEY, SAVE_LZ + lzwComp(JSON.stringify(s))); G = null; loadGame(); rJuv(); juvFicha(G.youth.players[0].id); closeMod(); G.week = 6; juvSemana(); juvTemporada(); o.viejo = G.youth.players.every(p => p.attrs) && !!G.youth.tor; return o; });
  chk('en España la captación del continente trae europeos y el torneo es de clubes españoles', !r.sud && r.club.includes('Barcelona'), r.nat.join() + ' ' + r.club.join());
  chk('las cuatro solapas, la ficha y el torneo se dibujan', Object.values(r.lar).every(x => x > 250) && r.fi > 200 && r.to === 11, JSON.stringify(r.lar));
  chk('0 funciones en G, se guarda y un guardado viejo sigue', !r.fn && r.gua && r.viejo, JSON.stringify(r));
  chk('0 errores de página', !err.length, [...new Set(err)].slice(0, 3).join(' | '));
  console.log(`\n${mal ? '❌' : '✅'} ${ok} en verde · ${mal} en rojo`); await b.close(); process.exit(mal ? 1 : 0);
})();
