// tests/fase179.js — el extractor: nombres repetidos, cedidos, técnicos, un solo .zip; y las páginas
// de Transfermarkt desde el mismo sitio. Y en el juego: técnicos, préstamos, valores y estadísticas de
// verdad en las temporadas viejas (tools/datos-abiertos.js).
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { pathToFileURL } = require('url');
const { chromium } = require('playwright');
const R = path.resolve(__dirname, '..'), URL_ = f => 'file://' + path.join(R, f);
let ok = 0, mal = 0; const chk = (n, c, x) => { console.log(`  ${c ? '✓' : '✗'} ${n}${x !== undefined ? ' — ' + (typeof x === 'string' ? x : JSON.stringify(x)) : ''}`); c ? ok++ : mal++; };

(async () => {
  console.log('\n═══ EL MISMO CÓDIGO EN EL SITIO ═══');
  const W = fs.readFileSync(path.join(R, 'cloudflare-worker/sportdb-cache.js'), 'utf8'), C = fs.readFileSync(path.join(R, 'online/tm-fuente.mjs'), 'utf8');
  chk('la copia del Worker está al día (node tools/copiar-worker.js)', C.slice(C.indexOf('\n') + 1) === W);
  const F = (await import(pathToFileURL(path.join(R, 'netlify/functions/tm.mjs')).href)).default;
  const pg0 = await (await F(new Request('https://x/api/tm?api=ping'))).json();
  chk('/api/tm contesta y anuncia técnicos y préstamos', pg0.ok && pg0.tecnicos && pg0.prestamos);
  chk('no sirve otra cosa (ni las salas ni SportDB)', (await F(new Request('https://x/api/tm?api=sala'))).status === 400 && (await F(new Request('https://x/api/tm?api=transfermarkt&path=/x'))).status === 400);
  const fila = (id, n, na, a, b) => `<tr class="odd"><td class="hauptlink"><a title="${n}" href="/x/profil/trainer/${id}">${n}</a></td><td>${na} (54)</td><td><img title="Argentina" class="flaggenrahmen"></td><td>${a}</td><td>${b}</td><td>400 Days</td></tr>`;
  const html = '<table><tbody>' + fila(1, 'Uno Pérez', 'Jan 5, 1970', 'Jul 1, 2012', '-') + fila(2, 'Dos Gómez', 'Feb 7, 1965', 'Jan 10, 2010', 'Jun 30, 2012') + '</tbody></table> <a href="/profil/trainer/9">';
  const f0 = globalThis.fetch; globalThis.fetch = async () => new Response(html, { status: 200 });
  const T = await (await F(new Request('https://x/api/tm?api=tmdts&path=/verein/189'))).json(); globalThis.fetch = f0;
  chk('lee los técnicos con sus fechas, sin confundir el nacimiento', T.coaches.length === 2 && T.coaches[0].desde === Date.UTC(2012, 6, 1) && !T.coaches[0].hasta && T.coaches[1].hasta === Date.UTC(2012, 5, 30), T.coaches.map(c => c.name));

  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), errs = [];
  console.log('\n═══ EXTRACTOR: NOMBRES REPETIDOS ═══');
  const cx = await b.newContext({ acceptDownloads: true }), p = await cx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL_('extractor.html')); await p.waitForTimeout(300);
  const dl = p.waitForEvent('download', { timeout: 20000 });
  const r = await p.evaluate(async () => {
    window.confirm = () => true; window.alert = () => {};
    const ju = (pre, n) => Array.from({ length: n }, (_, i) => ({ id: pre + i, name: pre + ' ' + i, pos: 'Centre-Back', nat: 'Argentina', age: 20 + i, value: 1 + i }));
    const PL = { a1: ju('RacA', 16), u1: ju('RacU', 16), g1: ju('Gem', 14).concat([{ id: 'h1', name: 'Juan Díaz', pos: 'Goalkeeper', nat: 'Argentina', age: 20, value: 1, loan: 'Boca Juniors' }, { id: 'h2', name: 'Juan Díaz', pos: 'Left Winger', nat: 'Argentina', age: 31, value: 2 }]) };
    window.histClubes = async (c) => { const i = HIST_LIGAS.findIndex(L => L.lg === 'Liga ARG'), u = HIST_LIGAS.findIndex(L => L.lg === 'Uruguay');
      const v = n => document.getElementById(n).value;
      const base = p => Array.from({ length: 10 }, (_, k) => ({ id: p + 'x' + k, name: p + ' club ' + k }));
      if (c === v('hc1' + i)) return [{ id: 'a1', name: 'Racing Club' }, { id: 'g1', name: 'Gemelos' }, { id: 'g2', name: 'gemelos' }].concat(base('arg'));
      if (c === v('hc2' + i)) return [{ id: 'a1', name: 'Racing Club' }, { id: 'g1', name: 'Gemelos' }, { id: 'g2', name: 'gemelos' }].concat(base('arg'));   // ID malo: contesta la misma página
      if (c === v('hc1' + u)) return [{ id: 'u1', name: 'Racing Club' }].concat(base('uru'));
      if (c === v('hc2' + u)) return [{ id: 'u1', name: 'Racing Club' }].concat(base('uru2'));
      return []; };
    window.histPlantel = async id => ({ players: PL[id] || ju(id, 15) });
    window.rawGet = async () => ({ status: 200, body: '' }); window.apiGet = async (q, api) => api === 'tmdts' ? { coaches: [{ name: 'Nuevo ' + q, desde: Date.UTC(2025, 0, 1), hasta: 0 }, { name: 'Viejo ' + q, desde: Date.UTC(2020, 0, 1), hasta: Date.UTC(2024, 11, 30) }] } : null;
    histMarcar(0); ['Liga ARG', 'Uruguay'].forEach(l => { const i = HIST_LIGAS.findIndex(L => L.lg === l); document.getElementById('hl' + i).checked = true; if (!document.getElementById('hc2' + i).value) document.getElementById('hc2' + i).value = l + '2'; document.getElementById('hc3' + i) && (document.getElementById('hc3' + i).value = ''); ['hc1', 'hc2'].forEach(k => { const e = document.getElementById(k + i); e.value = e.value.split('|')[0].split('+')[0]; }); });
    document.getElementById('histDesde').value = 2024; document.getElementById('histHasta').value = 2025;
    await extraerHistorico();
    const run = await xdbGet('hist.run'), Y = await xdbGet(`h|${run.id}|y|2025`), Y4 = await xdbGet(`h|${run.id}|y|2024`), q = f => Y.filas.filter(f);
    return { fin: run.fin, racA: [...new Set(q(x => /^RacA/.test(x[1])).map(x => x[6]))], racU: [...new Set(q(x => /^RacU/.test(x[1])).map(x => x[6]))],
      juan: q(x => x[1] === 'Juan Díaz').length, ced: q(x => x[22]).map(x => [x[1], x[5], x[22]]), gem: [...new Set(q(x => /^gemelos/i.test(x[5])).map(x => x[5]))],
      dt5: (Y.dts.find(d => d[0] === 'Racing Club' && d[1] === 'Liga ARG') || [])[2], dt4: (Y4.dts.find(d => d[0] === 'Racing Club' && d[1] === 'Liga ARG') || [])[2], log: document.getElementById('status').textContent }; });
  chk('un ID de 2ª que devuelve los mismos clubes se saltea (antes se llevaba la liga entera)', r.racA.join() === 'Liga ARG' && /no es el de/.test(r.log), r.racA);
  chk('dos clubes con el mismo nombre en países distintos no se pisan', r.racU.length === 1 && r.racU[0] !== 'Liga ARG', r.racU);
  chk('dos jugadores que se llaman igual en el mismo club son dos', r.juan === 2);
  chk('dos clubes con el mismo nombre en la misma liga quedan separados', r.gem.length === 2, r.gem);
  chk('el cedido lleva de quién es', r.ced.length === 1 && r.ced[0][2] === 'Boca Juniors', r.ced);
  chk('el técnico es el que estaba esa temporada', /^Nuevo/.test(r.dt5) && /^Viejo/.test(r.dt4), [r.dt5, r.dt4]);
  const d = await dl, zf = await d.path(), z = fs.readFileSync(zf);
  let o = z.length - 22; const n = z.readUInt16LE(o + 10); let q = z.readUInt32LE(o + 16); const A = {};
  for (let i = 0; i < n; i++) { const m = z.readUInt16LE(q + 10), cs = z.readUInt32LE(q + 20), ln = z.readUInt16LE(q + 28), of = z.readUInt32LE(q + 42), nm = z.slice(q + 46, q + 46 + ln).toString(); const dat = z.slice(of + 30 + ln, of + 30 + ln + cs); A[nm] = (m === 8 ? zlib.inflateRawSync(dat) : dat).toString(); q += 46 + ln; }
  chk('baja UN .zip con la fecha en el nombre, con los años, el índice y los técnicos', /^temporadas-\d{8}-\d{4}\.zip$/.test(d.suggestedFilename()) && A['players-hist-2024.js'] && A['players-hist-2025.js'] && A['players-hist-index.js'] && A['dts-por-temporada.json'], [d.suggestedFilename(), Object.keys(A).length]);
  chk('el año adentro del zip se lee', (() => { const w = {}; new Function('window', A['players-hist-2025.js'])(w); return w.PLAYERS_DB_HIST[2025].length > 200; })());
  const js = await p.evaluate(() => { allPlayers = [{ name: "N'Golo X", club: 'C', league: 'Premier League', country: 'England', pos: 'Centre-Back', nat: 'France', age: 22, marketVal: 3, loan: "Nott'm Forest", apps: 20, goals: 2, assists: 1, minutos: 900 }, { name: 'Otro', club: 'C', league: 'Premier League', country: 'England', pos: 'Goalkeeper', nat: 'France', age: 22, marketVal: 3 }]; generateOutput(); return window._jsData; });
  const { deJs } = require('../tools/fusionar-base.js'), L = deJs(js);
  chk('el .js de la extracción de hoy trae el cedido y las estadísticas, y la herramienta los lee', L.length === 2 && L[0][16] === "Nott'm Forest" && L[0][7] === 2 && L[0][9] === 20 && L[1][16] === '', L[0]);
  await cx.close();

  if (fs.existsSync(path.join(R, 'datos-hist.js'))) {
    console.log('\n═══ EN EL JUEGO: LAS TEMPORADAS VIEJAS ═══');
    const c2 = await b.newContext({ viewport: { width: 1280, height: 800 } }), g = await c2.newPage(); g.on('pageerror', e => errs.push(e.message));
    await g.goto(URL_('director-tecnico.html'), { waitUntil: 'load' }); await g.waitForTimeout(500);
    const jug = async (y, lg, club) => g.evaluate(async ([y, lg, club]) => { await new Promise(k => cargarTemporada(y, k)); aplicarTemporada(y); setLigaSel(lg); const id = Object.keys(TEAMS).find(k => TEAMS[k].name === club && (!TEAMS[k].liga || TEAMS[k].liga === lg)); startGame(id); await new Promise(k => setTimeout(k, 300)); ensureDtPool(); const ve = n => { const p = G.squad.concat(G.market).find(q => q.name === n); return p && { club: p.club, de: p.loanedFrom || p.loanOrigin || null, val: p.val, rat: p.rat, st: p.statsPrev || null }; }, dt = c => (G.dtPool.find(d => d.club === c && _dtMismaLiga(d.league, lg)) || {}).name;
      return { dt: G.dt.name, tevez: ve('Carlos Tévez'), rom: ve('Juan Román Riquelme'), cas: ve('Casemiro'), dts: [dt('Man City'), dt('Everton'), dt('Barcelona'), dt('Valencia')], n: G.dtPool.length, dupl: (() => { const s = {}; G.dtPool.forEach(d => { if (d.club) s[d.club + '|' + d.league] = (s[d.club + '|' + d.league] || 0) + 1; }); return Object.values(s).filter(x => x > 1).length; })() }; }, [y, lg, club]);
    const a = await jug(2007, 'Premier', 'Man Utd'); chk('2007: Tévez está en el United a préstamo del West Ham', a.tevez && a.tevez.de === 'West Ham', a.tevez); chk('2007: los técnicos de ese año', a.dt === 'Sir Alex Ferguson' || /Ferguson/.test(a.dt), [a.dt, ...a.dts]);
    chk('nadie tiene dos técnicos', a.dupl === 0);
    const e = await jug(2014, 'España', 'Valencia'); chk('2014: el Valencia arranca con Nuno', /Nuno/.test(e.dt), e.dt); chk('2014: Casemiro en Porto, a préstamo del Real Madrid', e.cas && e.cas.club === 'Porto' && e.cas.de === 'Real Madrid', e.cas); chk('2014: con las estadísticas de la temporada anterior', e.cas && e.cas.st && e.cas.st.pj > 10, e.cas && e.cas.st);
    const s = await g.evaluate(() => { saveGame(); return localStorage.getItem('dtg_v7').length > 0; }); await g.reload({ waitUntil: 'load' }); await g.waitForTimeout(700);
    chk('al recargar una partida vieja, los datos del año ya están', s && await g.evaluate(() => !!window.DATOS_HIST && (window.PRESTAMOS[2014] || []).length > 500));
    await c2.close();
  }
  chk('0 errores de página', !errs.length, errs.slice(0, 3)); await b.close();
  console.log(`\n${mal ? '❌' : '✅'} ${ok} en verde · ${mal} en rojo`); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
