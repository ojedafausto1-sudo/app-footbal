// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 120: la ficha DLS 19 (lista "Para DLS" y planilla)
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase120.js
//
// Qué blinda:
//  1. Las cuentas son las del Excel (tools/excel-dls.js): nombre y apellido
//     (partículas y nombre único), siglas y 2º puesto, pie, nacionalidad, la
//     clasificación Buscar / Probablemente crear / Crear contra 2018 y los 10
//     números verdes (o las 4 barras del arquero).
//  2. Dorsales sin repetir en el plantel que se muestra, sin tocar G.squad.
//  3. La ficha se abre tocando la fila (desplegable) y desde la planilla, para
//     tu equipo y para el rival; copiar nombre y apellido; los números en
//     tabular-nums.
//  4. La casilla "hecho" vive en localStorage (dt_dls_hechos, y lee la clave
//     vieja dt_dls_creados), sobrevive a recargar y no toca G.
//  5. Sin backdrop-filter en las filas, nada se sale a 360 px ni en pantalla
//     dividida, sin red y sin errores.
const path = require('path');
const fs = require('fs');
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
  await pg.addInitScript(() => { try { if (!sessionStorage.getItem('_f120')) { localStorage.clear(); sessionStorage.setItem('_f120', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);
  const arranca = async () => {
    await pg.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); try { autoFill(); preseasonSaltear(); closeMod(); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; });
      const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7; });
  };

  console.log('\n═══ LAS MISMAS CUENTAS QUE EL EXCEL ═══');
  const xl = fs.readFileSync(path.resolve(__dirname, '..', 'tools', 'excel-dls.js'), 'utf8');
  chk('el Excel y el juego usan las mismas funciones (dlsNombre, DLS_POS, DLS_PIE, dlsPais, dlsStats)', ['dlsNombre(p.name)', 'DLS_POS[p.pos]', 'DLS_PIE[', 'dlsPais(', 'dlsStats(p)'].every(x => xl.includes(x)));
  const nm = await pg.evaluate(() => ['Ángel Di María', 'Edwin van der Sar', 'Ronaldo', 'Neymar', 'Juan Román Riquelme', 'Kevin De Bruyne', 'Virgil van Dijk', 'Cristiano Ronaldo'].map(n => { const x = dlsNombre(n); return x.n + '|' + x.a; }));
  chk('las partículas van en el apellido (Di María, van der Sar, De Bruyne, van Dijk)', nm[0] === 'Ángel|Di María' && nm[1] === 'Edwin|van der Sar' && nm[5] === 'Kevin|De Bruyne' && nm[6] === 'Virgil|van Dijk', nm.join(' · '));
  chk('un solo nombre (Ronaldo, Neymar) va en el apellido con el nombre vacío', nm[2] === '|Ronaldo' && nm[3] === '|Neymar');
  chk('dos nombres de pila quedan en el nombre', nm[4] === 'Juan Román|Riquelme' && nm[7] === 'Cristiano|Ronaldo');

  await arranca();
  // la estimación: sin 2018 dice que no sabe; con 2018, las reglas del Excel
  chk('sin la temporada 2018 cargada no inventa', await pg.evaluate(() => dlsEstima(G.squad[0]).k === '?'));
  await pg.evaluate(() => dlsLista());
  await pg.waitForFunction(() => document.querySelectorAll('#modOv .dls-f').length > 0, null, { timeout: 15000 });
  const E = await pg.evaluate(() => {
    // las reglas de tools/excel-dls.js, copiadas tal cual (nac = año − edad)
    const H18 = window.PLAYERS_DB_HIST[DLS_ANIO], idx = _dlsIdx(H18);
    const excel = (name, nac) => { const edad = DLS_ANIO - nac; if (edad < 16) return 'crear';
      const m = (idx.get(_tsNorm(name).trim()) || []).filter(r => Math.abs((r[3] | 0) - edad) <= 1);
      if (!m.length) return 'crear'; return m.find(r => DLS_EUROPA.includes(r[6])) ? 'buscar' : 'quizas'; };
    const P = G.squad.concat(G.market.slice(0, 3000));
    const dif = P.filter(p => dlsEstima(p).k !== excel(p.name, G.season - p.age)).map(p => p.name);
    const k = {}; P.forEach(p => { const x = dlsEstima(p).k; k[x] = (k[x] || 0) + 1; });
    // un caso de cada uno, armados a mano con jugadores de 2018
    const eu = H18.find(r => DLS_EUROPA.includes(r[6]) && r[3] >= 22 && r[3] <= 30), fu = H18.find(r => r[6] === 'Liga ARG' && r[3] >= 22 && r[3] <= 30 && !(idx.get(_tsNorm(r[1]).trim()) || []).some(x => DLS_EUROPA.includes(x[6])));
    const mk = (name, age) => ({ name, age, pos: 'MC', attrs: {}, rat: 80 });
    const casos = { eu: dlsEstima(mk(eu[1], G.season - (DLS_ANIO - eu[3]))), fu: dlsEstima(mk(fu[1], G.season - (DLS_ANIO - fu[3]))), pibe: dlsEstima(mk('Pibe Inventado', 17)), nadie: dlsEstima(mk('Nadie Nunca Jugó', 30)) };
    return { dif, k, casos, txt: [DLS_EST.buscar, DLS_EST.quizas, DLS_EST.crear] };
  });
  chk('la clasificación da lo mismo que las reglas del Excel (plantel y 3.000 del mercado)', E.dif.length === 0, E.dif.slice(0, 4).join(', ') || JSON.stringify(E.k));
  chk('Buscar si en 2018 jugaba en Europa, Probablemente crear si jugaba afuera', E.casos.eu.k === 'buscar' && E.casos.fu.k === 'quizas', E.casos.eu.club + ' · ' + E.casos.fu.club);
  chk('Crear si era un pibe en 2018 o no figura en primera', E.casos.pibe.k === 'crear' && E.casos.pibe.por === 'joven' && E.casos.nadie.k === 'crear' && E.casos.nadie.por === 'no');
  chk('los rótulos son los del Excel', E.txt.join('|') === 'Buscar|Probablemente crear|Crear');

  const D = await pg.evaluate(() => {
    const p = G.squad.find(q => q.pos !== 'ARQ' && q.pos2 && DLS_POS[q.pos2] !== DLS_POS[q.pos]) || G.squad.find(q => q.pos !== 'ARQ');
    const a = G.squad.find(q => q.pos === 'ARQ'), f = dlsFila(p, dlsEstima(p), false), fa = dlsFila(a, dlsEstima(a), false);
    const A = k => _s91Atr(p, k), r = v => Math.round(sC(v, 1, 99)), h = p.height || 180;
    const esperado = [r(A('VEL')), r((A('VEL') * 2 + A('REG')) / 3), r(A('FIS')), r(A('REG')), r(A('FIS') + (h - 180) * 0.5), r(A('DEF')), r(A('PAS')), r((A('PAS') * 2 + A('REG')) / 3), r(A('TIR')), r(_s93Cab(p))];
    return { k: f.st.map(x => x[0]).join(','), v: f.st.map(x => x[1]).join(','), esperado: esperado.join(','), arqNull: dlsStats(a) === null,
      arq: fa.arq.map(x => x[0]).join(','), arqV: fa.arq.map(x => x[1]).join(','), arqEsp: ['ATA', 'REF', 'POS', 'SAQ'].map(k => Math.round(a.attrs[k])).join(','),
      pos: f.pos, pos2: f.pos2, posOk: f.pos === DLS_POS[p.pos], p2Ok: !p.pos2 || DLS_POS[p.pos2] === DLS_POS[p.pos] ? f.pos2 === '' : f.pos2 === DLS_POS[p.pos2],
      pie: f.pie, pieOk: f.pie === ({ der: 'D', izq: 'I', amb: 'A', ambi: 'A' }[p.foot] || 'D'), pais: f.pais, nat: p.nat };
  });
  chk('los 10 números verdes, con la fórmula exacta (VEL ACE FON CON POT ENT PAS CEN DIS CAB)', D.k === 'VEL,ACE,FON,CON,POT,ENT,PAS,CEN,DIS,CAB' && D.v === D.esperado, D.v);
  chk('el arquero no lleva los verdes: lleva las 4 barras ATA, REF, POS, SAQ', D.arqNull && D.arq === 'ATA,REF,POS,SAQ' && D.arqV === D.arqEsp, D.arqV);
  chk('puesto y 2º puesto con las siglas de DLS (el 2º sólo si es otra sigla)', D.posOk && D.p2Ok, D.pos + (D.pos2 ? ' / ' + D.pos2 : ''));
  chk('pie D / I / A y la nacionalidad con nombre', D.pieOk && D.pais !== D.nat && D.pais.length > 3, D.pie + ' · ' + D.pais);

  console.log('\n═══ DORSALES SIN REPETIR ═══');
  const N = await pg.evaluate(() => {
    const def = G.squad.filter(q => pgr(q.pos) === 'DEF'); const antes = G.squad.map(q => q.num).join(',');
    def[0].num = 4; def[1].num = 4; def[2].num = 4; const despues = G.squad.map(q => q.num).join(',');
    const m = dlsDorsales(G.squad), nums = G.squad.map(q => m.get(q.id));
    const F = dlsDatos(), en = F.map(f => +f.num);
    const intacto = G.squad.map(q => q.num).join(',') === despues;
    const mejor = def.slice(0, 3).sort((a, b) => b.rat - a.rat)[0];
    const mio = ojOnceMio(), deMio = mio.every(f => f.num === m.get(f.id));
    return { unicos: new Set(nums).size === nums.length && nums.every(n => n >= 1 && n <= 99), lista: new Set(en).size === en.length, intacto, mejor4: m.get(mejor.id) === 4, deMio, n: nums.length };
  });
  chk('cada uno con un dorsal distinto en el plantel (con tres "4" forzados)', N.unicos && N.lista, N.n + ' jugadores');
  chk('el 4 se lo queda el de más media, y G.squad no se toca', N.mejor4 && N.intacto);
  chk('la planilla usa los mismos dorsales que la ficha', N.deMio);

  console.log('\n═══ LA FICHA EN LA LISTA ═══');
  await pg.evaluate(() => { _dls.solo = false; dlsRender(); window._copiado = []; ojCopiar = (t) => { window._copiado.push(t); }; });
  const fi = await pg.evaluate(() => {
    const fila = [...document.querySelectorAll('#modOv .dls-f')].find(x => x.querySelector('.dls-tap') && /dlsAbrir/.test(x.querySelector('.dls-tap').getAttribute('onclick')));
    const oculta = getComputedStyle(fila.querySelector('.dls-fi')).display === 'none';
    fila.querySelector('.dls-tap').click();
    const fiEl = fila.querySelector('.dls-fi'), vis = getComputedStyle(fiEl).display !== 'none' && fila.classList.contains('abierta');
    const id = (fila.querySelector('.dls-ck').getAttribute('onclick').match(/'([^']+)'/) || [])[1], p = G.squad.find(q => q.id === id), nm = dlsNombre(p.name);
    const cps = [...fiEl.querySelectorAll('.dls-cp[data-v]')]; cps.forEach(c => c.click());
    const t = fiEl.textContent, celdas = fiEl.querySelectorAll('.dls-gr>div').length;
    const num = fiEl.querySelector('.dls-gr b'), tab = num && getComputedStyle(num).fontVariantNumeric;
    const datos = /Puesto/.test(t) && /Dorsal/.test(t) && /Pie/.test(t) && /Altura/.test(t) && /Nacionalidad/.test(t);
    // abrir otra cierra la primera
    const otra = [...document.querySelectorAll('#modOv .dls-f .dls-tap')].find(x => x.closest('.dls-f') !== fila); otra.click();
    return { oculta, vis, copiado: window._copiado.slice(), esperado: [nm.n, nm.a].filter(Boolean), celdas, arq: p.pos === 'ARQ', tab, datos, sola: document.querySelectorAll('#modOv .dls-f.abierta').length === 1 && !fila.classList.contains('abierta') };
  });
  chk('cerrada no se ve; tocando el jugador se despliega su ficha', fi.oculta && fi.vis);
  chk('copiar nombre y apellido copia exactamente esos textos', JSON.stringify(fi.copiado) === JSON.stringify(fi.esperado), fi.copiado.join(' | '));
  chk('la ficha trae puesto, dorsal, pie, altura y nacionalidad', fi.datos);
  chk('y la grilla de números (10, o 4 si es arquero), en tabular-nums', fi.celdas === (fi.arq ? 4 : 10) && /tabular-nums/.test(fi.tab || ''), fi.celdas + ' · ' + fi.tab);
  chk('abrir otra ficha cierra la anterior', fi.sola);
  const arqF = await pg.evaluate(() => { const a = G.squad.find(q => q.pos === 'ARQ'); const f = [...document.querySelectorAll('#modOv .dls-f')].find(x => (x.querySelector('.dls-ck') || {}).getAttribute && x.querySelector('.dls-ck').getAttribute('onclick') === `dlsMarcar('${a.id}')`);
    return f ? { n: f.querySelectorAll('.dls-gr.arq>div').length, t: [...f.querySelectorAll('.dls-gr span')].map(s => s.textContent).join(',') } : null; });
  chk('la ficha del arquero muestra las 4 barras grises', arqF && arqF.n === 4 && arqF.t === 'ATA,REF,POS,SAQ', arqF && arqF.t);
  const nombreUnico = await pg.evaluate(() => { const p = G.squad.find(q => q.pos !== 'ARQ'); const f = dlsFila(Object.assign({}, p, { name: 'Neymar' }), { k: 'crear', por: 'no' }, false); const d = document.createElement('div'); d.innerHTML = dlsFichaHTML(f); return { copiar: d.querySelectorAll('.dls-cp[data-v]').length, vacio: !!d.querySelector('.dls-cp.vacio'), ap: d.querySelector('.dls-cp[data-v]').getAttribute('data-v') }; });
  chk('con un solo nombre: el nombre vacío (sin copiar) y el apellido para copiar', nombreUnico.copiar === 1 && nombreUnico.vacio && nombreUnico.ap === 'Neymar');
  const hdr = await pg.evaluate(() => document.querySelector('#modOv .dls-res').textContent);
  chk('el contador arriba: Total · Buscar · Crear · Hechos', /Total: \d+/.test(hdr) && /Buscar: \d+/.test(hdr) && /Crear: \d+/.test(hdr) && /Hechos: \d+/.test(hdr), hdr.replace(/\s+/g, ' ').trim());

  console.log('\n═══ LA CASILLA, EN EL NAVEGADOR ═══');
  const idM = await pg.evaluate(() => G.squad.find(q => q.pos !== 'ARQ').id);
  await pg.click(`#modOv .dls-ck[onclick="dlsMarcar('${idM}')"]`);
  const ck = await pg.evaluate(id => { const p = G.squad.find(q => q.id === id); const ls = JSON.parse(localStorage.getItem('dt_dls_hechos') || '{}');
    return { ls: !!(ls[G.teamName] || {})[_tsNorm(p.name).trim()], viejo: localStorage.getItem('dt_dls_creados'), hecho: dlsDatos().find(f => f.id === id).hecho, enG: Object.keys(G).filter(k => /dls/i.test(k)), fnG: (() => { let n = 0; const v = (o, d) => { if (d > 6 || !o || typeof o !== 'object') return; for (const k in o) { if (typeof o[k] === 'function') n++; else v(o[k], d + 1); } }; v(G, 0); return n; })() }; }, idM);
  chk('tocar la casilla la guarda en localStorage dt_dls_hechos (no en la clave vieja)', ck.ls && ck.hecho && ck.viejo === null);
  chk('nada de DLS en G y 0 funciones en G', ck.enG.length === 0 && ck.fnG === 0, ck.enG.join(','));
  await pg.evaluate(() => { saveGame(); });
  await pg.waitForTimeout(2000);   // Chromium guarda el localStorage en segundo plano (Fase 114)
  await pg.reload({ waitUntil: 'load' }); await pg.waitForTimeout(500);
  const cargo = await pg.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; const hay = !!localStorage.getItem('dtg_v7'); loadGame(); try { closeMod(); } catch (e) { } return { hay, G: !!G }; });
  if (!cargo.G) console.log('   (no cargó la partida: ' + JSON.stringify(cargo) + ')');
  await pg.evaluate(() => dlsLista());
  await pg.waitForFunction(() => document.querySelectorAll('#modOv .dls-f').length > 0, null, { timeout: 15000 });
  chk('recargar el juego: sigue tachado', await pg.evaluate(id => dlsDatos().find(f => f.id === id).hecho, idM));
  const vj = await pg.evaluate(id => { const p = G.squad.find(q => q.id === id), k = _tsNorm(p.name).trim(); localStorage.removeItem('dt_dls_hechos'); localStorage.setItem('dt_dls_creados', JSON.stringify({ [G.teamName]: [k] }));
    const h = dlsDatos().find(f => f.id === id).hecho; dlsMarcar(id); dlsMarcar(id); const nuevo = JSON.parse(localStorage.getItem('dt_dls_hechos') || '{}');
    return { h, nuevo: !!(nuevo[G.teamName] || {})[k] }; }, idM);
  chk('lo guardado con la clave de antes (dt_dls_creados) se sigue leyendo, y pasa a la nueva', vj.h && vj.nuevo);

  console.log('\n═══ DESDE LA PLANILLA: TU EQUIPO Y EL RIVAL ═══');
  await pg.evaluate(() => { closeMod(); ojPlanilla(); });
  const pl = await pg.evaluate(() => { const T = document.querySelectorAll('#modOv .oj-t'); return { tablas: T.length, tocables: [...T].map(t => t.querySelectorAll('tbody tr[onclick*="dlsFichaAbrir"]').length), botones: [...document.querySelectorAll('#modOv .oj-dls button')].map(b => b.textContent.trim()) }; });
  chk('las dos tablas de la planilla abren la ficha tocando un jugador', pl.tablas === 2 && pl.tocables[0] >= 10 && pl.tocables[1] >= 10, pl.tocables.join(' y '));
  chk('acceso directo a la lista DLS de tu equipo y del rival', pl.botones.length === 2 && /tu equipo/.test(pl.botones[0]), pl.botones.join(' · '));
  await pg.click('#modOv .oj-t >> nth=1 >> tbody tr >> nth=0');
  const fr = await pg.evaluate(() => { const ov = document.getElementById('dlsFov'), m = ojPartido(), R = ojOnceRival(m), p = G.market.find(q => q.id === R.xi[0].id);
    const t = ov.textContent, nm = dlsNombre(p.name);
    return { vis: getComputedStyle(ov).display !== 'none', club: t.includes(R.riv), nom: t.includes(nm.a), num: [...ov.querySelectorAll('.dls-kv>div')].some(d => /Dorsal/.test(d.textContent) && d.querySelector('b').textContent.trim() === String(R.xi[0].num)),
      grilla: ov.querySelectorAll('.dls-gr>div').length, arq: p.pos === 'ARQ', modal: !!ov.querySelector('.modal'), planilla: !!document.querySelector('#modOv .oj-t') }; });
  chk('la ficha del rival se abre arriba de la planilla, con su dorsal de la planilla', fr.vis && fr.club && fr.nom && fr.num && fr.modal && fr.planilla);
  chk('con su grilla (4 si es arquero, 10 si no)', fr.grilla === (fr.arq ? 4 : 10), fr.grilla + '');
  const mr = await pg.evaluate(() => { const ov = document.getElementById('dlsFov'); ov.querySelector('.dls-ck').click(); const R = ojOnceRival(ojPartido()), p = G.market.find(q => q.id === R.xi[0].id);
    const ls = JSON.parse(localStorage.getItem('dt_dls_hechos') || '{}'); const r = { ok: !!(ls[R.riv] || {})[_tsNorm(p.name).trim()], on: !!document.querySelector('#dlsFov .dls-ck.on') }; dlsFichaCerrar(); r.cerro = getComputedStyle(ov).display === 'none'; return r; });
  chk('marcarlo hecho desde la ficha queda guardado para ese club (el rival)', mr.ok && mr.on && mr.cerro);
  await pg.click('#modOv .oj-t >> nth=0 >> tbody tr >> nth=0');
  chk('y la de tu equipo', await pg.evaluate(() => { const ov = document.getElementById('dlsFov'); const r = getComputedStyle(ov).display !== 'none' && ov.textContent.includes(G.teamName); dlsFichaCerrar(); return r; }));
  await pg.click('#modOv .oj-dls button >> nth=1');
  const lr = await pg.evaluate(() => { const E = dlsEstado(), R = ojOnceRival(ojPartido()); const m = new Map(E.F.map(f => [f.id, +f.num]));
    return { rival: E.rival, club: E.club === R.riv, mismos: R.xi.every(f => m.get(f.id) === f.num), titulo: document.querySelector('#modOv .mtitle').textContent, volver: [...document.querySelectorAll('#modOv button')].some(x => /Planilla/.test(x.textContent)), hechos: E.F.filter(f => f.hecho).length }; });
  chk('la lista del rival: su plantel, los mismos dorsales que la planilla y su casilla guardada', lr.rival && lr.club && lr.mismos && lr.hechos === 1, lr.titulo);
  chk('y se vuelve a la planilla', lr.volver);

  console.log('\n═══ EN EL CELULAR Y EN PANTALLA DIVIDIDA ═══');
  for (const [w, h] of [[360, 760], [360, 400]]) {
    await pg.setViewportSize({ width: w, height: h });
    await pg.evaluate(() => { _dls.rival = false; _dls.solo = false; _dls.abierto = null; dlsRender(); const t = [...document.querySelectorAll('#modOv .dls-f')].find(x => x.querySelector('.dls-gr:not(.arq)')).querySelector('.dls-tap'); t.click(); });
    await pg.waitForTimeout(150);
    const o = await pg.evaluate(() => { const out = []; document.querySelectorAll('#modOv .modal *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > window.innerWidth + 1) out.push(e.className || e.tagName); }); return out.slice(0, 5); });
    chk(`a ${w}×${h} con la ficha abierta no se sale nada por el costado`, o.length === 0, o.join(' | ') || 'nada');
  }
  const alto = await pg.evaluate(() => Math.round(document.querySelector('#modOv .dls-f.abierta .dls-fi').getBoundingClientRect().height));
  chk('en pantalla dividida la ficha entra en menos de 360 px de alto', alto < 360, alto + ' px');
  const blur = await pg.evaluate(() => [...document.querySelectorAll('#modOv .dls-f,#modOv .dls-f *,#dlsFov .dls-fi,#dlsFov .dls-fi *')].filter(e => { const s = getComputedStyle(e); return (s.backdropFilter && s.backdropFilter !== 'none') || (s.webkitBackdropFilter && s.webkitBackdropFilter !== 'none'); }).map(e => e.className));
  chk('las filas (.dls-f) y la ficha no llevan backdrop-filter', blur.length === 0, blur.slice(0, 3).join(', '));
  chk('la casilla y las de copiar se tocan con el dedo', await pg.evaluate(() => { const c = document.querySelector('#modOv .dls-ck').getBoundingClientRect(), p = document.querySelector('#modOv .dls-f.abierta .dls-cp').getBoundingClientRect(); return c.width >= 30 && c.height >= 30 && p.height >= 44; }));

  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  chk('no pide nada por red', red.length === 0, red.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${ok} bien · ${fail} mal`);
  process.exit(fail ? 1 : 0);
})();
