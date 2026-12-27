// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 129: más ligas y divisiones, formatos por liga, ascensos
// en todos los países y el cupo de extranjeros avisado al empezar a negociar.
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase129.js
// ═══════════════════════════════════════════════════════════════════════
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
const X = 'file://' + path.resolve(__dirname, '..', 'extractor.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext();
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  pg.on('dialog', d => d.accept());
  await pg.goto(F, { waitUntil: 'load' }); await pg.waitForTimeout(400);
  await pg.evaluate(() => { localStorage.setItem('dt_fondo3d', '0'); });

  // ── 1) el extractor: etiquetas que el juego conoce ──
  const xp = await ctx.newPage(); const xerrs = []; xp.on('pageerror', e => xerrs.push(e.message));
  await xp.goto(X, { waitUntil: 'load' });
  const HL = await xp.evaluate(() => HIST_LIGAS.map(L => ({ lg: L.lg, n2: L.n2 || '', n3: L.n3 || '', c3: L.c3 || '' })));
  const juego = await pg.evaluate((HL) => {
    const sinNombre = [], malDiv = [];
    HL.forEach(L => {
      if (!LIGA_NOMBRE[L.lg]) sinNombre.push(L.lg);
      [[L.n2, 2], [L.n3, 3]].forEach(([e, d]) => { if (!e) return;
        if (!LIGA_NOMBRE[e]) sinNombre.push(e);
        if (!(LIGA_DIV[e] && LIGA_DIV[e].pais === L.lg && LIGA_DIV[e].div === d)) malDiv.push(e); });
    });
    return { sinNombre, malDiv };
  }, HL);
  chk('el extractor ofrece 45+ ligas', HL.length >= 45, HL.length + ' ligas');
  chk('8 países con 3ª división', HL.filter(L => L.n3).length >= 8, HL.filter(L => L.n3).map(L => L.n3).join(', '));
  chk('toda etiqueta del extractor tiene nombre en el juego', !juego.sinNombre.length, juego.sinNombre.join(', ') || 'todas');
  chk('cada 2ª y 3ª es de SU país y en SU escalón (LIGA_DIV)', !juego.malDiv.length, juego.malDiv.join(', ') || 'ok');

  // ── 2) una corrida con TM simulado: 3 categorías, grupos y el empate ──
  const XR = await xp.evaluate(async () => {
    const CLUBS = { GB1: 'P', GB2: 'C', GB3: 'L', E3G1: 'G1', E3G2: 'G2', ES1: 'E', ES2: 'S' };
    window.histClubes = async (c, y) => { const t = CLUBS[c]; if (!t) return [];
      const n = Array.from({ length: 10 }, (_, i) => ({ id: c + i, name: t + ' club ' + i }));
      if (c === 'GB3') n.push({ id: 'GB20', name: 'C club 0' });       // el mismo club en la 2ª y en la 3ª
      return n; };
    window.histPlantel = async (id, y) => ({ players: Array.from({ length: 16 }, (_, i) => ({ name: 'J' + id + '_' + i, pos: 'Centre-Back', nat: 'England', age: 25, value: 0.5 })) });
    window.rawGet = async () => ({ status: 200, body: '' });
    const des = []; window.histDescargar = (y, f, c, pl) => des.push({ y, f, pl });
    window._histBase = {};
    window.confirm = () => true; window.alert = () => {};
    histMarcar(0);
    ['Premier', 'España'].forEach(lg => { const i = HIST_LIGAS.findIndex(L => L.lg === lg); document.getElementById('hl' + i).checked = true; });
    document.getElementById('histDesde').value = 2025; document.getElementById('histHasta').value = 2025;
    ['histZip','histDTs'].forEach(i=>{document.getElementById(i).checked=false;});
    await extraerHistorico();
    const f = des[0].f, por = {}; f.forEach(r => { por[r[6]] = por[r[6]] || {}; por[r[6]][r[5]] = 1; });
    const c0 = f.filter(r => /^c club 0$/i.test(r[5])).map(r => r[6]);
    // fusión: la base vieja tiene la 2ª bajo 'Premier'; se baja SÓLO la 2ª
    window._histBase = { 2024: [
      [1, 'Viejo P', 'ARQ', 30, 'ING', 'P club 0', 'Premier', 5, 'der', 2026, 180, '', 0, 0, 0, 0, ''],
      [1, 'Viejo C', 'ARQ', 30, 'ING', 'C club 1', 'Premier', 2, 'der', 2026, 180, '', 0, 0, 0, 0, ''],
    ] };
    const fus = histFusionar(2024, [[1, 'Nuevo C', 'ARQ', 30, 'ING', 'C club 1', 'Championship', 2, 'der', 2026, 180, '', 0, 0, 0, 0, '']]);
    return { ligas: Object.keys(por).sort(), n: Object.fromEntries(Object.entries(por).map(([k, v]) => [k, Object.keys(v).length])), c0: [...new Set(c0)],
      c0n: c0.length, fusion: fus.filas.map(r => r[1] + '@' + r[6]).sort() };
  });
  chk('baja la 1ª, la 2ª y la 3ª con su etiqueta', ['Championship', 'España', 'LaLiga 2', 'League One', 'Premier', 'Primera RFEF'].every(l => XR.ligas.includes(l)), XR.ligas.join(', '));
  chk('la 3ª por grupos junta los dos (E3G1+E3G2)', XR.n['Primera RFEF'] === 20, (XR.n['Primera RFEF'] || 0) + ' clubes');
  chk('un club en la 2ª y la 3ª queda UNA vez, en la de abajo', XR.c0.join() === 'League One' && XR.c0n === 16, XR.c0.join() + ' · ' + XR.c0n + ' filas');
  chk('fusionar sólo la 2ª no duplica al club que vivía bajo el país', XR.fusion.join() === 'Nuevo C@Championship,Viejo P@Premier', XR.fusion.join(' · '));
  chk('el extractor sin errores', !xerrs.length, xerrs.join(' | '));
  await xp.close();

  // ── 3) la base de hoy: las segundas derivadas ──
  const B = await pg.evaluate(() => {
    const j = ligasJugables();
    const seg = j.filter(l => LIGA_DIV[l] && LIGA_DIV[l].div === 2);
    const pr = clubesDeLiga('Premier'), ch = clubesDeLiga('Championship');
    return { seg, pr: pr.length, ch: ch.length, cruce: ch.filter(c => pr.includes(c)).length,
      arg: clubesDeLiga('Liga ARG').length, nac: clubesDeLiga('Primera Nacional').length,
      nat: natsLocales('Championship').join(), cupo: getLeagueQuota('Serie B'), ue: esLigaUE('LaLiga 2'),
      copa: copaNacNombre('Championship'), cont: copaIntDeLiga('Championship', 1), pais: ligaPais('Série B').p,
      orden: j.indexOf('Premier') < j.indexOf('Championship') };
  });
  chk('7 segundas jugables con la base de hoy (Championship, LaLiga 2, Serie B, 2. Bundesliga, Ligue 2, Liga Portugal 2, Série B)',
    B.seg.length >= 8 && ['Championship', 'LaLiga 2', 'Serie B', '2. Bundesliga', 'Ligue 2', 'Liga Portugal 2', 'Série B'].every(l => B.seg.includes(l)), B.seg.join(', '));
  chk('la Premier sigue con 20 y la Championship son otros 24', B.pr === 20 && B.ch === 24 && B.cruce === 0, B.pr + ' / ' + B.ch + ' · en común ' + B.cruce);
  chk('la Liga ARG y la Nacional no se movieron', B.arg === 30 && B.nac === 20, B.arg + ' / ' + B.nac);
  chk('los metadatos salen del país: locales, cupo, extracomunitarios, copa, bandera',
    B.nat === 'ING,ESC,GAL,NIR,IRL' && B.cupo === 3 && B.ue && B.copa === 'FA Cup' && !B.cont && B.pais === 'Brasil', JSON.stringify(B).slice(0, 160));
  chk('en el selector la 2ª va después de su 1ª', B.orden);

  const drena = () => pg.evaluate(() => { for (let k = 0; k < 8; k++) {
    try { const d = dilemaBloqueante && dilemaBloqueante(); if (d) dilemaResolver(d.id, 0); } catch (e) { }
    try { if (prensaPend && prensaPend()) prensaResolver(0); } catch (e) { } try { closeMod(); } catch (e) { } } });
  const temporada = () => pg.evaluate(() => { let n = 0;
    const dr = () => { for (let k = 0; k < 8; k++) { try { const d = dilemaBloqueante && dilemaBloqueante(); if (d) dilemaResolver(d.id, 0); } catch (e) { }
      try { if (prensaPend && prensaPend()) prensaResolver(0); } catch (e) { } try { closeMod(); } catch (e) { } } };
    while (G.calendar.some(m => !m.played) && n < 220) { dr(); const m = G.calendar.find(x => !x.played); G.week = Math.max(G.week, m.week); G.day = 7; simMatch(true); n++; }
    dr(); return n; });
  const arranca = (lg, club) => pg.evaluate(([lg, club]) => { setLigaSel(lg);
    const id = Object.keys(TEAMS).find(k => TEAMS[k].name === club) || Object.keys(TEAMS).find(k => TEAMS[k].liga === lg);
    startGame(id); try { autoFill(); preseasonSaltear(); closeMod(); } catch (e) { } return { club: G.teamName, liga: G.miLiga }; }, [lg, club]);

  // ── 4) Liga MX: Apertura y Clausura con liguilla ──
  await arranca('Liga MX', 'América');
  const M0 = await pg.evaluate(() => ({ f: Object.keys(G.arPhases || {}), cl: G.arPhases && G.arPhases.apertura.clasif, ron: G.arPhases && G.arPhases.apertura.rondas,
    gap: G.arPhases && (G.arPhases.clausura.start - G.arPhases.apertura.last), txt: formatoTablaTxt() }));
  chk('Liga MX arma Apertura y Clausura con liguilla de 8', M0.f.join() === 'apertura,clausura' && M0.cl === 8 && M0.ron.join() === 'Cuartos,Semifinal,Final', JSON.stringify(M0).slice(0, 120));
  chk('el hueco entre torneos entra la liguilla', M0.gap >= 4, M0.gap + ' semanas');
  // forzar que el Apertura cierre con América primero
  const M1 = await pg.evaluate(() => {
    const yo = G.teamName; G.week = G.arPhases.apertura.last + 1; G.day = 1;
    G.arFix.filter(f => f.phase === 'apertura' && !f.played).forEach(f => { f.played = true; const mia = f.home === yo || f.away === yo;
      const gh = mia ? (f.home === yo ? 3 : 0) : 1, ga = mia ? (f.home === yo ? 0 : 3) : 1; f.score = gh + '-' + ga; f.result = gh > ga ? 'H' : gh === ga ? 'D' : 'A'; tallyLeague(f.home, f.away, gh, ga); });
    G.calendar.filter(m => m.phase === 'apertura').forEach(m => { m.played = true; m.result = 'W'; m.score = '3-0'; });
    arChequearFases();
    return { po: G.calendar.filter(m => /^Liga MX - Apertura/.test(m.comp)).map(m => m.comp + ' S' + m.week), pos: arTablaFase('apertura').findIndex(r => r.club === yo) + 1 };
  });
  chk('cerrado el Apertura, el primero entra a cuartos de la liguilla', M1.pos === 1 && M1.po.length === 1 && /Cuartos/.test(M1.po[0]), M1.po.join() + ' (' + M1.pos + 'º)');
  const M2 = await pg.evaluate(() => { const m = G.calendar.find(x => /Apertura Cuartos/.test(x.comp)); G.week = m.week; G.day = 7;
    const r = []; for (let k = 0; k < 3; k++) { const x = G.calendar.find(y => !y.played && /^Liga MX - Apertura/.test(y.comp)); if (!x) break;
      G.week = x.week; x.played = true; x.score = x.home === G.teamName ? '2-0' : '0-2'; x.result = 'W'; arAdvancePlayoff(x, 'W'); r.push(x.comp); }
    return { r, tro: (G.trophies || []).map(t => t.name), tit: titulosLiga() }; });
  chk('ganando la liguilla se levanta el "Apertura Liga MX" y cuenta como título de liga', M2.r.length === 3 && M2.tro.includes('Apertura Liga MX') && M2.tit >= 1, M2.r.join(' → ') + ' · ' + M2.tro.join());

  // ── 5) la Championship: temporada entera y ascenso ──
  await arranca('Championship', 'Leicester');
  const C0 = await pg.evaluate(() => ({ liga: G.miLiga, cont: G.calendar.filter(m => /Champions League|Europa League/.test(m.comp)).map(m=>m.comp).slice(0,2), obj: G.boardTarget && G.boardTarget.desc, hay: hayCopaCont() }));
  chk('la Championship no juega copa continental y el objetivo es ascender', C0.liga === 'Championship' && !C0.cont.length && !C0.hay && /ascender/.test(C0.obj || ''), JSON.stringify(C0));
  const nC = await temporada();
  const C1 = await pg.evaluate(() => ({ liga: G.calendar.filter(m => m.comp === 'EFL Championship').length, pos: myLeaguePos() }));
  chk('juega las 46 fechas', C1.liga === 46, C1.liga + ' de liga · ' + nC + ' partidos · ' + C1.pos + 'º');
  const C2 = await pg.evaluate(() => {
    const t = leagueSorted(); const yo = t.findIndex(r => r.club === G.teamName); const [me] = t.splice(yo, 1); t.unshift(me);
    const mov = catMovimientoGenerico(t.map((r, i) => ({ ...r, pos: i + 1 })));
    return { mov, pr: G.catClubs.Premier.length, ch: G.catClubs.Championship.length, yoEnPr: G.catClubs.Premier.includes(G.teamName),
      yoEnCh: G.catClubs.Championship.includes(G.teamName), cruce: G.catClubs.Premier.filter(c => G.catClubs.Championship.includes(c)).length };
  });
  chk('saliendo 1º sube a la Premier y bajan 3 de la Premier', C2.mov && C2.mov.destino === 'Premier' && C2.mov.suben.length >= 3 && C2.mov.bajan.length >= 3   /* Fase 181: ahora también se mueve la League One */, JSON.stringify(C2.mov));
  chk('las listas quedan en G.catClubs sin repetir ni perder clubes', C2.pr === 20 && C2.ch === 24 && C2.yoEnPr && !C2.yoEnCh && C2.cruce === 0, C2.pr + '/' + C2.ch);
  const C3 = await pg.evaluate(() => { G._catMov = { season: G.season, tipo: 'sube', destino: 'Premier' }; aplicarCategoria();
    G.calendar = buildCal(G.teamName, G.teamId);
    return { liga: G.miLiga, comp: (G.calendar.find(m => m.fecha) || {}).comp, cl: clubesDeLiga('Premier').includes(G.teamName), lg: G.squad.every(p => p.lg === 'Premier') }; });
  chk('al arrancar la temporada siguiente juega la Premier League', C3.liga === 'Premier' && C3.comp === 'Premier League' && C3.cl && C3.lg, JSON.stringify(C3));
  // guardar y cargar conserva las categorías
  const C4 = await pg.evaluate(() => { saveGame(); const pr = G.catClubs.Premier.slice(); G = null; loadGame();
    return { igual: JSON.stringify(G.catClubs.Premier) === JSON.stringify(pr), liga: G.miLiga, fn: (() => { let n = 0; const w = (o, d) => { if (d > 6 || !o || typeof o !== 'object') return; for (const k in o) { if (typeof o[k] === 'function') n++; else w(o[k], d + 1); } }; w(G, 0); return n; })() }; });
  chk('guardar y cargar conserva quién juega cada categoría', C4.igual && C4.liga === 'Premier');
  chk('0 funciones en G', C4.fn === 0, C4.fn + '');

  // ── 6) bajando de la Premier: la asamblea deja quedarse en la Championship ──
  const D = await pg.evaluate(() => {
    const t = leagueSorted(); const yo = t.findIndex(r => r.club === G.teamName); const [me] = t.splice(yo, 1); t.push(me);
    const mov = catMovimientoGenerico(t.map((r, i) => ({ ...r, pos: i + 1 })));
    G.boardConf = 60; G.fanMood = 60;
    G._catMov = { season: G.season, tipo: 'baja', destino: mov && mov.destino };
    return { destino: mov && mov.destino, puede: nacJugable(), dest: catDestinoBaja() };
  });
  chk('el último de la Premier baja a la Championship y la asamblea lo puede dejar', D.destino === 'Championship' && D.puede && D.dest === 'Championship', JSON.stringify(D));

  // ── 7) la MLS: temporada regular de una rueda y playoffs ──
  await arranca('MLS', 'Inter Miami');
  const U = await pg.evaluate(() => ({ f: Object.keys(G.arPhases || {}), cl: G.arPhases && G.arPhases.apertura.clasif,
    fechas: G.calendar.filter(m => m.comp === 'MLS').length, desc: cuposDescenso(), tit: tablaDaTitulo() }));
  chk('MLS: una rueda, playoffs de 8, sin descenso y la tabla no da el título', U.f.join() === 'apertura' && U.cl === 8 && U.fechas === 29 && U.desc === 0 && !U.tit, JSON.stringify(U));

  // ── 8) Boca: el formato argentino intacto ──
  await pg.evaluate(() => { startGame('boca'); try { autoFill(); preseasonSaltear(); closeMod(); } catch (e) { } });
  const A = await pg.evaluate(() => ({ zonas: !!G.arZones, f: Object.keys(G.arPhases || {}), v80: !!(G.arPhases && G.arPhases.apertura && G.arPhases.apertura.v),
    lib: G.calendar.some(m => /Libertadores|Sudamericana/.test(m.comp)), tit: tablaDaTitulo(), cat: catDestinoBaja() }));
  chk('Boca sigue con zonas, Apertura/Clausura y copa', A.zonas && A.f.join() === 'apertura,clausura' && !A.v80 && A.lib && !A.tit && A.cat === 'Primera Nacional', JSON.stringify(A));

  // ── 9) el cupo se avisa al empezar a negociar ──
  const N = await pg.evaluate(() => {
    G.budget = 300;
    while (foreignCount(G.squad) < cupoExt()) { const q = G.market.find(p => pIsForeign(p) && p.club !== G.teamName); G.market = G.market.filter(x => x !== q); q.club = G.teamName; G.squad.push(q); }
    const ext = G.market.find(p => pIsForeign(p) && !esLibre(p) && p.club !== G.teamName && isKnown(p));
    const loc = G.market.find(p => !pIsForeign(p) && !esLibre(p) && p.club !== G.teamName && isKnown(p) && p.rat < 75 && !esClasico(G.teamName, p.club) && jugadorTeAtiende(p).ok);
    G.negs = []; negStartPlayer(ext.id);
    const txt = (document.getElementById('modOv') || document.body).innerText;
    const modalCupo = /Cupo de extranjeros lleno/.test(txt) && txt.indexOf(foreignCount(G.squad) + '') >= 0 && !document.getElementById('chBox');
    closeMod(); negStartPlayer(loc.id);
    const term = !!document.getElementById('chBox') && _CH.lado === 'j'; const prima = /Al firmar pagás .* de prima/.test((document.getElementById('modOv') || document.body).innerText); closeMod();
    return { modalCupo, term, prima, negs: (G.negs || []).length, c: foreignCount(G.squad) + '/' + cupoExt() };
  });
  chk('con el cupo lleno, fichar a un extranjero avisa ANTES de negociar', N.modalCupo && N.negs === 0, N.c);
  chk('a un local se le abren los términos de siempre, con la prima de firma a la vista', N.term && N.prima);

  // ── 10) un año con un país nuevo: Escocia y su 2ª ──
  const E = await pg.evaluate(() => {
    const filas = [];
    const mk = (lg, club, k) => { for (let i = 0; i < 18; i++) filas.push([i + 1, club + ' J' + i, ['ARQ', 'DFC', 'DFD', 'DFI', 'MC', 'MCO', 'ED', 'EI', 'DC'][i % 9], 22 + i % 12, 'ESC', club, lg, 1 + k * 0.4, 'der', 2027, 180, '', 0, 0, 0, 0, '']); };
    for (let c = 0; c < 12; c++) mk('Escocia', c === 0 ? 'Celtic' : 'Esc ' + c, 12 - c);
    for (let c = 0; c < 10; c++) mk('Escocia 2', 'Esc2 ' + c, 2);
    for (let c = 0; c < 30; c++) mk('Liga ARG', 'Arg ' + c, 3);
    window.PLAYERS_DB_HIST = window.PLAYERS_DB_HIST || {}; window.PLAYERS_DB_HIST[2016] = filas;
    aplicarTemporada(2016);
    const j = ligasJugables();
    setLigaSel('Escocia'); const id = Object.keys(TEAMS).find(k => TEAMS[k].name === 'Celtic'); startGame(id); try { autoFill(); preseasonSaltear(); closeMod(); } catch (e) { }
    const r = { j: j.filter(l => /Escocia/.test(l)), flag: ligaPais('Escocia 2').f, liga: G.miLiga, comp: (G.calendar.find(m => m.fecha) || {}).comp,
      fechas: G.calendar.filter(m => m.comp === 'Scottish Premiership').length, ucl: G.calendar.some(m => /Champions|Europa/.test(m.comp)), copa: G.calendar.some(m => /Scottish Cup/.test(m.comp)),
      nat: natsLocales().join(), fed: federacion() };
    aplicarTemporada(2026);
    return r;
  });
  chk('un año con Escocia y su 2ª: las dos aparecen en el selector', E.j.join() === 'Escocia,Escocia 2', E.j.join() + ' ' + E.flag);
  chk('el Celtic juega la Scottish Premiership, 33 fechas, la copa y Europa', E.liga === 'Escocia' && E.comp === 'Scottish Premiership' && E.fechas === 33 && E.copa && E.ucl, JSON.stringify(E));
  chk('con su federación y sus locales', E.fed === 'la SPFL' && /ESC/.test(E.nat), E.fed + ' · ' + E.nat);

  chk('sin errores de página', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(`\n${ok} bien, ${fail} mal`);
  await b.close();
  process.exitCode = fail ? 1 : 0;
})();
