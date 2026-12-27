// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 114: el Mundial de selecciones
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase114.js
//
// Qué blinda:
//  1. Las 32 selecciones salen de los jugadores de ESE año: 23 convocados con
//     arqueros, ningún jugador dos veces (Messi 2022 figura en dos clubes), los
//     cupos por confederación, y la base vuelve a la de hoy al terminar.
//  2. El sorteo: 8 grupos de 4, uno de cada bombo, sin dos sudamericanos (ni
//     tres europeos) en el mismo grupo.
//  3. El torneo: 48 partidos de grupos, octavos con los dos primeros de cada
//     grupo, 63 partidos en total, siempre un campeón. Todo sale de la semilla.
//  4. Los favoritos ganan más pero no siempre; el planteo cambia los goles.
//  5. Tu selección: formación, once de los 23 y cambios sin repetir jugadores.
//  6. La pantalla: del inicio al final tocando, sobrevive a recargar, la vitrina
//     cuenta una vez, no toca G, entra en un celular y no sale a internet.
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
  await pg.addInitScript(() => { try { if (!localStorage.getItem('_f114')) { localStorage.clear(); localStorage.setItem('_f114', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);

  console.log('\n═══ LAS SELECCIONES DE CADA AÑO ═══');
  const S = await pg.evaluate(() => new Promise(res => {
    const base0 = window.PLAYERS_DB, n0 = base0.length;
    mdArmarAnio(2022, E22 => mdArmarAnio(2006, E06 => {
      const chequeo = E => {
        if (!E) return { nada: true };
        const conf = {}; E.forEach(e => conf[e.conf] = (conf[e.conf] || 0) + 1);
        const malos = E.filter(e => e.plantel.length < 16 || e.plantel.length > 23 || !e.plantel.some(p => p.p === 'ARQ') || e.plantel.some(p => p.na !== e.na)).map(e => e.na);
        const repes = E.filter(e => e.plantel.some((p, i) => e.plantel.some((q, j) => j > i && q.n === p.n && Math.abs(q.e - p.e) <= 2)) /* Adriano y Alex de Brasil 2006 son cuatro personas */).map(e => e.na);
        const once = E.filter(e => new Set(e.xi).size !== 11 || e.xi.some(j => j == null || j < 0)).map(e => e.na);
        const esta = na => E.some(e => e.na === na);
        return { n: E.length, conf, malos, repes, once, grandes: ['ARG', 'BRA', 'ESP', 'ITA', 'FRA', 'ALE', 'ING'].every(esta), orden: E.every((e, i) => !i || E[i - 1].fz >= e.fz) };
      };
      const arg06 = E06.find(e => e.na === 'ARG'), arg22 = E22.find(e => e.na === 'ARG');
      res({ c06: chequeo(E06), c22: chequeo(E22), base: window.PLAYERS_DB === base0 && window.PLAYERS_DB.length === n0,
        arg06: arg06.plantel.map(p => p.n), messi22: arg22.plantel.filter(p => p.n === 'Lionel Messi').length });
    }));
  }));
  chk('2006 y 2022: 32 selecciones, ordenadas de la más fuerte a la más floja', S.c06.n === 32 && S.c22.n === 32 && S.c06.orden && S.c22.orden);
  chk('todas con 16-23 convocados de su país, con arquero, y un once de 11 distintos', !S.c06.malos.length && !S.c22.malos.length && !S.c06.once.length && !S.c22.once.length, (S.c06.malos.concat(S.c22.malos, S.c06.once, S.c22.once).join(',') || 'todas'));
  chk('ningún jugador dos veces en una selección (Messi 2022 figura en dos clubes)', !S.c06.repes.length && !S.c22.repes.length && S.messi22 === 1, 'Messi ' + S.messi22);
  chk('están los grandes (Argentina, Brasil, España, Italia, Francia, Alemania, Inglaterra)', S.c06.grandes && S.c22.grandes);
  chk('hay selecciones de las cinco confederaciones', ['UEFA', 'CONMEBOL', 'CAF', 'AFC', 'CONCACAF'].every(c => S.c06.conf[c] && S.c22.conf[c]), JSON.stringify(S.c22.conf));
  chk('Argentina 2006 convoca a los suyos', ['Juan Román Riquelme', 'Hernán Crespo', 'Gabriel Milito', 'Javier Zanetti'].every(n => S.arg06.includes(n)));   // Tévez (12M) y Messi (15M, a los 19) quedan cerca: es lo que valían
  chk('al terminar, la base vuelve a ser la de hoy', S.base);

  console.log('\n═══ EL SORTEO Y EL TORNEO ═══');
  const T = await pg.evaluate(() => new Promise(res => mdArmarAnio(2006, E => {
    let azar = 0; const M = Math.random; Math.random = function () { azar++; return M(); };
    const corre = seed => { mdNuevo(2006, E, seed); MD.mi = 3; while (!MD.fin) mdJugar(); return MD; };
    const a = corre(77), A = JSON.parse(JSON.stringify(a)), b = corre(77), B = JSON.parse(JSON.stringify(b));
    Math.random = M;
    const g = A.grupos, okG = g.length === 8 && g.every(x => x.length === 4) && [0, 1, 2, 3].every(p => g.every(x => x.filter(t => Math.floor(t / 8) === p).length === 1));
    const conf = g.every(x => { const c = {}; x.forEach(t => c[A.eq[t].conf] = (c[A.eq[t].conf] || 0) + 1); return Object.entries(c).every(([k, v]) => v <= (k === 'UEFA' ? 2 : 1)); });
    const gp = A.part.filter(p => p.fase === 'g');
    MD = A; const pj = A.grupos.every((x, i) => mdTabla(i).every(r => r.pj === 3));
    const octavos = A.part.filter(p => p.fase === '8'), pasa = new Set(A.grupos.flatMap((x, i) => mdTabla(i).slice(0, 2).map(r => r.t)));
    const okOct = octavos.length === 8 && octavos.every(p => pasa.has(p.a) && pasa.has(p.b));
    const ko = A.part.filter(p => p.fase !== 'g').every(p => p.gana === 0 || p.gana === 1);
    return res({ okG, conf, gp: gp.length, pj, okOct, total: A.part.length, campeon: A.campeon >= 0, ko, igual: JSON.stringify(A.part) === JSON.stringify(B.part), azar });
  })));
  chk('8 grupos de 4 con un equipo de cada bombo', T.okG);
  chk('ningún grupo con dos de la misma confederación (tres europeos tampoco)', T.conf);
  chk('48 partidos de grupos y todos con 3 jugados', T.gp === 48 && T.pj);
  chk('a octavos pasan los dos primeros de cada grupo', T.okOct);
  chk('63 partidos en total y siempre hay ganador en la eliminación', T.total === 63 && T.ko && T.campeon);
  chk('la misma semilla da el mismo Mundial, sin Math.random', T.igual && T.azar === 0, T.azar + ' llamadas');

  console.log('\n═══ FAVORITOS Y PLANTEO ═══');
  const K = await pg.evaluate(() => new Promise(res => mdArmarAnio(2006, E => {
    const camp = {}; const N = 160;
    for (let k = 0; k < N; k++) { mdNuevo(2006, E, 900 + k); MD.mi = 0; while (!MD.fin) mdJugar(); camp[MD.campeon] = (camp[MD.campeon] || 0) + 1; }
    const top8 = [0, 1, 2, 3, 4, 5, 6, 7].reduce((s, i) => s + (camp[i] || 0), 0) / N, fav = (camp[0] || 0) / N, ult8 = [24, 25, 26, 27, 28, 29, 30, 31].reduce((s, i) => s + (camp[i] || 0), 0) / N;
    // el planteo: misma semilla, el ofensivo hace y recibe más
    mdNuevo(2006, E, 5); const A = mdEquipoDe(0), B = mdEquipoDe(16);
    let gOf = 0, cOf = 0, gDe = 0, cDe = 0, gEq = 0, cEq = 0;
    for (let s = 0; s < 400; s++) {
      A.ment = 'of'; let x = drPartido(A, B, s, false, MD_K); gOf += x.ga; cOf += x.gb;
      A.ment = 'de'; x = drPartido(A, B, s, false, MD_K); gDe += x.ga; cDe += x.gb;
      A.ment = 'eq'; x = drPartido(A, B, s, false, MD_K); gEq += x.ga; cEq += x.gb;
    }
    res({ top8, fav, ult8, of: [gOf, cOf], de: [gDe, cDe], eq: [gEq, cEq] });
  })));
  chk('los 8 más fuertes ganan la mayoría de los Mundiales', K.top8 >= 0.6, Math.round(K.top8 * 100) + '%');
  chk('el favorito gana a veces, pero no siempre (10-50%)', K.fav >= 0.1 && K.fav <= 0.5, Math.round(K.fav * 100) + '%');
  chk('los 8 más flojos casi nunca (menos del 8%)', K.ult8 < 0.08, Math.round(K.ult8 * 100) + '%');
  chk('el planteo ofensivo hace y recibe más goles que el defensivo', K.of[0] > K.eq[0] && K.eq[0] > K.de[0] && K.of[1] > K.eq[1] && K.eq[1] > K.de[1], 'of ' + K.of + ' · eq ' + K.eq + ' · de ' + K.de);

  console.log('\n═══ TU SELECCIÓN ═══');
  const Y = await pg.evaluate(() => new Promise(res => mdArmarAnio(2006, E => {
    mdNuevo(2006, E, 3); mdElegir(E.findIndex(e => e.na === 'ARG'));
    const e = MD.eq[MD.mi], form0 = e.form;
    mdForma('3-5-2'); const once352 = new Set(e.xi).size === 11 && e.form === '3-5-2';
    const sup = e.plantel.findIndex((p, j) => !e.xi.includes(j)), tit = e.xi[4];
    mdPoner(4, sup); const entra = e.xi[4] === sup && !e.xi.includes(tit) && new Set(e.xi).size === 11;
    const otro = e.xi[7]; mdPoner(4, otro); const cambia = e.xi[4] === otro && e.xi[7] === sup && new Set(e.xi).size === 11;
    mdMent('of'); const ment = MD.eq[MD.mi].ment === 'of';
    res({ once352, entra, cambia, ment, cap: drNatural(e.plantel[e.xi[e.cap]], 'X') !== undefined && e.cap >= 0 });
  })));
  chk('cambiar la formación arma un once de 11 distintos', Y.once352);
  chk('meter un suplente saca al titular; elegir a otro titular los cambia de lugar', Y.entra && Y.cambia);
  chk('el planteo se guarda', Y.ment);

  console.log('\n═══ LA PANTALLA ═══');
  await pg.evaluate(() => { localStorage.removeItem('dt_mundial_vit'); MD = null; mdGuardar(); });
  await pg.click('#tsMundialBtn');
  chk('los años: 2002 a 2026, cada cuatro', await pg.$$eval('#mdOv .dr-btn', e => e.map(x => x.textContent.trim()).join(',')) === '2002,2006,2010,2014,2018,2022,2026');
  await pg.click('#mdOv .dr-btn >> text=2010');
  await pg.waitForFunction(() => MD && MD.anio === 2010 && document.querySelector('#mdOv .md-pais'), null, { timeout: 15000 });
  chk('se eligen entre 32 selecciones', await pg.$$eval('#mdOv .md-pais', e => e.length) === 32);
  await pg.click('#mdOv .md-pais >> text=Argentina');
  chk('tu selección queda elegida y se ve su cancha', await pg.evaluate(() => MD.eq[MD.mi].na === 'ARG' && !!document.querySelector('#mdOv .dr-cancha')));
  await pg.click('#mdOv .dr-btn >> text=Jugar la fecha 1');
  const antes = await pg.evaluate(() => JSON.stringify(MD.part));
  // ⚠️ dos segundos antes de recargar: Chromium guarda el localStorage en segundo plano y
  // una recarga en el mismo instante pierde la última escritura (medido: 1 de cada 2).
  // Con un segundo, en la regresión de la Fase 118 (tres tests a la vez) se perdió 2 de 8.
  await pg.waitForTimeout(2000);
  const g0 = await pg.evaluate(() => (localStorage.getItem('dt_mundial') || '').length);
  await pg.reload({ waitUntil: 'load' }); await pg.waitForTimeout(300);
  const g1 = await pg.evaluate(() => (localStorage.getItem('dt_mundial') || '').length);
  console.log('    (guardado antes ' + g0 + ' · después ' + g1 + ')');
  await pg.click('#tsMundialBtn');
  await pg.waitForFunction(() => { const o = document.getElementById('mdOv'); return o && o.style.display === 'block' && o.textContent.length > 50; }, null, { timeout: 8000 });
  chk('recargar la página no pierde el Mundial', await pg.evaluate(a => MD && JSON.stringify(MD.part) === a && MD.etapa === 1, antes));
  let vueltas = 0;
  while (await pg.evaluate(() => MD && !MD.fin) && vueltas < 12) {
    const b2 = await pg.$('#mdOv .dr-btn'); if (!b2) break; await b2.click(); vueltas++;
  }
  const fin = await pg.evaluate(() => ({ fin: MD.fin, n: MD.part.length, v: mdVit(), camp: MD.campeon, mi: MD.mi, txt: document.querySelector('#mdOv').textContent }));
  chk('tocando "jugar" se llega al final con un campeón', fin.fin && fin.n === 63 && /Campeón: /.test(fin.txt), vueltas + ' toques');
  chk('la vitrina anota el Mundial una sola vez', fin.v.jug === 1 && fin.v.camp === (fin.camp === fin.mi ? 1 : 0));
  chk('no se toca la partida (G sigue sin existir)', await pg.evaluate(() => typeof G === 'undefined' || G === null));
  await pg.setViewportSize({ width: 360, height: 760 });
  await pg.evaluate(() => { MD = null; mdGuardar(); });
  await pg.evaluate(() => new Promise(r => mdArmarAnio(2014, E => { mdNuevo(2014, E, 9); mdElegir(1); mdJugar(); r(); })));
  const cel = await pg.evaluate(() => { const out = []; document.querySelectorAll('#mdOv *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > window.innerWidth + 1) out.push(e.className || e.tagName); }); return out.slice(0, 5); });
  chk('en un celular de 360 no se sale nada por el costado', cel.length === 0, cel.join(' | ') || 'nada');
  await pg.evaluate(() => mundialCerrar());
  chk('cerrar vuelve a la pantalla de inicio', await pg.evaluate(() => getComputedStyle(document.getElementById('mdOv')).display === 'none' && getComputedStyle(document.getElementById('teamSelect')).display !== 'none'));
  chk('la pantalla de inicio sigue en la temporada de hoy', await pg.evaluate(() => (_DB_SEASON || 2026) === 2026 && window.PLAYERS_DB === (_PDB_ACTUAL || window.PLAYERS_DB)));

  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  chk('no pide nada por red', red.length === 0, red.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${ok} bien · ${fail} mal`);
  process.exit(fail ? 1 : 0);
})();
