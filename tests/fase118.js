// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 118: el cambio del ayudante es provisorio
// ═══════════════════════════════════════════════════════════════════════
// Con el DT tuyo (modo DT o Presidente y DT), el ayudante tapa al lesionado y
// al suspendido (Fase 102). Ahora el titular VUELVE a su puesto apenas puede
// jugar, salvo que el reemplazo promedie 7,8 o más en 3-4 partidos.
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase118.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext();
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(F, { waitUntil: 'load' }); await pg.waitForTimeout(400);
  const ARRANCA = `window._arr=(club,liga,modo)=>{ localStorage.clear(); localStorage.setItem('dt_fondo3d','0');
    document.getElementById('teamSelect').style.display='none';
    setLigaSel(liga); setModo(modo||'pres');
    startGame(Object.keys(TEAMS).find(k=>TEAMS[k].name===club)); try{autoFill();preseasonSaltear();closeMod();}catch(e){} };
    window._jug=id=>G.squad.find(p=>p.id===id);
    window._slot=id=>Object.keys(G.slots).find(k=>G.slots[k]===id);
    window._xi=()=>Object.values(G.slots).filter(Boolean);
    window._campo=()=>_xi().map(_jug).filter(p=>p.pos!=='ARQ');
    window._msg=()=>String(((G.phoneMsgs||[])[0]||{}).body||'');
    window._nota=(id,n)=>{ G._notas={}; G._notas[id]=n; suplNotas(_xi().map(_jug)); };
    window._sanar=p=>{ p.injured=false; p.injuredWeeks=0; p.susp=0; p.selUp=0; };`;
  await pg.evaluate(A => { (0, eval)(A); }, ARRANCA);

  console.log('\n═══ LESIÓN: EL TITULAR VUELVE A SU PUESTO ═══');
  const a = await pg.evaluate(() => {
    _arr('Lanús', 'Liga ARG', 'dt');
    const o = { mio: dtIsMine(), modo: G.modo };
    const t = _campo()[2], k = _slot(t.id), antes = _xi().join();
    t.injured = true; t.injuredWeeks = 2;
    dtPicksXI();
    const e = suplencias()[0], s = e && _jug(e.sup);
    o.anota = !!e && e.tit === t.id && G.slots[k] === e.sup && e.motivo === 'lesionado';
    o.aviso = /Apenas vuelvan, vuelven al once/.test(_msg());
    o.sup = s && s.name;
    // dos partidos del reemplazo, bien pero sin romperla
    _nota(s.id, 7.0); _nota(s.id, 7.4);
    o.notas = JSON.stringify(e.notas);
    _sanar(t); dtPicksXI();
    o.vuelve = G.slots[k] === t.id && _xi().join() === antes && !suplencias().length;
    o.banco = (G.bench || []).some(q => q.id === s.id);
    o.msg = /vuelve <b>/.test(_msg());
    o.quieto = (() => { const x = _xi().join(); dtPicksXI(); return _xi().join() === x; })();
    return o;
  });
  chk('el DT es tuyo (modo DT)', a.mio && a.modo === 'dt');
  chk('se anota el cambio: quién, por quién y por qué', a.anota, a.sup);
  chk('el ayudante avisa que es provisorio', a.aviso);
  chk('las notas del reemplazo se van guardando', a.notas === '[7,7.4]', a.notas);
  chk('sano el titular, vuelve AL MISMO puesto y el once queda como lo armaste', a.vuelve);
  chk('el reemplazo vuelve al banco', a.banco);
  chk('avisa que volvió', a.msg);
  chk('sin cambios pendientes no se toca nada', a.quieto);

  console.log('\n═══ SUSPENSIÓN Y FECHA FIFA ═══');
  const s = await pg.evaluate(() => {
    _arr('Lanús', 'Liga ARG', 'dt');
    const o = {}, antes = _xi().join();
    const t = _campo()[4]; t.susp = 1; dtPicksXI();
    o.fuera = !_xi().includes(t.id) && suplencias()[0].motivo === 'suspendido';
    t.susp = 0; dtPicksXI(); o.vuelve = _xi().join() === antes;
    // la fecha FIFA deja huecos: el ayudante los tapa y los devuelve al volver
    const rat0 = G.squad.map(p => p.rat);
    G.squad.forEach(p => { if (_xi().includes(p.id) && p.pos !== 'ARQ') p.rat = Math.max(p.rat, 92); });
    fechaFIFA();
    o.llamados = G.squad.filter(p => p.selUp > 0).length;
    o.pend = suplencias().filter(e => !e.sup).length;
    dtPicksXI();
    o.tapados = _xi().length === 11 && suplencias().every(e => e.sup);
    G.squad.forEach(p => { p.selUp = 0; });
    dtPicksXI();
    o.vuelven = _xi().join() === antes && !suplencias().length;
    G.squad.forEach((p, i) => { p.rat = rat0[i]; });
    return o;
  });
  chk('un suspendido sale y vuelve cuando cumplió', s.fuera && s.vuelve);
  chk('fecha FIFA: los convocados quedan anotados aunque el puesto quede vacío', s.llamados > 0 && s.pend === s.llamados, s.llamados + ' convocados');
  chk('el ayudante tapa los huecos y sabe a quién está tapando', s.tapados);
  chk('vuelven de la selección y recuperan su lugar', s.vuelven);

  console.log('\n═══ EL QUE LA ROMPE SE GANA EL PUESTO ═══');
  const g = await pg.evaluate(() => {
    _arr('Lanús', 'Liga ARG', 'dt');
    const o = {};
    const t = _campo()[5], k = _slot(t.id); t.injured = true; t.injuredWeeks = 5; dtPicksXI();
    const sid = G.slots[k], sp = _jug(sid), mor0 = sp.morale;
    _nota(sid, 8.1); _nota(sid, 7.9);
    o.dosNoAlcanzan = suplencias().length === 1;
    _nota(sid, 7.6);   // 8,1 · 7,9 · 7,6 = 7,87
    o.gano = !suplencias().length && /se ganó el puesto/.test(_msg()) && /7,9/.test(_msg());
    o.moral = sp.morale > mor0 || mor0 >= 99;
    _sanar(t); dtPicksXI();
    o.sigue = G.slots[k] === sid && !_xi().includes(t.id);
    // con 4 partidos: vale la ventana de 4 aunque la de 3 no llegue
    _arr('Lanús', 'Liga ARG', 'dt');
    const t2 = _campo()[5], k2 = _slot(t2.id); t2.injured = true; t2.injuredWeeks = 5; dtPicksXI();
    const s2 = G.slots[k2];
    _nota(s2, 8.6); _nota(s2, 7.0); _nota(s2, 7.0);
    o.tresNo = suplencias().length === 1;          // los 3: 7,53
    _nota(s2, 8.7);                                // últimos 3: 7,57 · últimos 4: 7,83
    o.cuatro = !suplencias().length;
    // y el que juega bien pero no la rompe, no se lo gana
    _arr('Lanús', 'Liga ARG', 'dt');
    const t3 = _campo()[5], k3 = _slot(t3.id); t3.injured = true; t3.injuredWeeks = 5; dtPicksXI();
    const s3 = G.slots[k3];
    [7.5, 7.6, 7.4, 7.7].forEach(n => _nota(s3, n));
    o.casi = suplencias().length === 1;
    _sanar(t3); dtPicksXI(); o.vuelveT = G.slots[k3] === t3.id;
    return o;
  });
  chk('con dos partidos buenos todavía no alcanza', g.dosNoAlcanzan);
  chk('promedio de 7,8 en 3 partidos: se gana el puesto y el ayudante avisa', g.gano);
  chk('el que se ganó el puesto se pone contento', g.moral);
  chk('sano el titular, NO le saca el lugar', g.sigue);
  chk('con 4 partidos vale la ventana de los últimos 4', g.tresNo && g.cuatro);
  chk('7,5 · 7,6 · 7,4 · 7,7 no alcanza: vuelve el titular', g.casi && g.vuelveT);

  console.log('\n═══ LO QUE TOCÁS VOS MANDA ═══');
  const m = await pg.evaluate(() => {
    _arr('Lanús', 'Liga ARG', 'dt');
    const o = {};
    const t = _campo()[3], k = _slot(t.id); t.injured = true; t.injuredWeeks = 2; dtPicksXI();
    // lo cambiás a mano por otro del banco (lo que hace clickSlot)
    const otro = (G.bench || []).find(q => q.pos !== 'ARQ' && !q.injured && !(q.susp > 0));
    G.slots[k] = otro.id;
    _sanar(t); dtPicksXI();
    o.respeta = G.slots[k] === otro.id && !_xi().includes(t.id) && !suplencias().length;
    // o ponés al titular vos mismo en otro puesto
    _arr('Lanús', 'Liga ARG', 'dt');
    const t2 = _campo()[3], k2 = _slot(t2.id); t2.injured = true; t2.injuredWeeks = 2; dtPicksXI();
    const sup = G.slots[k2]; _sanar(t2);
    const k3 = _slot(_campo()[7].id); G.slots[k3] = t2.id;
    dtPicksXI();
    o.yaJuega = G.slots[k2] === sup && G.slots[k3] === t2.id && !suplencias().length;
    // el botón "que se quede"
    _arr('Lanús', 'Liga ARG', 'dt');
    const t4 = _campo()[3], k4 = _slot(t4.id); t4.injured = true; t4.injuredWeeks = 2; dtPicksXI();
    const s4 = G.slots[k4];
    gTab('tac');
    const box = document.getElementById('suplBox');
    o.caja = !!box && /juega por/.test(box.textContent) && /se gana el puesto/.test(box.textContent);
    o.flag = /🔄/.test(document.getElementById('pitchSlots').textContent);
    const btn = box && box.querySelector('button');
    if (btn) btn.click();
    _sanar(t4); dtPicksXI();
    o.boton = !!btn && G.slots[k4] === s4 && !suplencias().length && document.getElementById('suplBox').textContent === '';
    o.blur = !!box && getComputedStyle(box.querySelector('.mpanel') || box).backdropFilter === 'none';
    return o;
  });
  chk('si cambiás al reemplazo a mano, el titular no vuelve solo', m.respeta);
  chk('si ponés al titular en otro puesto, se respeta', m.yaJuega);
  chk('Táctica muestra el cambio provisorio y la regla', m.caja);
  chk('la ficha del reemplazo lleva el 🔄', m.flag);
  chk('"Que se quede" lo deja de titular', m.boton);
  chk('la caja no lleva backdrop-filter (vive dentro de una tarjeta)', m.blur);

  console.log('\n═══ CADENAS, VENTAS Y CUPO ═══');
  const c = await pg.evaluate(() => {
    _arr('Lanús', 'Liga ARG', 'dt');
    const o = {}, antes = _xi().join();
    // A se lesiona → B; B se lesiona → C; vuelven los dos: vuelve A
    const A = _campo()[2], k = _slot(A.id); A.injured = true; A.injuredWeeks = 4; dtPicksXI();
    const B = _jug(G.slots[k]); B.injured = true; B.injuredWeeks = 2; dtPicksXI();
    const C = _jug(G.slots[k]);
    o.cadena = suplencias().length === 2 && suplencias().every(e => e.sup === C.id);
    _sanar(A); _sanar(B); dtPicksXI();
    o.dueno = G.slots[k] === A.id && _xi().join() === antes && !suplencias().length;
    // B vuelve antes que A: juega B, y cuando vuelve A, A
    _arr('Lanús', 'Liga ARG', 'dt');
    const A2 = _campo()[2], k2 = _slot(A2.id); A2.injured = true; A2.injuredWeeks = 4; dtPicksXI();
    const B2 = _jug(G.slots[k2]); B2.injured = true; B2.injuredWeeks = 1; dtPicksXI();
    _sanar(B2); dtPicksXI();
    o.primeroB = G.slots[k2] === B2.id && suplencias().length === 1 && suplencias()[0].sup === B2.id;
    _sanar(A2); dtPicksXI();
    o.despuesA = G.slots[k2] === A2.id && !suplencias().length;
    // venden al reemplazo: el titular espera por el que entró
    _arr('Lanús', 'Liga ARG', 'dt');
    const A3 = _campo()[2], k3 = _slot(A3.id); A3.injured = true; A3.injuredWeeks = 4; dtPicksXI();
    const B3 = _jug(G.slots[k3]); sacarDelPlantel(B3, 'sale', { monto: 1 });
    const C3 = G.slots[k3];
    o.venta = suplencias().length === 1 && suplencias()[0].sup === C3 && C3 !== B3.id;
    _sanar(A3); dtPicksXI(); o.ventaVuelve = G.slots[k3] === A3.id;
    // venden al titular: no hay nada que esperar
    _arr('Lanús', 'Liga ARG', 'dt');
    const A4 = _campo()[2]; A4.injured = true; A4.injuredWeeks = 4; dtPicksXI();
    sacarDelPlantel(A4, 'sale', { monto: 1 }); dtPicksXI();
    o.titVendido = !suplencias().length && _xi().length === 11;
    // el cupo de extranjeros: si el que vuelve no entra, sigue esperando
    _arr('Lanús', 'Liga ARG', 'dt');
    const A5 = _campo()[2], k5 = _slot(A5.id); A5.injured = true; A5.injuredWeeks = 4; dtPicksXI();
    const nat0 = A5.nat, n20 = A5.nat2, cupo0 = window.cupoExt, s5 = G.slots[k5], sp5 = _jug(s5), nat5 = sp5.nat;
    A5.nat = 'BRA'; A5.nat2 = ''; sp5.nat = 'ARG';
    window.cupoExt = () => extEnOnce(null);           // el cupo justo lleno
    _sanar(A5); dtPicksXI();
    o.cupo = G.slots[k5] === s5 && suplencias().length === 1;
    window.cupoExt = cupo0; dtPicksXI();
    o.cupoLibre = G.slots[k5] === A5.id;
    A5.nat = nat0; A5.nat2 = n20; sp5.nat = nat5;
    return o;
  });
  chk('se lesiona el reemplazo: el titular espera por el nuevo', c.cadena);
  chk('vuelven los dos: vuelve el dueño del puesto', c.dueno);
  chk('vuelve primero el primer reemplazo: juega él, y después el titular', c.primeroB && c.despuesA);
  chk('si venden al reemplazo, el titular espera por el que entró', c.venta && c.ventaVuelve);
  chk('si venden al titular, no queda nada pendiente', c.titVendido);
  chk('con el cupo lleno el extranjero no vuelve hasta que haya lugar', c.cupo && c.cupoLibre);

  console.log('\n═══ ENTRE PARTIDOS, ARRANQUE DE TEMPORADA Y OTROS MODOS ═══');
  const d = await pg.evaluate(() => {
    _arr('Boca Juniors', 'Liga ARG', 'ambos');
    const o = { ambos: modoAmbos() };
    const antes = _xi().join();
    const t = _campo()[1]; t.injured = true; t.injuredWeeks = 1; dtPicksXI();
    o.anotaAmbos = suplencias().length === 1;
    _sanar(t); dailyTick();
    o.diario = _xi().join() === antes && /ya están para jugar/.test(_msg());
    // el arranque de temporada reacomoda el once: el lesionado queda anotado
    const t2 = _campo()[1]; t2.injured = true; t2.injuredWeeks = 3;
    refillKeeping();
    o.refill = suplencias().length === 1 && suplencias()[0].tit === t2.id && !_xi().includes(t2.id);
    _sanar(t2); dtPicksXI(); o.refillVuelve = _xi().includes(t2.id) && !suplencias().length;
    // con un DT de la IA no hay nada que anotar
    _arr('Boca Juniors', 'Liga ARG', 'pres');
    o.ia = !dtIsMine();
    _campo()[1].injured = true; dtPicksXI(); o.iaNada = !suplencias().length;
    return o;
  });
  chk('Presidente y DT también lo tiene', d.ambos && d.anotaAmbos);
  chk('el que se recupera vuelve el mismo día, sin esperar al partido', d.diario);
  chk('el arranque de temporada deja anotado al lesionado', d.refill && d.refillVuelve);
  chk('con un técnico de la IA no se anota nada (arma él)', d.ia && d.iaNada);

  console.log('\n═══ UNA TEMPORADA ENTERA, Y EL GUARDADO ═══');
  const t = await pg.evaluate(() => {
    _arr('Lanús', 'Liga ARG', 'dt'); F168.PROB = 0;   // sin conflictos: en uno el presidente te pide que pongas a otro y el arnés dice que sí
    const elegidos = _xi(), ganaron = new Set(), _sn = window.suplNotas, fueraLog = [];
    window.suplNotas = (...x) => { const r = _sn(...x); (r || []).forEach(gg => ganaron.add(gg.t.id)); return r; };
    const drenar = () => { for (let k = 0; k < 6; k++) { const dd = dilemaBloqueante(); if (dd) { dilemaResolver(dd.id, 0); continue; } if (prensaPend()) { prensaResolver(0); continue; } break; } closeMod(); };
    let pj = 0, deriva = 0, bajas = 0;
    for (let i = 0; i < 120; i++) {
      drenar(); const mm = G.calendar.find(x => !x.played); if (!mm) break;
      G.day = 7; G.week = Math.max(G.week, mm.week);
      if (mm.friendly) { simMatch(true); closeMod(); continue; }
      dtPicksXI();
      const xi = new Set(_xi());
      const ps = elegidos.map(_jug).filter(Boolean);
      // el que perdió el puesto con el que la rompió no cuenta: es la regla
      const afuera = ps.filter(p => suplDisponible(p) && !xi.has(p.id) && !ganaron.has(p.id));
      deriva += afuera.length; if (afuera.length) fueraLog.push(mm.comp + ' S' + mm.week + ': ' + afuera.map(p => p.name + (suplencias().some(e => e.tit === p.id) ? '(anotado)' : '')).join(', '));
      bajas += ps.filter(p => !suplDisponible(p)).length;
      simMatch(true); closeMod(); if (mm.played) pj++;
    }
    window.suplNotas = _sn;
    const o = { pj, deriva, bajas, ganaron: ganaron.size, fueraLog: fueraLog.slice(0, 4).join(' · ') };
    const fns = []; (function scan(x, p, dd) { if (dd > 6 || !x) return; for (const k in x) { const v = x[k]; if (typeof v === 'function') fns.push(p + k); else if (v && typeof v === 'object') scan(v, p + k + '.', dd + 1); } })(G, '', 0);
    o.fns = fns.length;
    // guardar y cargar con un cambio pendiente
    const tt = _campo()[2]; tt.injured = true; tt.injuredWeeks = 3; dtPicksXI();
    const L = JSON.stringify(suplencias());
    saveGame(); G = null; loadGame();
    o.guarda = JSON.stringify(suplencias()) === L && suplencias().length >= 1;
    const t2 = _jug(suplencias()[0].tit); _sanar(t2); dtPicksXI(); o.cargaVuelve = _xi().includes(t2.id);
    // un save viejo, sin el campo
    const raw = JSON.parse(leerSave()); delete raw.suplencias;
    localStorage.setItem(SAVE_KEY, SAVE_LZ + lzwComp(JSON.stringify(raw))); G = null; loadGame();
    o.viejo = Array.isArray(suplencias()) && suplencias().length === 0;
    try { dtPicksXI(); drenar(); simMatch(true); closeMod(); o.viejoJuega = true; } catch (e) { o.viejoJuega = e.message; }
    return o;
  });
  chk('una temporada entera simulada: ningún titular sano se queda afuera', t.pj >= 30 && t.deriva === 0, `${t.pj} partidos, ${t.bajas} bajas en el camino, ${t.ganaron} se ganaron el puesto, ${t.deriva} titulares sanos afuera (antes 3,7 por partido)` + (t.fueraLog ? ' — ' + t.fueraLog : ''));
  chk('0 funciones en G', t.fns === 0);
  chk('el cambio pendiente sobrevive a guardar y cargar', t.guarda && t.cargaVuelve);
  chk('un save viejo sin el campo carga y juega', t.viejo && t.viejoJuega === true, String(t.viejoJuega));

  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${ok} ✓ · ${fail} ✗`);
  process.exit(fail ? 1 : 0);
})();
