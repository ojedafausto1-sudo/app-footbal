// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 119: dirigir desde el banco
// ═══════════════════════════════════════════════════════════════════════
// Con el DT propio, el partido simulado se juega en tres tramos y en el
// entretiempo y el 70' decidís cambios, actitud, presión y la charla.
// Sin tocar nada tiene que dar EXACTAMENTE los goles esperados de simMatch.
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase119.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 360, height: 760 } });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(F, { waitUntil: 'load' }); await pg.waitForTimeout(400);
  const ARRANCA = `window._arr=(club,modo)=>{ localStorage.clear(); localStorage.setItem('dt_fondo3d','0');
    document.getElementById('teamSelect').style.display='none';
    setLigaSel('Liga ARG'); setModo(modo||'pres');
    startGame(Object.keys(TEAMS).find(k=>TEAMS[k].name===club)); try{autoFill();preseasonSaltear();closeMod();}catch(e){} };
    window._dren=()=>{ for(let i=0;i<30;i++){ const d=dilemaBloqueante(); if(d){ dilemaResolver(d.id,0); continue; } if(prensaPend()){ prensaResolver(0); continue; } break; } };
    window._alPartido=()=>{ let n=0; while(n++<40){ _dren(); const m=G.calendar.find(x=>!x.played); if(!m||!m.friendly)break; G.day=7; simMatch(true); } _dren(); G.day=7; closeMod(); };
    window._jug=id=>G.squad.find(p=>p.id===id);
    window._pois=(l,k)=>{ let p=Math.exp(-l); for(let i=1;i<=k;i++)p*=l/i; return p; };
    window._ev=(d,lm,lo)=>{ let s=0; for(let a=0;a<12;a++)for(let c=0;c<12;c++){ const p=_pois(lm,a)*_pois(lo,c), x=d+a-c; s+=p*(x>0?3:x===0?1:0); } return s; };`;
  await pg.evaluate(A => { (0, eval)(A); }, ARRANCA);

  console.log('\n═══ SÓLO CON EL DT PROPIO ═══');
  const p = await pg.evaluate(() => {
    _arr('Boca Juniors', 'pres'); _alPartido(); updateUI();
    const o = { mio: dtIsMine(), btn: getComputedStyle(document.getElementById('btnVivo')).display };
    vivoArrancar(); o.noArranca = !G.vivo;
    showPreMatch(G.calendar.find(x => !x.played)); o.previa = /Dirigir desde el banco/.test(document.getElementById('modBody').innerHTML); closeMod();
    _arr('Lanús', 'dt'); _alPartido(); updateUI();
    o.mio2 = dtIsMine(); o.btn2 = getComputedStyle(document.getElementById('btnVivo')).display;
    showPreMatch(G.calendar.find(x => !x.played)); o.previa2 = /Dirigir desde el banco/.test(document.getElementById('modBody').innerHTML); closeMod();
    return o;
  });
  chk('con un DT de la IA no hay botón ni arranca', !p.mio && p.btn === 'none' && p.noArranca && !p.previa);
  chk('en modo DT aparece en la portada y en la previa', p.mio2 && p.btn2 !== 'none' && p.previa2);

  console.log('\n═══ SIN TOCAR NADA = LOS GOLES ESPERADOS DE SIMMATCH ═══');
  const L = await pg.evaluate(() => {
    const m = G.calendar.find(x => !x.played);
    const V = vivoNuevo(m); V.rojaPre = null; V.rojaRival = null;
    const S = V.S, x = xgDeS(S), fat = S.defCansada || 0, eq = (a, c) => Math.abs(a - c) < 1e-9;
    const l0 = vivoLambdas(V, 0);
    const o = { t1: eq(l0.my, x.my * 0.45) && eq(l0.op, x.op * 0.45) };
    V.lec = dtLecturaMult(0, 1, G.dt); V.seg = 1;
    const dren = t => Object.keys(V.int).forEach(id => { V.e[id] = V.e0[id] - V.dr[id] * t; });
    dren(45); const l1 = vivoLambdas(V, 1); dren(70); const l2 = vivoLambdas(V, 2);
    o.t2my = l1.my + l2.my; o.esp = x.my * 0.55 * (1 - fat * 0.12) * V.lec.my;
    o.t2 = eq(l1.my + l2.my, o.esp) && eq(l1.op + l2.op, x.op * 0.55 * (1 + fat * 0.45) * V.lec.op);
    // con la roja directa en el 30': el mismo factor que rojaMult
    const W = vivoNuevo(m); W.rojaPre = 30; W.rojaRival = 60;
    const rm = rojaMult({ mia: 30, rival: 60 }, 0, 45), q = vivoLambdas(W, 0), y = xgDeS(W.S);
    o.roja = eq(q.my, y.my * 0.45 * rm.my) && eq(q.op, y.op * 0.45 * rm.op);
    // la mentalidad de la previa es la actitud del primer tiempo
    o.ment = V.act === mentActual();
    return o;
  });
  chk('primer tiempo: 45% de los goles esperados, exacto', L.t1);
  chk('segundo tiempo (45-70 + 70-90): lo mismo que simMatch con la lectura del DT y la defensa fundida', L.t2, L.t2my.toFixed(4) + ' = ' + L.esp.toFixed(4));
  chk('la roja directa con minuto pesa igual que en simMatch', L.roja);
  chk('arranca con la mentalidad que elegiste en la previa', L.ment);

  console.log('\n═══ LAS PERILLAS ═══');
  const K = await pg.evaluate(() => {
    const m = G.calendar.find(x => !x.played), V = vivoNuevo(m);
    V.rojaPre = null; V.rojaRival = null; V.seg = 1; V.lec = { my: 1, op: 1 };
    const o = {};
    // presión: con el equipo entero rinde, fundido te pasan por arriba
    V.pres = 'alta'; const a = vivoPresMult(V, 85), z = vivoPresMult(V, 60);
    o.pres = a.my > 1 && a.op < 1 && z.my < 1 && z.op > 1;
    o.presTxt = `entero ${a.my.toFixed(2)}/${a.op.toFixed(2)} · fundido ${z.my.toFixed(2)}/${z.op.toFixed(2)}`;
    o.presGasta = vivoDrMult(V) > 1 && (V.pres = 'baja', vivoDrMult(V) < 1);
    V.pres = 'normal';
    // colgarse se gasta a los 25'
    V.act = 'colgarse'; V.colgUso = 0; const c0 = vivoLambdas(V, 2).op;
    V.colgUso = 25; const c1 = vivoLambdas(V, 2).op;
    o.colg = c1 / c0 > 1.15; o.colgTxt = (c1 / c0).toFixed(3);
    // ganando 1-0 en el entretiempo cerrarse vale más que ir con todo; perdiendo, al revés
    const plan = (a1, a2, d) => { V.colgUso = 0; V.act = a1; const l1 = vivoLambdas(V, 1); V.colgUso = a1 === 'colgarse' ? 25 : 0; V.act = a2; const l2 = vivoLambdas(V, 2);
      return _ev(d, l1.my + l2.my, l1.op + l2.op); };
    o.gan = { cerrar: plan('colgarse', 'Defensivo', 1), igual: plan('Equilibrado', 'Equilibrado', 1), todo: plan('todo', 'todo', 1) };
    o.per = { cerrar: plan('colgarse', 'Defensivo', -1), igual: plan('Equilibrado', 'Equilibrado', -1), todo: plan('todo', 'todo', -1) };
    // charla: depende del marcador y del ánimo
    const W = vivoNuevo(m); W.xg = [{ my: 0.5, op: 0.5 }];
    W.gol = [{ mio: 0, min: 20 }]; G.morale = 70; o.exigirPerdiendo = vivoCharlaEfecto(W, 'exigir').ok;
    G.morale = 30; o.exigirHundido = vivoCharlaEfecto(W, 'exigir').ok;
    o.calmaPerdiendo = vivoCharlaEfecto(W, 'calma').ok;
    W.gol = [{ mio: 1, min: 20, id: null }, { mio: 1, min: 30, id: null }]; G.morale = 70;
    o.calmaGanando = vivoCharlaEfecto(W, 'calma').ok; o.exigirGanando = vivoCharlaEfecto(W, 'exigir').ok;
    return o;
  });
  chk('presión alta: con piernas rinde, fundido sale caro', K.pres, K.presTxt);
  chk('apretar gasta más energía y administrar, menos', K.presGasta);
  chk('colgado del travesaño más de 25 minutos te encuentran', K.colg, '×' + K.colgTxt + ' de peligro rival');
  chk('ganando 1-0: cerrarse rinde más que seguir igual, e ir con todo es lo peor', K.gan.cerrar > K.gan.igual && K.gan.igual > K.gan.todo,
    `${K.gan.cerrar.toFixed(3)} > ${K.gan.igual.toFixed(3)} > ${K.gan.todo.toFixed(3)}`);
  chk('perdiendo 0-1: ir con todo rinde más que seguir igual, y cerrarse es lo peor', K.per.todo > K.per.igual && K.per.igual > K.per.cerrar,
    `${K.per.todo.toFixed(3)} > ${K.per.igual.toFixed(3)} > ${K.per.cerrar.toFixed(3)}`);
  chk('perdiendo, el grito funciona… si el plantel está entero de ánimo', K.exigirPerdiendo === 1 && K.exigirHundido === -1);
  chk('ganando 2-0, tranquilizar funciona y gritar no', K.calmaGanando === 1 && K.exigirGanando === -1 && K.calmaPerdiendo === -1);

  console.log('\n═══ EL PARTIDO, DE PUNTA A PUNTA ═══');
  const J = await pg.evaluate(() => {
    const o = {};
    const xi0 = Object.values(G.slots).join();
    const apps0 = {}; G.squad.forEach(p => apps0[p.id] = p.apps || 0);
    vivoArrancar();
    o.ht = !!G.vivo && G.vivo.seg === 1 && vivoEnPantalla();
    o.titulo = /Entretiempo/.test(document.getElementById('modBody').innerText);
    // no se puede escapar
    closeMod(); o.noCierra = vivoEnPantalla();
    const sem = G.week; simMatch(true); advanceDay(); playMatch();
    o.puertas = !!G.vivo && G.vivo.seg === 1 && G.week === sem && vivoEnPantalla();
    o.cont = continuarQue().a === 'vivo';
    const V = G.vivo;
    // un cambio: el 6º del dibujo sale, entra el mejor del banco para ese puesto
    const k = Object.keys(V.on)[6], sale = V.on[k], entra = vivoMejorPara(V, k);
    vivoSel(k); o.banco = /Entra/.test(document.getElementById('modBody').innerHTML);
    vivoEntra(k, entra.id);
    o.cambio = V.on[k] === entra.id && V.int[sale].h === 45 && V.int[entra.id].d === 45 && V.subs.length === 1;
    o.noVuelve = vivoAplicarCambio(V, Object.keys(V.on)[7], sale, '') !== '';
    vivoAct('Ofensivo'); vivoPres('alta'); vivoCharla('exigir');
    o.charlaUna = (() => { const c = V.charla; vivoCharla('calma'); return V.charla === c; })();
    // y una lesión forzada en el 30', para ver que la cambia el ayudante y que llega al parte médico
    const toc = Object.values(V.on).filter((x, i) => x && i >= 3 && x !== entra.id)[0]; /* con un expulsado, ese puesto está vacío */ V.les[toc] = { min: 30, tipo: 1, toc: 1 };
    o.aviso = /se resintió/.test((vivoMostrar(), document.getElementById('modBody').innerHTML));
    vivoSeguir();
    o.m70 = G.vivo && G.vivo.seg === 2 && /Minuto 70/.test(document.getElementById('modBody').innerText);
    o.forzado = !vivoEnCancha(G.vivo).includes(toc) && G.vivo.subs.some(s => s.out === toc && s.motivo === 'lesión');
    o.sinCharla = !/Charla del entretiempo/.test(document.getElementById('modBody').innerText);
    const ids = Object.keys(G.vivo.int), en = {}; ids.forEach(id => en[id] = G.vivo.e[id]);
    const ent = entra.id, ama = Object.keys(G.vivo.ama);
    vivoSeguir();
    o.fin = !G.vivo && /Desde el banco/.test(document.getElementById('modBody').innerText);
    o.vivoTxt = /entra <b>/.test(document.getElementById('modBody').innerHTML);
    o.xiIgual = Object.values(G.slots).join() === xi0;
    o.apps = _jug(ent).apps === apps0[ent] + 1 && _jug(sale).apps === apps0[sale] + 1;
    o.via = G.calendar.find(m => m.via === 'banco') ? 1 : 0;
    o.lesion = _jug(toc).injured === true && /Desgarro|Esguince/.test(_jug(toc).injType || '');
    o.partic = G._partic === null || G._partic === undefined;
    o.notas = !!(G._notas && G._notas[ent] !== undefined);
    return o;
  });
  chk('arranca el partido y para en el entretiempo', J.ht && J.titulo);
  chk('la ventana no se cierra', J.noCierra);
  chk('las puertas del tiempo la vuelven a mostrar (simular, pasar el día, jugar)', J.puertas);
  chk('Continuar lleva al partido en curso', J.cont);
  chk('tocar Cambiar muestra el banco', J.banco);
  chk('el cambio entra en el 45\' y el que sale no vuelve', J.cambio && J.noVuelve);
  chk('la charla es una sola', J.charlaUna);
  chk('el que se resintió aparece en los avisos', J.aviso);
  chk('en el 70\' para de nuevo, ya sin charla', J.m70 && J.sinCharla);
  chk('al lesionado lo cambia el ayudante si no lo cambiaste', J.forzado);
  chk('termina en el resumen con lo que hiciste desde el banco', J.fin && J.vivoTxt);
  chk('el once que armaste queda como estaba para el próximo partido', J.xiIgual);
  chk('jugaron los dos: el que entró y el que salió suman el partido', J.apps);
  chk('el que entró tiene nota', J.notas);
  chk('la lesión del partido llega al parte médico con su tipo', J.lesion);
  chk('queda marcado que se dirigió desde el banco', J.via === 1);

  console.log('\n═══ RECARGAR EN EL ENTRETIEMPO NO VUELVE A SORTEAR ═══');
  const R = await pg.evaluate(async () => {
    _dren(); closeMod(); G.day = 7;
    let n = 0; while (n++ < 5 && G.calendar.find(x => !x.played).friendly) { G.day = 7; simMatch(true); _dren(); }
    G.day = 7; closeMod();
    vivoArrancar();
    const g = JSON.stringify(G.vivo.gol), seg = G.vivo.seg;
    saveGame(); G = null; loadGame();
    await new Promise(r => setTimeout(r, 1200));
    return { igual: !!G.vivo && JSON.stringify(G.vivo.gol) === g && G.vivo.seg === seg, ventana: vivoEnPantalla(),
      funcs: (function f(x, d) { if (d > 6 || !x) return 0; if (typeof x === 'function') return 1; if (typeof x !== 'object') return 0; return Object.keys(x).reduce((a, k) => a + f(x[k], d + 1), 0); })(G, 0) };
  });
  chk('el primer tiempo vuelve igual, y la ventana se abre sola', R.igual && R.ventana);
  chk('0 funciones en G (el partido en curso es de datos planos)', R.funcs === 0);
  const W = await pg.evaluate(() => {
    const mb = document.querySelector('#modOv .modal');
    const filas = [...document.querySelectorAll('.vv-j,.vv-op')];
    return { ancho: mb.scrollWidth <= mb.clientWidth + 1, blur: filas.every(e => { const s = getComputedStyle(e); return s.backdropFilter === 'none' || !s.backdropFilter; }),
      pie: getComputedStyle(document.querySelector('.vv-pie')).position === 'sticky', toque: filas.filter(e => e.tagName === 'BUTTON').every(e => e.getBoundingClientRect().height >= 40) };
  });
  chk('en un celular de 360 no se sale de la pantalla', W.ancho);
  chk('las filas y los botones no llevan vidrio (backdrop-filter)', W.blur);
  chk('el botón de seguir queda fijo al pie', W.pie);
  chk('los botones de actitud y presión se tocan con el dedo (40px+)', W.toque);
  await pg.evaluate(() => { vivoSeguir(true); closeMod(); });

  console.log('\n═══ PARTIDO A PARTIDO, DESDE EL BANCO ═══');
  const C = await pg.evaluate(() => {
    _dren(); closeMod();
    if (!_vivoCs) vivoCsToggle();
    const pj0 = G.calendar.filter(m => m.played).length;
    G.day = 7; csArrancar(2);
    const o = { para: !!G.vivo && vivoEnPantalla() && !!G.vivo.cs };
    vivoSeguir(true);
    o.carta = !G.vivo && /Partido 1 de 2/.test(document.getElementById('modBody').innerText);
    o.jugo = G.calendar.filter(m => m.played).length === pj0 + 1;
    vivoCsToggle(); csTerminar(); closeMod(); _dren();
    o.toggle = localStorage.getItem('dt_vivo_cs') === '0';
    return o;
  });
  chk('la seguidilla frena en el banco y después sigue', C.para && C.carta && C.jugo);
  chk('la opción se recuerda en el navegador, no en la partida', C.toggle);

  console.log('\n═══ UNA TEMPORADA DESDE EL BANCO (TODO AL AYUDANTE) ═══');
  const T = await pg.evaluate(() => {
    let jug = 0, n = 0;
    while (n++ < 70) {
      _dren(); closeMod();
      const m = G.calendar.find(x => !x.played); if (!m) break;
      G.day = 7;
      if (m.friendly) { simMatch(true); continue; }
      vivoArrancar(); if (!G.vivo) { simMatch(true); continue; }
      vivoSeguir(true); jug++; closeMod();
      if (jug >= 25) break;
    }
    cubrirIndisponibles(); const xi = Object.values(G.slots).filter(Boolean).length;
    return { jug, xi, w: G.wins, d: G.draws, l: G.losses };
  });
  chk('25 partidos seguidos sin trabarse y el once sigue entero', T.jug >= 25 && T.xi === 11, `${T.w}G ${T.d}E ${T.l}P`);

  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(`\n${ok} ✓ · ${fail} ✗`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
