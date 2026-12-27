// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 186: las jugadas clave se juegan en la cancha de verdad, con los 22;
// el equipo entero sube con la pelota, y la imagen se parece más a una transmisión
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase186.js     (~2 minutos)
const path = require('path'), { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..'), H = path.resolve(RAIZ, 'director-tecnico.html'), F = 'file://' + H, C = require('../tools/cinematica.js');
let ok = 0, fail = 0; const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };
const errs = [], TIPOS = ['attack', 'contra', 'mano', 'corner', 'freekick', 'penalty', 'opp_penalty', 'defense', 'cornerdef'];
const SAL = ['goal', 'save', 'miss', 'lost', 'back', 'out', 'gk_claim', 'gk_save', 'def_goal', 'def_clear', 'tackle_ok', 'opp_miss', 'wall', 'post'];
// dónde está la pelota, cinco veces por segundo, para saber cuánto avanza el que la gana
const MIRA = `(()=>{window.BX=[[]];const o=window.fmTick;let u=0;window.fmTick=function(){const r=o.apply(this,arguments),f=FM;if(!f||f.phase!=='play'){if(BX[BX.length-1].length)BX.push([]);return r}if(f.ticks-u>=12||f.ticks<u){u=f.ticks;const m=E=>Math.min(...E.filter(p=>!p._sentOff).map(p=>Math.hypot((p.x-f.ball.x)/26.4,(p.y-f.ball.y)/23.5)));BX[BX.length-1].push([(f.ball.x-f.leftGL)/26.4,f.myAttRight?1:-1,m(f.my),m(f.opp)])}return r}})()`;
const avance = S => { const L = []; let F = 0, B = 0, T = 0; for (const s of S) { let own = null, c = 0, cand = null, t0 = 0, x0 = 0; for (let i = 0; i < s.length; i++) { const [x, r, a, b] = s[i], w = Math.min(a, b) < 2.5 ? (a < b ? 1 : -1) : null; if (w !== null) { if (w === cand) c++; else { cand = w; c = 1; } } if (cand !== null && c >= 3 && cand !== own) { own = cand; t0 = i; x0 = x; } if (own === null || i === t0) continue; const sg = own * r, d = (x - s[i - 1][0]) * sg; if (d > 0) F += d; else B -= d; T += 0.2; if (i - t0 === 50) L.push((x - x0) * sg); } } return { diez: L.reduce((a, x) => a + x, 0) / L.length, n: L.length, neto: (F - B) / T * 60 }; };
const partidos = (set, seed, n) => chromium.launch().then(async b => { let P; const bb = { newPage: async () => { P = await b.newPage(); P.close = async () => { }; return P; } }; const r = await C.jugar(bb, { file: H, seed, n, set: set + ';' + MIRA }); const S = await P.evaluate(() => BX); await b.close(); return { S, errs: r.errs || [] }; });
(async () => {
  const b = await chromium.launch();
  const abre = async (w, h, clave, mob) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!mob }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
    await p.addInitScript(k => { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_caras', '0'); localStorage.setItem('dt_cine', '1'); if (k) localStorage.setItem('dt_clave', k); }, clave); await p.goto(F);
    await p.evaluate(() => {
      window._rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; Math.random = _rng(77);
      document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; });
      const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7; window._par = nx; window.matchWeather = 'soleado'; window.weatherPick = () => 'soleado'; playMatch(); clearInterval(LM.timer); window.lmRun = () => { }; window._fin = []; const o = window.lmResultado; window.lmResultado = function (r) { _fin.push(r); return o.apply(this, arguments); };
      window.sale = t => { LM.done = false; startSituation(window._ev = t === 'opp_penalty' ? { type: 'penalty', side: 'opp_penalty', min: LM.min } : { type: t, side: 'my', min: LM.min }); };
      // juega la jugada entera sin esperar el reloj; `bot` encara y patea
      window.juega = (bot, quieta) => { const f = FM; let n = 0; const k = f.keys, on3 = _FM3.on; _FM3.on = false; f._clv.pre = 0; while (f._clv && !(f._clv.out && f._clv.fin <= 0) && n++ < 9000) {
        Object.keys(k).forEach(q => k[q] = 0); f.joyVec = null;
        if (bot) { const p = f.my[f.ctrl], B = f.ball, s = f.myAttRight ? 1 : -1, gx = f.myAttRight ? f.rightGL : f.leftGL, mid = f.VH / 2; f._bt = (f._bt || 0) + 1;
          if (f.phase === 'restart') { const r = f.restart; if (r.team === 'my') { if (bot !== 'medio' && /pen|free/.test(r.type)) f.joyVec = { x: 0, y: .75, mag: 1 }; if (f.phaseT > 70 && f._bt % 150 < 15) k.z = 1; } else if (r.type === 'penalty' && f.phaseT > 40) f.joyVec = { x: 0, y: 1, mag: 1 }; }
          else if (f.phase === 'play' && p) { const d = Math.hypot(B.x - p.x, B.y - p.y); if (d < 44 && f.possSide !== 'opp') { const D = Math.abs(gx - p.x) / 26.4, q = Math.hypot(gx - p.x, mid - p.y) || 1; f.joyVec = { x: (gx - p.x) / q, y: (mid - p.y) / q, mag: 1 }; if (D < 18) { f._bh = (f._bh || 0) + 1; if (f._bh < 16) k.z = 1; else f._bh = 0; f.joyVec = { x: s * .5, y: p.y > mid ? -.85 : .85, mag: 1 }; } } else { f._bh = 0; const q = d || 1; f.joyVec = { x: (B.x - p.x) / q, y: (B.y - p.y) / q, mag: 1 }; if (f.possSide === 'opp' && f._bt % 60 < 40) k.z = 1; } } }
        fmTick(1); clvMira(f); } const o = f._clv && f._clv.out; clvTermina(f); _FM3.on = on3; return o; };
    }); return p;
  };
  const lista = p => p.waitForFunction(() => FM && FM._clv && _FM3.on && _FM3.J && !_cg180.on, null, { timeout: 90000 });
  const frena = p => p.evaluate(() => { cancelAnimationFrame(FM.raf); if (!window.__buc) window.__buc = fmLoop; window.fmLoop = () => { }; });

  console.log('\n═══ LAS JUGADAS CLAVE, EN LA CANCHA ═══');
  const p = await abre(900, 520, '1');
  const out = {}; let once = true, raro = [], lugar = {};
  for (const t of TIPOS) { out[t] = []; for (let k = 0; k < 3; k++) {
    await p.evaluate(([t, k]) => { Math.random = _rng(700 + k * 13); LM.min = 20 + k * 25; if (window.__buc) window.fmLoop = __buc; sale(t); }, [t, k]); await lista(p); await frena(p);
    const r = await p.evaluate(() => { const f = FM, T = f.my.concat(f.opp), gx = (f._clv.eq === 'my') === f.myAttRight ? f.rightGL : f.leftGL; return { n: T.length, en: T.every(q => q.x > f.leftGL - 40 && q.x < f.rightGL + 40 && q.y > -30 && q.y < f.VH + 30), d: Math.abs(f.ball.x - gx) / 26.4, min: f.minute, cartel: (document.querySelector('#clv-c b') || {}).textContent, eq: f._clv.eq, el: f.my.length, jun: (() => { let n = 0; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (Math.hypot((T[i].x - T[j].x) / 26.4, (T[i].y - T[j].y) / 23.5) < 0.5) n++; return n; })() }; });
    if (r.n !== 22 || !r.en || r.jun > 1 || !r.cartel) once = false, raro.push(t + JSON.stringify(r)); (lugar[t] = lugar[t] || []).push(r);
    const o = await p.evaluate(k => { Math.random = _rng(40 + k); return juega('va'); }, k); out[t].push(o); } }
  chk('las nueve jugadas arrancan con los 22 en la cancha, cada uno en su lugar', once, raro.slice(0, 2).join(' '));
  chk('todas terminan con un resultado que el partido entiende', TIPOS.every(t => out[t].every(o => SAL.includes(o))), TIPOS.map(t => t + ': ' + out[t].join('/')).join(' · '));
  chk('la pelota arranca donde dice la jugada', lugar.penalty.every(r => Math.abs(r.d - 11) < 1) && lugar.contra.every(r => r.d > 40) && lugar.mano.every(r => r.d < 30) && lugar.corner.every(r => r.d < 2), TIPOS.map(t => t + ' ' + lugar[t][0].d.toFixed(0) + ' m').join(' · '));
  chk('la del rival la lleva el rival', ['defense', 'cornerdef', 'opp_penalty'].every(t => lugar[t][0].eq === 'opp') && lugar.attack[0].eq === 'my');
  const tasa = {}; for (const [t, bot, n] of [['mano', 'va', 24], ['mano', '', 24], ['penalty', 'medio', 24], ['penalty', 'va', 24]]) { let g = 0; for (let k = 0; k < n; k++) { await p.evaluate(([t, k]) => { Math.random = _rng(900 + k * 7); LM.min = 20 + k * 2; window.fmLoop = __buc; sale(t); }, [t, k]); await lista(p); await frena(p); if (await p.evaluate(([bot, k]) => { Math.random = _rng(60 + k); return juega(bot); }, [bot, k]) === 'goal') g++; } tasa[t + (bot || 'nada')] = g / n; }
  chk('mano a mano: se hace uno de cada tres; si no tocás nada lo juega la máquina y no rinde más', tasa.manova >= 0.15 && tasa.manova <= 0.65 && tasa.manonada <= tasa.manova + 0.05, `${(tasa.manova * 100).toFixed(0)}% contra ${(tasa.manonada * 100).toFixed(0)}%`);
  chk('un penal al medio puede ser gol (antes lo sacaba siempre con los pies)', tasa.penaltymedio > 0.05, (tasa.penaltymedio * 100).toFixed(0) + '%');
  chk('un penal bien pateado es más de la mitad', tasa.penaltyva >= 0.5, (tasa.penaltyva * 100).toFixed(0) + '%');

  console.log('\n═══ EMPIEZA, TERMINA Y NO DEJA NADA ═══');
  const fin = await p.evaluate(() => { window.fmLoop = __buc; const k = _fin.length; sale('attack'); return k; }); await lista(p); await p.waitForTimeout(400);
  const T1 = await p.evaluate(() => { const gf = LM.gf, ov = document.getElementById('fm-ov').style.display; clvSaltar(); return { ov, sig: document.getElementById('fm-ov').style.display, n: _fin.length, gf: LM.gf === gf, G: Object.keys(G).filter(k => typeof G[k] === 'function').length }; });
  chk('se puede saltear y el partido sigue', T1.ov === 'flex' && T1.sig === 'none' && T1.n === fin + 1 && T1.gf, JSON.stringify(T1));
  await p.evaluate(() => { LM.done = false; lmAutoFinish(); }); await p.waitForFunction(() => _par.played, null, { timeout: 20000 }).catch(() => { }); await p.waitForTimeout(500);
  const T2 = await p.evaluate(() => ({ jug: !!_par.played, FM: !!FM, ov: !!document.getElementById('fm-ov'), lm: !!LM, fn: Object.keys(G).filter(k => typeof G[k] === 'function').length }));
  chk('al terminar el partido se desarma la cancha y queda el resumen', T2.jug && !T2.FM && !T2.ov && !T2.lm && !T2.fn, JSON.stringify(T2)); await p.context().close();
  const v = await abre(900, 520, '0'); await v.evaluate(() => sale('attack')); await v.waitForTimeout(400);
  chk('apagadas, se juegan las de siempre', await v.evaluate(() => !!SIT && !(FM && FM._clv))); await v.context().close();

  console.log('\n═══ LO QUE SE VE ═══');
  for (const [w, h, m] of [[1100, 620, 0], [844, 390, 1], [390, 844, 1]]) {
    const q = await abre(w, h, '1', m), r = {};
    for (const t of ['penalty', 'freekick', 'cornerdef']) {
      await q.evaluate(t => { Math.random = _rng(31); LM.min = 30; if (window.__buc) window.fmLoop = __buc; sale(t); }, t); await lista(q); await frena(q);
      r[t] = await q.evaluate(() => { const f = FM; Math.random = _rng(31); clvArma(f, window._ev); let T = performance.now(); const p0 = performance.now.bind(performance); performance.now = () => T; f.lastTs = T; f.acc = 0; for (let i = 0; i < 45; i++) { T += 33; _FM3.gaps = []; _FM3.prev = 0; __buc(T); } performance.now = p0; cancelAnimationFrame(f.raf); const V = new THREE.Vector3(), cam = _FM3.cam, en = (x, y, z) => { V.set(x, y, z).project(cam); return Math.abs(V.x) < 1 && Math.abs(V.y) < 1 && V.z < 1; }, s = (f._clv.eq === 'my') === f.myAttRight ? 1 : -1, J = _FM3.J.jugs, L = f.my.concat(f.opp), D = f._clv.eq === 'my' ? f.opp : f.my, gi = L.indexOf(D.find(x => x.isGK)), g = J[gi].raiz.position, b = _FM3.J.bola ? _FM3.J.bola.position : { x: (f.ball.x - f.VW / 2) / 26.4, y: .1, z: (f.ball.y - f.VH / 2) / 23.5 };
        // ¿alguien le tapa el arquero a la cámara?
        const c = cam.position, gg = { x: g.x, y: 1.1, z: g.z }; let tapa = 0; J.forEach((j, i) => { if (i === gi || !L[i] || L[i]._sentOff) return; const p = j.raiz.position, dx = gg.x - c.x, dz = gg.z - c.z, q = dx * dx + dz * dz, k = ((p.x - c.x) * dx + (p.z - c.z) * dz) / q; if (k <= 0 || k >= .97) return; const e = Math.hypot(c.x + dx * k - p.x, c.z + dz * k - p.z), y = c.y + (gg.y - c.y) * k; if (e < .22 && y < 1.75) tapa++; });
        return { arq: en(g.x, 1, g.z), pal: en(s * 52.5, 2.44, -3.66) && en(s * 52.5, 2.44, 3.66), bola: en(b.x, .1, b.z), tapa }; });
    }
    chk(`a ${w}×${h}: en el penal, el tiro libre y el córner se ven el arco, el arquero y la pelota`, r.penalty.arq && r.penalty.pal && r.freekick.pal && r.penalty.bola && !r.penalty.tapa && r.freekick.arq && r.freekick.bola && r.cornerdef.arq, JSON.stringify(r));
    if (w === 1100) {
      const z = await q.evaluate(() => { let n = 0; const o = Math.random; Math.random = () => { n++; return o(); }; let T = performance.now(); const p0 = performance.now.bind(performance); performance.now = () => T; for (let i = 0; i < 10; i++) { T += 33; _FM3.gaps = []; _FM3.prev = 0; fm3DFrame(); } performance.now = p0; Math.random = o; return { n, bf: [...document.querySelectorAll('#fm-ov *')].filter(e => { const s = getComputedStyle(e); return e.offsetWidth && s.backdropFilter && s.backdropFilter !== 'none'; }).length, prog: _FM3.R.info.programs.length, gl: _FM3.R.getContext().getError() }; });
      chk('dibujar no gasta azar ni usa vidrio, y la placa no se queja', z.n === 0 && z.bf === 0 && z.gl === 0, JSON.stringify(z));
    }
    await q.context().close();
  }

  console.log('\n═══ EL EQUIPO SUBE ENTERO (16 partidos) ═══');
  const mot = Promise.all([['', 3], ['', 9], ['FM186M.on=false', 3], ['FM186M.on=false', 9]].map(([s, q]) => partidos(s, q, 4)));
  const M = await mot; M.forEach(r => errs.push(...r.errs)); const con = avance(M[0].S.concat(M[1].S)), sin = avance(M[2].S.concat(M[3].S));
  chk('diez segundos después de ganarla no está ya en el otro arco', con.diez < 25 && con.diez < sin.diez, `${con.diez.toFixed(0)} m, sin la espera ${sin.diez.toFixed(0)} (real 6-12)`);
  chk('la pelota va menos al galope', con.neto < sin.neto - 12, `${con.neto.toFixed(0)} m por minuto contra ${sin.neto.toFixed(0)} (real 83-110)`);
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})();
