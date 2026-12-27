// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 113: el modo Draft
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase113.js
//
// Qué blinda:
//  1. Las cartas (draft-cartas.js): 78 o más (Fase 184), de 2000 a 2026, sin tasaciones
//     prestadas (homónimos), hasta 3 versiones por jugador y suficientes por puesto.
//  2. Todo el azar del draft sale de la semilla: las ofertas, los rivales y los
//     partidos se repiten iguales y no se usa Math.random.
//  3. La química: compañeros 3, país + liga 2, nada 0; fuera de puesto rinde menos;
//     el capitán suma; el total nunca pasa de 100.
//  4. Los rivales tienen la media que pide cada ronda, temas distintos y ningún
//     jugador repetido. Dos de las cinco ofertas se conectan con un vecino.
//  5. La dificultad: armando bien se gana la copa a veces, al azar casi nunca.
//  6. La pantalla: del inicio al torneo tocando, sobrevive a recargar, la vitrina
//     cuenta, no toca G, entra en un celular, sin vidrio en las cartas y sin red.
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
  await pg.addInitScript(() => { try { if (!sessionStorage.getItem('_f113')) { localStorage.clear(); sessionStorage.setItem('_f113', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);

  console.log('\n═══ LAS CARTAS ═══');
  chk('las cartas no se cargan al abrir el juego', await pg.evaluate(() => !window.DRAFT_CARTAS));
  await pg.click('#tsDraftBtn');
  await pg.waitForFunction(() => window.DRAFT_CARTAS && document.querySelector('#drOv .dr-btn'), null, { timeout: 8000 });
  const C = await pg.evaluate(() => {
    const cs = drCartas(), por = {}, pos = {}; let malas = 0;
    cs.forEach(c => { (por[c.k] = por[c.k] || []).push(c.y); pos[c.p] = (pos[c.p] || 0) + 1; if (c.r < 78 || c.y < 2000 || c.y > 2026) malas++; });
    const vers = Object.values(por), sep = vers.every(v => v.length <= 3 && v.every((y, i) => v.every((z, j) => i === j || Math.abs(y - z) >= 3)));
    const homon = cs.filter(c => /Brasiliense|Paysandu|Portuguesa Sao Paulo/.test(c.c) && c.r >= 88).map(c => c.n + ' ' + c.c);
    const nat = {}; ['ARQ', 'DFC', 'DFD', 'DFI', 'MCD', 'MC', 'MCO', 'MI', 'MD', 'EI', 'ED', 'DC'].forEach(sp => nat[sp] = drPool(sp).ids.length);
    const nombres = {}; cs.forEach(c => { (nombres[c.n] = nombres[c.n] || new Set()).add(+c.k.split('|')[1]); });
    const partidos = Object.values(nombres).filter(S => { const a = [...S].sort((x, y) => x - y); return a.some((v, i) => i && v - a[i - 1] <= 2); }).length;
    return { n: cs.length, partidos, malas, sep, homon, pos, nat, anios: new Set(cs.map(c => c.y)).size, messi: cs.filter(c => c.n === 'Lionel Messi').map(c => c.y + ':' + c.r) };
  });
  chk('8.500 cartas o más, todas de 78+ y de 2000-2026', C.n >= 8500 && C.malas === 0, C.n + ' cartas, ' + C.anios + ' temporadas');
  chk('el mismo jugador no se parte en dos por la edad corrida (un solo Messi)', C.partidos === 0 && C.messi.length >= 2, C.partidos + ' partidos');
  chk('hasta 3 versiones por jugador, separadas por 3 años', C.sep, 'Messi: ' + C.messi.join(' '));
  chk('sin los homónimos con la tasación prestada (Kaká del Brasiliense, Ronaldo del Paysandu)', C.homon.length === 0, C.homon.join(' | ') || 'ninguno');
  chk('cada puesto del dibujo tiene 400+ cartas naturales', Object.values(C.nat).every(n => n >= 400), JSON.stringify(C.nat));

  console.log('\n═══ EL PUESTO Y LA QUÍMICA ═══');
  const Q = await pg.evaluate(() => {
    const c = (o) => Object.assign({ n: 'X', p: 'MC', p2: '', r: 85, na: 'ARG', n2: '', c: 'Boca', l: 'Liga ARG', y: 2010, k: Math.random() + '' }, o);
    const L = {
      comp: drLazo(c({}), c({ na: 'BRA', l: 'España' })),
      verde: drLazo(c({ c: 'River' }), c({ c: 'Racing', y: 2004 })),
      amar: drLazo(c({ c: 'River' }), c({ c: 'Barcelona', l: 'España', y: 2004 })),
      club: drLazo(c({ na: 'BRA', l: 'España' }), c({ y: 2004 })),
      rojo: drLazo(c({}), c({ na: 'ITA', c: 'Inter', l: 'Italia' })),
      nat2: drLazo(c({ na: 'BRA', n2: 'ITA', c: 'A', l: 'X' }), c({ na: 'ITA', c: 'B', l: 'Y' })),
      unk: drLazo(c({ na: 'UNK', c: 'A', l: 'X' }), c({ na: 'UNK', c: 'B', l: 'Y' }))
    };
    const F = { arqCampo: drFit(c({ p: 'ARQ' }), 'DC'), campoArq: drFit(c({ p: 'DC' }), 'ARQ'), natural: drFit(c({ p: 'EI' }), 'MI'), pos2: drFit(c({ p: 'MC', p2: 'MCO' }), 'MCO'), cerca: drFit(c({ p: 'MC' }), 'MCO') };
    // un once real: el 4-3-3 lleno con argentinos de la misma liga contra mezclados
    drNuevo(99); drElegirForma(drFormas(DR)[0]);
    const S = FORMS[DR.form], cs = drCartas();
    const lleno = (pred) => { const xi = [], us = new Set(); S.forEach(s => { const x = cs.find(q => drNatural(q, s.pos) && pred(q) && !us.has(q.k)) || cs.find(q => drNatural(q, s.pos) && !us.has(q.k)); us.add(x.k); xi.push(x.i); }); return { form: DR.form, xi, cap: 0 }; };
    const tema = lleno(q => q.na === 'ESP' && q.l === 'España'), mezcla = lleno(q => q.na !== 'ESP' && q.l !== 'España' && q.r < 84);
    // el capitán se prueba en el once mezclado: en el de españoles ya tiene 10, el tope
    const iCap = drQuimica(Object.assign({}, mezcla, { cap: -1 })).jug.findIndex(q => q < 10), conCap = Object.assign({}, mezcla, { cap: iCap }), sinCap = Object.assign({}, mezcla, { cap: -1 });
    // un jugador fuera de puesto: el arquero de delantero
    const fuera = Object.assign({}, tema, { xi: tema.xi.slice() }); const iDC = S.findIndex(s => s.pos === 'DC'), iA = S.findIndex(s => s.pos === 'ARQ');
    [fuera.xi[iDC], fuera.xi[iA]] = [fuera.xi[iA], fuera.xi[iDC]];
    const qt = drQuimica(tema), qm = drQuimica(mezcla), qf = drQuimica(fuera);
    return { L, F, qt: qt.total, qm: qm.total, capSuma: drQuimica(conCap).jug[iCap] - drQuimica(sinCap).jug[iCap], qfDC: qf.jug[iDC], qtDC: qt.jug[iDC], maxT: Math.max(qt.total, qm.total) };
  });
  chk('compañeros del mismo club y año: lazo 3', Q.L.comp === 3);
  chk('mismo país y misma liga: verde (2); sólo país o sólo club: amarillo (1); nada: rojo (0)', Q.L.verde === 2 && Q.L.amar === 1 && Q.L.club === 1 && Q.L.rojo === 0, JSON.stringify(Q.L));
  chk('la segunda nacionalidad conecta; "UNK" no', Q.L.nat2 === 1 && Q.L.unk === 0);
  chk('fuera de puesto rinde menos (arquero de 9: 0,35) y MI/EI son el mismo puesto', Q.F.arqCampo === 0.35 && Q.F.campoArq === 0.35 && Q.F.natural === 1 && Q.F.pos2 >= 0.98 && Q.F.cerca < 1, JSON.stringify(Q.F));
  // La mezcla sale de las cartas que haya (regeneradas en la Fase 135): se pide la diferencia, no un número fijo
  chk('un once de españoles de LaLiga tiene más química que uno mezclado', Q.qt >= 90 && Q.qt - Q.qm >= 20, Q.qt + ' contra ' + Q.qm);
  chk('el capitán suma un punto y el arquero de delantero se queda sin química', Q.capSuma === 1 && Q.qfDC < Q.qtDC && Q.maxT <= 100, 'capitán +' + Q.capSuma + ', DC ' + Q.qtDC + '→' + Q.qfDC);

  console.log('\n═══ TODO SALE DE LA SEMILLA ═══');
  const D = await pg.evaluate(() => {
    let azar = 0; const M = Math.random; Math.random = function () { azar++; return M(); };
    const arma = (seed) => {
      DR = null; drNuevo(seed); drElegirForma(drFormas(DR)[1]); drElegirCapitan(drCapitanes(DR)[0]);
      const of = [];
      for (let s = 0; s < 11; s++) { if (DR.xi[s] != null) continue; const o = drOfertas(DR, s); of.push(o.join(',')); drElegirCarta(s, o.find(id => !drUsados(DR, s).includes(drCartas()[id].k))); }
      drAlTorneo(); const riv = DR.riv.map(r => r.nombre + ':' + r.xi.join(','));
      while (DR.paso === 'torneo') drJugar();
      return { of: of.join('|'), riv: riv.join('|'), res: JSON.stringify(DR.res), forms: DR.formOf.join(','), xi: DR.xi.join(',') };
    };
    const a = arma(1234), b = arma(1234), c = arma(98765);
    // el partido solo, con la misma semilla, también da lo mismo
    const A = drEquipo({ form: '4-3-3', xi: a.xi.split(',').map(Number), cap: 0 }), B = drEquipo(drRival(3, 5));
    const p1 = JSON.stringify(drPartido(A, B, 777, true)), p2 = JSON.stringify(drPartido(A, B, 777, true));
    Math.random = M;
    // drNuevo usa Math.random SÓLO para elegir la semilla cuando no le pasan una
    return { igual: a.of === b.of && a.riv === b.riv && a.res === b.res && a.forms === b.forms, distinto: a.of !== c.of && a.riv !== c.riv, partido: p1 === p2, azar };
  });
  chk('misma semilla: mismas formaciones, ofertas, rivales y resultados', D.igual);
  chk('otra semilla: otras ofertas y otros rivales', D.distinto);
  chk('el mismo partido con la misma semilla da lo mismo', D.partido);
  chk('ni las ofertas, ni los rivales, ni los partidos usan Math.random', D.azar === 0, D.azar + ' llamadas');

  console.log('\n═══ RIVALES Y OFERTAS ═══');
  const R = await pg.evaluate(() => {
    const out = { err: [], temas: true, repe: 0, lazo: 0, lazoTot: 0, ofRepe: 0 };
    for (let n = 0; n < 40; n++) {
      DR = null; drNuevo(5000 + n); drElegirForma(drFormas(DR)[n % 5]); drElegirCapitan(drCapitanes(DR)[n % 5]);
      // la primera oferta con vecinos en cancha: ¿cuántas se conectan?
      const cs = drCartas();
      for (let s = 0; s < 11; s++) {
        if (DR.xi[s] != null) continue;
        const o = drOfertas(DR, s); if (new Set(o.map(id => cs[id].k)).size !== o.length) out.ofRepe++;
        const vec = drLinks(DR.form).filter(l => l[0] === s || l[1] === s).map(l => l[0] === s ? l[1] : l[0]).filter(j => DR.xi[j] != null).map(j => cs[DR.xi[j]]);
        if (vec.length) { out.lazoTot++; if (o.filter(id => vec.some(v => drLazo(cs[id], v) > 0)).length >= 2) out.lazo++; }
        drElegirCarta(s, o.find(id => !drUsados(DR, s).includes(cs[id].k)));
      }
      drAlTorneo();
      if (new Set(DR.riv.map(r => r.tema)).size !== 4) out.temas = false;
      DR.riv.forEach((r, i) => { out.err.push(Math.abs(drMedia(r) - DR_RONDAS[i].obj)); if (new Set(r.xi.map(id => cs[id].k)).size !== 11) out.repe++; });
    }
    out.err.sort((a, b) => a - b); out.p90 = out.err[Math.floor(out.err.length * .9)];
    return out;
  });
  chk('cada rival está a 2 puntos o menos de la media de su ronda (9 de cada 10)', R.p90 <= 2, 'p90 ' + R.p90);
  chk('los cuatro rivales tienen temas distintos y ningún jugador repetido', R.temas && R.repe === 0);
  chk('las cinco ofertas son cinco jugadores distintos', R.ofRepe === 0);
  chk('con vecinos en la cancha, al menos dos ofertas se conectan', R.lazo >= R.lazoTot * 0.95, R.lazo + ' de ' + R.lazoTot);

  console.log('\n═══ LA DIFICULTAD ═══');
  const K = await pg.evaluate(() => {
    const cs = drCartas();
    const corre = (elige, N) => {
      let camp = 0, gan = 0;
      for (let n = 0; n < N; n++) {
        DR = null; drNuevo(20000 + n); drElegirForma(drFormas(DR)[0]);
        drElegirCapitan(drCapitanes(DR).slice().sort((a, b) => cs[b].r - cs[a].r)[0]);
        const r = drRng(31 + n);
        for (let s = 0; s < 11; s++) { if (DR.xi[s] != null) continue; const o = drOfertas(DR, s).filter(id => !drUsados(DR, s).includes(cs[id].k)); drElegirCarta(s, elige(o, s, r)); }
        drAlTorneo(); while (DR.paso === 'torneo') drJugar();
        const g = DR.res.filter(x => x.gana === 0).length; gan += g; if (g === 4) camp++;
      }
      return { camp: camp / N, gan: gan / N };
    };
    const bien = (o, s) => { let m = null, v = -1; for (const id of o) { const t = Object.assign({}, DR, { xi: DR.xi.slice() }); t.xi[s] = id; const x = drQuimica(t).total * 0.5 + cs[id].r; if (x > v) { v = x; m = id; } } return m; };
    const azar = (o, s, r) => o[Math.floor(r() * o.length)];
    const peor = (o) => o.slice().sort((a, b) => cs[a].r - cs[b].r)[0];
    return { bien: corre(bien, 150), azar: corre(azar, 150), peor: corre(peor, 100) };
  });
  chk('armando bien (media + química) se gana la copa entre el 15% y el 50% de las veces', K.bien.camp >= 0.15 && K.bien.camp <= 0.5, Math.round(K.bien.camp * 100) + '% (' + K.bien.gan.toFixed(2) + ' partidos ganados)');
  chk('al azar casi nunca (menos del 6%) y eligiendo lo peor, nunca', K.azar.camp < 0.06 && K.peor.camp === 0, Math.round(K.azar.camp * 100) + '% / ' + Math.round(K.peor.camp * 100) + '%');
  chk('armar bien gana más partidos que armar al azar', K.bien.gan > K.azar.gan + 0.8, K.bien.gan.toFixed(2) + ' contra ' + K.azar.gan.toFixed(2));

  console.log('\n═══ LA PANTALLA ═══');
  // empieza de cero (los chequeos de arriba usaron la vitrina)
  await pg.evaluate(() => { localStorage.removeItem('dt_draft_vit'); DR = null; drGuardar(); drRender(); });
  await pg.click('#drOv .dr-btn');
  chk('empezar muestra cinco formaciones', await pg.$$eval('#drOv .dr-form', e => e.length) === 5);
  await pg.click('#drOv .dr-form >> nth=2');
  chk('después, cinco capitanes de 87 o más', await pg.evaluate(() => DR.paso === 'cap' && DR.capOf.length === 5 && DR.capOf.every(id => drCartas()[id].r >= 87)));
  await pg.click('#drOv .dr-of-op .drc >> nth=0');
  chk('el capitán queda en un puesto suyo', await pg.evaluate(() => DR.paso === 'arma' && drNatural(drCartas()[DR.xi[DR.cap]], FORMS[DR.form][DR.cap].pos)));
  for (let k = 0; k < 10; k++) {
    await pg.click('#drOv .drc.vacio >> nth=0');
    await pg.waitForSelector('#drOfer .dr-of-op .drc[onclick]');
    await pg.click('#drOfer .dr-of-op .drc[onclick] >> nth=0');
  }
  chk('tocando, se llenan los once', await pg.evaluate(() => DR.xi.every(x => x != null) && !!document.querySelector('#drOv .dr-btn')));
  // recargar a mitad: el draft sigue igual
  const antes = await pg.evaluate(() => JSON.stringify(DR.xi) + DR.seed);
  await pg.waitForTimeout(1000);   // Chromium guarda el localStorage en segundo plano (ver Fase 114)
  await pg.reload({ waitUntil: 'load' }); await pg.waitForTimeout(300);
  await pg.click('#tsDraftBtn'); await pg.waitForFunction(() => document.querySelector('#drOv .dr-cancha'), null, { timeout: 8000 });
  chk('recargar la página no pierde ni re-sortea el draft', await pg.evaluate(a => JSON.stringify(DR.xi) + DR.seed === a, antes));
  // cambiar dos de lugar
  const sw = await pg.evaluate(() => { const a = DR.xi[1], c = DR.xi[2]; drTocar(1); drTocar(2); return DR.xi[1] === c && DR.xi[2] === a; });
  chk('tocar dos jugadores los cambia de lugar', sw);
  await pg.click('#drOv .dr-btn'); // al torneo
  chk('al torneo: cuatro rivales con nombre', await pg.evaluate(() => DR.paso === 'torneo' && DR.riv.length === 4 && DR.riv.every(r => r.nombre)));
  let vueltas = 0;
  while (await pg.evaluate(() => DR && DR.paso === 'torneo') && vueltas < 5) { await pg.click('#drOv .dr-btn'); vueltas++; }
  const fin = await pg.evaluate(() => ({ paso: DR.paso, gan: DR.res.filter(r => r.gana === 0).length, camp: DR.campeon, v: drVit(), marc: !!document.querySelector('#drOv .dr-marc') }));
  chk('el torneo termina (ganando los cuatro o perdiendo uno) y muestra el marcador', fin.paso === 'fin' && fin.marc && (fin.camp ? fin.gan === 4 : fin.gan < 4), fin.gan + ' ganados');
  chk('la vitrina cuenta el draft', fin.v.jug === 1 && fin.v.vic === fin.gan && fin.v.camp === (fin.camp ? 1 : 0) && fin.v.titulos.length === fin.v.camp);
  chk('no se toca la partida (G sigue sin existir)', await pg.evaluate(() => typeof G === 'undefined' || G === null));
  // celular
  await pg.setViewportSize({ width: 360, height: 760 });
  await pg.evaluate(() => { DR = null; drNuevo(31337); drElegirForma(drFormas(DR)[0]); drElegirCapitan(drCapitanes(DR)[0]); drRender(); });
  const cel = await pg.evaluate(() => { const out = []; document.querySelectorAll('#drOv *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > window.innerWidth + 1) out.push(e.className || e.tagName); }); return out.slice(0, 5); });
  chk('en un celular de 360 la cancha no se sale por el costado', cel.length === 0, cel.join(' | ') || 'nada');
  const arq = await pg.evaluate(() => { const c = document.querySelector('.dr-cancha').getBoundingClientRect(); return [...document.querySelectorAll('.dr-cancha .drc')].every(e => { const r = e.getBoundingClientRect(); return r.bottom <= c.bottom + 1 && r.top >= c.top - 1; }); });
  chk('todas las cartas entran adentro de la cancha (también la del arquero)', arq);
  const blur = await pg.evaluate(() => [...document.querySelectorAll('#drOv .drc,#drOv .dr-kpi,#drOv .dr-form')].some(e => { const s = getComputedStyle(e); return s.backdropFilter && s.backdropFilter !== 'none'; }));
  chk('las cartas no llevan vidrio (backdrop-filter)', !blur);
  await pg.evaluate(() => draftCerrar());
  chk('cerrar vuelve a la pantalla de inicio', await pg.evaluate(() => getComputedStyle(document.getElementById('drOv')).display === 'none' && getComputedStyle(document.getElementById('teamSelect')).display !== 'none'));

  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  chk('no pide nada por red', red.length === 0, red.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${ok} bien · ${fail} mal`);
  process.exit(fail ? 1 : 0);
})();
