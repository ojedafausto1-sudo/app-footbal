// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 161: la bandeja que ordena y la portada que cuenta
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase161.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d !== undefined ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d !== undefined ? ' — ' + d : '')); } };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), err = [];
  const abre = async (modo, vp) => {
    const pg = await (await b.newContext({ viewport: vp || { width: 1280, height: 850 } })).newPage();
    pg.on('pageerror', e => err.push(e.message)); pg.on('console', m => m.type() === 'error' && !/ERR_/.test(m.text()) && err.push(m.text().slice(0, 200)));
    await pg.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); }); await pg.goto(F, { waitUntil: 'load' });
    await pg.evaluate(m => { setModo(m); startGame('boca'); document.getElementById('teamSelect').style.display = 'none'; autoFill(); closeMod(); preseasonSaltear(); closeMod(); updateUI(); }, modo); return pg;
  };
  const [P, D, M] = await Promise.all([abre('pres'), abre('dt'), abre('pres', { width: 320, height: 640 })]);

  console.log('═══ LA BANDEJA ═══');
  const a = await P.evaluate(() => { const o = {}; G.phoneMsgs = []; G.week = 10; G.budget = 50; const inf = (w, f, t) => { G.week = w; addPhoneMsg('board', f, t, '📣'); };
    inf(4, 'Prensa', 'Viejo uno'); inf(5, 'Prensa', 'Viejo dos'); inf(9, 'Prensa', 'Pasada'); inf(10, 'Prensa', 'Una'); inf(10, 'Tesorería', 'Balance'); inf(10, 'Prensa', '<b>Dos</b>');
    o.cero = bjN(true) === 0; gesEst().as = []; gesAsunto('banos'); G.sponsorOffers = []; const s = spnNueva(SPONSORS.find(x => sponsorEnRegion(x) && sponsorEnRep(x, G.rep))); G.sponsorOffers = [s]; addPhoneMsg('board', 'Gerencia de Marketing', `<b>${sponName(s)}</b> quiere hablar.`, '📣', { gotoTab: 'pat' }); hbLlega('dt', '¿Le doy minutos?', { k: 'poner', pid: G.squad[5].id }); o.tres = bjN(true);
    hbLlega('dt', 'Venimos bien.'); hbCx('dt').esp = null; o.info = bjN(true);
    openPhone(); phTab('all'); const t = document.getElementById('phScreen'); o.p = t.querySelectorAll('.bj-p').length; o.primero = t.querySelector('.bj-h').textContent; o.hs = [...t.querySelectorAll('.bj-h')].map(x => x.textContent); o.junta = [...t.querySelectorAll('.bj-r')].some(x => /Prensa/.test(x.innerText) && x.querySelector('em') && x.querySelector('em').textContent === '2');
    o.viejos = /Ver 2 de antes/.test(t.innerText); t.querySelector('.bj-v').click(); o.todos = document.querySelectorAll('.bj-m').length; o.sinV = !document.querySelector('.bj-v');
    const n = G.ges.a.estadio.n; t.querySelector('.bj-ops .ge-op').click(); o.resuelve = !G.ges.as.length && G.ges.a.estadio.n > n; o.baja = document.querySelectorAll('.bj-p').length; o.bad = document.getElementById('phoneBadge').textContent; closePhone(); return o; });
  chk('un parte no pide respuesta; un problema, una marca y una pregunta sí', a.cero && a.tres === 3, a.tres);
  chk('si el técnico sólo te cuenta algo, no cuenta como pendiente', a.info === 2, a.info);
  chk('arriba va lo que espera; el resto, por semana y por quien lo manda', a.p === 2 && a.primero === 'Esperan respuesta' && a.hs.includes('Esta semana') && a.hs.includes('La semana pasada') && a.junta, a.hs.join(' · '));
  chk('lo de hace más de tres semanas queda guardado aparte', a.viejos && a.sinV && a.todos >= 7, a.todos);
  chk('el problema se resuelve desde el mensaje, y el numerito baja', a.resuelve && a.baja === 1 && a.bad === '1', a.bad);
  const d = await D.evaluate(() => { G.phoneMsgs = []; hbLlega('pres', '¿Le traigo un central?', { k: 'pidePos', pos: 'DFC' }); const o = [bjN(true)]; addPhoneMsg('board', 'Secretaría', 'x', 'i', { gotoTab: 'ges' }); o.push(bjN(true)); openPhone(); phTab('all'); o.push(/Contestarle/.test(document.getElementById('phScreen').innerText)); hbDecir('no'); closePhone(); o.push(bjN(true)); return o; });
  chk('siendo DT, lo que espera es el presidente; contestado, se va', d.join() === '1,1,true,0', d.join());
  const r = await P.evaluate(() => { for (let i = 0; i < 90; i++) addPhoneMsg('board', 'X' + i % 9, 'm' + i, '📣'); const t = performance.now(); for (let i = 0; i < 50; i++) bjN(true); return [(performance.now() - t) / 50, G.phoneMsgs.length]; });
  chk('contarlos no cuesta nada', r[0] < 2, r[0].toFixed(3) + ' ms');

  console.log('═══ LA PORTADA ═══');
  const h = await P.evaluate(() => { const o = {}; const q = G.calendar.filter(m => !m.friendly).slice(0, 6); G.calendar.filter(m => m.friendly).forEach(m => { m.played = false; }); irTab('ov'); const e = document.getElementById('ovVenimos'); o.antes = !/Últimos partidos/.test(e.innerText) && /Lo que viene/.test(e.innerText) && /objetivo/i.test(e.innerText); ['W', 'D', 'L', 'W', 'W', 'L'].forEach((x, i) => { q[i].played = true; q[i].result = x; q[i].score = '1 - 0'; }); rVenimos(); o.n = e.querySelectorAll('.vn-W,.vn-D,.vn-L').length; o.orden = [...e.querySelectorAll('.vn-r i[class]')].map(x => x.textContent).join(''); o.t = e.innerText.slice(0, 160).replace(/\n/g, ' '); o.mal = /undefined|NaN|null/.test(e.innerText); return o; });
  chk('sin partidos muestra lo que viene y el objetivo', h.antes);
  chk('los últimos cinco, del más nuevo al más viejo, con rival y resultado', h.n === 5 && h.orden === 'PGGPE' && !h.mal, h.orden + ' ' + h.t);
  console.log('═══ ESTADÍSTICAS ═══');
  const e = await P.evaluate(() => { const o = {}; G.squad.forEach(p => { p.apps = 0; p.goals = 0; p._nTCnt = 0; p._nTAcc = 0; delete p._st; }); G.calendar.forEach(m => { m.played = false; delete m.result; delete m.score; }); _stT = 'plantel'; irTab('stats'); const E = () => document.getElementById('statsContent').innerText; o.vacio = /Todavía no se jugó/.test(E());
    const [a, b, c] = G.squad.filter(p => p.pos !== 'ARQ'), k = G.squad.find(p => p.pos === 'ARQ'); [[a, 10, 7, 65], [b, 12, 2, 90], [c, 1, 1, 9.5]].forEach(([p, ap, g, n]) => { p.apps = ap; p.goals = g; p._nTCnt = ap; p._nTAcc = n; }); k.apps = 4; k._nTCnt = 4; k._nTAcc = 26; k._yelMatch = true; k._redMatch = false; stSuma(k, 0); stSuma(k, 2); k._yelMatch = false; o.st = k._st.a === 2 && k._st.v === 1; G.season++; o.nueva = _stDe(k).a === 0; G.season--;
    _stO = 'nota'; _stB = -1; rStats(); const N = () => [...document.querySelectorAll('.st-t tbody tr .c-nom b')].map(x => x.textContent); o.nota = N()[0] === c.name; o.top = [...document.querySelectorAll('.st-top button')].map(x => x.innerText.replace(/\n/g, ' ')); o.minimo = o.top.some(x => /Mejor nota/.test(x) && x.includes(b.name)); document.querySelector('.st-t th.c-gol button').click(); o.gol = N()[0] === a.name; document.querySelector('.st-t th.c-gol button').click(); o.inv = N().slice(-1)[0] === a.name;
    const q = G.calendar.filter(m => !m.friendly && !m.neutral).slice(0, 6), pon = (m, gf, gc) => { m.played = true; const L = m.home === G.teamName; m.score = L ? `${gf} - ${gc}` : `${gc} - ${gf}`; m.result = gf > gc ? 'W' : gf === gc ? 'D' : 'L'; }; [[5, 0], [1, 0], [0, 3], [2, 2], [1, 0], [0, 0]].forEach((x, i) => pon(q[i], ...x)); _stT = 'partidos'; rStats(); o.t = E(); const S = _stOf().map(_stG); o.suma = S.reduce((a, x) => a + x[0], 0) === 9 && S.reduce((a, x) => a + x[1], 0) === 5; o.lineas = /La mejor victoria/.test(o.t) && /5-0|0-5/.test(o.t) && /Triunfos seguidos\s*2/.test(o.t) && /Vallas invictas\s*4/.test(o.t); o.mal = /undefined|NaN/.test(o.t);
    G.history = [{ season: 2025, pos: 3, clubs: 30, w: 15, d: 5, l: 10, pts: 50, myTopScorer: 'Uno', figura: 'Dos' }]; _stT = 'historia'; rStats(); o.hist = /3º de 30/.test(E()) && /15-5-10/.test(E()); G.history = []; rStats(); o.sinHist = /empieza ahora/.test(E()); _stT = 'plantel'; delete o.t; return o; });
  chk('sin partidos lo dice, y las tarjetas y vallas se cuentan por temporada', e.vacio && e.st && e.nueva);
  chk('la planilla se ordena tocando la columna, para los dos lados', e.nota && e.gol && e.inv);
  chk('la mejor nota pide un mínimo de partidos', e.minimo, e.top.join(' | '));
  chk('los partidos: competencias, local y visitante, rachas y goleadas, con los números bien', e.suma && e.lineas && !e.mal, JSON.stringify(e));
  chk('la historia, con y sin temporadas cerradas', e.hist && e.sinHist);
  console.log('═══ PRESIDENCIA ═══');
  const pr = await P.evaluate(() => { const o = {}; G.week = 12; G.log = []; for (let i = 1; i <= 12; i++) lg('🏛️', 'Aviso ' + i); G.cd = null; G.cdSesion = null; G._cdUlt = 0; irTab('pres'); const V = () => [...document.querySelectorAll('#tab-pres .pr-g')].filter(x => x.offsetHeight).map(x => x.dataset.g).join(); const dos = {};
    ['cargo', 'comi', 'plata', 'club'].forEach(g => { presIr(g); const e = document.querySelector(`#tab-pres .pr-g[data-g=${g}]`); dos[g] = [V() === g, e.innerText.length > 120, [...e.children].filter(x => x.offsetHeight && !x.innerText.trim()).length]; }); o.g = Object.values(dos).every(x => x[0] && x[1] && !x[2]); o.dos = JSON.stringify(dos);
    presIr('cargo'); const L = [...document.querySelectorAll('#presBoardMsgs .pr-lg span')].map(x => x.textContent); o.ult = L[0] === 'Aviso 12' && L.length === 8;
    G.history = [2024, 2025, 2026].map((x, i) => ({ season: x, budget: 10 + i * 9, pos: 3 })); presIr('plata'); const c = document.getElementById('presFinChart'), D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < D.length; i += 4) if (D[i]) n++; o.curva = n > 500; o.px = n; G.history = []; o.soc = /título suma 4%/.test(document.getElementById('presSocios').textContent);
    cdSesionAbrirTest(); return o;
    function cdSesionAbrirTest() { G.week = 12; for (let w = 12; w < 40 && !cdPendiente(); w++) { G.week = w; weeklyCD(); } o.ses = !!cdPendiente(); irTab('ov'); _presG = 'club'; openPhone(); phTab('all'); const b = [...document.querySelectorAll('#phScreen button')].find(x => /Ir a la sesión/.test(x.textContent)); o.boton = !!b; if (b) b.click(); o.llega = V() === 'comi' && /Tu propuesta/.test(document.getElementById('presCdBox').innerText); closePhone(); } });
  chk('cuatro secciones, cada una con lo suyo y ningún cuadro vacío', pr.g, pr.dos);
  chk('«Lo último que pasó» muestra lo último', pr.ult);
  chk('la curva del patrimonio se dibuja al abrir la sección', pr.curva, pr.px);
  chk('la tarjeta de socios dice los números de verdad', pr.soc);
  chk('el mensaje de la sesión te lleva a la Comisión', pr.ses && pr.boton && pr.llega, JSON.stringify(pr));
  const pd = await D.evaluate(() => { _presG = 'comi'; irTab('pres'); return [document.querySelectorAll('#presTabs button').length, _presG, /Relación con vos/.test(document.getElementById('presDespachoBox').innerText)]; });
  chk('siendo DT, la Comisión no aparece y primero está el presidente', pd[0] === 3 && pd[1] === 'cargo' && pd[2], pd.join());
  console.log('═══ NOTICIAS ═══');
  const nw = await P.evaluate(() => { const o = {}; G.week = 9; G.news = []; const n = (w, type, msg, ic) => G.news.push({ w: 'S' + w, type, msg, ic: ic || '📰' }); n(9, 'club', '✅ <b>Ganamos</b> 2-0', '✅'); for (let i = 0; i < 30; i++) n(9 - (i >> 3), 'transfer', '🆓 A coste cero: Fulano ' + i, '🆓'); n(5, 'rumor', '📻 Radio pasillo', '📰'); n(4, 'club', 'Perdimos el clásico', '❌');
    irTab('pres'); presIr('plata'); irTab('news'); _nwT = 'all'; rNewsTab(); const E = document.getElementById('newsTabContent'), T = () => [...E.querySelectorAll('.nws-item p')].map(x => x.textContent); o.tapa = E.querySelector('.nw-p p').textContent === 'Ganamos 2-0'; o.limpio = !T().some(x => /^\p{Extended_Pictographic}|^🆓/u.test(x)); o.cols = E.querySelectorAll('.nw-2 .card').length === 2; o.sem = [...E.querySelectorAll('h4')].map(x => x.textContent).join();
    newsFilter('rumor'); o.rumor = T().join() === 'Radio pasillo'; newsFilter('club'); o.club = T().length === 2; newsFilter('transfer'); o.todos = T().length === 30; o.ajeno = document.querySelectorAll('#presTabs .tab.on').length === 1; newsFilter('all'); G.news = []; rNewsTab(); o.vacio = /Llegan solas/.test(E.innerText); return o; });
  chk('la tapa: lo último de tu club grande, el resto en dos columnas y sin íconos repetidos', nw.tapa && nw.limpio && nw.cols && /Esta semana/.test(nw.sem), JSON.stringify(nw));
  chk('los filtros miran todas las noticias y no apagan las solapas de otra página', nw.rumor && nw.club && nw.todos && nw.ajeno && nw.vacio, JSON.stringify(nw));
  const cl = await P.evaluate(() => { G.news = []; const m = { home: G.teamName, away: 'River Plate', comp: ligaComp(), week: 9 }; clasicoResultado(m, 'D', 1, 1, 'Superclásico'); prensaCubrePartido(m, 'D', 1, 1, [], null); return G.news.filter(n => !/Incidentes/.test(n.msg)).map(n => n.msg); });
  chk('el clásico sale una sola vez en el diario', cl.length === 1 && /Superclásico|clásico/i.test(cl[0]), cl.join(' | '));
  const w = await M.evaluate(() => { const o = [], v = (n, el) => { if (document.documentElement.scrollWidth > 322) o.push(n + ' pág'); if (el.scrollWidth > el.clientWidth + 2) o.push(n + ' ' + el.scrollWidth + '>' + el.clientWidth); }; gesEst(); gesAsunto('recital'); addPhoneMsg('board', 'Coordinador de Inferiores y Captación', 'Un texto bastante largo para ver si se corta en el renglón de la bandeja', '📣'); irTab('ov'); v('portada', document.getElementById('ovVenimos')); openPhone(); phTab('all'); v('bandeja', document.getElementById('phScreen')); closePhone(); G.squad.forEach((p, i) => { p.apps = i; p._nTCnt = i; p._nTAcc = i * 6; }); irTab('news'); v('noticias', document.getElementById('newsTabContent')); for (const g of ['cargo', 'comi', 'plata', 'club']) { presIr(g); v('presidencia ' + g, document.getElementById('tab-pres')); } for (const t of ['plantel', 'historia']) { _stT = t; irTab('stats'); v('estadísticas ' + t, document.getElementById('statsContent')); } return o; });
  chk('a 320 px nada se sale', !w.length, w.join(' | '));
  const sv = await P.evaluate(() => { let n = 0; const s = new Set(); (function r(x) { if (!x || typeof x !== 'object' || s.has(x)) return; s.add(x); Object.values(x).forEach(y => typeof y === 'function' ? n++ : r(y)); })(G); saveGame(); loadGame(); irTab('ov'); openPhone(); closePhone(); return n; });
  chk('0 funciones en G, y guarda y carga', sv === 0);
  chk('0 errores de página', !err.length, err.slice(0, 4).join(' | '));
  await b.close(); console.log(`\n${fail ? '❌' : '✅'} ${ok} en verde · ${fail} en rojo`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.stack); process.exit(1); });
