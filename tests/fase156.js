// Fase 156: los cuadros por segundo del partido 3D, el resplandor de los
// reflectores y la sombra de contacto de los botines.
//   node tests/fase156.js
// ⚠️ No mide velocidad (depende de la máquina): mide que la imagen sea la misma y
// que se dibuje menos. La velocidad se mide a mano: ver la Fase 156 en CLAUDE.md.
const path = require('path'), { execSync } = require('child_process'), fs = require('fs'), { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..'); let ok = 0, mal = 0;
const chk = (n, v, d) => { console.log((v ? '✅ ' : '❌ ') + n + (d !== undefined ? '  → ' + d : '')); v ? ok++ : mal++; };

async function partido(b, o = {}) {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE/.test(m.text())) p.errs.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_cine', '0'); } catch (e) { } });
  await p.goto('file://' + path.join(RAIZ, 'director-tecnico.html'));
  await p.evaluate(({ hora, cam, club, set }) => {
    window._rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = _rng(77); document.getElementById('teamSelect').style.display = 'none'; startGame(club || 'boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { }
    G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played && x.home === G.teamName); G.week = nx.week; G.day = 7;
    window.fmHora143 = () => hora || 'noche'; window.weatherPick = () => { window.matchWeather = 'soleado'; return 'soleado'; }; window.matchWeather = 'soleado';
    if (set) (0, eval)(set); localStorage.setItem('dt_fm3dcamW', cam || 'tv');
    const oI = window.fmInit; window.fmInit = function () { Math.random = _rng(4242); return oI.apply(this, arguments); };
    window.requestAnimationFrame = cb => { if (!window._arm) { window._arm = 1; cb(performance.now()); window._arm = 0; } return 0; };
    startFullMatch(true);
  }, o);
  await p.waitForFunction(() => _FM3.on && _FM3.J, null, { timeout: 40000, polling: 200 });
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; window.fmLoop = () => { }; window._k = 0; let t = 5e4;
    fm3DLite(0); _FM3.liv = 0; _FM3.J.liviano(0); _FM3.R.setPixelRatio(1); _FM3.fit();
    window.cuadro = () => { performance.now = () => t; _FM3.gaps = []; _FM3.prev = 0; fm3DFrame(); };
    // cuatro momentos del mismo partido
    window.momento = i => { for (let j = 0; j < 12; j++) { Math.random = _rng(900 + (++_k)); for (let q = 0; q < (i ? 22 : 35); q++) fmTick(1); t += 150; cuadro(); } };
    window.pix = () => { fm3DGraf156(); _e3dSinAzar(() => _FM3.R.render(_FM3.E.S, _FM3.cam)); const g = _FM3.R.getContext(), W = g.drawingBufferWidth, H = g.drawingBufferHeight, a = new Uint8Array(W * H * 4); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, a); return a; };
    window.b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); };
    window.dif = (a, b) => { let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2])) > 12) n++; return n / (a.length / 4) * 100; };
  });
  return p;
}

