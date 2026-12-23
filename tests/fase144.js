// FASE 144 — los retratos de los jugadores y las pantallas nuevas
//   NODE_PATH=/opt/node22/lib/node_modules node tests/fase144.js        (~1 minuto)
const path = require('path'), { chromium } = require('playwright');
let ok = 0, mal = 0; const chk = (n, c, d) => { c ? ok++ : mal++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (d !== undefined ? ' — ' + d : '')); };
const URL = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [], pide = [];
  const nueva = async (caras, w, h) => { const cx = await b.newContext({ viewport: { width: w, height: h } }), pg = await cx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('request', q => { if (!/^(file|data|blob):/.test(q.url())) pide.push(q.url()); });
    await pg.addInitScript(c => { localStorage.setItem('dt_fondo3d', '0'); if (c) localStorage.setItem('dt_caras', '1'); }, caras); await pg.goto(URL, { waitUntil: 'load' });
    await pg.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); }); await pg.waitForTimeout(800); await pg.evaluate(() => { try { preseasonSaltear(); } catch (e) { } closeMod(); G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7; updateUI(); }); return pg; };
  const [A, B] = await Promise.all([nueva(true, 390, 780), nueva(false, 360, 740)]);

  console.log('\n═══ LOS RETRATOS ═══');
  const R = await A.evaluate(async () => {
    irTab('sq'); const o = { t0: performance.now() }; for (let i = 0; i < 100 && document.querySelectorAll('#tab-sq .cara.ok').length < 3; i++) await new Promise(r => setTimeout(r, 200));
    o.ok = document.querySelectorAll('#tab-sq .cara.ok').length; o.total = document.querySelectorAll('#tab-sq .plc .cara').length; o.hechas = _C144.cache.size; const u = [..._C144.cache.values()]; o.distintas = new Set(u).size === u.length; o.img = u.every(x => /^data:image\/(webp|png)/.test(x)); o.kb = Math.round(u.reduce((a, x) => a + x.length, 0) / u.length / 1024);
    const p = G.squad[3], c1 = cara144(p, 40, 'c'); o.cacheada = _C144.cache.size ? /ok/.test(cara144(G.squad.find(q => [..._C144.cache.keys()].some(k => k.split('|')[1] === q.name)), 40, 'c')) : false; o.sinFuncEnG = !/_C144|data:image/.test(JSON.stringify(G)); 
    let n = 0; const r0 = Math.random; Math.random = () => { n++; return r0(); }; _e3dSinAzar(() => caraFoto([..._C144.reg.values()][0])); Math.random = r0; o.azar = n;
    // con un partido abierto no se dibujan
    const div = document.createElement('div'); div.id = 'fm-ov'; document.body.appendChild(div); o.espera = _caraOcupado(); div.remove(); o.sigue = !_caraOcupado(); return o;
  });
  chk('se dibujan las que se ven, no las 30', R.ok >= 2 && R.hechas < R.total, R.hechas + ' de ' + R.total);
  chk('cada uno tiene la suya, liviana', R.distintas && R.img && R.kb < 40, R.kb + ' KB');
  chk('quedan en memoria y no van a la partida', R.cacheada && R.sinFuncEnG);
  chk('no gastan azar', R.azar === 0, R.azar);
  chk('con un partido abierto esperan', R.espera && R.sigue);
  const S = await B.evaluate(() => { irTab('sq'); return { pref: carasPref(), n: document.querySelectorAll('.plc .cara').length, ok: document.querySelectorAll('.cara.ok').length, R: !!_C144.R, prende: carasToggle(), apaga: carasToggle() }; });
  chk('apagadas queda la silueta y no se abre el 3D', !S.pref && S.n === 30 && !S.ok && !S.R);
  chk('se prenden y se apagan desde Oficina', S.prende === true && S.apaga === false);

  console.log('\n═══ LAS PANTALLAS ═══');
  const P = await B.evaluate(async () => {
    const o = {}, m = G.calendar.find(x => !x.played), T = e => (e ? e.innerText : '').replace(/\s+/g, ' '), q = s => document.querySelector(s);
    irTab('ov'); updateUI(); o.cracks = document.querySelectorAll('#hmCracks .cara-g').length; o.a = cracksDe(m).map(p => p && p.name); o.mejor = G.squad.filter(p => !p.injured && !(p.susp > 0)).sort((x, y) => y.rat - x.rat)[0].name;
    showPreMatch(m); o.once = document.querySelectorAll('.oc-j').length; o.pv = T(q('.pv-cab')); o.cierre = (() => { const c = q('.mclose').getBoundingClientRect(), h = q('.pv-cab').getBoundingClientRect(), M = q('.modal').getBoundingClientRect(); return h.width >= M.width - 6 && c.right <= M.right; })(); closeMod();
    const f = G.squad.slice().sort((x, y) => y.rat - x.rat)[0]; openP(f.id, true); o.fj = T(q('.fj')); o.fjn = f.name; o.rat = f.rat; o.btn3d = !!q('#btnJug3D'); o.fjOver = document.documentElement.scrollWidth - innerWidth; closeMod();
    const d = G.market.find(p => !isKnown(p) && p.rat > 80); openP(d.id, false); o.niebla = T(q('.fj .fj-m')); o.nieblaOk = !new RegExp('(^| )' + d.rat + '( |$)').test(o.niebla); closeMod();
    dtPicksXI(); simMatch(false); await new Promise(r => setTimeout(r, 300)); o.rs = T(q('.rs-cab')); o.fig = !!q('.rs-fig') || !G._lastMVP; o.notas = /Calificaciones/.test(T(q('#modBody'))); for (let i = 0; i < 3; i++) closeMod();
    o.alt = [...new Set([...document.querySelectorAll('.plc')].map(e => e.offsetHeight))].length; return o;
  });
  chk('la tapa del partido muestra la figura de cada lado', P.cracks === 2 && P.a.includes(P.mejor), P.a.join(' y '));
  chk('la previa: los dos equipos y el once parado en la cancha', P.once === 11 && /Boca Juniors/.test(P.pv) && P.cierre, P.once);
  chk('la ficha: retrato, nombre, media y el botón 3D', P.fj.includes(P.fjn) && P.fj.includes(String(P.rat)) && P.btn3d, P.fjn);
  chk('sin informe no se escapa la media real', P.nieblaOk, P.niebla);
  chk('el resumen abre con los escudos y el marcador', /\d+\s*-\s*\d+/.test(P.rs) && P.fig && P.notas, P.rs.slice(0, 60));
  const O = await B.evaluate(async () => { const mal = [], blur = []; for (const t of ['ov', 'sq', 'tac', 'mkt', 'pres', 'cal', 'stats', 'juv', 'ct']) { for (let i = 0; i < 3; i++) try { closeMod(); } catch (e) { } irTab(t); await new Promise(r => setTimeout(r, 120)); if (document.documentElement.scrollWidth > innerWidth) mal.push(t); document.querySelectorAll('.plc,.mkrow,.cara,.oc-j,.pcircle').forEach(e => { const s = getComputedStyle(e); if (s.backdropFilter && s.backdropFilter !== 'none') blur.push(e.className); }); } return { mal, blur: blur.length }; });
  chk('a 360 px nada se sale de la pantalla', !O.mal.length, O.mal.join());
  chk('las filas y los retratos no llevan vidrio', O.blur === 0);
  chk('no pide nada por red', !pide.length, pide.slice(0, 2).join());
  chk('sin errores de página', !errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} ✓ · ${mal} ✗`); process.exit(mal ? 1 : 0);
})();
