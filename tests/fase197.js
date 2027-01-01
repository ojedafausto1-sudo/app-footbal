// Fase 197: los juegos del día, el álbum y los resultados de verdad (con la fuente simulada).
//   node tests/fase197.js   (~20 s)
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const R = path.resolve(__dirname, '..'); let ok = 0, mal = 0;
const chk = (n, c, d) => { c ? ok++ : mal++; console.log(`  ${c ? '✓' : '✗'} ${n}${d !== undefined ? ' — ' + d : ''}`); };
(async () => {
  // ── la función del servidor, con internet simulada ──
  const { partidos, deSportsDB, deFootballData } = await import('file://' + R + '/netlify/functions/vivo.mjs'); const pedidos = []; const real = global.fetch, hoy = new Date().toISOString().slice(0, 10);
  global.fetch = async (u, o) => { pedidos.push([u, o]); if (/football-data/.test(u)) return { ok: true, json: async () => ({ matches: [{ id: 1, utcDate: hoy + 'T19:00:00Z', status: 'IN_PLAY', minute: 33, competition: { name: 'Premier League' }, homeTeam: { shortName: 'Arsenal' }, awayTeam: { shortName: 'Chelsea' }, score: { fullTime: { home: 1, away: 0 } } }] }) };
    if (/l=4406/.test(u)) return { ok: true, json: async () => ({ events: u.includes('d=' + hoy) ? [{ idEvent: 9, strSport: 'Soccer', strLeague: 'Argentinian Primera Division', strHomeTeam: 'Boca Juniors', strAwayTeam: 'Racing Club', intHomeScore: '2', intAwayScore: '1', strStatus: 'FT', strTimestamp: hoy + 'T20:00:00' }] : null }) }; if (/l=4328/.test(u)) return { ok: true, json: async () => ({ events: [{ idEvent: 10, strLeague: 'English Premier League', strHomeTeam: 'Arsenal', strAwayTeam: 'Chelsea', strStatus: 'NS', strTimestamp: hoy + 'T19:00:00' }] }) }; return { ok: false, status: 500 }; };
  console.log('\n═══ LOS RESULTADOS ═══');
  const P = await partidos(hoy, { FOOTBALL_DATA_KEY: 'x' });
  chk('junta las dos fuentes y no repite el mismo partido', P.part.length === 2 && P.fuentes.length === 2, P.part.map(m => `${m.l} ${m.gl}-${m.gv} ${m.v} (${m.e})`).join(' · '));
  const n0 = pedidos.length; await partidos(hoy, {}); chk('en el mismo minuto no vuelve a pedir', pedidos.length === n0);
  chk('la llave viaja sólo a su servicio', pedidos.every(([u, o]) => /football-data/.test(u) === !!(o.headers || {})['X-Auth-Token']));
  chk('entiende entretiempo, suspendido y el que terminó sin avisar', deSportsDB({ strStatus: 'HT', intHomeScore: 0, intAwayScore: 0, strTimestamp: hoy }).min === 'ET' && deSportsDB({ strStatus: 'POSTPONED' }).e === 'susp' && deSportsDB({ strStatus: '', intHomeScore: '1', intAwayScore: '1', strTimestamp: '2026-01-01T10:00:00' }).e === 'fin' && deFootballData({ status: 'PAUSED' }).min === 'ET');
  global.fetch = real;

  let vivo = () => P; const srv = http.createServer((q, s) => { const u = new URL(q.url, 'http://x'); if (u.pathname === '/api/vivo') { const o = vivo(u.searchParams.get('d')); s.writeHead(o.error ? 502 : 200, { 'content-type': 'application/json' }); return s.end(JSON.stringify(o)); } const f = path.join(R, u.pathname); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': /html$/.test(f) ? 'text/html' : /js$/.test(f) ? 'text/javascript' : /css$/.test(f) ? 'text/css' : 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0);
  const U = `http://localhost:${srv.address().port}/director-tecnico.html`, b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1200, height: 850 }, serviceWorkers: 'block' }), p = await ctx.newPage(), er = [], afuera = []; p.on('pageerror', e => er.push(e.message)); p.on('request', r => { if (!r.url().startsWith(U.replace('/director-tecnico.html', '')) && !/^(data|blob):/.test(r.url())) afuera.push(r.url()); if (/api\/vivo/.test(r.url())) afuera.vivo = (afuera.vivo || 0) + 1; });
  const abre = async t => { await p.evaluate(t => jdAbrir(t), t); await p.waitForFunction(() => window.jdAbreOv && document.querySelector('#jdOv .lo-m')); };
  await p.goto(U, { waitUntil: 'domcontentloaded' }); await p.click('#tsDiaBtn'); await p.waitForSelector('.jd-bol');

  console.log('\n═══ LA BOLETA ═══');
  chk('seis juegos con sus tres casilleros', await p.evaluate(() => document.querySelectorAll('.jd-bol tbody tr').length === 6 && document.querySelectorAll('.jd-bol td i').length === 18));
  chk('el mismo día da los mismos seis, y otro día otros', await p.evaluate(() => { const T = f => JG_K.map(k => JSON.stringify(JG_J[k].arma({ s: drH(f + '|' + k), d: jdDia(f), m: [] }))); const a = T('2027-03-04'), z = T('2027-03-04'), c = T('2027-03-05'); return a.join() === z.join() && a.every((x, i) => x !== c[i]); }));
  const rep = await p.evaluate(() => { const V = { paso: new Set(), ficha: new Set() }, n = 200; for (let d = 0; d < n; d++) for (const k in V) V[k].add(JG_J[k].arma({ s: 1, d: 20000 + d, m: [] }).r); return [V.paso.size, V.ficha.size]; });
  chk('en 200 días no se repite el jugador', rep[0] === 200 && rep[1] === 200, rep.join(' y '));
  const prob = await p.evaluate(() => { const M = { cr: 0, bo: 0, ca: 0, n: 60 }; for (let i = 0; i < M.n; i++) { const st = { s: drH('t' + i), d: 20000 + i, m: [] }, c = JG_J.cruce.arma(st), o = JG_J.bolso.arma(st), q = JG_J.caro.arma(st);
    if (c.S.length === 9 && c.S.every((j, k) => jdCumple(j, c.F[~~(k / 3)]) && jdCumple(j, c.C[k % 3]))) M.cr++; if (o.T.length === 4 && new Set(o.O).size === 16 && o.T.every((t, k) => t.j.every(j => !o.T.some((u, z) => z !== k && jdPa(B().j[j]).some(x => x.c === u.c))))) M.bo++; if (q.L.length === 11 && q.L.every((v, k) => !k || B().va[v][2] !== B().va[q.L[k - 1]][2])) M.ca++; } return M; });
  chk('el cruce siempre tiene solución, los bolsos no se prestan jugadores y los precios nunca empatan', prob.cr === 60 && prob.bo === 60 && prob.ca === 60, JSON.stringify(prob));
  const jue = await p.evaluate(() => {
    const out = {}; jdIr('paso'); let z = jdPz('paso', jdSt('paso')); const otro = jdIx().cono.find(i => i !== z.r); jdElige(otro); jdElige(otro); out.repe = jdSt('paso').m.length === 1 && !!JX.err; jdElige(z.r); out.paso = jdSt('paso').g === 1 && JG_J.paso.r(jdSt('paso')) === 2; jdElige(otro); out.cerr = jdSt('paso').m.length === 2;
    jdIr('ficha'); z = jdPz('ficha', jdSt('ficha')); const L = jdIx().cono.filter(i => i !== z.r).slice(0, 8); L.forEach(jdElige); out.ficha = jdSt('ficha').fin === 1 && !jdSt('ficha').g;
    jdIr('plantel'); z = jdPz('plantel', jdSt('plantel')); const di = t => { document.getElementById('jdQ').value = t; jdPlantel(new Event('x')); }; di('Zzyzx'); jdPista(B().pl[z.e][2][3][0]); for (const [i] of B().pl[z.e][2]) if (!jdSt('plantel').fin && !jdSt('plantel').m.includes(i)) di(jdAp(B().j[i][0]).toUpperCase()); out.plantel = jdSt('plantel').g === 1 && jdVidas('plantel', jdSt('plantel')) === 3;
    jdIr('caro'); z = jdPz('caro', jdSt('caro')); for (let i = 0; i < 5; i++) jdCaro(B().va[z.L[i + 1]][2] > B().va[z.L[i]][2] ? 1 : 0); jdCaro(B().va[z.L[6]][2] > B().va[z.L[5]][2] ? 0 : 1); out.caro = jdSt('caro').fin === 1 && JG_J.caro.r(jdSt('caro')) === 1;
    jdIr('cruce'); z = jdPz('cruce', jdSt('cruce')); for (let c = 0; c < 9; c++) { jdCel(c); const us = new Set(jdSt('cruce').m.map(x => x[1])), i = us.has(z.S[c]) ? jdIx().L.find(x => !us.has(x.i) && jdCumple(x.i, z.F[~~(c / 3)]) && jdCumple(x.i, z.C[c % 3])).i : z.S[c]; jdElige(i); } out.cruce = jdSt('cruce').g === 1;
    jdIr('bolso'); z = jdPz('bolso', jdSt('bolso')); [z.T[0].j[0], z.T[0].j[1], z.T[0].j[2], z.T[1].j[0]].forEach(jdBolso); jdBolsoVa(); out.tres = /tres que sí/.test(JX.err); JX.sel = []; z.T.forEach(t => { JX.sel = t.j.slice(); jdBolsoVa(); }); out.bolso = jdSt('bolso').g === 1;
    out.boleta = JD.cm === 1 && JD.ra === 1; out.pt = jdPunt(JD.dia[jdHoy()]); out.sh = jdCompartir(); return out; });
  chk('se ganan y se pierden los seis, y lo terminado no se toca', ['repe', 'paso', 'cerr', 'ficha', 'plantel', 'caro', 'cruce', 'tres', 'bolso'].every(k => jue[k]), Object.keys(jue).filter(k => jue[k] === false).join() || 'todo bien');
  chk('la boleta completa suma y empieza la racha', jue.boleta && jue.pt === 9, jue.pt + ' de 12');
  chk('lo que se comparte no cuenta las respuestas', /9 de 12/.test(jue.sh) && jue.sh.split('\n').length === 8 && /#juegos/.test(jue.sh), jue.sh.split('\n')[1]);
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(300); chk('al volver sigue todo, y el menú lo dice', /completa/.test(await p.textContent('#tsDiaLbl'))); await abre('hoy');
  chk('un día después sigue la racha; si te salteás uno, no', await p.evaluate(() => { const d = n => drFechaFmt(new Date(Date.now() - n * 864e5)), f = () => JG_K.forEach(k => { JD.dia[jdHoy()][k].ct = 0; }); f(); JD.uf = d(1); JD.ra = 4; JX.pr = false; jdFin('paso', JD.dia[jdHoy()].paso); const a = JD.ra; f(); JD.uf = d(2); JD.ra = 4; jdFin('paso', JD.dia[jdHoy()].paso); return a === 5 && JD.ra === 1; }));
  chk('practicar no cuenta', await p.evaluate(() => { const t = JSON.stringify(JD.tot); jdIr('caro', 1); const st = jdSt('caro', 1), z = jdPz('caro', st); jdCaro(B().va[z.L[1]][2] > B().va[z.L[0]][2] ? 0 : 1); return st.fin === 1 && JSON.stringify(JD.tot) === t; }));
  chk('un error de tipeo se perdona, otro apellido no', await p.evaluate(() => jdCasi('schelotto', 'scheloto') && jdCasi('riquelme', 'riquelne') && !jdCasi('palermo', 'palacio') && !jdCasi('gago', 'galo2x')));
  chk('buscar encuentra sin tildes', await p.evaluate(() => { jdIr('ficha', 1); document.getElementById('jdQ').value = 'ibrahimovic'; jdSug(); return /Ibrahimović/.test(document.getElementById('jdSu').textContent); }));

  console.log('\n═══ EL ÁLBUM ═══');
  const al = await p.evaluate(() => { jdTab('alb'); const g = jdGanados().reduce((s, x) => s + x[1], 0), a = jdSobres(); jdAbreSobre(); const n = JX.so.length, b = jdSobres(); while (jdSobres()) jdAbreSobre(); const ten = Object.keys(JD.al.f).length; jdAbreSobre(); const c = Object.keys(JD.al.f).length; JD.al.f = { '0.0': 7 }; jdCambia('3.3'); const d = JD.al.f['3.3'] === 1 && JD.al.f['0.0'] === 2; jdCambia('3.4'); return { g, a, b, n, sin: ten === c, d, no: !JD.al.f['3.4'], eq: new Set(jdAlb()).size, mal: jdAlb().map((i, k) => [jdCl(B().pl[i][0]), JD_AL[k][0]]).filter(x => x[0] !== x[1]).map(x => x[1]).join() }; });
  chk('los sobres salen de lo que ganaste, y sin sobres no se abre', al.g >= 8 && al.a === al.g && al.b === al.a - 1 && al.n === 5 && al.sin, al.g + ' sobres');
  chk('cinco repetidas por una que falta, y nada más', al.d && al.no); chk('veinticuatro equipos distintos, los pedidos', al.eq === 24 && !al.mal, al.mal || '');
  chk('ganar la copa del Draft da sobres', await p.evaluate(() => { const a = jdSobres(), v = drVit(); v.camp++; drVitGuardar(v); return jdSobres() === a + 2; }));

  console.log('\n═══ LA PÁGINA DE RESULTADOS ═══');
  chk('hasta acá no se pidió nada a internet', !afuera.vivo && !afuera.length, afuera.slice(0, 2).join());
  await p.evaluate(() => jdTab('res')); await p.waitForSelector('.jd-pa'); const tx = await p.textContent('.jd-re'); chk('muestra los partidos por liga, con el que se juega en vivo', /Boca Juniors/.test(tx) && /2 - 1/.test(tx) && /33'/.test(tx) && tx.indexOf('Argentinian') < tx.indexOf('Premier'));
  vivo = () => ({ error: 'caído' }); await p.evaluate(() => jdVivo(1)); await p.waitForFunction(() => /no llegó/.test(document.querySelector('.jd-re').textContent)); chk('si se cae, deja lo que había y lo dice', /Boca Juniors/.test(await p.textContent('.jd-re')));
  await p.evaluate(() => { JX.vd = 1; jdVivo(); }); await p.waitForFunction(() => /No se pudieron/.test(document.querySelector('#jdOv').textContent)); chk('sin nada para mostrar, explica qué pasó', true);
  await p.evaluate(() => jdCerrar()); const n1 = afuera.vivo; await p.evaluate(() => jdVivo(1)); await p.waitForTimeout(200); chk('cerrada no pide más', afuera.vivo === n1);

  console.log('\n═══ EN EL CELULAR ═══');
  await p.setViewportSize({ width: 360, height: 740 }); await abre('hoy');
  const an = await p.evaluate(() => { const ov = document.getElementById('jdOv'), M = []; const ver = n => { if (ov.scrollWidth > ov.clientWidth + 1) M.push(n + ' ' + ov.scrollWidth); if (/undefined|NaN|\[object/.test(ov.textContent)) M.push(n + ' texto'); ov.querySelectorAll('button').forEach(b => { const r = b.getBoundingClientRect(); if (r.width && r.height < 30 && !b.closest('.jd-bol')) M.push(n + ' botón chico ' + b.textContent.slice(0, 20)); }); }; ['hoy', 'pr', 'alb'].forEach(t => { JX.tab = t; JX.j = null; jdPinta(); ver(t); }); for (const pr of [0, 1]) JG_K.forEach(k => { jdIr(k, pr); ver(k + pr); }); return M; });
  chk('entra en 360 de ancho, sin textos rotos', !an.length, an.slice(0, 4).join(' · '));
  chk('no toca la partida', await p.evaluate(() => typeof G === 'undefined' || !G || !('jd' in G))); chk('0 errores de página', !er.length, er.slice(0, 2).join(' · '));
  await b.close(); srv.close(); console.log(`\n${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
