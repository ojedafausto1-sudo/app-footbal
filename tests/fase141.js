// FASE 141 — las órdenes del DT: se ven, se cumplen en la cancha y cuentan en la simulación
//   NODE_PATH=/opt/node22/lib/node_modules node tests/fase141.js        (~2 minutos: juega partidos)
const path = require('path'), { chromium } = require('playwright'), { correr } = require('../tools/tactica11.js');
let ok = 0, mal = 0; const chk = (n, c, d) => { c ? ok++ : mal++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (d !== undefined ? ' — ' + d : '')); };
const URL = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), errs = [], pide = [];
  const nueva = async (w, h) => { const cx = await b.newContext({ viewport: { width: w || 1000, height: h || 700 } }), pg = await cx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('request', q => { if (!/^(file|data|blob):/.test(q.url())) pide.push(q.url()); });
    await pg.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); }); await pg.goto(URL, { waitUntil: 'load' }); return pg; };
  // los partidos van en paralelo con el resto: tardan unos minutos
  const J = (i, o) => `G.ordJug={[G.slots[${i}]]:${o}}`;
  const PARES = [
    ['atacar por la izquierda / derecha', 'G.ord.lado=-1', 'G.ord.lado=1', r => r.izqPct - r.derPct, 12, '% de ataques'],
    ['encarar / tocar fácil', 'G.ord.gamb=1', 'G.ord.gamb=-1', r => r.gambetas, 1.8, 'gambetas (Fase 142: ahora son regates de verdad)'],
    ['centros: muchos / ninguno', 'G.ord.centros=1', 'G.ord.centros=-1', r => r.x.centros, 1.2, 'centros'],
    ['patear de lejos / sólo en el área', 'G.ord.tiro=1', 'G.ord.tiro=-1', r => r.lejosPct, 14, '% de los remates de lejos', [7, 3]],   // Fase 158: eran remates por partido; con menos remates en total lo que se nota es la proporción (67 contra 41)
    ['al perderla: apretar / volver', 'G.ord.perdida=1', 'G.ord.perdida=-1', r => -r.durRival, 10, 'lo que les dura la pelota (menos)', [7, 3, 11]],
    ['hombre a hombre / en zona', 'G.ord.marca=1', 'G.ord.marca=-1', r => -r.marcaM, 0.5, 'metros a su marca (menos)', [7, 3, 11]],   // Fase 171: 6,6 contra 7,0 y 6,3 contra 7,8; en 20 partidos, 15 de un lado y 5 del otro
    ['hacer tiempo / apurar', 'G.ord.tiempo=1', 'G.ord.tiempo=-1', r => r.espera, 50, 'espera en cada saque'],
    ['el arquero: corto / largo', 'G.ord.arq=1', 'G.ord.arq=-1', r => r.sacaCorto, 30, '% de saques cortos'],
    ['línea adelantada / retrasada', "G.linea='Adelantada'", "G.linea='Retrasada'", r => r.lineaDef, 3, '% de cancha'],
    ['presión alta / baja', "G.pressure='Alta'", "G.pressure='Baja'", r => -r.durRival, 6, 'lo que les dura la pelota (menos)'],
    ['contra: buscarla / nunca', "G.contra='Buscarla'", "G.contra='Nunca'", r => r.contraM, 1.2, 'm ganados en los 3 s después de recuperar'],
    ['tempo rápido / lento', "G.tempo='Rápido'", "G.tempo='Lento'", r => r.ritmo, 0.9, 'pases por tiempo de posesión'],   // Fase 183: la posesión dura más; 2,7 contra 1,3-1,5 en dos semillas
    ['mentalidad ofensiva / defensiva', "G.tactic.mentality='Ofensivo'", "G.tactic.mentality='Defensivo'", r => r.alArea, 0.12, 'gente en el área', [7, 3, 11, 5, 13]],   // Fase 147: 50 partidos (0,82 contra 0,62): con 30 la diferencia caía justo en el umbral
    ['lateral: se suma / se queda', J(1, '{sube:1}'), J(1, '{sube:-1}'), r => r.jug[1][1], 5, '% de cancha'],
    ['el nueve: que patee / que no', J(9, '{tiro:1}'), J(9, '{tiro:-1}'), r => r.jug[9][4], 0.6, 'remates suyos', [7, 3, 11, 5, 13]],   // Fase 153: 32 partidos, 3,2 contra 2,0; con pocos va de +0,4 a +2,6
  ];
  const cola = PARES.flatMap((p, i) => [[i, 0, p[1]], [i, 1, p[2]]]), R = PARES.map(() => []);
  const medido = Promise.all([0, 1, 2, 3].map(async () => { while (cola.length) { const [i, k, c] = cola.shift(); const T = []; for (const SEED of PARES[i][6] || [7]) T.push(await correr(b, c, { N: 10, SEED })); R[i][k] = { ...T[0], res: T.flatMap(t => t.res), errs: T.flatMap(t => t.errs || []) }; } }));   // la mentalidad se mide con 30 partidos: con 10 el ruido se la come
  const pg = await nueva();
  const arr = async m => pg.evaluate(m => { document.getElementById('teamSelect').style.display = 'none'; setModo(m); startGame('boca'); autoFill(); try { preseasonSaltear(); } catch (e) { } closeMod(); G.calendar.forEach(x => { if (x.friendly) x.played = true; }); }, m);

  console.log('\n═══ CADA UNO DE SU LADO ═══');
  const L = await pg.evaluate(() => { const mal = [], dr = []; Object.keys(FORMS).forEach(k => [['DFD', 'DFI'], ['MD', 'MI'], ['ED', 'EI']].forEach(([d, i]) => { const D = FORMS[k].find(s => s.pos === d), I = FORMS[k].find(s => s.pos === i); if (D && I && D.x < I.x) mal.push(k + d); })); Object.keys(FORMS).forEach(k => { if (FORMS[k].map(s => s.pos).join() !== FORMS_DR[k].map(s => s.pos).join()) dr.push(k); }); return { mal, dr, viejo: FORMS_DR['4-3-3'].find(s => s.pos === 'DFD').x }; });
  chk('en las diez formaciones el derecho va por la derecha', !L.mal.length, L.mal.join());
  chk('el orden de los puestos no cambió (un once guardado sigue igual)', !L.dr.length);
  chk('el Draft sigue con su dibujo (los códigos viejos sirven)', L.viejo < 50, 'x=' + L.viejo);

  console.log('\n═══ SIN ÓRDENES NO CAMBIA NADA ═══');
  await arr('ambos');
  const N = await pg.evaluate(() => { G.ord = {}; G.ordJug = {}; delete G.planes; TAC_INSTR.forEach(t => G[t.k] = t.v[1]); G.tactic = { mentality: 'Equilibrado' }; const m = G.calendar.find(x => !x.played), S = matchStrengths(m);
    const xi = S.xi, o = { arm: ordArmar(tacCompleta()), fit: ordenFit(xi, 0), pl: planSimMult(1), p0: S.planMod };
    delete G.ord; delete G.ordJug; o.p1 = matchStrengths(m).planMod; o.viejo = ordArmar(tacCompleta());
    G.ord = { gamb: 1, tiro: 1, perdida: 1, centros: 1, lado: 1 }; o.con = ordenFit(xi, 0); o.max = Math.max(...ORDENES.flatMap(g => g.L).flatMap(x => x.v.map(v => Math.abs(ordFitUno(x.k, v[0], _ordOnce(xi), 0))))); G.ord = {}; G.ordJug = {}; return o; });
  chk('todo en el medio: el motor no recibe nada', N.arm === null);
  chk('todo en el medio: la simulación queda igual', N.fit === 0 && N.pl.my === 1 && N.pl.op === 1);
  chk('una partida vieja (sin los campos) juega igual', N.p0 === N.p1 && N.viejo === null);
  chk('las órdenes cuentan en la simulación, y de a poco', N.con !== 0 && N.max <= 0.031, N.con.toFixed(4) + ' · máx por orden ' + N.max.toFixed(3));

  console.log('\n═══ LA PESTAÑA TÁCTICA ═══');
  const U = await pg.evaluate(() => { irTab('tac'); rTacticaTab(); const o = {}, q = s => document.querySelectorAll(s).length; o.n = q('#ordBox .or-v button'); o.filas = q('#ordBox .or-f');
    [...document.querySelectorAll('#ordBox .or-f')].find(f => /Por dónde atacar/.test(f.textContent)).querySelectorAll('button')[0].click(); o.lado = G.ord.lado; o.on = [...document.querySelectorAll('#ordBox .or-f')].find(f => /Por dónde atacar/.test(f.textContent)).querySelector('.on').textContent;
    o.dib = q('#pitchSlots svg.tac-dib rect'); const i = getForm().findIndex(s => s.pos === 'DFI'); clickSlot(i); ordModTab('ord'); o.jug = q('#ordMod .or-f'); ordRol(i, 'Lateral ofensivo'); o.rol = G.slotRoles[i]; ordRol(i, ''); o.rol0 = G.slotRoles[i]; const nom = G.squad.find(p => p.id === G.slots[i]).name;
    [...document.querySelectorAll('#ordMod .or-f')][1].querySelectorAll('button')[2].click(); o.sube = G.ordJug[G.slots[i]]; o.fle = q('#pitchSlots svg.tac-dib line[marker-end]'); o.lista = document.getElementById('ordBox').textContent.includes(nom);
    planPoner('pierde', 'est', 'directo'); planPoner('pierde', 'min', 70); o.plan = JSON.stringify(G.planes); o.pp = [planPara(-1, 69), planPara(-1, 70), planPara(0, 80)]; o.mul = planSimMult(-1);
    o.blur = [...document.querySelectorAll('#ordBox *, #ordMod *')].filter(e => getComputedStyle(e).backdropFilter !== 'none' && getComputedStyle(e).backdropFilter).length;
    o.fn = 0; (function r(x) { for (const k in x) { if (typeof x[k] === 'function') o.fn++; else if (x[k] && typeof x[k] === 'object') r(x[k]); } })({ a: G.ord, b: G.ordJug, c: G.planes }); closeMod(); return o; });
  chk('las órdenes están en la pestaña', U.filas >= 15 && U.n >= 34, U.filas + ' filas, ' + U.n + ' botones');
  chk('tocar una la pide', U.lado === -1 && /Izquierda/.test(U.on));
  chk('la cancha dibuja dónde se aprieta, la línea y el lado', U.dib >= 2, U.dib + ' zonas');
  chk('se puede elegir el rol de cada puesto (y sacarlo)', U.rol === 'Lateral ofensivo' && U.rol0 === undefined);
  chk('tocar a un jugador deja pedirle cosas', U.jug === 6 && U.sube && U.sube.sube === 1 && U.lista);
  chk('y su flecha se ve en la cancha', U.fle === 1);
  chk('el plan de partido arranca en su minuto', U.pp[0] === '' && U.pp[1] === 'directo' && U.pp[2] === '' && U.mul.my > 1 && U.mul.op > 1, U.plan);
  chk('sin vidrio en las filas y sin funciones en G', U.blur === 0 && U.fn === 0);
  const V = await pg.evaluate(() => { saveGame(); const a = JSON.stringify([G.ord, G.ordJug, G.planes]); G = null; loadGame(); return a === JSON.stringify([G.ord, G.ordJug, G.planes]); });
  chk('sobreviven al guardado', V);

  console.log('\n═══ LA PIZARRA, EN EL PARTIDO ═══');
  const P = await pg.evaluate(async () => { G.ord = {}; G.ordJug = {}; delete G.planes; G.calendar.forEach(x => { if (x.friendly) x.played = true; }); const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7; const o = {}; startFullMatch(true); await new Promise(r => setTimeout(r, 900)); const f = FM; cancelAnimationFrame(f.raf); f.phase = 'play';
    for (let i = 0; i < 3500; i++) fmTick(1); o.ord0 = f.ord; pizAbrir(); const q = s => document.querySelector('#fm-piz ' + s), all = s => [...document.querySelectorAll('#fm-piz ' + s)]; o.tabs = all('.pz-t button').length; o.pausa = f.phase === 'paused';
    pizTab('ord'); const antes = JSON.stringify(G.ord); all('.or-f').find(x => /Uno contra uno/.test(x.textContent)).querySelectorAll('button')[2].click(); o.gamb = f.ord && f.ord.gamb; o.gNo = JSON.stringify(G.ord) === antes;
    o.riv = all('.or-f').find(x => /Marca personal/.test(x.textContent)).querySelectorAll('button').length; pizPoner('vigila', 5); const v = ordVigila(f, f.ord); o.vig = v && v.r === f.opp[3] && f.my.includes(v.m);
    pizTab('est'); pizEst('cerrojo'); o.est = f.tac.linea + f.ord.linea + f.mentality; pizTab('jug'); pizJug(4, 'sube', -1); o.jug = f.my[4]._ord.sube;
    let n = 0; const mr = Math.random; Math.random = () => { n++; return mr(); }; pizTab('va'); f.phase = 'play'; for (let i = 0; i < 400; i++) fmMedir(f); Math.random = mr; o.azar = n; o.va = q('.pz-c').textContent.replace(/\s+/g, ' ').slice(0, 1500); o.pts = all('.md-c .j').length;
    o.blur = [...document.querySelectorAll('#fm-piz, #fm-piz *')].filter(e => { const c = getComputedStyle(e).backdropFilter; return c && c !== 'none'; }).length;
    pizGuardar(); o.guar = G.linea + G.tactic.mentality + G.ord.gamb + JSON.stringify(G.ordJug); pizCerrar(); o.cerro = !document.getElementById('fm-piz');
    G.planes = { gana: { min: 60, est: 'posesion' } }; f.myG = 1; f.oppG = 0; f.minute = 62; fmPlanTick(f); o.p1 = pizEstr(f.tac); f.oppG = 1; fmPlanTick(f); o.p2 = pizEstr(f.tac); o.base = f.tac.gamb; delete G.planes;
    f.tac.ayud = 1; fmOrdenes(f); f.minute = 85; f.oppG = 3; fmUpdateTactics(); o.solo = f.myProfEff._mode === 'normal' && f.myProfEff.line === f.myProf.line; f.tac.ayud = 0; fmOrdenes(f); fmUpdateTactics(); o.ayu = f.myProfEff._mode;
    const nm = f.my.map(p => p.hy); fmFlip(); o.flip = f.my.every((p, i) => Math.abs(p.hy - (f.VH - nm[i])) < 1e-6); fmQuit(); return o; });
  chk('se abre sin frenar el partido que mirás, con cinco pestañas', P.tabs === 5 && !P.pausa);
  chk('una orden entra en el acto y vale sólo para este partido', P.ord0 === null && P.gamb === 1 && P.gNo);
  chk('la marca personal deja elegir a qué rival', P.riv === 12 && P.vig, P.riv + ' opciones');
  chk('la estrategia cambia todo junto', P.est === 'Retrasada-10', P.est);
  chk('a cada jugador también', P.jug === -1);
  chk('"Cómo va" muestra lo que pasó de verdad, sin usar azar', P.azar === 0 && P.pts >= 9 && /Tiempo con la pelota/.test(P.va), P.va.slice(0, 90));
  chk('guardar la deja como tu táctica', /RetrasadaDefensivo1.*sube/.test(P.guar), P.guar);
  chk('el plan entra solo y vuelve si cambia el resultado', P.p1 === 'posesion' && P.p2 === 'cerrojo' && P.base === 1);
  chk('"sólo lo que diga yo": el ayudante no toca nada', P.solo && P.ayu !== 'normal', 'con ayudante: ' + P.ayu);
  chk('en el segundo tiempo cada uno sigue de su lado', P.flip);
  chk('sin vidrio en la pizarra', P.blur === 0 && P.cerro);
  const K = await pg.evaluate(async () => { const R = {}; for (const [n, o] of [['1er', { ck: 1 }], ['corto', { ck: 4 }], ['todos', { ckn: 1 }], ['pocos', { ckn: -1 }]]) { G.ord = o; G.ordJug = {}; startFullMatch(true); await new Promise(r => setTimeout(r, 700)); const f = FM; cancelAnimationFrame(f.raf); for (let i = 0; i < 260; i++) fmTick(1); const ar = [];
      for (let c = 0; c < 8; c++) { const r = f.myAttRight; fmSetRestart('corner', 'my', r ? f.rightGL - 4 : f.leftGL + 4, c % 2 ? 14 : f.VH - 14, ''); let g = 0; while (f.phase === 'restart' && g++ < 700) fmTick(1); const gx = r ? f.rightGL : f.leftGL; ar.push(f.my.filter(p => !p.isGK && Math.abs(p.x - gx) < 470 && Math.abs(p.y - f.VH / 2) < 560).length); for (let i = 0; i < 60; i++) fmTick(1); }
      R[n] = { X: Object.assign({}, f._x100), a: ar.reduce((s, x) => s + x, 0) / ar.length }; fmQuit(); } G.ord = {}; return R; });
  chk('el córner va a donde lo pediste', K['1er'].X.ck_primer === 8 && K.corto.X.ck_corto === 8, `${K['1er'].X.ck_primer} de 8 al primer palo, ${K.corto.X.ck_corto} de 8 en corto`);
  chk('y suben los que pediste', K.todos.a - K.pocos.a >= 1.2, `${K.todos.a.toFixed(1)} contra ${K.pocos.a.toFixed(1)} en el área`);
  const I = await (async () => { const p2 = await nueva(390, 844); return p2.evaluate(async () => { document.getElementById('teamSelect').style.display = 'none'; setModo('pres'); startGame('boca'); autoFill(); try { preseasonSaltear(); } catch (e) { } closeMod(); G.ord = { gamb: 1 }; G.calendar.forEach(x => { if (x.friendly) x.played = true; }); irTab('tac'); rTacticaTab(); const o = { t: document.getElementById('ordBox').textContent, fit: ordenFit(G.squad.slice(0, 11), 0) - (() => { const g = G.ord; G.ord = {}; const v = ordenFit(G.squad.slice(0, 11), 0); G.ord = g; return v; })() }; ordPoner('gamb', -1); o.g = G.ord.gamb; o.ancho = document.documentElement.scrollWidth;
    const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7; startFullMatch(true); await new Promise(r => setTimeout(r, 900)); o.ordMia = !!(FM.tac); pizAbrir(); o.tabs = document.querySelectorAll('#fm-piz .pz-t button').length; o.gu = /Guardar/.test(document.getElementById('fm-piz').textContent); fmQuit(); return o; }); })();
  if (!(I.g === 1 && I.fit === 0 && I.tabs === 2)) console.log('    ' + JSON.stringify(I).slice(0, 400));
  chk('con un técnico de la IA: se mira y no se toca', /técnico/.test(I.t) && I.g === 1 && I.fit === 0 && I.ordMia !== true && I.tabs === 2 && !I.gu);
  chk('entra en un celular de 390', I.ancho <= 390, I.ancho);

  console.log('\n═══ ¿SE NOTA EN LA CANCHA? (los mismos partidos con la orden contraria) ═══');
  await medido;
  PARES.forEach((p, i) => { const m = k => { const a = R[i][k].res.filter(x => !x.err).map(p[3]).filter(x => x !== null);   // sin saques del arquero no hay qué contar
     return a.reduce((s, x) => s + x, 0) / a.length; }, a = m(0), z = m(1); chk(p[0], a - z >= p[4], `${Math.abs(a).toFixed(1)} contra ${Math.abs(z).toFixed(1)} ${p[5]}`); R[i].forEach(x => errs.push(...x.errs)); });

  chk('sin errores de página', !errs.length, errs.slice(0, 3).join(' | '));
  chk('sin pedidos a la red', !pide.length, pide[0]);
  await b.close(); console.log(`\n${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
