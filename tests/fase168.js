// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 168: los conflictos por capítulos (hinchada, vestuario,
// deudas), lo que dejan puesto y los nuevos del presidente de la liga
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase168.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), errs = [];
  const abre = async modo => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 860 } })).newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_mute', '1'); }); await p.goto(F);
    await p.evaluate(modo => { document.getElementById('teamSelect').style.display = 'none'; setModo(modo); startGame('boca'); try { preseasonSaltear(); closeMod(); } catch (e) { } autoFill(); G.week = 14; G.budget = 60; G.activeConstructions = [{ id: 'x', tipo: 'stad', name: 'Techo', sem: 6, total: 9, eff: '', desde: 1 }]; }, modo); return p;
  };
  // cada capítulo de cada historia, con cada salida, cuatro veces, siempre desde la misma foto de la partida
  const todo = modo => { const o = { n: 0, k: 0, mal: [] }, foto = JSON.stringify(G);
    for (const k in H168) { const H = H168[k]; if (H.rol === 'dt' && modo !== 'dt' || H.rol === 'club' && modo === 'dt') continue; const x = H.x ? H.x() : {}; if (!x) { o.mal.push(k + ' sin datos'); continue; } if (k === 'pelea') { x.mal = x.pid; x.maln = x.p; } o.k++;
      for (const c in H.a) { const n = H.a[c].auto ? 1 : H.a[c].ops(x).length; if (n < 2 && !H.a[c].auto) o.mal.push(k + ' una sola salida'); if (!H.a[c].auto && !H.a[c].ops(x).some(q => !q[4])) o.mal.push(k + '.' + c + ' todas cuestan plata');
        for (let i = 0; i < n; i++) for (let v = 0; v < 4; v++) { G = JSON.parse(foto); try { closeMod(); if (!hisAbre(k, c, JSON.parse(JSON.stringify(x)))) { o.mal.push(k + '.' + c + ' no abre'); break; } o.n++; let t; if (H.a[c].auto) t = G.his.h[0].t; else { t = document.getElementById('modBody').textContent + hisFx(G.dilemas[G.dilemas.length - 1])[i](); if (!dilemaEnPantalla()) o.mal.push(k + '.' + c + ' sin ventana'); } if (/undefined|NaN|\[object|null/.test(t)) o.mal.push(k + '.' + c + ': ' + t.slice(0, 90)); if (![G.budget, G.fanMood, G.boardConf, G.chem].every(Number.isFinite)) o.mal.push(k + '.' + c + '#' + i + ' número roto'); if ((G.his.on || []).some(q => !H168[q.k].a[q.p])) o.mal.push(k + '.' + c + ' sigue a la nada'); } catch (e) { o.mal.push(k + '.' + c + '#' + i + ' ' + e.message); } } } }
    G = JSON.parse(foto); closeMod(); o.mal = [...new Set(o.mal)]; return o; };

  console.log('\n═══ LAS HISTORIAS ═══');
  const p = await abre('pres'), d = await abre('dt'), A = await p.evaluate(`(${todo})('pres')`), D = await d.evaluate(`(${todo})('dt')`);
  chk('todas las salidas de todos los capítulos, siendo presidente', A.k >= 11 && !A.mal.length, A.k + ' historias, ' + A.n + ' pruebas ' + A.mal.slice(0, 4).join(' | '));
  chk('y siendo DT, con las suyas', D.k >= 8 && !D.mal.length, D.k + ' historias, ' + D.n + ' pruebas ' + D.mal.slice(0, 4).join(' | '));

  console.log('\n═══ LO QUE ELEGÍS VUELVE ═══');
  const V = await p.evaluate(() => { const o = {}, R = Math.random; hisArranca('pelea'); const d = G.dilemas[G.dilemas.length - 1], x = d.hx; o.caras = document.querySelectorAll('.d8-j figure').length; o.frena = dilemaFrena(); Math.random = () => 0.01; o.mo0 = _P8(x.pid2).morale; dilemaResolver(d.id, 1); o.msg = d.msg; o.cierra = !dilemaEnPantalla(); o.debe = G.his.on.map(q => q.k + '.' + q.p).join(); o.pe = G.his.pe.length; o.mo = _P8(x.pid2).morale;
    // guardar, cargar y que el capítulo siga ahí
    const id = G.his.on[0].w; saveGame(); G = null; loadGame(); o.vive = G.his.on.length === 1 && G.his.on[0].w === id; o.fn = !/function/.test(JSON.stringify(Object.values(G.his), (k, v) => typeof v === 'function' ? 'function' : v));
    // juegan juntos: la química baja
    G.slots[Object.keys(G.slots)[2]] = x.pid; G.slots[Object.keys(G.slots)[5]] = x.pid2; G.chem = 60; Math.random = () => 0.99; weeklyHis(); o.quim = G.chem; const s0 = G.week; let g = 0; while (!dilemaBloqueante() && g++ < 12) { G.week++; weeklyHis(); } const c = dilemaBloqueante(); o.vuelve = c && c.hk + '.' + c.hp; o.sem = G.week - s0;
    // recargar con la ventana abierta no pierde la decisión
    saveGame(); G = null; loadGame(); const e = dilemaBloqueante(); Math.random = R; o.rearma = !!e && dilemaFx(e.id).length === e.ops.length; dilemaResolver(e.id, 2); o.venta = _P8(x.mal || x.pid) ? G.squad.some(q => q.listed && q.wantsOut) : 0; irTab('sq'); rVestuario(); o.ui = document.querySelector('#vestBox .h8') && /no se hablan/.test(document.querySelector('#vestBox .h8').textContent); return o; });
  chk('la pelea muestra a los dos y frena el club', V.caras === 2 && V.frena && V.cierra, V.msg);
  chk('darle la razón a uno deja al otro mal y abre otro capítulo', V.debe === 'pelea.seva' && V.pe === 1 && V.mo <= V.mo0 - 18, 'moral ' + V.mo0 + ' → ' + V.mo);
  chk('sobrevive al guardado, sin funciones', V.vive && V.fn);
  chk('mientras juegan juntos baja la química', V.quim < 60, '60 → ' + V.quim);
  chk('a las semanas el otro golpea la puerta', V.vuelve === 'pelea.seva', 'en ' + V.sem + ' semanas');
  chk('recargar con la decisión abierta no la pierde', V.rearma && V.venta);
  chk('el Plantel muestra los que no se hablan', V.ui);

  console.log('\n═══ LO QUE DEJAN PUESTO ═══');
  const L = await p.evaluate(() => { const o = {}, x = { c: 'Cruzeiro', m: 1.2 }; G.dilemas = []; G.his = null; G.budget = 1; closeMod(); hisAbre('acreedor', 'fifa', x); let d = dilemaBloqueante(); o.no = document.querySelector('.d8-o button').disabled; dilemaResolver(d.id, 1); const S = _semN(); o.inh = G.his.inh - S; const w = G.week; G.week = 2; o.w0 = G.his.inh > _semN() && !isTransferWindowOpen() && /inhibido/.test(getWindowStatus()); G.his.inh = 0; o.w1 = isTransferWindowOpen(); G.week = w;
    G.budget = 40; G.his = null; hisAbre('tribuna', 'fallo', {}); d = dilemaBloqueante(); const b0 = G.budget; dilemaResolver(d.id, 0); o.multa = G.budget < b0; o.vacio = gesEst().vacio > S; const m = G.calendar.find(z => !z.played && !z.friendly && z.home === G.teamName); G.calendar = G.calendar.filter(z => z.played || z === m || z.week > m.week); G.week = m.week; G.day = 7; gesEst().vacio = _semN() + 2; G.finGate = null; simMatch(true); o.gate = G.finGate && G.finGate.bruto;
    G.loans = []; G.his = null; G.dilemas = []; hisAbre('acreedor', 'ini', x); d = dilemaBloqueante(); dilemaResolver(d.id, 1); o.cuota = G.loans.length === 1 && G.loans[0].resta === 1.38; const c0 = G.budget; weeklyLoans(); o.cobra = G.budget < c0; return o; });
  chk('sin plata no se puede elegir pagar', L.no);
  chk('inhibido por la FIFA: el mercado no abre', L.inh === 16 && L.w0 && L.w1);
  chk('a puertas cerradas no entra taquilla', L.multa && L.vacio && L.gate === 0, 'bruto ' + L.gate);
  chk('la deuda en cuotas se cobra todas las semanas', L.cuota && L.cobra);

  console.log('\n═══ CUÁNTO APARECEN ═══');
  const T = await p.evaluate(() => { G.his = null; G.dilemas = []; closeMod(); let ini = 0, cap = 0, rep = 0; const N = 12; for (let t = 0; t < N; t++) { G.season++; const v = {}; for (let w = 1; w <= 48; w++) { G.week = w; G.budget = 30; G.squad.forEach(q => { q.injured = false; q.susp = 0; }); weeklyHis(); const d = dilemaBloqueante(); if (d) { if (d.hp === 'ini') { ini++; if (v[d.hk]) rep++; v[d.hk] = 1; } else cap++; const O = d.ops.filter(q => !(q.m > G.budget)); d.resuelto = O[~~(Math.random() * O.length)].i; G._dilemaAbierto = null; try { hisFx(d)[d.resuelto](); } catch (e) { rep += 100; } } } } return { ini: ini / N, cap: cap / N, rep, k: Object.keys(G.his.u).length, kb: JSON.stringify(G.his).length / 1024 }; });
  chk('entre 2 y 10 historias por temporada, con sus vueltas', T.ini >= 2 && T.ini <= 10 && T.cap > 0.3, T.ini.toFixed(1) + ' historias y ' + T.cap.toFixed(1) + ' capítulos más');
  chk('no repite la misma en una temporada y no engorda la partida', T.rep === 0 && T.k >= 9 && T.kb < 6, T.k + ' distintas, ' + T.kb.toFixed(1) + ' KB');
  const W = await d.evaluate(() => { G.his = null; G.dilemas = []; closeMod(); const o = {}; hisArranca('meteonce'); const q = dilemaBloqueante(); presDecideDilemas(); o.suyo = q && q.resuelto === null; dilemaResolver(q.id, 0); o.juega = Object.values(G.slots).includes(q.hx.pid); return o; });
  chk('siendo DT, lo del equipo lo contestás vos, no tu presidente', W.suyo && W.juega);

  console.log('\n═══ PRESIDENTE DE LA LIGA ═══');
  const Q = await p.evaluate(() => { const o = { mal: [] }; LP = null; lpEmpezar('Liga ARG', 2024); const foto = JSON.stringify(LP); for (const k of ['batalla', 'huelga', 'cruce']) { const e = { k, c: 2, r: 5, m: 1 }; const E = LP_EV[k]; [0, 1, 2].forEach(i => { LP = JSON.parse(foto); const t = E.t(e) + E.d(e) + E.ops(e)[i].slice(0, 2).join() + E.ops(e)[i][2](); if (/undefined|NaN|null/.test(t)) o.mal.push(k + i + t.slice(0, 80)); if (JSON.stringify(LP) === foto) o.mal.push(k + i + ' no hace nada'); }); } LP = JSON.parse(foto); return o; });
  chk('tres conflictos nuevos: hinchadas, huelga y presidentes', !Q.mal.length, Q.mal.slice(0, 3).join(' | '));
  chk('0 errores de página', !errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})();
