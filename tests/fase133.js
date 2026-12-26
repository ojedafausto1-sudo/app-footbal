// tests/fase133.js — el extractor sube cada año solo al repo (GitHub), con un
// GitHub simulado en memoria (refs, commits, árboles y blobs): desde acá no hay
// un token de verdad.
const path = require('path');
const { chromium } = require('playwright');
const URL = 'file://' + path.resolve(__dirname, '..', 'extractor.html');

const MOCK = () => {
  // ── GitHub en memoria ──
  const G = window.__gh = { refs: { main: 'c0' }, commits: { c0: { tree: 't0', parents: [] } }, trees: { t0: {} }, blobs: {}, n: 0, urls: [], auth: [], falla: 0, msgs: [] };
  const id = p => p + (++G.n);
  const real = window.fetch;
  window.fetch = async (url, o) => {
    url = String(url); G.urls.push(url);
    if (!url.startsWith('https://api.github.com/')) return real(url, o);
    G.auth.push((o && o.headers && o.headers.Authorization) || '');
    const met = (o && o.method) || 'GET', body = o && o.body ? JSON.parse(o.body) : null;
    const res = (st, j) => new Response(JSON.stringify(j), { status: st, headers: { 'Content-Type': 'application/json' } });
    if (G.falla) return res(G.falla, { message: 'Resource not accessible by personal access token' });
    const m = url.match(/^https:\/\/api\.github\.com\/repos\/([^/]+\/[^/]+)(.*)$/);
    if (!m || m[1] !== 'ojedafausto1-sudo/app-footbal') return res(404, { message: 'Not Found' });
    const r = m[2];
    if (r === '' && met === 'GET') return res(200, { default_branch: 'main' });
    let x;
    if ((x = r.match(/^\/git\/ref\/heads\/(.+)$/)) && met === 'GET') return G.refs[x[1]] ? res(200, { object: { sha: G.refs[x[1]] } }) : res(404, { message: 'Not Found' });
    if (r === '/git/refs' && met === 'POST') { G.refs[body.ref.replace('refs/heads/', '')] = body.sha; return res(201, {}); }
    if ((x = r.match(/^\/git\/refs\/heads\/(.+)$/)) && met === 'PATCH') { G.refs[x[1]] = body.sha; return res(200, {}); }
    if ((x = r.match(/^\/git\/commits\/(.+)$/)) && met === 'GET') return res(200, { tree: { sha: G.commits[x[1]].tree } });
    if (r === '/git/blobs') { const s = id('b'); G.blobs[s] = decodeURIComponent(escape(atob(body.content))); return res(201, { sha: s }); }
    if (r === '/git/trees') { const s = id('t'); const t = Object.assign({}, G.trees[body.base_tree]); body.tree.forEach(i => t[i.path] = i.sha); G.trees[s] = t; return res(201, { sha: s }); }
    if (r === '/git/commits' && met === 'POST') { const s = id('c'); G.commits[s] = { tree: body.tree, parents: body.parents }; G.msgs.push(body.message); return res(201, { sha: s }); }
    return res(404, { message: 'Not Found ' + r });
  };
  window.__archivo = (rama, ruta) => { const t = G.trees[G.commits[G.refs[rama]].tree]; return t[ruta] ? G.blobs[t[ruta]] : null; };
  window.__desc = [];
  window.addEventListener('DOMContentLoaded', () => { ['histZip','histDTs'].forEach(i=>{document.getElementById(i).checked=false;});
    window.histClubes = async (c, y) => Array.from({ length: 4 }, (_, i) => ({ id: c + '-' + i, name: 'club ' + c + ' ' + i }));
    window.histPlantel = async (cid, y) => ({ players: Array.from({ length: 12 }, (_, i) => ({ name: 'Jugador ' + cid + ' ' + y + ' ' + i + ' Ñúñez', pos: 'Centre-Back', nat: 'Argentina', age: 20 + i, value: 0.5 })) });
    window.rawGet = async () => ({ status: 200, body: '' });
    window.histDescargar = (y, f, c, pl) => __desc.push({ y, js: histJS(y, f, c, pl) });
    window.histIdxDescargar = () => {};
    window.confirm = () => true; window.alert = () => {};
    window.clubsDeLiga = async (lg) => Array.from({ length: 3 }, (_, i) => ({ id: lg.id + 'c' + i, name: lg.name + ' club ' + i }));
    window.apiGet = async (p, api) => api === 'tmcoach' ? { coach: { name: 'DT ' + p } } : api === 'tmapi' ? { players: [] }
      : /\/players$/.test(p) ? Array.from({ length: 5 }, (_, i) => ({ name: 'P ' + p + ' ' + i, position: 'Goalkeeper', age: 25, nationality: 'Brazil', marketValue: '€1.00m' })) : null;
  });
};
const marcar = () => { histMarcar(0); const i = HIST_LIGAS.findIndex(L => L.lg === 'Liga ARG');
  document.getElementById('hl' + i).checked = true; document.getElementById('hc2' + i).value = ''; const c3 = document.getElementById('hc3' + i); if (c3) c3.value = '';
  document.getElementById('histDesde').value = 2023; document.getElementById('histHasta').value = 2024; };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext(); await ctx.addInitScript(MOCK);
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(URL);
  const ok = {};

  const sin = await pg.evaluate(() => ({ estado: document.getElementById('ghEstado').textContent, activo: ghActivo() }));
  ok.sinToken_noSube = !sin.activo && /Sin token/.test(sin.estado);

  // token y prueba
  const p = await pg.evaluate(async () => { document.getElementById('ghToken').value = 'github_pat_PRUEBA123'; ghGuardarCampos(); await ghProbar();
    return { rama: __gh.refs['datos-extractor'], leeme: __archivo('datos-extractor', 'datos/LEEME.txt'), main: __gh.refs.main,
      log: document.getElementById('status').textContent.slice(0, 300), estado: document.getElementById('ghEstado').textContent,
      guardado: localStorage.getItem('gh_token') }; });
  ok.probar_creaLaRamaYEscribe = !!p.rama && /extractor/i.test(p.leeme || '') && p.main === 'c0' && /✅ Anda/.test(p.log);
  ok.tokenGuardado_soloEnElNavegador = p.guardado === 'github_pat_PRUEBA123' && /Cada año/.test(p.estado);

  // extracción: cada año sube con el índice, igual a lo descargado
  const e = await pg.evaluate(async (m) => { eval('(' + m + ')')(); await extraerHistorico(); const run = await xdbGet('hist.run');
    return { y24: __archivo('datos-extractor', 'datos/players-hist-2024.js'), y23: __archivo('datos-extractor', 'datos/players-hist-2023.js'),
      idx: __archivo('datos-extractor', 'datos/players-hist-index.js'), desc: __desc.map(d => ({ y: d.y, js: d.js })), subidos: run.subidos, msgs: __gh.msgs.slice() }; }, marcar.toString());
  const d24 = e.desc.find(d => d.y === 2024), d23 = e.desc.find(d => d.y === 2023);
  ok.cadaAnio_subeIgualALoDescargado = d24 && d23 && e.y24 === d24.js && e.y23 === d23.js && /Ñúñez/.test(e.y24);
  ok.indice_subeConLosDosAnios = /2023:\{j:48/.test(e.idx || '') && /2024:\{j:48/.test(e.idx || '');
  ok.unCommitPorAnio = e.msgs.filter(x => /temporada/.test(x)).length === 2 && (e.subidos || []).sort().join() === '2023,2024';

  // GitHub falla: la extracción sigue, después se sube lo que falta
  const f = await pg.evaluate(async (m) => { eval('(' + m + ')')(); document.getElementById('histDesde').value = 2021; document.getElementById('histHasta').value = 2022;
    __gh.falla = 403; __desc.length = 0; await extraerHistorico(); await xRetomarPinta(); const run = await xdbGet('hist.run');
    const r1 = { desc: __desc.map(d => d.y).sort().join(), subidos: (run.subidos || []).length, hechos: run.hechos.length, log: document.getElementById('status').textContent.slice(0, 1500),
      cartel: document.getElementById('retomarBox').textContent };
    __gh.falla = 0; await ghSubirPendientes(); const run2 = await xdbGet('hist.run');
    return Object.assign(r1, { subidos2: (run2.subidos || []).sort().join(), y21: !!__archivo('datos-extractor', 'datos/players-hist-2021.js') }); }, marcar.toString());
  ok.githubFalla_laExtraccionSigue = f.desc === '2021,2022' && f.hechos === 2 && f.subidos === 0;
  ok.githubFalla_diceElMotivo = /no tiene permiso para escribir/.test(f.log);
  ok.githubFalla_cartelLoAvisa = /sin subir/.test(f.cartel);
  ok.subirLoQueFalta = f.subidos2 === '2021,2022' && f.y21;

  // token malo
  const m401 = await pg.evaluate(async () => { __gh.falla = 401; await ghProbar(); __gh.falla = 0; return document.getElementById('status').textContent.slice(0, 200); });
  ok.tokenMalo_loDice = /el token no sirve/.test(m401);

  // la extracción de hoy (TransferMarkt) sube el resultado
  const t = await pg.evaluate(async () => { document.getElementById('apiKey').value = 'x';
    discoveredLeagues = [{ id: 'L1', name: 'Uno', country: 'A', api: 'transfermarkt' }];
    document.getElementById('leagueChecks').innerHTML = '<input type="checkbox" value="0" checked>';
    await extractAll(); return { js: __archivo('datos-extractor', 'datos/players_sportdb.js'), dts: __archivo('datos-extractor', 'datos/dts-extraidos.json'), out: document.getElementById('output').value }; });
  ok.tm_subeElResultado = t.js && t.js === t.out && JSON.parse(t.dts).length === 3;

  // el token sólo viaja a api.github.com
  const via = await pg.evaluate(() => ({ urls: __gh.urls.filter(u => !u.startsWith('https://api.github.com/')), auth: __gh.auth.every(a => a === 'Bearer github_pat_PRUEBA123') }));
  ok.token_soloAGitHub = via.urls.length === 0 && via.auth;
  const olv = await pg.evaluate(() => { ghOlvidar(); return { g: localStorage.getItem('gh_token'), a: ghActivo() }; });
  ok.olvidar_borraElToken = olv.g === null && !olv.a;
  ok.sinErrores = !errs.length;

  Object.entries(ok).forEach(([k, v]) => console.log((v ? '  ✓ ' : '  ✗ ') + k));
  if (Object.values(ok).some(v => !v)) { console.log(JSON.stringify({ p, e: { idx: e.idx, msgs: e.msgs, subidos: e.subidos }, f, m401, errs }, null, 1).slice(0, 3000)); process.exitCode = 1; }
  await b.close();
})();