(async () => {
  const b = await chromium.launch();
  const SIN = ';FM156.resplandor=false;FM156.contacto=false';
  // ── 1. la misma imagen, dibujando menos ──
  const cuatro = async o => { const p = await partido(b, o); const r = await p.evaluate(() => { const o = []; for (let i = 0; i < 4; i++) { momento(i); o.push([b64(pix()), _FM3.R.info.render.calls]); } return o; }); r.errs = p.errs; await p.close(); return r; };
  for (const [nom, o] of [['noche, cámara de TV', { hora: 'noche', cam: 'tv' }], ['atardecer, de atrás, otro club', { hora: 'atardecer', cam: 'detras', club: 'sanlorenzo' }]]) {
    const [v, n] = await Promise.all([cuatro({ ...o, set: 'FM156={on:true,suelo:true}' + SIN }), cuatro({ ...o, set: SIN.slice(1) })]);
    let peor = 0, media = 0; v.forEach((x, i) => { const m = Buffer.from(x[0], 'base64'), q = Buffer.from(n[i][0], 'base64'); let c = 0, s = 0; for (let k = 0; k < m.length; k += 4) { const d = Math.max(Math.abs(m[k] - q[k]), Math.abs(m[k + 1] - q[k + 1]), Math.abs(m[k + 2] - q[k + 2])); s += d; if (d > 12) c++; } peor = Math.max(peor, c / (m.length / 4) * 100); media = Math.max(media, s / (m.length / 4)); });
    chk(`la imagen es la misma (${nom})`, peor < 0.12 && media < 0.12, `puntos distintos ${peor.toFixed(3)}%, diferencia media ${media.toFixed(3)} de 255`);
    const c0 = v.reduce((a, x) => a + x[1], 0) / 4, c1 = n.reduce((a, x) => a + x[1], 0) / 4;
    chk(`dibuja menos cosas (${nom})`, c1 < c0 * 0.75, `${c0.toFixed(0)} → ${c1.toFixed(0)} por cuadro`);
    chk(`sin errores (${nom})`, !v.errs.length && !n.errs.length, [...v.errs, ...n.errs].slice(0, 2).join(' | ') || 0);
  }

  // ── 2. de noche: los dos efectos ──
  const p = await partido(b, { hora: 'noche', cam: 'dls' });
  const r = await p.evaluate(() => {
    const o = {}, E = _FM3.E, S = E.S, ver = n => S.children.filter(k => k.name === n && k.visible).length; momento(0);
    // el césped nunca queda debajo del suelo: el suelo tiene un hueco
    const P = E.pitch, mal = []; [E.piso, E.expl].forEach(k => { const q = k.geometry.attributes.position, sx = k.scale.x, sy = k.scale.y; for (let i = 0; i < q.count; i++) if (Math.abs(q.getX(i) * sx) < E.L / 2 + E.M - 1 && Math.abs(q.getY(i) * sy) < E.A / 2 + E.M - 1) mal.push(i); }); o.hueco = mal.length === 0 && E.piso.geometry.type === 'ShapeGeometry';
    // la curva de color
    o.tono = _FM3.R.toneMapping === THREE.CustomToneMapping && _FM3.R.toneMappingExposure === FM147G.expo; o.curva = THREE.ShaderChunk.tonemapping_pars_fragment.includes('exp(-c*1.55)') && FM147G.sat === 1.16 && FM147G.contra === 0.22;
    // resplandor
    const cam = _FM3.cam, R = _FM3.R, o0 = R.render; let vista = null; R.render = function (s, c) { if (s === S && vista) { c.fov = 40; c.updateProjectionMatrix(); c.position.set(...vista[0]); c.lookAt(...vista[1]); } return o0.call(R, s, c); };
    vista = [[-48, 7, 4], [20, 9, 0]]; o.focos = S.children.filter(k => k.name === 'foco143').length; const on = pix(); o.rOn = [ver('resplandor156'), ver('foco143')];
    fmGrafToggle(null, 'resplandor'); const off = pix(); o.rOff = [ver('resplandor156'), ver('foco143')]; o.rDif = dif(on, off); o.rPref = localStorage.getItem('dt_resplandor');
    fmGrafToggle(null, 'resplandor'); o.rVuelve = dif(on, pix());
    // sólo cambia alrededor de las torres: la cancha queda igual
    const W = R.domElement.width, H = R.domElement.height, mitad = a => a.subarray(0, W * 4 * Math.floor(H * 0.40)); o.rCancha = dif(mitad(on), mitad(off));
    R.render = o0; momento(1);
    // contacto
    cuadro(); const C = E.cont156, a = C.me.geometry.attributes; o.cN = C.me.geometry.instanceCount; const J = _FM3.J.jugs.concat(_FM3.J.oficiales);
    let lejos = 0; for (let i = 0; i < o.cN; i++) { const x = a.iP.getX(i), z = a.iP.getY(i); let m = 9; J.forEach(j => [j.pi, j.pd].forEach(q => { const e = q.pie.matrixWorld.elements; m = Math.min(m, Math.hypot(e[12] - x, e[14] - z)); })); if (m > 0.45) lejos++; } o.cLejos = lejos;
    let apoyado = 0, enAire = 0; J.forEach(j => [j.pi, j.pd].forEach(q => { const e = q.pie.matrixWorld.elements; if (e[13] - e[5] * 0.075 > 0.5) enAire++; else if (Math.abs(e[9]) < 0.2 && e[13] < 0.13) apoyado++; })); o.pies = [apoyado, enAire]; let f = 0; for (let i = 0; i < o.cN; i++) if (a.iF.getX(i) > 0.8) f++; o.fuertes = f;
    const c1 = pix(); fmGrafToggle(null, 'contacto'); const c0 = pix(); o.cOff = [C.me.visible, S.matrixWorldAutoUpdate]; o.cDif = dif(c1, c0); fmGrafToggle(null, 'contacto'); o.cVuelve = dif(c1, pix());
    let osc = 0, cla = 0; for (let k = 0; k < c1.length; k += 4) { const d = c1[k + 1] - c0[k + 1]; if (d < -3) osc++; if (d > 3) cla++; } o.osc = [osc, cla];
    // un jugador en el aire no deja mancha
    const j = J[3], y0 = j.cuerpo.position.y; const n0 = o.cN; _FM3.J.sync = () => { j.cuerpo.position.y = y0 + 1.2; j.raiz.traverse(z => { }); return [0, 0, 0]; }; // sólo para esta cuenta
    j.raiz.position.y = 1.2; S.updateMatrixWorld(); C.pinta([j]); o.aire = C.me.geometry.instanceCount; j.raiz.position.y = 0; S.updateMatrixWorld(); C.pinta([j]); o.piso = C.me.geometry.instanceCount;
    // sólo calidad alta, si hiciera falta
    GRAF156.contacto.alta = true; _FM3.lite = 1; o.alta1 = fmGrafVa('contacto'); _FM3.lite = 0; o.alta0 = fmGrafVa('contacto'); GRAF156.contacto.alta = false; _FM3.lite = 1; o.siempre = fmGrafVa('contacto') && fmGrafVa('resplandor'); _FM3.lite = 0;
    o.ayuda = fmGrafBotones(); let fn = 0; (function esc(v, d) { if (d > 4 || !v) return; if (typeof v === 'function') { fn++; return; } if (typeof v === 'object') for (const k in v) esc(v[k], d + 1); })(G, 0); o.fn = fn;
    return o;
  });
  chk('el suelo tiene un hueco debajo de la cancha (el césped ya no puede desaparecer)', r.hueco);
  chk('la curva de color de la Fase 147, intacta, y sin ACES', r.tono && r.curva);
  chk('de noche: resplandor en las cuatro torres, en lugar del foco viejo', r.focos === 4 && r.rOn[0] === 1 && r.rOn[1] === 0, JSON.stringify(r.rOn));
  chk('se apaga: vuelve el foco de antes', r.rOff[0] === 0 && r.rOff[1] === 4 && r.rPref === '0' && r.rDif > 0.5, r.rDif.toFixed(2) + '% de la imagen cambia');
  chk('se vuelve a prender igual', r.rVuelve < 0.01, r.rVuelve);
  chk('el resplandor no toca la cancha', r.rCancha < 0.05, r.rCancha.toFixed(3) + '%');
  chk('contacto: una mancha por botín apoyado, debajo del pie', r.cN >= 20 && r.cN <= 50 && r.cLejos === 0 && r.fuertes >= r.pies[0] * 0.8, `${r.cN} manchas, ${r.fuertes} fuertes, ${r.pies[0]} pies apoyados`);
  chk('contacto: sólo oscurece, y poco', r.osc[0] > 20 && r.osc[1] < r.osc[0] * 0.05 && r.cDif < 2, `${r.osc[0]} puntos más oscuros, ${r.osc[1]} más claros`);
  chk('contacto: el que está en el aire no deja mancha', r.aire === 0 && r.piso >= 1, `${r.aire} / ${r.piso}`);
  chk('contacto: se apaga y se prende', r.cOff[0] === false && r.cOff[1] === true && r.cVuelve < 0.01);
  chk('se puede dejar un efecto sólo para la calidad alta', r.alta1 === false && r.alta0 === true && r.siempre === true);
  chk('los dos interruptores están en la ayuda', /resplandor/.test(r.ayuda) && /contacto/.test(r.ayuda) && (fs.readFileSync(path.join(RAIZ, 'director-tecnico.html'), 'utf8').match(/\$\{fmGrafBotones\(\)\}/g) || []).length === 2);
  chk('nada de esto es una función en G', r.fn === 0, r.fn);
  const az = await p.evaluate(() => { let n = 0; Math.random = () => { n++; return 0.5; }; const O = _FM3.J; try { fm3DGraf156(); _e3dSinAzar(() => { e3dResplandor156(_FM3.E, {}); e3dContacto156(_FM3.E); }); } catch (e) { return e.message; } return n; });
  chk('no usa el azar del partido', az === 0, az);
  chk('sin errores de página', !p.errs.length, p.errs.slice(0, 2).join(' | ') || 0); await p.close();

  // ── 3. de día no hay resplandor ──
  { const q = await partido(b, { hora: 'tarde' }); const d = await q.evaluate(() => { momento(0); return { r: _FM3.E.resp156, c: !!_FM3.E.cont156 }; }); chk('de día no hay resplandor; la sombra de contacto sí', d.r === null && d.c); await q.close(); }

  // ── 4. el motor del partido, igual que en la versión 155.1 ──
  let viejo = null; try { viejo = execSync('git show 9e5ee5b:director-tecnico.html', { cwd: RAIZ, maxBuffer: 2e8, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch (e) { }
  if (!viejo) console.log('🔶 sin la versión 155.1 en el repo: no se compara el motor');
  else { const hoy = fs.readFileSync(path.join(RAIZ, 'director-tecnico.html'), 'utf8'), fun = (s, n) => { const i = s.indexOf('\nfunction ' + n + '('); if (i < 0) return n + '?'; const j = s.indexOf('\n}', i); return s.slice(i, j); };
    const F = ['fmTick', 'fmBall', 'fmBodyBall', 'fmAI', 'fmTeamPass', 'fmCtrl', 'fmMove', 'fm142Lleva', 'fm142Roba', 'fm142Ir', 'fm154Lugar', 'fm155Espera', 'fmLinea131', 'fmInit', 'fmLoop'], dist = F.filter(n => fun(viejo, n) !== fun(hoy, n));
    if (dist.length) console.log('🔶 el motor cambió en una fase posterior: ' + dist.join(', ')); else chk('el motor del partido no se tocó', true, F.length + ' funciones iguales, letra por letra'); }
  await b.close(); console.log(`\n${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
