// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 185: Presidente de la liga juega los mismos torneos que la carrera
// (formato de cada liga, playoffs y copas fecha por fecha, ascenso, premios), con la misma
// interfaz, y se habla con los presidentes de los clubes.
//   node tests/fase185.js     (~1 minuto)
// ═══════════════════════════════════════════════════════════════════════
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, mal = 0; const chk = (t, c, d) => { c ? ok++ : mal++; console.log(`  ${c ? '✓' : '✗'} ${t}${d !== undefined ? ' — ' + d : ''}`); };
// la vara del contraste es la de la Fase 149
const src149 = fs.readFileSync(path.join(__dirname, 'fase149.js'), 'utf8'), audita = eval(src149.match(/const mezcla = (`[\s\S]*?\}\)\(\)`);/)[1]);
const ayuda = () => {
  window.confirm = () => true;
  window.__res = () => { let g = 0; while (LP.pend.length && g++ < 30) { const e = LP.pend[0], O = LP_EV[e.k].ops(e); let j = O.findIndex(x => x[3] !== 'mal' && !/Pedir|Negarse/.test(x[0]) && (!x[4] || x[4]())); const L0 = LP.pend.length; lpResolver(0, Math.max(0, j)); if (LP.pend.length === L0) LP.pend.shift(); } };
  window.__fecha = () => { __res(); LP.m.sosp = 0; LP.m.cred = 90; LP.m.caja = Math.max(LP.m.caja, 30); LP.clubs.forEach(c => c.afi = Math.max(c.afi, 60)); lpJugar(true); };
  window.__temp = () => { const t = LP.temp; let g = 0; while (LP.temp === t && g++ < 160 && !LP.fin) __fecha(); };
};
(async () => {
  const b = await chromium.launch(), err = [], red = [];
  const nueva = async (w, h, luz) => {
    const pg = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); pg.on('pageerror', e => err.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) err.push('consola: ' + m.text().slice(0, 160)); });
    pg.on('request', r => { if (/^https?:/.test(r.url())) red.push(r.url()); });
    await pg.addInitScript(l => { if (l) localStorage.setItem('dt_luz', l); }, luz || '');
    await pg.goto(F, { waitUntil: 'domcontentloaded' }); await pg.waitForFunction(() => typeof lpEmpezar === 'function'); await pg.evaluate(audita); await pg.evaluate(ayuda); return pg;
  };
  const p = await nueva(1280, 850);

  console.log('═══ EL FORMATO DE CADA LIGA ES EL DE LA CARRERA ═══');
  const A = await p.evaluate(() => {
    const o = {}; ligaPresAbrir();
    for (const lg of ['Liga ARG', 'Premier', 'Liga MX', 'MLS', 'Brasil', 'Colombia', 'Paraguay', 'Championship', 'Primera Nacional', 'Escocia']) {
      if (!ligasJugables().includes(lg)) continue; LP = null; lpEmpezar(lg, 7); const pj = LP.clubs.map(() => 0); LP.fix.forEach((f, i) => { if (LP.fd[i].k === 'L') f.forEach(([h, a]) => { pj[h]++; pj[a]++; }); });
      const n = q => LP.fd.filter(q).length; o[lg] = { n: LP.clubs.length, f: LP.reglas.formato, po: LP.reglas.playoff, pj: [Math.min(...pj), Math.max(...pj)].join('-'), P: n(d => d.k === 'P'), C: n(d => d.k === 'C'), pool: LP.pool.length, d: LP.reglas.desc };
    } return o;
  });
  const f = k => A[k] ? `${k}: ${A[k].f}, ${A[k].pj} partidos, playoff ${A[k].po}, copa ${A[k].C}` : k + ' falta';
  chk('Liga Profesional: dos torneos con zonas, 30 partidos, octavos en cada uno y Copa Argentina', A['Liga ARG'].f === 'argz' && A['Liga ARG'].pj === '30-30' && A['Liga ARG'].P === 8 && A['Liga ARG'].C === 5, f('Liga ARG'));
  chk('Premier: ida y vuelta, 38, y la FA Cup', A.Premier.f === 'ida' && A.Premier.pj === '38-38' && A.Premier.P === 0 && A.Premier.C === 5, f('Premier'));
  chk('Liga MX: Apertura y Clausura con liguilla de ocho', A['Liga MX'].f === 'apcl' && A['Liga MX'].po === 8 && A['Liga MX'].P === 6, f('Liga MX'));
  chk('MLS: una rueda y playoffs, sin descenso', A.MLS.f === 'rueda' && A.MLS.po === 8 && A.MLS.d === 0, f('MLS'));
  chk('las categorías de abajo no juegan la copa y tienen su propio ascenso', A.Championship.C === 0 && A['Primera Nacional'].C === 0, f('Championship'));
  chk('Escocia juega cuatro vueltas', !A.Escocia || A.Escocia.pj.split('-')[0] >= 33, f('Escocia'));

  console.log('═══ UNA TEMPORADA ENTERA ═══');
  const T = await p.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 2025); const o = {}, cl0 = LP.clubs.map(c => c.n); let mr = 0, az = Math.random, g = 0; Math.random = function () { mr++; return az(); };
    let ll = null, asc = null, camps = null, mes = 0, hub = 0;
    try { while (LP.temp === 1 && !LP.fin && g++ < 120) { ll = LP.ll; camps = LP.camps; const d = lpFd(LP.fecha); if (d.k !== 'L') { hub++; const Q = LP.ll[lpLlK(d)]; if (!Q || Q.r[d.r].length !== LP.fix[LP.fecha].length) o.mal = JSON.stringify(d); } if (LP.pm) mes = Math.max(mes, 1); if (LP.fecha === LP.fix.length - 1) asc = lpAscTabla().map(x => x.c.n); __fecha(); } } finally { Math.random = az; }
    o.mr = mr; o.fechas = g; o.cuadros = hub; o.camps = camps.map(c => c[0]).join();
    o.ganador = ['ap', 'cl', 'copa'].every(k => { const L = ll[k], F = L.r[L.r.length - 1][0]; return L.ch != null && F.w === L.ch && L.r.every((R, i) => i === 0 || R.every(t => L.r[i - 1].some(x => x.w === t.a) && L.r[i - 1].some(x => x.w === t.b))); });
    o.pen = Object.values(ll).flatMap(L => L.r.flat()).every(t => t.w != null && (t.g[0] !== t.g[1] ? !t.p : !!t.p));
    o.chicos = ll.copa.r[0].filter(t => t.a >= 1000 || t.b >= 1000).length;
    const h = LP.hist[0], sub = LP.clubs.map(c => c.n).filter(n => !cl0.includes(n)); o.h = { suben: sub, bajan: h.bajan, camp: h.camp }; o.asc = sub.length === h.bajan.length && sub.every(n => asc.slice(0, sub.length).includes(n)); o.cambio = h.bajan.every(n => LP.pool.some(c => c.n === n)) && LP.clubs.length === 30;
    const P = LP.premA; o.prem = P ? P.c.length : 0; const db = new Map(); PLAYERS_DB.forEach(r => db.set(r[1] + '|' + r[5], 1)); const an = P && P.c.find(q => q.k === 'anio'); o.anio = an && an.n[0].n + ' (' + an.n[0].c + ')'; o.anioReal = !!an && db.has(an.n[0].n + '|' + an.n[0].c); o.mes = mes;
    o.cl = LP.clasif; o.int = LP.int.map(C => [C.k, C.f.filter(x => x[2] === 'Liga ARG').length, C.f.length].join(':')).join(' '); o.camEx = LP.campeones.some(x => /Libertadores/.test(x.c)); o.cc = LP.campeones.map(x => x.c + ': ' + x.w);
    o.fun = (function e(x, c) { if (typeof x === 'function') return c; if (x && typeof x === 'object') for (const k in x) { const r = e(x[k], c + '.' + k); if (r) return r; } return ''; })(LP, 'LP'); o.kb = Math.round(JSON.stringify(LP).length / 1024); return o;
  });
  chk('los playoffs y la copa se juegan fecha por fecha y cada ronda sale de la anterior', T.ganador && !T.mal && T.cuadros >= 13, `${T.cuadros} fechas de cuadro${T.mal || ''}`);
  chk('un empate en un cruce se define por penales, y nunca queda sin ganador', T.pen);
  chk('hay campeón de los dos torneos y de la copa', /ap/.test(T.camps) && /cl/.test(T.camps) && /copa/.test(T.camps), T.cc.join(' | '));
  chk('los del ascenso juegan la copa', T.chicos >= 2, T.chicos + ' cruces');
  chk('suben los primeros de la tabla del ascenso, y los que bajan van ahí', T.asc && T.cambio, `suben ${T.h.suben.join(' y ')}, bajan ${T.h.bajan.join(' y ')}`);
  chk('premios del año con jugadores de verdad', T.prem >= 5 && T.anioReal, T.anio);
  chk('los cupos de copa salen de la tabla y la Libertadores se juega sola', Object.values(T.cl)[0].length >= 4 && T.camEx && /lib/.test(T.int), T.int);
  chk('jugar no usa el azar del juego', T.mr === 0, T.mr);
  chk('en la partida no queda ninguna función', !T.fun, T.kb + ' KB');

  console.log('═══ HABLAR CON LOS CLUBES ═══');
  const C = await p.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 90); __res(); const o = {}, i = LP.clubs.findIndex((c, k) => { const q = lpPedido(k); return q && q.id !== 'x_sol' && !LP_PROPS[q.id].prox && LP_PROPS[q.id].regla; }); o.i = i; const n = lpNom(i), ped = lpPedido(i); o.ped = lpPedNom(ped);
    lpChAbrir(i); const d = document.getElementById('lpCh'); o.abre = d.style.display === 'flex' && d.querySelectorAll('.ch-q').length >= 5; const esc = t => { document.getElementById('lpChIn').value = t; lpChEscribe(); return LP.char[n].m.slice(-1)[0][1]; };
    o.lee = [['¿qué necesitan?', 'pide'], ['cuento con tu voto?', 'voto'], ['como viene el equipo', 'equipo'], ['y los arbitros que tal', 'arb'], ['te invito a comer un asado', 'comer'], ['como ves mi gestion', 'gestion']].filter(([t, k]) => lpChLee(t) !== k).map(x => x[0]); LP.char[n].est = '';
    const a0 = LP.clubs[i].afi; o.r1 = esc('¿qué necesita el club?'); o.pide = LP.char[n].est === 'pide'; esc('te lo prometo'); o.prom = LP.prom.length === 1 && LP.clubs[i].afi > a0; lpChCierra(); o.cierra = d.style.display === 'none';
    // cumplirla
    const a1 = LP.clubs[i].afi; LP_PROPS[ped.id].fx(ped.v); o.c0 = lpPromHecha(LP.prom[0]); lpPromTick(); o.cumple = LP.prom.length === 0 && LP.clubs[i].afi >= a1 + 10;
    // romperla
    LP.prom = [{ c: n, id: ped.id, v: !ped.v, d0: 2, hasta: LP.temp - 1 }]; const a2 = LP.clubs[i].afi, cr = LP.m.cred; lpPromTick(); o.rompe = LP.prom.length === 0 && LP.clubs[i].afi <= a2 - 10 && LP.m.cred < cr;
    // escriben ellos
    let g = 0; while (!lpSinLeer() && g++ < 40) { __res(); LP.m.cred = 90; LP.m.sosp = 0; lpJugar(true); } o.escriben = lpSinLeer(); lpTab('desp'); o.fila = !!document.querySelector('#lpOv .ch-fila'); return o;
  });
  chk('se abre la charla con sus botones y se puede escribir', C.abre && C.cierra && !C.lee.length, C.lee.join(', ') || C.r1);
  chk('dice qué necesita su club, y la promesa se anota', C.pide && C.prom, C.ped);
  chk('cumplirla lo pone de tu lado; no cumplirla lo enoja y cuesta credibilidad', C.c0 && C.cumple && C.rompe);
  chk('también escriben ellos, y llega a Mensajes', C.escriben > 0 && C.fila);

  console.log('═══ LA PANTALLA ═══');
  const V = await p.evaluate(() => {
    LP = null; lpEmpezar('Liga ARG', 12); for (let k = 0; k < 6; k++) __fecha(); const o = {}, i = LP.ult.findIndex(r => r[3] + r[4] >= 2); lpRender(); lpVer(i); const r = LP.ult[i], d = document.getElementById('drVivo'); [...d.querySelectorAll('button')].find(x => /resultado/i.test(x.textContent) || x.id === 'rlFin')?.click(); o.ver = d.innerText; o.g = r[3] + '-' + r[4]; o.eq = [lpNom(r[1]), lpNom(r[2])]; document.getElementById('drVivo').remove();
    lpTab('ini'); o.sec = [...document.querySelectorAll('#lpOv .lo-nav button')].map(x => x.textContent.trim()); o.cab = !!document.querySelector('#lpOv .fhead .fcont'); o.lista = lpChances() != null; const f0 = LP.fecha; __res(); lpSimular(); o.sim = LP.fecha - f0; o.pide = LP.pend.length; return o;
  });
  chk('el marco de la carrera: cabecera con Continuar y cinco secciones', V.cab && V.sec.length === 5, V.sec.join(', '));
  chk('un partido de la fecha se mira minuto a minuto, con sus goles', !/undefined|NaN/.test(V.ver) && V.eq.every(n => V.ver.includes(n)), V.eq.join(' ') + ' ' + V.g);
  chk('«Simular» juega hasta que hay algo que decidir', V.sim >= 1, `${V.sim} fechas, ${V.pide} por contestar`);
  const pag = await nueva(1280, 850, 'noche');
  for (const [n, q] of [['de día', p], ['de noche', pag]]) {
    const r = await q.evaluate(() => { const o = [], ov = () => document.getElementById('lpOv'); if (!LP) { ligaPresAbrir(); lpEmpezar('Premier', 4); for (let k = 0; k < 14; k++) __fecha(); lpRender(); } const mira = t => { const tx = ov().innerText; if (/undefined|NaN|\[object/.test(tx)) o.push(t + ': texto roto ' + tx.match(/.{0,30}(undefined|NaN|\[object).{0,20}/)[0]); __audita(ov()).forEach(x => o.push(t + ': ' + x)); };
      LP_TABS.forEach(([t]) => { lpTab(t); mira(t); }); lpTab('fech'); ['copa', 'cal'].forEach(v => { lpCoVer(v); mira('fech-' + v); });
      const D = () => document.getElementById('drOfer'), md = (t, f) => { f(); __audita(D()).forEach(x => o.push(t + ': ' + x)); if (/undefined|NaN/.test(D().innerText)) o.push(t + ' roto'); drCerrarOfer(); };
      md('propuesta', () => { LP.prop = null; lpProponer(lpPropOk('formato') ? 'formato' : 'tope'); }); md('arbitro', () => lpArbFicha(0)); md('club', () => lpClubFicha(1)); lpChAbrir(2); lpChToca(0); __audita(document.getElementById('lpCh')).forEach(x => o.push('charla: ' + x)); lpChCierra(); return o; });
    chk(`${n}: todas las páginas y ventanas se leen`, r.length <= 4, r.length + ' ' + [...new Set(r)].slice(0, 12).join(' | '));
  }
  const an = []; for (const [w, h] of [[320, 640], [360, 760], [412, 860], [768, 1000], [1024, 700], [760, 360]]) { await pag.setViewportSize({ width: w, height: h }); an.push(...await pag.evaluate(w => { const o = [], ov = document.getElementById('lpOv'); LP_TABS.forEach(([t]) => { lpTab(t); if (ov.scrollWidth > ov.clientWidth + 1) o.push(w + ' ' + t + ' ' + ov.scrollWidth); }); lpClubFicha(1); const d = document.querySelector('#drOfer .dr-ofer-in'); if (d.scrollWidth > d.clientWidth + 1) o.push(w + ' ficha'); drCerrarOfer(); lpChAbrir(1); const c = document.getElementById('lpChB'); if (c.scrollWidth > c.clientWidth + 1) o.push(w + ' charla'); lpChCierra(); return o; }, w)); }
  chk('de 320 a 1024 y acostado, nada se sale', !an.length, an.slice(0, 6).join(' | '));
  const vid = await pag.evaluate(() => { const o = []; LP_TABS.forEach(([t]) => { lpTab(t); document.querySelectorAll('#lpOv .t7-r,#lpOv .li7>*,#lpOv .ge-op,#lpOv .l5-op,#lpOv .ch-fila,#lpOv .lp-ar').forEach(e => { const f = getComputedStyle(e).backdropFilter; if (f && f !== 'none') o.push(t); }); }); return o; });
  chk('sin vidrio en las filas', !vid.length, vid.join());

  console.log('═══ ENTRAR, SALIR Y VOLVER ═══');
  await pag.setViewportSize({ width: 1280, height: 850 });
  const E = await pag.evaluate(async () => {
    const o = {}; ligaPresCerrar(); LP = null; lpGuardar(); document.getElementById('teamSelect').style.display = 'flex'; ini170('carrera'); document.getElementById('tsLigaBtn').click(); o.rol = _rolLiga; tsIr(3, 'Italia'); await new Promise(r => setTimeout(r, 300)); if (document.getElementById('teamSelect').dataset.v !== 'club') liga185('Italia'); const cf = document.getElementById('clubFicha'); o.ficha = cf.innerText; cf.querySelector('.cl-si').click(); await new Promise(r => setTimeout(r, 400)); o.lg = LP && LP.lg; o.abierta = document.body.classList.contains('enliga');
    // el rol vuelve a ser de club si se elige otro
    ligaPresCerrar(); ini170('carrera'); document.querySelector('.modo-btn').click(); o.otro = !_rolLiga;
    // con una carrera abierta, al cerrar vuelven los colores del club
    document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); const k = () => document.documentElement.style.getPropertyValue('--kit1'), k0 = k(), g0 = JSON.stringify([G.week, G.budget, G.squad.length]); ligaPresAbrir(); __fecha(); lpTab('gol'); o.cambia = k() !== k0; ligaPresCerrar(); o.vuelve = k() === k0; o.G = JSON.stringify([G.week, G.budget, G.squad.length]) === g0 && G.teamName === 'Boca Juniors'; return o;
  });
  chk('«Presidente de la liga» es un rol más: país, liga y su presentación', E.rol && /Serie A/.test(E.ficha) && E.lg === 'Italia' && E.abierta && E.otro);
  chk('la cabecera es del país; al salir vuelve la de tu club y la carrera no se toca', E.cambia && E.vuelve && E.G);
  const H = await p.evaluate(async () => {
    const o = {}, esp = async f => { const t = Date.now(); while (!f() && Date.now() - t < 20000) await new Promise(r => setTimeout(r, 60)); return !!f(); }; ligaPresCerrar(); await new Promise(r => cargarTemporada(2005, r)); aplicarTemporada(2005); ligaPresAbrirVacio(); lpEmpezar('Liga ARG', 3); o.f = LP.reglas.formato; o.prom = LP.reglas.promedios; o.copa = LP.fd.some(d => d.k === 'C'); __fecha(); o.gol = lpPlantel('Boca Juniors').some(x => /Palermo/.test(x.name)); const f = LP.fecha; lpGuardar(); ligaPresCerrar(); aplicarTemporada(2026); LP = null;
    ligaPresAbrir(); o.sigue = await esp(() => LP && LP.fecha === f) && tempActual() === 2005; ligaPresCerrar(); o.base = tempActual() === 2026; return o;
  });
  chk('en 2005: Apertura y Clausura, promedios y sin Copa Argentina, con los planteles de 2005', H.f === 'apcl' && H.prom && !H.copa && H.gol, JSON.stringify(H));
  chk('una gestión de otra época se retoma con su base y al salir vuelve la de hoy', H.sigue && H.base);
  chk('sin errores ni pedidos a la red', !err.length && !red.length, [...new Set(err)].slice(0, 4).join(' | ') + red.slice(0, 2).join(' '));

  console.log(`\n${ok} ✓ · ${mal} ✗`); await b.close(); process.exit(mal ? 1 : 0);
})();
