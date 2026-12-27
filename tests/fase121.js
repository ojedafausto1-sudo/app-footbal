// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 121: más modos del Draft
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase121.js
//
// Qué blinda:
//  1. El draft del día: la misma semilla para todos ese día (formaciones,
//     ofertas, rivales y partidos), una sola vez, descartarlo cuenta, la racha,
//     el texto para compartir y que el equipo sirve para desafiar con código.
//  2. El temático: los temas que se ofrecen tienen jugadores en todos los
//     puestos, todas las ofertas y los capitanes son del tema, los rivales se
//     ajustan a la fuerza del tema (para los dos lados) y la copa no se regala
//     ni se vuelve imposible.
//  3. La escalera: rivales cada vez más fuertes, el sobre de refuerzo (tres
//     cartas que no tenés, una para tu puesto más flojo), reemplazar o seguir
//     igual, perder termina y queda el récord.
//  4. El duelo de a dos: el dibujo y los capitanes por turnos, las mismas cinco
//     cartas para los dos, lo que se lleva uno no lo tiene el otro, el que elige
//     primero se alterna, el planteo a escondidas y la serie al mejor de tres.
//  5. Todo sale de la semilla (0 Math.random), no toca G, no sale a la red,
//     entra en un celular y las filas nuevas no llevan vidrio.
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
  pg.on('dialog', d => d.accept());
  const red = []; pg.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) red.push(u); });
  await pg.addInitScript(() => { try { if (!sessionStorage.getItem('_f121')) { localStorage.clear(); sessionStorage.setItem('_f121', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);
  await pg.click('#tsDraftBtn');
  await pg.waitForFunction(() => window.DRAFT_CARTAS && document.querySelector('#drOv .dr-btn'), null, { timeout: 8000 });

  // un bot que arma bien (media + química, como el de la Fase 113)
  await pg.evaluate(() => {
    window._bien = (st, s, o) => { const cs = drCartas(); let m = null, v = -1e9; for (const id of o) { const t = Object.assign({}, st, { xi: st.xi.slice() }); t.xi[s] = id; const x = drQuimica(t).total * 0.5 + cs[id].r - (1 - drFit(cs[id], FORMS[st.form][s].pos)) * 55; if (x > v) { v = x; m = id; } } return m; };
    window._arma = (seed, o, fi) => {
      const cs = drCartas(); DR = null; drNuevo(seed, o); drElegirForma(drFormas(DR)[fi || 0]);
      drElegirCapitan(drCapitanes(DR).slice().sort((a, b) => cs[b].r - cs[a].r)[0]);
      for (let s = 0; s < 11; s++) { if (DR.xi[s] != null) continue; const of = drOfertas(DR, s).filter(id => !drUsados(DR, s).includes(cs[id].k)); drElegirCarta(s, _bien(DR, s, of)); }
    };
  });

  console.log('\n═══ LA PANTALLA DEL DRAFT ═══');
  const P = await pg.evaluate(() => ({ modos: [...document.querySelectorAll('#drOv .dr-modo b')].map(e => e.textContent), primero: document.querySelector('#drOv .dr-btn').textContent }));
  chk('cuatro modos nuevos: del día, temático, escalera y duelo', P.modos.join('|') === 'Draft del día|Draft temático|La escalera|Duelo de a dos', P.modos.join(', '));
  chk('el botón principal sigue siendo empezar un draft (Fases 113 y 117)', /Empezar un draft/.test(P.primero));

  console.log('\n═══ EL DRAFT DEL DÍA ═══');
  const D = await pg.evaluate(() => {
    let azar = 0; const M = Math.random; Math.random = function () { azar++; return M(); };
    const f = '2026-11-30', otro = '2026-12-01', cs = drCartas();
    const corre = (fecha) => { _arma(drDiaSeed(fecha), { modo: 'dia', fecha }); const of = Object.keys(DR.of).sort().map(k => DR.of[k].join(',')).join('|'); drAlTorneo();
      const riv = DR.riv.map(r => r.nombre + ':' + r.xi.join(',')).join('|'); while (DR.paso === 'torneo') drJugar(); return { forms: DR.formOf.join(','), caps: DR.capOf.join(','), of, riv, res: JSON.stringify(DR.res), xi: DR.xi.join(',') }; };
    localStorage.removeItem('dt_draft_dia');
    const a = corre(f); localStorage.removeItem('dt_draft_dia');
    const b = corre(f); const H = drDiaHist()[f];
    const c = corre(otro);
    Math.random = M;
    const out = { igual: JSON.stringify(a) === JSON.stringify(b), distinto: a.forms + a.of !== c.forms + c.of, azar, anotado: !!H && H.res.length >= 1 && H.gan === b.res.split('"gana":0').length - 1,
      semilla: drDiaSeed(f) === drDiaSeed(f) && drDiaSeed(f) !== drDiaSeed(otro) };
    // una sola vez: el segundo intento del mismo día no arranca otro draft, abre el resultado
    localStorage.removeItem('dt_draft_dia');
    const hoy = drFechaHoy(); _arma(drDiaSeed(hoy), { modo: 'dia', fecha: hoy }); drAlTorneo(); while (DR.paso === 'torneo') drJugar();
    const resHoy = drDiaHist()[hoy];
    DR = null; drRender(); drDiaEmpezar();
    out.unaVez = DR === null && /Ya lo jugaste/.test((document.getElementById('drOfer') || {}).textContent || '');
    drCerrarOfer();
    out.texto = drDiaTexto(hoy); out.cuadros = drDiaCuadros(resHoy.res);
    // el primero cuenta: anotar de nuevo no lo pisa
    drDiaAnotar(hoy, { gan: 4, camp: true, res: [1, 1, 1, 1], media: 99, quim: 99 }); out.noPisa = drDiaHist()[hoy].media !== 99;
    // el equipo del día sirve para desafiar con código (es un draft común con otra semilla)
    const e = drEqs().find(x => x.seed === drDiaSeed(hoy)); out.codigo = !!e && !drLeerCodigo(drCodigo(e)).err;
    // la racha: ayer y anteayer jugados, hoy también → 3; un día descartado la corta
    const H2 = drDiaHist(), d = new Date(); d.setDate(d.getDate() - 1); H2[drFechaFmt(d)] = { gan: 1, res: [1, 0] }; d.setDate(d.getDate() - 1); H2[drFechaFmt(d)] = { gan: 0, res: [0] };
    d.setDate(d.getDate() - 1); H2[drFechaFmt(d)] = { gan: 0, res: [], aband: true }; d.setDate(d.getDate() - 1); H2[drFechaFmt(d)] = { gan: 2, res: [1, 1, 0] };
    localStorage.setItem('dt_draft_dia', JSON.stringify(H2)); out.racha = drDiaRacha();
    delete H2[hoy]; localStorage.setItem('dt_draft_dia', JSON.stringify(H2)); out.rachaSinHoy = drDiaRacha();
    // descartarlo a medias cuenta como jugado
    localStorage.removeItem('dt_draft_dia'); DR = null; drDiaEmpezar(); drElegirForma(drFormas(DR)[0]); drAbandonar();
    out.descartado = DR === null && drDiaHist()[hoy] && drDiaHist()[hoy].aband === true; drDiaEmpezar(); out.descartadoNoVuelve = DR === null; drCerrarOfer();
    return out;
  });
  chk('la semilla sale de la fecha: mismo día igual, otro día distinta', D.semilla);
  chk('el mismo día: mismas formaciones, capitanes, ofertas, rivales y resultados', D.igual);
  chk('otro día, otro draft', D.distinto);
  chk('nada usa Math.random', D.azar === 0, D.azar + ' llamadas');
  chk('el resultado queda anotado por fecha', D.anotado);
  chk('una sola vez por día: tocar de nuevo muestra el resultado, no arranca otro', D.unaVez);
  chk('anotar otra vez el mismo día no pisa el primero', D.noPisa);
  chk('el texto para compartir trae la fecha, los cuadritos y cuántos ganó', /Draft del día/.test(D.texto) && D.texto.includes(D.cuadros) && /de 4/.test(D.texto) && /^[🟩🟥⬛]+$/u.test(D.cuadros) && [...D.cuadros].length === 4, D.texto.replace(/\n/g, ' / '));
  chk('el equipo del día sirve para desafiar a un amigo con el código', D.codigo);
  chk('la racha cuenta días seguidos, un descartado la corta, y si hoy falta sigue desde ayer', D.racha === 3 && D.rachaSinHoy === 2, D.racha + ' / ' + D.rachaSinHoy);
  chk('descartarlo a medias cuenta como jugado y no se puede volver a empezar', D.descartado && D.descartadoNoVuelve);

  console.log('\n═══ EL DRAFT TEMÁTICO ═══');
  const T = await pg.evaluate(() => {
    const L = drTemasDraft(), cs = drCartas(), POS = Object.keys(DR_FIT);
    const out = { n: L.length, grupos: [...new Set(L.map(t => t.g))].join(','), malos: [], fuera: 0, ofTot: 0, cerca: 0, capFuera: 0, rivErr: [], eqs: 0 };
    for (const t of L) for (const sp of POS) { const u = new Set(drTemaLista(t).filter(c => drFit(c, sp) >= 0.88).map(c => c.k)); if (u.size < DR_TEMA_MIN) out.malos.push(t.nombre + ':' + sp); }
    let azar = 0; const M = Math.random; Math.random = function () { azar++; return M(); };
    const eqs0 = drEqs().length;
    ['Argentina', 'Liga Profesional', 'Barcelona', 'Los 2000', 'México', 'Atalanta', 'Real Madrid', 'Suiza'].forEach((nom, k) => {
      const tm = L.find(t => t.nombre === nom); if (!tm) { out.malos.push('falta ' + nom); return; }
      for (let r = 0; r < 3; r++) {
        _arma(900 + k * 10 + r, { modo: 'tema', tema: tm }, r);
        DR.capOf.forEach(id => { if (!drEnTema(cs[id], tm)) out.capFuera++; });
        Object.keys(DR.of).forEach(kk => { const s = +kk.slice(1); DR.of[kk].forEach(id => { out.ofTot++; if (!drEnTema(cs[id], tm)) out.fuera++; const f = drFit(cs[id], FORMS[DR.form][s].pos); if (f < 0.88) out.fuera++; else if (f < 0.98) out.cerca++; }); });
        drAlTorneo(); const aj = drTemaAjuste(tm); DR.riv.forEach((R, i) => out.rivErr.push(Math.abs(drMedia(R) - (DR_RONDAS[i].obj + aj))));
      }
    });
    out.eqs = drEqs().length - eqs0;
    const a1 = (() => { _arma(4321, { modo: 'tema', tema: L[0] }); drAlTorneo(); while (DR.paso === 'torneo') drJugar(); return JSON.stringify([DR.of, DR.res]); })();
    const a2 = (() => { _arma(4321, { modo: 'tema', tema: L[0] }); drAlTorneo(); while (DR.paso === 'torneo') drJugar(); return JSON.stringify([DR.of, DR.res]); })();
    Math.random = M;
    out.det = a1 === a2; out.azar = azar;
    const aj = n => drTemaAjuste(L.find(t => t.nombre === n));
    out.aj = { barsa: aj('Barcelona'), mex: aj('México'), arg: aj('Argentina') };
    out.ajRango = L.every(t => { const x = drTemaAjuste(t); return x >= -DR_TEMA_AJ_MAX && x <= DR_TEMA_AJ_SUB; });
    out.rivErr.sort((a, b) => a - b); out.p90 = out.rivErr[Math.floor(out.rivErr.length * .9)];
    out.stats = drTemaStats();
    return out;
  });
  chk('hay temas para elegir en las cuatro familias', T.n >= 40 && T.grupos === 'Épocas,Países,Ligas,Clubes', T.n + ' temas: ' + T.grupos);
  chk('todos los temas ofrecidos tienen 6+ jugadores en cada puesto (naturales o cercanos)', T.malos.length === 0, T.malos.slice(0, 5).join(', '));
  chk('todas las ofertas son del tema y de su puesto o uno cercano (0,88+)', T.fuera === 0 && T.ofTot > 500, T.ofTot + ' ofertas, ' + T.cerca + ' de un puesto cercano');
  chk('los capitanes también son del tema', T.capFuera === 0);
  chk('los rivales se ajustan a la fuerza del tema: más con cracks, menos con un tema flojo', T.aj.barsa > 0.5 && T.aj.mex < -2 && T.ajRango, 'Barcelona ' + T.aj.barsa + ' · México ' + T.aj.mex + ' · Argentina ' + T.aj.arg);
  chk('cada rival está cerca de la media de su ronda más el ajuste (9 de cada 10 a 2,5 o menos)', T.p90 <= 2.5, 'p90 ' + T.p90);
  chk('misma semilla y mismo tema: mismo draft y mismos resultados, sin Math.random', T.det && T.azar === 0, T.azar + ' llamadas');
  chk('un equipo temático no va a "Mis equipos" (su código rearmaría un draft común)', T.eqs === 0);
  chk('la copa de cada tema queda anotada', Object.keys(T.stats).length >= 1);

  const K = await pg.evaluate(() => {
    const corre = (nom, N) => { const tm = nom ? drTemasDraft().find(t => t.nombre === nom) : null; let camp = 0;
      for (let n = 0; n < N; n++) { _arma(20000 + n, tm ? { modo: 'tema', tema: tm } : null); drAlTorneo(); while (DR.paso === 'torneo') drJugar(); if (DR.res.filter(x => x.gana === 0).length === 4) camp++; }
      return Math.round(camp / N * 100); };
    const r = { comun: corre(null, 80), barsa: corre('Barcelona', 80), mex: corre('México', 80) };
    localStorage.removeItem('dt_draft_vit'); localStorage.removeItem('dt_draft_temas'); return r;
  });
  chk('armando bien, ni el tema de cracks se regala ni el flojo es imposible (5%-55% de copas)', K.barsa <= 55 && K.mex >= 5 && K.comun >= 15, 'común ' + K.comun + '% · Barcelona ' + K.barsa + '% · México ' + K.mex + '% (sin ajuste eran 57% y 8%)');

  console.log('\n═══ LA ESCALERA ═══');
  const E = await pg.evaluate(() => {
    let azar = 0; const M = Math.random; Math.random = function () { azar++; return M(); };
    const cs = drCartas(), out = { obj: [], sobreMal: 0, sobres: 0, flojo: 0, bloqueo: true, mejora: 0, ups: 0 };
    localStorage.removeItem('dt_draft_esc');
    // rivales: la media sube escalón a escalón
    _arma(55, { modo: 'esc' }); drAlTorneo(); out.paso = DR.paso;
    for (let n = 0; n < 12; n++) { const R = drRival(0, drH('x' + n), [], drEscObj(n)); out.obj.push(drMedia(R)); }
    // una escalera jugada con el bot
    const corre = (seed, usa) => { _arma(seed, { modo: 'esc' }); drAlTorneo(); let g = 0;
      while (DR.paso === 'esc' && g++ < 80) {
        if (DR.esc.sobre) { const S = DR.esc.sobre; out.sobres++;
          const us = drUsados(DR, -1); if (S.ids.length !== 3 || new Set(S.ids.map(i => cs[i].k)).size !== 3 || S.ids.some(i => us.includes(cs[i].k) || cs[i].r < drEscSobreMin(S.n) - 3)) out.sobreMal++;
          const Eq = drEquipo(DR); let fl = 0; Eq.jug.forEach((j, i) => { if (drEfectiva(j) < drEfectiva(Eq.jug[fl])) fl = i; }); if (drNatural(cs[S.ids[0]], FORMS[DR.form][fl].pos)) out.flojo++;
          const n0 = DR.esc.res.length; drEscJugar(); if (DR.esc.res.length !== n0) out.bloqueo = false;   // con el sobre pendiente no se juega
          let best = null, bv = 0; if (usa) for (const id of S.ids) for (const o of drEscOpciones(id)) if (o.df > bv) { bv = o.df; best = [id, o.slot]; }
          if (best) { const f0 = drFuerzaEq(DR); drEscElegir(best[0], best[1]); out.ups++; if (drFuerzaEq(DR) > f0) out.mejora++; } else drEscSaltar();
        } else drEscJugar(); }
      return DR.esc.n; };
    const con = [], sin = [];
    for (let n = 0; n < 60; n++) { con.push(corre(40000 + n, true)); sin.push(corre(40000 + n, false)); }
    Math.random = M;
    const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)], prom = a => a.reduce((x, y) => x + y, 0) / a.length;
    Object.assign(out, { azar, medCon: med(con), medSin: med(sin), promCon: prom(con).toFixed(2), promSin: prom(sin).toFixed(2), max: Math.max(...con), maxTodo: Math.max(...con, ...sin), vit: drEscVit() });
    // el detalle: reemplazar saca al que estaba; seguir igual no cambia nada
    _arma(777, { modo: 'esc' }); drAlTorneo(); let g = 0;
    while (!(DR.paso === 'esc' && DR.esc.sobre) && g++ < 30) { if (DR.paso !== 'esc') { _arma(778 + g, { modo: 'esc' }); drAlTorneo(); } else drEscJugar(); }
    const S = DR.esc.sobre, id = S.ids[0], o = drEscOpciones(id)[0], sale = DR.xi[o.slot];
    drEscElegir(id, o.slot); out.reemplazo = DR.xi[o.slot] === id && !DR.xi.includes(sale) && DR.esc.ups.length === 1 && !DR.esc.sobre;
    while (!(DR.paso === 'esc' && DR.esc.sobre) && DR.paso === 'esc') drEscJugar();
    if (DR.paso === 'esc') { const xi0 = DR.xi.join(','); drEscSaltar(); out.salta = DR.xi.join(',') === xi0 && !DR.esc.sobre; } else out.salta = true;
    return out;
  });
  chk('se arma como un draft común y después va a la escalera', E.paso === 'esc');
  chk('los rivales son cada vez más fuertes', E.obj[11] >= E.obj[0] + 4 && E.obj.every((x, i) => i === 0 || x >= E.obj[i - 1] - 1.5), E.obj.join(' → '));
  chk('cada sobre trae tres cartas distintas que no tenés y buenas (la mínima, o lo mejor que haya del puesto)', E.sobres > 50 && E.sobreMal === 0, E.sobres + ' sobres');
  chk('la primera carta del sobre es para tu puesto más flojo', E.flojo === E.sobres, E.flojo + ' de ' + E.sobres);
  chk('con el sobre sin abrir no se juega', E.bloqueo);
  chk('el bot sólo acepta refuerzos que mejoran el equipo, y los mejoran', E.ups > 30 && E.mejora === E.ups, E.ups + ' refuerzos');
  chk('una escalera dura unos escalones: mediana entre 2 y 8, nunca infinita', E.medCon >= 2 && E.medCon <= 8 && E.max < 40, 'mediana ' + E.medCon + ' (sin sobres ' + E.medSin + '), promedio ' + E.promCon + ' contra ' + E.promSin + ', máximo ' + E.max);
  chk('usar los sobres no empeora (mismas escaleras, con y sin refuerzos)', +E.promCon >= +E.promSin - 0.3, E.promCon + ' contra ' + E.promSin);
  chk('perder termina y queda el récord', E.vit.jug >= 120 && E.vit.mejor === E.maxTodo && E.vit.runs.length > 0);
  chk('reemplazar saca al que estaba; seguir igual no cambia nada', E.reemplazo && E.salta);
  chk('la escalera tampoco usa Math.random', E.azar === 0, E.azar + ' llamadas');

  console.log('\n═══ EL DUELO DE A DOS ═══');
  const U = await pg.evaluate(() => {
    let azar = 0; const M = Math.random; Math.random = function () { azar++; return M(); };
    const cs = drCartas(), out = { primeros: [], tomada: true, soloUno: 0 };
    const juega = (seed) => {
      DU = null; duNuevo('Fausto', 'Nico', seed);
      const f0 = DU.paso === 'form' && DU.formOf.length === 5;
      duForma(DU.formOf[1]); const cap0 = DU.paso === 'cap' && DU.turno === 0 && DU.eq.every(e => e.form === DU.form);
      duCap(DU.capOf[0]); const t1 = DU.turno === 1; duCap(DU.capOf[0]); const noRepite = DU.eq[1].cap < 0;   // el mismo capitán no
      duCap(DU.capOf[1]); const arma = DU.paso === 'arma';
      while (DU.paso === 'arma') {
        const s = DU.orden[DU.r], p = DU.turno, of = duOfertas(s).slice(), us = duUsados();
        if (DU.eq[1 - p].xi[s] == null) out.primeros.push({ r: DU.r, p }); else out.soloUno++;
        const id = of.filter(i => !us.includes(cs[i].k)).sort((a, b) => cs[b].r - cs[a].r)[0];
        duElegir(id);
        if (DU.paso === 'arma' && DU.orden[DU.r] === s) {   // le toca al otro, con las mismas cartas
          if (JSON.stringify(duOfertas(s)) !== JSON.stringify(of)) out.tomada = false;
          const r0 = DU.eq[DU.turno].xi[s]; duElegir(id); if (DU.eq[DU.turno].xi[s] !== r0) out.tomada = false;   // la que se llevó el otro, no
          duElegir(duOfertas(s).filter(i => !duUsados().includes(cs[i].k))[0]);
        }
      }
      const llenos = DU.eq.every(e => e.xi.every(x => x != null)), keys = DU.eq.flatMap(e => e.xi.map(i => cs[i].k));
      // la serie: el planteo a escondidas, de a uno
      const n0 = DU.serie.length; duPlanteo('of'); const espera = DU.serie.length === n0 && DU.mpT === 1; duPlanteo('de');
      const jugo = DU.serie.length === n0 + 1 && DU.mpT === 0 && DU.serie[0].mp.join() === 'of,de';
      let g = 0; while (DU.paso === 'serie' && g++ < 5) { duPlanteo('eq'); duPlanteo('eq'); }
      const w = duGanados();
      return { f0, cap0, t1, noRepite, arma, llenos, unicas: new Set(keys).size === 22, espera, jugo, fin: DU.paso === 'fin' && Math.max(...w) === 2 && Math.min(...w) <= 1 && DU.serie.length <= 3 && DU.gana === (w[0] === 2 ? 0 : 1),
        huella: JSON.stringify([DU.eq.map(e => e.xi), DU.serie.map(x => [x.ga, x.gb, x.gana])]) };
    };
    const a = juega(4242), b = juega(4242), c = juega(9999);
    Math.random = M;
    // el que elige primero se alterna: ronda par el 2, impar el 1 (salvo que ya tenga ese puesto)
    out.alterna = out.primeros.every(x => x.p === (x.r % 2 === 0 ? 1 : 0));
    Object.assign(out, a, { igual: a.huella === b.huella, distinto: a.huella !== c.huella, azar, vit: duVit().jug });
    return out;
  });
  chk('el 2 elige el dibujo de los dos y después el 1 el primer capitán', U.f0 && U.cap0 && U.t1);
  chk('el mismo capitán no lo pueden tener los dos', U.noRepite && U.arma);
  chk('cada ronda, las mismas cinco cartas para los dos; lo que se llevó uno, el otro no', U.tomada);
  chk('el que elige primero se alterna ronda a ronda', U.alterna && U.primeros.length >= 18, U.primeros.length + ' rondas de a dos, ' + U.soloUno + ' turnos de uno solo (el puesto del capitán)');
  chk('quedan los dos equipos completos con 22 jugadores distintos', U.llenos && U.unicas);
  chk('el planteo se elige de a uno y recién con los dos se juega', U.espera && U.jugo);
  chk('la serie termina al mejor de tres', U.fin);
  chk('misma semilla y mismas elecciones: los mismos equipos y resultados; sin Math.random', U.igual && U.distinto && U.azar === 0, U.azar + ' llamadas');
  chk('los duelos quedan en la vitrina del duelo', U.vit >= 3);

  console.log('\n═══ TOCANDO, Y QUE SOBREVIVA A RECARGAR ═══');
  await pg.evaluate(() => { DU = null; duGuardar(); DR = null; drGuardar(); draftCerrar(); });
  await pg.click('#tsDueloBtn');
  await pg.waitForSelector('#duN1');
  await pg.fill('#duN1', 'Fausto'); await pg.fill('#duN2', 'Nico');
  await pg.click('#drOv .dr-btn');
  chk('el inicio abre el duelo y con los nombres arranca en el dibujo', await pg.evaluate(() => DU && DU.paso === 'form' && DU.nom.join() === 'Fausto,Nico' && document.querySelectorAll('#drOv .dr-form').length === 5));
  await pg.click('#drOv .dr-form >> nth=0');
  await pg.click('#drOv .dr-of-op .drc[onclick] >> nth=0');
  await pg.click('#drOv .dr-of-op .drc[onclick] >> nth=0');
  for (let k = 0; k < 4; k++) await pg.click('#drOv .dr-of-op .drc[onclick] >> nth=0');
  const antes = await pg.evaluate(() => ({ paso: DU.paso, r: DU.r, x: JSON.stringify(DU.eq.map(e => e.xi)) }));
  chk('tocando las filas se eligen capitanes y jugadores', antes.paso === 'arma' && antes.r >= 1, 'ronda ' + antes.r);
  await pg.waitForTimeout(2000);   // Chromium guarda el localStorage en segundo plano (Fase 114)
  await pg.reload({ waitUntil: 'load' }); await pg.waitForTimeout(400);
  await pg.click('#tsDueloBtn'); await pg.waitForFunction(() => DU && document.querySelector('#drOv .du-turno'), null, { timeout: 8000 });
  chk('recargar a mitad del duelo: sigue igual', await pg.evaluate(a => DU.paso === a.paso && DU.r === a.r && JSON.stringify(DU.eq.map(e => e.xi)) === a.x, antes));
  await pg.evaluate(() => draftCerrar());

  console.log('\n═══ EN UN CELULAR ═══');
  const cel = await ctx.newPage(); cel.on('pageerror', e => errs.push(e.message)); cel.on('dialog', d => d.accept());
  await cel.setViewportSize({ width: 360, height: 760 });
  await cel.goto(F, { waitUntil: 'load' }); await cel.waitForTimeout(400);
  await cel.click('#tsDraftBtn'); await cel.waitForFunction(() => window.DRAFT_CARTAS && document.querySelector('#drOv .dr-btn'), null, { timeout: 8000 });
  const M = await cel.evaluate(() => {
    const ow = () => { const o = document.getElementById('drOv'), d = document.getElementById('drOfer'); return Math.max(o.scrollWidth - o.clientWidth, d && d.style.display !== 'none' ? d.scrollWidth - d.clientWidth : 0); };
    const blur = sel => [...document.querySelectorAll(sel)].some(e => { const s = getComputedStyle(e); return (s.backdropFilter && s.backdropFilter !== 'none') || (s.webkitBackdropFilter && s.webkitBackdropFilter !== 'none'); });
    const out = { ow: {}, blur: [] };
    DR = null; drRender(); out.ow.modos = ow(); if (blur('.dr-modo')) out.blur.push('dr-modo');
    drTemaAbrir(); out.ow.temas = ow(); out.temasCols = getComputedStyle(document.querySelector('.dr-temas')).gridTemplateColumns.split(' ').length; if (blur('.dr-tema')) out.blur.push('dr-tema');
    _drVista = ''; const cs = drCartas(); let g = 0;
    const armaEsc = s => { DR = null; drNuevo(s, { modo: 'esc' }); drElegirForma(drFormas(DR)[0]); drElegirCapitan(drCapitanes(DR)[0]); for (let i = 0; i < 11; i++) { if (DR.xi[i] != null) continue; drElegirCarta(i, drOfertas(DR, i).find(id => !drUsados(DR, i).includes(cs[id].k))); } drAlTorneo(); };
    armaEsc(901); while (!(DR.paso === 'esc' && DR.esc.sobre) && g++ < 30) { if (DR.paso !== 'esc') armaEsc(902 + g); else drEscJugar(); }
    drRender(); out.ow.esc = ow(); drEscAbrirSobre(); out.ow.sobre = ow(); if (blur('.dr-sobre,.dr-sobre-ops .dr-btn2')) out.blur.push('dr-sobre');
    out.sobreBotones = document.querySelectorAll('#drOfer .dr-sobre-ops .dr-btn2').length; drCerrarOfer();
    dueloAbrir(); duNuevo('Uno', 'Dos', 77); duForma(DU.formOf[0]); duCap(DU.capOf[0]); duCap(DU.capOf[1]); drRender();
    out.ow.duelo = ow(); if (blur('.du-turno')) out.blur.push('du-turno');
    // la cancha del que elige va primero
    out.primera = document.querySelector('.du-eq h4').textContent.indexOf(duNom(DU.turno)) === 0;
    out.G = (typeof G === 'undefined' || G === null);
    return out;
  });
  chk('nada se sale por el costado a 360 px (modos, temas, escalera, sobre, duelo)', Object.values(M.ow).every(x => x <= 1), JSON.stringify(M.ow));
  chk('los temas van de a dos columnas en el celular', M.temasCols === 2);
  chk('el sobre muestra a quién reemplaza cada carta', M.sobreBotones >= 3);
  chk('en el duelo, la cancha del que elige va primero', M.primera);
  chk('las filas nuevas no llevan vidrio', M.blur.length === 0, M.blur.join(', '));
  chk('no toca la partida (G)', M.G);
  chk('no sale a la red', red.length === 0, red.slice(0, 3).join(' '));
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));

  await b.close();
  console.log(`\n${ok} bien · ${fail} mal`);
  process.exit(fail ? 1 : 0);
})();
