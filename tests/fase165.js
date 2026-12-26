// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 165: se entiende qué cobra el árbitro, los técnicos usan
// las órdenes de la pizarra y el arquero tiene más maneras de sacarla
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase165.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];
  const abre = async (o = {}) => {
    const p = await b.newPage({ viewport: { width: o.w || 640, height: o.h || 360 } });
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.addInitScript(o => { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_cine', '1'); if (o.d2) localStorage.setItem('dt_fm3d', '0'); }, o);
    await p.goto(F);
    await p.evaluate(({ pre }) => {
      window._rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
      Math.random = _rng(77); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played && x.home === G.teamName); G.week = nx.week; G.day = 7;
      window.weatherPick = () => { window.matchWeather = 'soleado'; return 'soleado'; }; if (pre) (0, eval)(pre);
      const oI = window.fmInit; window.fmInit = function () { Math.random = _rng(4242); return oI.apply(this, arguments); };
      window.requestAnimationFrame = cb => { if (!window._arm) { window._arm = 1; cb(performance.now()); window._arm = 0; } return 0; };
      startFullMatch(true);
    }, o);
    if (!o.d2) await p.waitForFunction(() => _FM3.on && _FM3.J, null, { timeout: 60000, polling: 150 });
    await p.evaluate(() => {
      window._loop = fmLoop; window.fmLoop = () => { }; window._T = 50000; performance.now = () => _T;
      window.cuadro = () => { _T += 1000 / 30; _FM3.gaps = []; _FM3.prev = 0; window._loop(_T); };
      for (let i = 0; i < 8; i++) { cuadro(); if (FM._intro143) FM._intro143.t = 99; }
      window.jugando = () => { let k = 0; while ((FM.phase !== 'play' || FM._gkHold || FM._offPend || FM._ventaja || FM._var) && k++ < 6000) fmTick(1); FM.lastTs = _T; FM.acc = 0; return FM.phase === 'play'; }; jugando();
      window.dados = fn => { const R = Math.random; let n = 0; Math.random = () => { n++; return R(); }; try { fn(); } finally { Math.random = R; } return n; };
    });
    return p;
  };

  console.log('\n═══ QUÉ COBRÓ Y POR QUÉ ═══');
  const p = await abre();
  const A = await p.evaluate(() => {
    const f = FM, b = f.ball, o = {}, K = fmPxM, n = q => q.full || q.name, pan = () => { const e = document.getElementById('fm-dec'); return e && e.classList.contains('v') ? e.innerText.replace(/\s+/g, ' ') : ''; }, msg = () => { const e = document.getElementById('fm-msg'); return e && e.style.display !== 'none' ? e.innerText : ''; };
    const toca = (q, w) => { f._lastTouch = f._lt165 = w; fm165Toco(q, 'pie'); };
    const saca = (q, w, x, y, vx, vy) => { jugando(); f.my.concat(f.opp).forEach(z => { if (Math.hypot(z.x - x, z.y - y) < 260) { z.x = f.VW / 2; z.y = f.VH / 2 + (z.y - f.VH / 2) * 0.5; } }); f.poss = null; b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.air = 0; b.isShot = null; b._hL = null; toca(q, w); let k = 0; while (f.phase === 'play' && k++ < 60) { fmBall(1); fm165Mira(f); } return { r: f.restart && f.restart.type, eq: f.restart && f.restart.team, D: f._dic165 }; };
    const mio = f.my.find(q => !q.isGK), suyo = f.opp.find(q => !q.isGK), izq = f.myAttRight;
    let r = saca(suyo, 'opp', f.VW / 2 + 300, 30, 0, -6); cuadro(); o.lat = { r: r.r, eq: r.eq, t: r.D && r.D.t, q: r.D && r.D.q, quien: n(suyo), pan: pan(), msg: msg() };
    r = saca(mio, 'my', f.VW / 2 - 300, f.VH - 30, 0, 6); o.lat2 = { r: r.r, eq: r.eq, q: r.D && r.D.q, quien: n(mio) };
    r = saca(suyo, 'opp', izq ? f.rightGL - 30 : f.leftGL + 30, f.VH / 2 + 400, izq ? 6 : -6, 0); o.cor = { r: r.r, eq: r.eq, t: r.D && r.D.t, q: r.D && r.D.q, quien: n(suyo) };
    r = saca(mio, 'my', izq ? f.rightGL - 30 : f.leftGL + 30, f.VH / 2 + 400, izq ? 6 : -6, 0); o.arco = { r: r.r, eq: r.eq, t: r.D && r.D.t };
    // la falta, con quién a quién y qué hizo
    jugando(); const v = f.my.find(q => !q.isGK && q.role !== 'DFC'), x = f.opp.filter(q => !q.isGK)[3]; v.x = f.VW / 2; v.y = f.VH / 2; f.poss = v; f.possSide = 'my'; x.x = v.x - 20; x.y = v.y; b.x = v.x; b.y = v.y; const R0 = Math.random; let k = 0; do { Math.random = _rng(900 + k); f.phase = 'play'; f.restart = null; f._ventaja = null; fmFoul('opp', x, v, 'barrida'); if (f._ventaja) { f._ventaja = null; } } while (f.phase === 'play' && k++ < 40); Math.random = R0; fm165Mira(f); o.falta = { r: f.restart && f.restart.type, t: f._dic165.t, q: f._dic165.q, a: n(x), v: n(v) };
    o.flecha = dados(() => { cuadro(); }); o.lista = fm165Lista(20).includes('Lateral');
    return o;
  });
  chk('el lateral dice para quién es y quién la tocó último', A.lat.r === 'throw' && A.lat.eq === 'my' && /Lateral para Boca/.test(A.lat.t) && A.lat.q.includes(A.lat.quien), A.lat.t + '. ' + A.lat.q);
  chk('y al revés: si la tiraste vos, lo dice', A.lat2.r === 'throw' && A.lat2.eq === 'opp' && A.lat2.q.includes(A.lat2.quien), A.lat2.q);
  chk('se ve en un panel, sin el cartelón en el medio', /Lateral para Boca/.test(A.lat.pan) && !A.lat.msg, A.lat.pan);
  chk('el córner explica quién la mandó afuera', A.cor.r === 'corner' && A.cor.eq === 'my' && A.cor.q.includes(A.cor.quien), A.cor.t + '. ' + A.cor.q);
  chk('y el saque de arco también', A.arco.r === 'goalkick' && A.arco.eq === 'opp' && !!A.arco.t, A.arco.t);
  chk('la falta dice quién a quién y qué hizo', A.falta.t.includes(A.falta.a) && (A.falta.t + A.falta.q).includes(A.falta.v) && A.falta.q.length > 20, A.falta.t + '. ' + A.falta.q);
  chk('todo queda anotado en la Pizarra', A.lista);

  const O = await p.evaluate(() => {
    const f = FM; let k = 0, r = null; jugando();
    while (k++ < 9000) { fmTick(1); if (f.phase !== 'play' || f._gkHold || f._offPend || !f.poss) continue; const w = f.possSide, A = w === 'my' ? f.my : f.opp, V = w === 'my' ? f.opp : f.my, dr = (w === 'my') === f.myAttRight, s = dr ? 1 : -1; if ((f.ball.x - f.VW / 2) * s < 150) continue; const L = fmOffsideLine(V, dr, f), t = A.filter(q => !q.isGK && q !== f.poss && (q.x - f.VW / 2) * s > 0).sort((x, y) => (y.x - x.x) * s)[0]; if (!t) continue;
      t.x = L + s * 1.4 * fmPxM; f._offPend = { team: w, t, from: f.poss, desde: f.ticks - 20, linea: L, foto: fm146Foto(f) }; f.ball.x = t.x - s * 20; f.ball.y = t.y; f.ball.vx = f.ball.vy = 0; f.ball.air = 0; f.poss = null; f._lastTouch = w; for (let i = 0; i < 40 && f.phase === 'play'; i++) { fmTick(1); } if (f.phase === 'restart') { fm165Mira(f); r = { t: f._dic165.t, q: f._dic165.q, tipo: f._dic165.tipo, foto: !!(f._offLin && f._offLin.foto), n: t.full || t.name }; break; } }
    const pos = f.my.concat(f.opp).map(q => q.x + q.y).reduce((a, x) => a + x, 0); let on = 0; for (let i = 0; i < 20; i++) { const tk = f.ticks; cuadro(); if (fm165FotoOn(f)) on++; } r && (r.on = on); return r;
  });
  chk('el fuera de juego dice por cuánto y muestra la foto del pase', O && /offside|freekick/.test(O.tipo) && /cm|metro/.test(O.q) && (O.t + O.q).includes(O.n) && O.foto && O.on > 3, O && O.t + '. ' + O.q);

  console.log('\n═══ LOS TÉCNICOS USAN LA PIZARRA ═══');
  const T = await p.evaluate(() => {
    const o = {}, f = FM, dt = (arq, n, rat) => ({ name: n || 'Prueba', trait: 'Equilibrado', style: '4-4-2', arq, rat: rat || 55 }), P = k => dtPlan(dt(k)), cl = q => JSON.stringify([q.o, q.j]);
    o.claves = Object.keys(ARQ).every(k => ARQ_ORD[k]); o.dist = new Set(Object.keys(ARQ).map(k => cl(P(k)))).size; o.n = Object.keys(ARQ).length;
    const V = {}; ORD_TODAS.forEach(d => V[d.k] = d.v.map(x => x[0])); const J = {}; ORD_JUG.forEach(d => J[d.k] = d.v.map(x => x[0]));
    o.val = Object.values(ARQ_ORD).concat(Object.values(DT_ORD)).every(q => Object.entries(q.o || {}).every(([k, v]) => k === 'men' || k === 'linea' || k === 'contra' || (V[k] || []).includes(v)) && Object.values(q.j || {}).every(z => Object.entries(z).every(([k, v]) => (J[k] || []).includes(v))));
    o.usadas = ['lado', 'gamb', 'tiro', 'centros', 'perdida', 'marca', 'vigila', 'arq', 'ck', 'ckn'].filter(k => k !== 'lado' && !Object.values(ARQ_ORD).some(q => q.o[k]));
    o.pos = P('posicional').o; o.blo = P('bloquebajo').o; o.mio = dtPlan({ customProf: {} });
    o.biel = dtPlan({ name: 'Marcelo Bielsa', trait: 'Filósofo', style: '3-4-3' }).o.marca; o.arte = dtPlan({ name: 'Mikel Arteta', style: '4-3-3' }).o.ck;
    // en la cancha: los dos equipos, y cambia con el partido
    const g0 = G.dt, d0 = f.oppDT, pon = (a, b2) => { G.dt = dt(a); f.oppDT = dt(b2, 'Otro'); f.myProf = dtProfile(G.dt); f.oppProf = dtProfile(f.oppDT); f.tac = undefined; fmUpdateTactics(); fmUpdateTactics(); }; const my0 = [f.myG, f.oppG, f.minute];
    f.myG = f.oppG = 0; f.minute = 20; pon('gegenpress', 'bloquebajo'); o.dos = [f.ord && f.ord.perdida, f.ordO && f.ordO.perdida, f.ordO && f.ordO.arq]; o.jug = f.my.some(q => q._ord) && f.opp.some(q => q._ord);
    f.minute = 86; f.myG = 1; pon('resultadista', 'ofensivo'); o.gana = f.ord && f.ord.tiempo; o.pierde = f.ordO && [f.ordO.men, f.ordO.tiempo, f.oppProfEff._mode];
    FM165.dt = false; pon('gegenpress', 'bloquebajo'); o.off = [f.ord, f.ordO, f.my.some(q => q._ord)]; FM165.dt = true;
    // el que sabe no pide lo que ESTOS no pueden dar; el flojo pide igual
    const L = _L165(f.my, f), av = f.my.reduce((a, q) => a + q.rat, 0) / 11; f.my.forEach(q => { q._at0 = q.attrs; q.attrs = Object.assign({}, q.attrs); if (/D[FC]/.test(q.role)) { q.attrs.DEF = 45; q.attrs.VEL = 45; } });
    const M = rat => dtAjusta(dtPlan(dt('fisico', '', rat)), dt('fisico', '', rat), _L165(f.my, f), 0, false).marca; o.lee = [M(92), M(55)]; f.my.forEach(q => { q.attrs = q._at0; delete q._at0; });
    // con vos de técnico las tuyas son las tuyas y el rival juega con las suyas
    G.dt = Object.assign({}, g0, { customProf: { press: .5 } }); f.oppDT = dt('fisico', 'Otro'); G.ord = {}; f.tac = undefined; f.oppProf = dtProfile(f.oppDT); fmUpdateTactics(); o.vos = [!!f.tac, f.ordO && f.ordO.marca]; G.dt = g0; f.oppDT = d0; [f.myG, f.oppG, f.minute] = my0; f.tac = undefined; fmPerfiles(f); fmUpdateTactics();
    // la simulación: cuenta, pero poquito
    const xi = Object.values(G.slots).map(i => G.squad.find(q => q.id === i)).filter(Boolean); o.fit = Object.keys(ARQ).map(k => { G.dt = dt(k); return ordenFit(xi, 0); }); G.dt = g0;
    o.txt = dtOrdTxt(dt('fisico')); o.html = dtProfBars(dt('posicional')).includes('ord165'); o.piz = pizVa(f).includes('pid165'); return o;
  });
  chk('los quince arquetipos tienen sus órdenes y son todas distintas', T.claves && T.dist === T.n, T.dist + ' de ' + T.n);
  chk('todas son órdenes que existen en la pizarra', T.val);
  chk('entre todos usan todas las órdenes', !T.usadas.length, T.usadas.join());
  chk('la idea se nota: uno aprieta y sale jugando, el otro espera y la tira larga', T.pos.press === 1 && T.pos.arq === 1 && T.blo.press === -1 && T.blo.arq === -1);
  chk('los conocidos tienen lo suyo (Bielsa, hombre a hombre; Arteta, el córner)', T.biel === 1 && T.arte === 2);
  chk('tu técnico propio no se toca', T.mio === null);
  chk('en el partido las usan los DOS equipos, y cada jugador la suya', T.dos[0] === 1 && T.dos[1] === -1 && T.dos[2] === -1 && T.jug, T.dos.join());
  chk('el que sabe no pide marcar hombre a hombre con centrales lentos; el flojo sí', T.lee[0] === 0 && T.lee[1] === 1, T.lee.join());
  chk('y cambian con el marcador: el que gana hace tiempo, el que pierde manda gente', T.gana === 1 && T.pierde && T.pierde[0] === 1 && T.pierde[1] === -1, T.pierde && T.pierde.join());
  chk('apagado, no hay órdenes para nadie', !T.off[0] && !T.off[1] && !T.off[2]);
  chk('siendo vos el DT, las tuyas son tuyas y el rival juega con las suyas', T.vos[0] && T.vos[1] === 1);
  chk('en la simulación suman, con tope', T.fit.every(x => Math.abs(x) <= 0.02) && new Set(T.fit.map(x => x.toFixed(4))).size > 4, T.fit.map(x => x.toFixed(3)).join(' '));
  chk('se cuenta en palabras: en la ficha del técnico y en la Pizarra', T.txt.includes('Hombre a hombre') && T.html && T.piz, T.txt.join(', '));

  console.log('\n═══ CON QUÉ LA SACA EL ARQUERO ═══');
  const g = await p.evaluate(() => {
    const f = FM; f._rel106 = -999, b = f.ball, K = fm131PxM(f), res = {};
    const SC = { pie: { D: 9.5, y: 0.95, h: 0.15, v: 7.4, r: [0, .99, .99], sale: 1.6, va: 1 }, achica: { D: 7.4, y: 0.35, h: 0.5, v: 7, r: [0, .99, .99], sale: 3.4, va: 2 }, arriba: { D: 18, y: 0.5, h: 2.25, v: 7, r: [0, .99, 0], sale: 1.6, va: 3 }, punos: { D: 17, y: 0.3, h: 1.7, v: 7, r: [0, .99, .99], sale: 1.6, va: 4 }, encima: { D: 12, y: -0.35, h: 0.1, v: 5, r: [0, 0], sale: 1.6, va: 5, cerca: 1 } };
    const ai = window.fmAI, bb = window.fmBodyBall, h9 = window._h99; window._h99 = () => 0.1; const sy = window.fmSay; window.fmSay = function () { const R = Math.random; Math.random = () => 0.5; try { return sy.apply(this, arguments); } finally { Math.random = R; } };
    for (const nm in SC) {
      const s = SC[nm]; jugando(); const g = f.opp.find(q => q.isGK), izq = g.x < f.VW / 2, gx = izq ? f.leftGL : f.rightGL, d = izq ? 1 : -1, t = f.my.find(q => !q.isGK);
      window.fmAI = function (q) { return; }; f.my.concat(f.opp).forEach((q, i) => { if (q !== g) { q.x = gx + d * (1100 + (i % 6) * 60); q.y = 200 + i * 55; q.vx = q.vy = 0; } q._dvT0 = 0; q._toqK = 0; q._slideT = q._tiradoT = q._diveT = 0; });
      g.x = gx + d * s.sale * K; g.y = f.VH / 2; g.vx = g.vy = 0; t.x = gx + d * (s.D * K + 18); t.y = f.VH / 2; b.x = gx + d * s.D * K; b.y = f.VH / 2; b.vx = b.vy = 0; b.air = 0; b._hL = null; b._hB = 0; f._gkHold = f._gkPass = null; f.poss = t; for (let i = 0; i < 4; i++) cuadro();
      window.fmBodyBall = function (q, B, w) { if (q !== g || !B.isShot) return false; const R = Math.random; let n = 0; Math.random = () => { const v = s.r[n++]; return v === undefined ? R() : v; }; try { return bb(q, B, w); } finally { Math.random = R; } };
      if (s.cerca) { const q = f.my.filter(z => !z.isGK)[1]; q.x = g.x + d * 2.4 * K; q.y = g.y - 20; }
      const dx = gx - b.x, dy = s.y * K, L = Math.hypot(dx, dy); b.vx = dx / L * s.v; b.vy = dy / L * s.v; b.isShot = 'my'; f._lastTouch = 'my'; f._fmScorer = t; t._solto = f.ticks; f._due142 = null; f.poss = null; fmPatea(t); fmRemateAlto(f, 'my', s.h);
      const J = _FM3.J, j = J.jugs[f.my.length + f.opp.indexOf(g)], u = new THREE.Vector3(), W = o => { o.getWorldPosition(u); return Math.hypot(u.x - J.pel.position.x, u.y - J.pel.position.y, u.z - J.pel.position.z); };
      { const e = document.getElementById('fm-relato'); if (e) e.textContent = ''; g._sac165 = 0; } const R = { va: 0, d: 9, alto: 0, dados: 0, rel: '' }; for (let i = 0; i < 46; i++) { cuadro(); if (g._dvR) R.va = g._dvVa; const L2 = nm === 'pie' ? [j.pi.pie, j.pd.pie] : nm === 'achica' ? [j.pi.rod, j.pd.rod, j.B.manoI, j.B.manoD, j.B.pecho, j.pi.pie, j.pd.pie] : [j.B.manoI, j.B.manoD]; R.d = Math.min(R.d, ...L2.map(W)); if (g._dvR) R.alto = Math.max(R.alto, J.pel.position.y); const e = document.getElementById('fm-relato'); if (e && e.style.display !== 'none' && /🧤|🦵|👊/.test(e.textContent)) R.rel = R.rel || e.textContent; if (f.phase !== 'play') break; }
      R.pide = s.va; res[nm] = R; window.fmBodyBall = bb; window.fmAI = ai; f.phase = 'play'; f.restart = null;
    } window._h99 = h9; window.fmSay = sy;
    const e = f._rp; res.st = e && e.st; return res;
  });
  const nom = { pie: 'con el pie', achica: 'achicando, con el cuerpo abierto', arriba: 'de un manotazo por arriba del travesaño', punos: 'de puños', encima: 'tirándosele encima' };
  for (const k in nom) chk(nom[k], g[k].va === g[k].pide && g[k].d < 0.45, (g[k].va === g[k].pide ? '' : 'salió ' + g[k].va + '; ') + 'a ' + g[k].d.toFixed(2) + ' m de la pelota' + (g[k].rel ? '; «' + g[k].rel.trim() + '»' : ''));
  chk('la que manotea para arriba pasa por encima del travesaño', g.arriba.alto > 2.44, g.arriba.alto.toFixed(2) + ' m');

  console.log('\n═══ NO SE ROMPE NADA ═══');
  const q = await abre({ w: 390, h: 800, d2: 1 });
  const C = await q.evaluate(() => { const f = FM; let k = 0; while (f.phase !== 'restart' && k++ < 20000) fmTick(1); fm165Mira(f); const e = document.getElementById('fm-dec'), r = e && e.getBoundingClientRect(); let err = ''; try { fmDraw(); } catch (x) { err = String(x); } return { t: e && e.innerText, izq: e && e.offsetLeft, der: e && e.offsetLeft + e.offsetWidth, err }; });
  chk('en un celular parado el cartel entra, y en 2D también se dibuja', !!C.t && C.izq >= 0 && C.der <= 390 && !C.err, Math.round(C.izq) + '-' + Math.round(C.der) + C.err);
  chk('sin errores', !errs.length, errs.slice(0, 3).join(' · '));
  await b.close(); console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERROR', e); process.exit(1); });
