// ════════════════════════════════════════════════════
// ¿SE NOTA EN LA CANCHA? (Fase 141)
// ════════════════════════════════════════════════════
// Juega los MISMOS partidos (misma semilla, mismos rivales) con dos o más
// órdenes distintas del técnico y dice qué cambió en lo que hace TU equipo.
// Es el arnés determinista de arnes11.js (mismas cuatro reglas) mirando el
// comportamiento de un solo equipo.
//
//   node tools/tactica11.js [n=10] [semilla=1] "Alta:G.pressure='Alta'" "Baja:G.pressure='Baja'"
//     --file=otro.html  --club=boca
//   Cada brazo es "nombre:código" (se corre con eval indirecto antes de jugar).
//   Compara cada brazo contra el PRIMERO: media, y en cuántos partidos subió/bajó.
//   ⚠️ Mirá los signos, no el promedio: 10 de 10 es un efecto; 6 de 10, una moneda.
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), opt = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const pos = args.filter(a => !a.startsWith('--')), nums = pos.filter(a => /^\d+$/.test(a)), N = +nums[0] || 10, SEED = +nums[1] || 1;
const BR = pos.filter(a => !/^\d+$/.test(a)).map(a => { const i = a.indexOf(':'); return { n: a.slice(0, i), c: a.slice(i + 1) }; });
const FILE = path.resolve(opt.file || path.join(__dirname, '..', 'director-tecnico.html')), CLUB = opt.club || 'boca';
async function correr(b, set, o) {
  const pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_modo', 'ambos'); } catch (e) { } });
  await pg.goto('file://' + FILE, { waitUntil: 'load' }); await pg.waitForTimeout(250);
  const res = await pg.evaluate(({ N, SEED, CLUB, SET }) => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(SEED * 7919 + 13); document.getElementById('teamSelect').style.display = 'none';
    try { setModo('ambos'); } catch (e) { } startGame(CLUB); try { autoFill(); preseasonSaltear(); closeMod(); } catch (e) { }
    TAC_INSTR.forEach(t => { G[t.k] = t.v[1]; });           // todo en el medio: cada brazo mueve lo suyo
    G.ord = {}; G.ordJug = {}; if (SET) (0, eval)(SET);
    let cur = null, sem = 0; const oInit = window.fmInit; window.fmInit = function () { Math.random = rng(sem); return oInit.apply(this, arguments); };
    const oTP = window.fmTeamPass; window.fmTeamPass = function (team, i) { const f = FM, b = f.ball, vx = b.vx, vy = b.vy, air = b.air; const r = oTP.apply(this, arguments); if (cur && team === 'opp') cur.pR++;
      if (cur && team === 'my' && (b.vx !== vx || b.vy !== vy)) { const s = f.myAttRight ? 1 : -1, v = Math.hypot(b.vx, b.vy) || 1; cur.p++; if (b.vx * s / v > 0.35) cur.ade++; if (b.vx * s / v < -0.35) cur.atr++; if (b.air > 12) cur.lar++; cur.vel += v; } return r; };
    const oST = window.fmStat; window.fmStat = function (t, k) { if (cur && k === 'shots') { const f = FM, m = t === 'my'; cur[m ? 'rem' : 'remR']++; if (m) { const gx = f.myAttRight ? f.rightGL : f.leftGL, d = Math.abs(gx - f.ball.x) / (f.rightGL - f.leftGL) * 105; if (d > 20) cur.lejos++; const q = f.my.slice().sort((a, z) => Math.hypot(a.x - f.ball.x, a.y - f.ball.y) - Math.hypot(z.x - f.ball.x, z.y - f.ball.y))[0]; if (q) q._tr = (q._tr || 0) + 1; } } if (cur && k === 'foul' && t === 'my') cur.fal++; return oST.apply(this, arguments); };
    const oSay = window.fmSay; window.fmSay = function (k, t, n) { if (cur && t === 'my' && k === 'dribble') { cur.gam++; const q = FM.my.find(p => p.name === n); if (q) q._tg = (q._tg || 0) + 1; } return oSay.apply(this, arguments); };
    const oPat = window.fmPatea; window.fmPatea = function (p) { if (cur && p) p._tp = (p._tp || 0) + 1; return oPat.apply(this, arguments); };
    const raf0 = window.requestAnimationFrame, out = [];
    for (let m = 0; m < N; m++) {
      try { let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (typeof prensaPend === 'function' && prensaPend()) prensaResolver(0); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); if (!nx) break; G.week = nx.week; G.day = 7;
      sem = (SEED * 100003 + m * 7717) >>> 0; Math.random = rng(sem + 1); window.matchWeather = 'soleado';
      cur = { p: 0, ade: 0, atr: 0, lar: 0, vel: 0, rem: 0, remR: 0, lejos: 0, fal: 0, gam: 0, pR: 0 };
      window.requestAnimationFrame = cb => { if (!window._arm) { window._arm = 1; cb(performance.now()); window._arm = 0; } return 0; }; try { startFullMatch(true); } catch (e) { out.push({ err: String(e) }); continue; } window.requestAnimationFrame = raf0;
      const f = FM; if (!f) { out.push({ err: 'sin FM' }); continue; } window.matchWeather = 'soleado';
      let t = 0, ant = null, izq = 0, cen = 0, der = 0, pm = 0, pt = 0, recN = 0, recX = 0, recA = 0, lin = 0, linN = 0, linA = 0, linAN = 0, an = 0, anN = 0, pres = 0, presN = 0, rap = 0, cer = 0, cerN = 0, cerA = 0, cerAN = 0, tR = 0, nR = 0, mk = 0, mkN = 0, fig = 0, figN = 0, resT = 0, resN = 0, rs = null, vaA = 0, vaN = 0; const F0 = f.opp.filter(p => !p.isGK).sort((a, z) => (z.attrs.dri + z.attrs.sho + z.attrs.pas) - (a.attrs.dri + a.attrs.sho + a.attrs.pas))[0]; const pend = [], jx = f.my.map(() => [0, 0, 0]);
      let trT = -1, trX = 0, trF = 0, trS = 0, trN = 0;
      while (FM === f && f.phase !== 'done' && t < 45000) { fmTick(1); t++; if (f.phase === 'restart' || f.restart) { if (f.restart && f.restart.team === 'my' && f.restart.type !== 'corner') { resT++; if (rs !== f.restart) { rs = f.restart; resN++; } } } if (f.phase !== 'play') continue; const r = f.myAttRight, W = f.rightGL - f.leftGL, pc = x => (r ? x - f.leftGL : f.rightGL - x) / W * 100, b = f.ball, bx = pc(b.x), ps = f.possSide;
        if (f._transSide === 'my' && f._transT !== trT) { trT = f._transT; trX = bx; trF = t + 180; } if (trF && t >= trF) { trS += (bx - trX) * W / 2640; trN++; trF = 0; }   // Fase 146: metros ganados en los 3 s después de recuperar
       
        if (ps) { pt++; if (ps === 'my') pm++; if (ant && ps !== ant && ps === 'my') { recN++; recX += bx; if (bx > 55) recA++; if (bx < 60) pend.push(t); } if (ant !== ps && ps === 'opp') nR++; if (ps === 'opp') { tR++; if (f.poss) { figN++; if (f.poss === F0) fig++; } } ant = ps; }
        while (pend.length && t - pend[0] > 260) pend.shift(); if (ps === 'my' && bx > 70 && pend.length) { rap++; pend.length = 0; } if (ps === 'opp') pend.length = 0;
        if (ps === 'my' && bx > 62) { const y = r ? b.y : f.VH - b.y; if (y < f.VH * 0.36) izq++; else if (y > f.VH * 0.64) der++; else cen++; }
        if (t % 20 === 0) { const c = f.my.filter(p => !p.isGK && !p._sentOff), xs = c.map(p => pc(p.x)).sort((a, z) => a - z), l = (xs[0] + xs[1] + xs[2] + xs[3]) / 4; if (ps === 'opp') { lin += l; linN++; let d = 1e9; const q = f.poss; if (q) { c.forEach(p => { d = Math.min(d, Math.hypot(p.x - q.x, p.y - q.y)); }); pres += d; presN++; const n8 = c.filter(p => Math.hypot(p.x - q.x, p.y - q.y) < 230).length; cer += n8; cerN++; if (bx > 50) { cerA += n8; cerAN++; } } const o2 = f.opp.filter(p => !p.isGK && !p._sentOff); o2.forEach(o => { let z = 1e9; c.forEach(p => { z = Math.min(z, Math.hypot(p.x - o.x, p.y - o.y)); }); mk += z; mkN++; }); } else if (ps === 'my') { linA += l; linAN++; const ys = c.map(p => p.y); if (bx > 60) { vaA += c.filter(p => pc(p.x) > 80).length; vaN++; } an += (Math.max(...ys) - Math.min(...ys)) / f.VH * 68; anN++; }
          f.my.forEach((p, i) => { if (jx[i]) { jx[i][0] += pc(p.x); jx[i][1] += (r ? p.y : f.VH - p.y) / f.VH * 100; jx[i][2]++; } }); } }
      const L = f.learn || {}, z = izq + cen + der || 1, C = cur;
      out.push({ rival: f.oppName, golF: f.myG, golC: f.oppG, rem: C.rem, remR: C.remR, lejosPct: C.rem ? C.lejos / C.rem * 100 : 0, pases: C.p, adelPct: C.ade / Math.max(1, C.p) * 100, atrasPct: C.atr / Math.max(1, C.p) * 100, largoPct: C.lar / Math.max(1, C.p) * 100, poses: pm / Math.max(1, pt) * 100,
        izqPct: izq / z * 100, cenPct: cen / z * 100, derPct: der / z * 100, recup: recN, recupX: recX / Math.max(1, recN), recupArr: recA, rapidas: rap, lineaDef: lin / Math.max(1, linN), lineaAtq: linA / Math.max(1, linAN), ancho: an / Math.max(1, anN), presDist: pres / Math.max(1, presN) / 26.4, cerca: cer / Math.max(1, cerN), cercaArr: cerA / Math.max(1, cerAN), durRival: tR / Math.max(1, nR), contraM: trS / Math.max(1, trN), offRival: f.stat.opp.off || 0, marcaM: mk / Math.max(1, mkN) / 26.4, figura: fig / Math.max(1, figN) * 100, pasesRival: C.pR, ritmo: C.p / Math.max(1, pm) * 1000, bandaPct: (izq + der) / z * 100, energia: (a => a.reduce((x, p) => x + (p.stam === undefined ? 100 : p.stam), 0) / a.length)(f.my.filter(p => !p.isGK)), sacaCorto: (g => g.length ? g.filter(x => (x.tipo || x) === 'corto').length / g.length * 100 : null)((f._x100gk || []).filter(x => !x.team || x.team === 'my')), gambetas: C.gam, espera: resT / Math.max(1, resN), alArea: vaA / Math.max(1, vaN), faltas: C.fal, x: Object.assign({}, f._x100 || {}, { centros: L.centros || 0 }), jug: jx.map((v, i) => [f.my[i] && f.my[i].role, +(v[0] / Math.max(1, v[2])).toFixed(1), +(v[1] / Math.max(1, v[2])).toFixed(1), ...['_tp', '_tr', '_tg'].map(k => (f.my[i] && f.my[i][k]) || 0)]) });
      cur = null; try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0';
    } return out;
  }, { N: (o && o.N) || N, SEED: (o && o.SEED) || SEED, CLUB, SET: set });
  await pg.close(); return { res, errs };
}
module.exports = { correr };
if (require.main === module) (async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), R = []; let i = 0;
  await Promise.all(Array.from({ length: Math.min(4, BR.length) }, async () => { while (i < BR.length) { const k = i++; R[k] = await correr(b, BR[k].c); } })); await b.close();
  if (opt.jug) String(opt.jug).split(',').forEach(j => { console.log('jugador ' + j + ' (' + R[0].res[0].jug[j][0] + ')  [x%, y%, toques, remates, gambetas] por partido');
    R.forEach((r, k) => { const v = [1, 2, 3, 4, 5].map(c => r.res.reduce((a, x) => a + x.jug[j][c], 0) / r.res.length); console.log('  ' + BR[k].n.padEnd(12) + v.map(x => x.toFixed(1).padStart(8)).join('')); }); });
  R.forEach((r, k) => { if (r.errs.length) console.log('ERRORES', BR[k].n, r.errs.slice(0, 3)); });
  const ks = Object.keys(R[0].res.find(x => !x.err)).filter(k => typeof R[0].res[0][k] === 'number'), W = 24;
  console.log(('n=' + N + ' semilla=' + SEED).padEnd(11) + BR.map(x => x.n.padStart(W)).join(''));
  const X = new Set(); R.forEach(r => r.res.forEach(x => Object.keys(x.x || {}).forEach(k => X.add(k)))); const val = (x, k) => k in x ? x[k] : (x.x || {})[k] || 0;
  for (const k of ks.concat(opt.x ? String(opt.x).split(',') : ['centros'])) { const base = R[0].res; console.log(k.padEnd(11) + R.map((r, q) => { let s = 0, up = 0, dn = 0, n = 0; r.res.forEach((x, j) => { if (x.err || base[j].err) return; n++; const v = val(x, k), w = val(base[j], k); s += v; if (v > w + 1e-9) up++; else if (v < w - 1e-9) dn++; }); return ((s / n).toFixed(1) + (q ? ` (${up}↑${dn}↓)` : '')).padStart(W); }).join('')); }
})();
