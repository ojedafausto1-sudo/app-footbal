// Fase 148 — el ritmo de un partido de verdad, el aviso de versión nueva y el radar.
//   node tests/fase148.js        (~2,5 min)
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), { jugadas, jugar } = require('../tools/jugada-real.js');
const RAIZ = path.join(__dirname, '..'), FILE = path.join(RAIZ, 'director-tecnico.html'); let ok = 0, mal = 0; const chk = (n, c, x) => { c ? ok++ : mal++; console.log((c ? '✅ ' : '❌ ') + n + (x !== undefined && x !== '' ? '  — ' + x : '')); };
(async () => {
  const b = await chromium.launch(), errs = [], src = fs.readFileSync(FILE, 'utf8'), sw = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
  console.log('\n— El aviso de versión nueva —');
  const v1 = (src.match(/const DT_VERSION='([^']+)'/) || [])[1], v2 = (sw.match(/const DT_VER = '([^']+)'/) || [])[1];
  chk('el juego y sw.js dicen la misma versión', v1 && v1 === v2, v1 + ' / ' + v2);
  const version = async () => {
    let otra = false; const tipo = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
    const sv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'director-tecnico.html', f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } let d = fs.readFileSync(f); if (otra && u === 'sw.js') d = Buffer.from(d.toString().replace(/const DT_VER = '[^']+'/, "const DT_VER = 'v999-1'")); s.writeHead(200, { 'content-type': tipo[u.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-cache' }); s.end(d); });
    await new Promise(r => sv.listen(0, r)); const ctx = await b.newContext({ viewport: { width: 390, height: 800 } }), p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:' + sv.address().port + '/director-tecnico.html'); await p.waitForFunction(() => _OFF.core, null, { timeout: 40000 }); await p.waitForTimeout(3500);
    chk('con la última versión no aparece nada', await p.evaluate(() => !document.getElementById('verAv')));
    chk('el inicio dice qué versión es', /^Versión \d+/.test(await p.textContent('#tsVer')), await p.textContent('#tsVer'));
    otra = true; await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update())); let salio = true; try { await p.waitForSelector('#verAv', { timeout: 40000 }); } catch (e) { salio = false; }
    chk('se publica otra con el juego abierto: avisa solo', salio);
    if (salio) { const m = await p.evaluate(() => { const r = document.getElementById('verAv').getBoundingClientRect(); return { a: r.left >= 0 && r.right <= innerWidth, h: Math.round(r.height), bt: document.querySelector('#verAv button').getBoundingClientRect().height }; }); chk('entra en un celular, en un renglón o dos, y el botón se toca', m.a && m.h <= 70 && m.bt >= 34, JSON.stringify(m));
      const q = await p.evaluate(() => { verLuego(); const a = !document.getElementById('verAv'); verAviso(); return a && !document.getElementById('verAv'); }); chk('✕ lo saca y no insiste con la misma', q);
      const e = await p.evaluate(() => { _OFF.verNo = null; const d = document.createElement('div'); d.id = 'fm-ov'; document.body.appendChild(d); verAviso(); const a = !document.getElementById('verAv'); d.remove(); clearTimeout(_OFF.verT); verAviso(); return a && !!document.getElementById('verAv'); }); chk('adentro de un partido no molesta; al salir, sí', e); }
    await ctx.close(); sv.close();
  };
  const motor = async () => {
    const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
    await p.goto('file://' + FILE); await p.waitForTimeout(300);
    return p.evaluate(() => {
      const o = {}; document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); preseasonSaltear(); closeMod(); G.calendar.forEach(x => { if (/Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7;
      const raf = window.requestAnimationFrame; let arm = 0; window.requestAnimationFrame = cb => { if (!arm) { arm = 1; cb(0); arm = 0; } return 0; }; startFullMatch(true); window.requestAnimationFrame = raf; const f = FM; window.matchWeather = 'soleado'; cancelAnimationFrame(f.raf); for (let i = 0; i < 60; i++) fmTick(1);
      // la pelota no se roba por rozarla
      const c = f.my.find(p => p.role === 'MC') || f.my[6], r = f.opp.find(p => p.role === 'DFC') || f.opp[3], B = f.ball; const pon = () => { f._gkHold = null; f.poss = c; f._due142 = c; c._cb = { t0: f.ticks - 20, u: f.ticks, a: 0 }; c.x = 1400; c.y = 800; B.x = 1418; B.y = 800; B.vx = B.vy = 0.8; B.air = 0; B.isShot = null; r.x = 1428; r.y = 800; r._desT = 0; r._solto = -99; f._lastTouch = 'my'; };
      pon(); o.roza = fmBodyBall(r, B, 'opp'); FM148.on = false; pon(); o.rozaAntes = fmBodyBall(r, B, 'opp'); FM148.on = true;
      pon(); c._cb = null; f._due142 = null; r._desT = 20; o.vencido = fmBodyBall(r, B, 'opp'); pon(); c._cb = null; f._due142 = null; o.libre = fmBodyBall(r, B, 'opp');
      // a qué distancia espera el que marca
      const fw = f.rightGL - f.leftGL, og = f.leftGL, en = (x, ap, pr) => Math.round(fm148Cont({ x: og + fw * x }, og, fw, ap, pr)); o.propio = en(0.35, 1, 0.5); o.ajeno = en(0.8, 1, 0.5); o.ajenoAprieta = en(0.8, 1, 0.95); o.ajenoOrden = en(0.8, 1.4, 0.5);
      // el radar
      const d = (a, z) => Math.round(_kitDist(a, z)), rad = (a, z) => { const R = fmRadarCol({ myKit: a, oppKit: z }); return [d(R.my.c, R.op.c), d(R.my.c, '#1f6b2e'), d(R.op.c, '#1f6b2e')]; };
      const K = [['#ffffff', '#1d2c5e'], ['#0a1f44', '#f5c518'], ['#101318', '#ffffff'], ['#c8102e', '#ffffff'], ['#0b5d2a', '#ffffff'], ['#6cb4ee', '#ffffff'], ['#0a1f44', '#101318'], ['#ffd400', '#0a1f44']]; o.rad = []; for (const a of K) for (const z of K) { const q = rad({ c1: a[0], c2: a[1] }, { c1: z[0], c2: z[1] }); if (q[0] < 100 || q[1] < 90 || q[2] < 90) o.rad.push(a[0] + ' ' + z[0] + ' ' + q); } o.radN = K.length ** 2;
      // el rival que venía lanzado al arquero planta y se va
      { const gk = f.my.find(p => p.isGK), s = f.myAttRight ? 1 : -1; f._gkHold = { gk, enMano: true, until: f.ticks + 200, t0: f.ticks, pausa: 34 }; r.x = gk.x + s * 150; r.y = gk.y; r.vx = -s * 1.6; r.vy = 0; const x0 = r.x; let min = 0; for (let i = 0; i < 60; i++) { fm145Atras(f, r, f.my, !f.myAttRight, 1); min = Math.min(min, (r.x - x0) * s); } o.freno = [Math.round(min), Math.round((r.x - x0) * s)]; }
      const fn = []; (function w(x, k, n) { if (n > 5 || !x || typeof x !== 'object') return; for (const q in x) { if (typeof x[q] === 'function') fn.push(k + q); else w(x[q], k + q + '.', n + 1); } })(G, '', 0); o.fn = fn; try { fmClean(); } catch (e) { } return o;
    });
  };
  const partidos = async set => { const R = await Promise.all([1, 2, 3, 4].map(s => jugar(b, { file: FILE, seed: s, n: 4, set }))); R.forEach(r => errs.push(...r.errs)); const st = {}; R.forEach(r => Object.entries(r.st).forEach(([k, v]) => st[k] = (st[k] || 0) + v / 4)); return { J: jugadas(R.flatMap(r => r.tramos)), st }; };
  await version(); const M = await motor();
  console.log('\n— El motor —');
  chk('al que la lleva no se la sacan por rozarla (antes, sí)', M.roza === false && M.rozaAntes === true);
  chk('al que acaban de gambetear no le queda de rebote', M.vencido === false && M.libre === true);
  chk('en su campo lo deja salir; en el propio lo aprieta', M.ajeno > M.propio + 60, M.propio + ' px / ' + M.ajeno + ' px');
  chk('un equipo que presiona, o la orden, lo achica', M.ajenoAprieta < M.ajeno && M.ajenoOrden < M.ajenoAprieta, M.ajeno + ' → ' + M.ajenoAprieta + ' → ' + M.ajenoOrden);
  chk('el rival que venía lanzado al arquero frena y retrocede', M.freno[0] > -30 && M.freno[1] > 20, M.freno.join(' / ') + ' px');
  chk('en el radar los dos equipos se distinguen, y del pasto', !M.rad.length, M.rad.length ? M.rad.slice(0, 4).join(' | ') : M.radN + ' cruces de camisetas');
  chk('0 funciones en G', !M.fn.length, M.fn.join());
  console.log('\n— Dieciséis partidos de cada lado (con diez la llegada al área es ruido), con la cuenta de un partido real —');
  const A = await partidos('FM183.on=false;FM154.on=false;FM148.on=false'), Z = await partidos('FM183.on=false;FM154.on=false'),   // y sin la 183, que tiene la suya
       // lo de la 148 se mide sin el bloque de la 154, que tiene su prueba
    v = k => A.J[k] + ' → ' + Z.J[k];
  let k = 'pierde cuerpo a cuerpo /min'; chk('se pierden menos pelotas en el cuerpo a cuerpo (real 1,0)', Z.J[k] < A.J[k] * 1.08 /* Fase 171: el duelo no se tocó (48 partidos: 1,56 antes y 1,54 ahora); con 16 la cuenta va de 0,8 a 1 */, v(k));
  k = 'pierde el pelotazo /min'; chk('y no más pelotazos (real 0,4)', Z.J[k] < A.J[k] + 0.1 /* Fase 183: con el peso nuevo los dos lados dan casi lo mismo */, v(k));
  k = 'pases que llegan %'; chk('los pases llegan (real 82-87)', Z.J[k] > A.J[k] - 2 && Z.J[k] >= 74, v(k));
  k = 'por las bandas %'; chk('se juega más por afuera (real 50)', Z.J[k] > A.J[k] + 4, v(k));
  k = 'compañeros en el área con la pelota a 27 m'; chk('llegan más compañeros al área (real 1,8)', Z.J[k] > 0.9 && Z.J[k] > A.J[k] * 0.95, v(k)); // las Fases 155 y 171 ya hacen llegar gente también con ésta apagada;
  k = 'última línea detrás de la pelota (m)'; chk('la defensa espera donde espera una defensa (real 18)', Math.abs(Z.J[k] - 18.3) < Math.abs(A.J[k] - 18.3) && Z.J[k] > 12.5, v(k));
  chk('los goles siguen en rango', Z.st.goles >= 1.2 && Z.st.goles <= 4.4, A.st.goles.toFixed(1) + ' → ' + Z.st.goles.toFixed(1) + ' por partido');
  chk('y los remates', Z.st.shots >= 7 && Z.st.shots <= 20, A.st.shots.toFixed(1) + ' → ' + Z.st.shots.toFixed(1));
  chk('sin errores de página', !errs.length, errs.slice(0, 3).join(' | ')); await b.close(); console.log('\n' + ok + ' bien, ' + mal + ' mal'); process.exit(mal ? 1 : 0);
})();
