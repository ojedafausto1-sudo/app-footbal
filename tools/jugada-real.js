// ════════════════════════════════════════════════════
// ¿SE JUEGA COMO EN UN PARTIDO DE VERDAD? (Fase 148)
// ════════════════════════════════════════════════════
// tools/vara-real.js mira DÓNDE están los 22; ésta mira la JUGADA: cuánto tiene
// la pelota cada uno, cuántos pases y de qué largo, dónde y cómo se pierde, y
// cuántos llegan al área. Sale sólo de las posiciones de los 22 y la pelota
// (nada del motor), así la misma cuenta sirve para el juego y para un partido real.
//
//   node tools/jugada-real.js [partidos=4] [semilla=1] [--set="FM148.on=false"] [--file=otro.html]
//   node tools/jugada-real.js --real=<carpeta>   → recalcula las columnas reales
//
// Los partidos reales son los de Metrica Sports (ver vara-real.js).
// ⚠️ 90 minutos van en ~4: remates y centros por minuto de pelota viva son por
// fuerza muchos más que en la realidad, y ésas también son pelotas que se pierden.
// ⚠️ Con 4 partidos «posesiones por minuto» se mueve ±1: para comparar dos
// versiones, 16 partidos (4 semillas).
const path = require('path'), fs = require('fs');
const md = a => { a = a.filter(x => x != null && !isNaN(x)).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };
const av = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, pq = (a, q) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * q))] : 0; };
// quién la tuvo de verdad en un tramo, en orden
function tenencias(s) {
  let suelta = 0; const runs = []; let cur = null;
    s.forEach((f, i) => { let b = null, bd = 99; for (const p of f.p) { const d = Math.hypot(p[0] - f.bx, p[1] - f.by); if (d < bd) { bd = d; b = p; } } if (bd > 1.5) { suelta++; return; }
      if (cur && cur.id === b[3] && f.t - cur.t1 <= 0.45) { cur.t1 = f.t; cur.i1 = i; } else runs.push(cur = { id: b[3], tm: b[4], gk: b[2], t0: f.t, t1: f.t, i0: i, i1: i }); });
    const V = (i, j) => { i = Math.max(0, i); j = Math.min(s.length - 1, j); const dt = s[j].t - s[i].t || 1; return [(s[j].bx - s[i].bx) / dt, (s[j].by - s[i].by) / dt]; };
    // la tuvo de verdad: la aguantó o le cambió la dirección; el rival al que el pase le pasó rozando no cuenta
    let R = runs.filter(r => { if (r.t1 - r.t0 >= 0.6) return true; const a = V(r.i0 - 2, r.i0), b = V(r.i1, r.i1 + 2); return Math.hypot(a[0] - b[0], a[1] - b[1]) > 3.5; });
    for (let v = 0; v < 2; v++) R = R.filter((r, k) => { const a = R[k - 1], b = R[k + 1]; return !(a && b && r.t1 - r.t0 < 0.45 && a.tm !== r.tm && b.tm === a.tm); });
  return { R, suelta, V };
}
// tramos de pelota viva: [{t, bx, by, p:[[x, y, arquero, id, equipo 0/1]], d: hacia dónde ataca el equipo 0}] a 10 por segundo, en metros
function jugadas(tramos) {
  const holds = [], carr = [], vel = [], recib = [], pases = [], pos = [], alto = [], area = [], area27 = [], zy = [0, 0, 0]; let vivo = 0, n = 0, suelta = 0;
  for (const s of tramos) {
    if (s.length < 5) continue; vivo += s[s.length - 1].t - s[0].t; n += s.length; const _t = tenencias(s), R = _t.R; suelta += _t.suelta;
    let c = null; R.forEach((r, k) => {
      const f0 = s[r.i0], f1 = s[r.i1], m0 = f0.p.find(p => p[3] === r.id), m1 = f1.p.find(p => p[3] === r.id), nx = R[k + 1]; if (!m0 || !m1) return;
      if (!r.gk) { holds.push(r.t1 - r.t0); const cd = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]); carr.push(cd); if (r.t1 - r.t0 > 1) vel.push(cd / (r.t1 - r.t0)); recib.push(f0.p.reduce((a, p) => p[4] !== r.tm ? Math.min(a, Math.hypot(p[0] - m0[0], p[1] - m0[1])) : a, 99)); }
      if (!c || c.tm !== r.tm) { c = { tm: r.tm, n: 0, t0: r.t0 }; pos.push(c); } c.n++; c.t1 = r.t1;
      if (nx && nx.id !== r.id && !r.gk) { const g = s[nx.i0]; pases.push({ ok: nx.tm === r.tm, L: Math.hypot(g.bx - f1.bx, g.by - f1.by) }); }
    });
    for (let i = 0; i < s.length; i += 5) { const f = s[i]; let ow = null; for (const r of R) if (r.i0 <= i) ow = r; if (!ow) continue; const dir = (ow.tm === 0 ? 1 : -1) * f.d, X = x => dir > 0 ? x : 105 - x, bx = X(f.bx); zy[f.by < 17 ? 0 : f.by < 51 ? 1 : 2]++;
      const df = f.p.filter(p => p[4] !== ow.tm && !p[2]).map(p => X(p[0])).sort((a, b) => b - a); if (df.length > 4) alto.push(av(df.slice(0, 4)) - bx);
      if (bx > 78) { const c = f.p.filter(p => p[4] === ow.tm && !p[2] && X(p[0]) > 88.5 && Math.abs(p[1] - 34) < 20.2).length; area27.push(c); if (bx > 88.5) area.push(c); } }
  }
  const M = vivo / 60 || 1, ok = pases.filter(p => p.ok), mal = pases.filter(p => !p.ok), r = x => +x.toFixed(2), pc = (a, b) => +(100 * a / Math.max(1, b)).toFixed(1);
  return { 'minutos vivos': r(M), 'posesiones por minuto': r(pos.length / M), 'segundos por posesión': r(md(pos.map(p => p.t1 - p.t0))), 'pases que llegan %': pc(ok.length, pases.length), 'pases de más de 25 m %': pc(ok.filter(p => p.L > 25).length, ok.length),
    'la tiene (s)': r(md(holds)), 'la tiene más de 3 s %': pc(holds.filter(x => x > 3).length, holds.length), 'conduce, p90 (m)': r(pq(carr, 0.9)), 'velocidad conduciendo (m/s)': r(md(vel)), 'rival al recibir (m)': r(md(recib)),
    'pierde cuerpo a cuerpo /min': r(mal.filter(p => p.L < 2.5).length / M), 'pierde el pase corto /min': r(mal.filter(p => p.L >= 2.5 && p.L < 25).length / M), 'pierde el pelotazo /min': r(mal.filter(p => p.L >= 25).length / M),
    'pelota suelta %': pc(suelta, n), 'por las bandas %': pc(zy[0] + zy[2], zy[0] + zy[1] + zy[2]), 'última línea detrás de la pelota (m)': r(md(alto)), 'compañeros en el área con la pelota a 27 m': r(av(area27)), 'compañeros en el área con la pelota a 16 m': r(av(area)) };
}
const REAL = { 'posesiones por minuto': [5.88, 5.65], 'segundos por posesión': [5, 4.2], 'pases que llegan %': [82.2, 87], 'pases de más de 25 m %': [11.9, 9.1], 'la tiene (s)': [1.08, 1], 'la tiene más de 3 s %': [14.3, 11], 'conduce, p90 (m)': [11.05, 9.91],
  'velocidad conduciendo (m/s)': [2.53, 2.47], 'rival al recibir (m)': [5.4, 5.33], 'pierde cuerpo a cuerpo /min': [1.04, 0.89], 'pierde el pase corto /min': [1.6, 1.35], 'pierde el pelotazo /min': [0.39, 0.36], 'pelota suelta %': [38.9, 37.8], 'por las bandas %': [48, 52],
  'última línea detrás de la pelota (m)': [18.84, 17.87], 'compañeros en el área con la pelota a 27 m': [1.89, 1.75], 'compañeros en el área con la pelota a 16 m': [2.79, 3.03] };
const FILE0 = path.join(__dirname, '..', 'director-tecnico.html');
async function jugar(b, { file, seed = 1, n = 4, set = '' } = {}) {
  const pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto('file://' + path.resolve(file || FILE0)); await pg.waitForTimeout(250);
  const r = await pg.evaluate(({ N, SEED, SET }) => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(SEED * 7919 + 13); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } if (SET) (0, eval)(SET);
    let sem = 0; const oI = window.fmInit; window.fmInit = function () { Math.random = rng(sem); return oI.apply(this, arguments); }; const raf = window.requestAnimationFrame, T = [], st = {}, R = x => Math.round(x * 100) / 100;
    for (let m = 0; m < N; m++) {
      try { let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (prensaPend()) prensaResolver(0); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); if (!nx) break; G.week = nx.week; G.day = 7; sem = (SEED * 100003 + m * 7717) >>> 0;
      let arm = 0; window.requestAnimationFrame = cb => { if (!arm) { arm = 1; cb(performance.now()); arm = 0; } return 0; }; startFullMatch(true); window.requestAnimationFrame = raf; const f = FM; window.matchWeather = 'soleado'; let t = 0, s = [];
      const P = (p, i, e) => [R((p.x - f.leftGL) / 26.4), R(p.y / 23.5), !!p.isGK, i + 'ab'[e], e], L = (a, e) => a.map((p, i) => [p, i]).filter(z => !z[0]._sentOff).map(z => P(z[0], z[1], e));
      while (FM === f && f.phase !== 'done' && t < 60000) { fmTick(1); t++; if (f.phase !== 'play') { if (s.length) T.push(s); s = []; continue; }
        if (t % 6 === 0) s.push({ t: R(t / 59), bx: R((f.ball.x - f.leftGL) / 26.4), by: R(f.ball.y / 23.5), p: L(f.my, 0).concat(L(f.opp, 1)), d: f.myAttRight ? 1 : -1 }); } if (s.length) T.push(s);
      ['my', 'opp'].forEach(q => ['shots', 'sot', 'corner', 'foul'].forEach(k => { st[k] = (st[k] || 0) + (f.stat[q][k] || 0) / N; })); st.goles = (st.goles || 0) + (f.myG + f.oppG) / N; st.gF = (st.gF || 0) + f.myG / N;
      try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0';
    } return { T, st };
  }, { N: n, SEED: seed, SET: set });
  await pg.close(); return { tramos: r.T, st: r.st, errs };
}
function tramosReales(D, g) {
  {
    const rd = f => fs.readFileSync(path.join(D, 'g' + g + '_' + f), 'utf8').split('\n'), H = rd('RawTrackingData_Home_Team.csv'), A = rd('RawTrackingData_Away_Team.csv');
    const col = L => { const h = L[2].split(','), r = []; h.forEach((x, i) => { if (/^Player/.test(x)) r.push([x, i]); }); return { r, b: h.indexOf('Ball') }; }, cH = col(H), cA = col(A), T = [], dir = {}; let s = [];
    for (let i = 3; i < H.length; i++) { const fr = +H[i].slice(0, 20).split(',')[1]; if (fr % 5 !== 0 && fr % 5 !== 2) continue; const h = H[i].split(','), a = (A[i] || '').split(','); if (h.length < 10 || a.length < 10) continue;
      const t = +h[2], bx = +h[cH.b], by = +h[cH.b + 1]; if (isNaN(bx) || bx < 0 || bx > 1 || by < 0 || by > 1) { if (s.length) T.push(s); s = []; continue; }
      const P = (v, c, k, e) => c.r.map(([n, j]) => [+v[j] * 105, +v[j + 1] * 68, n === k, n + e, e]).filter(p => !isNaN(p[0])), p = P(h, cH, 'Player11', 0).concat(P(a, cA, 'Player25', 1)); if (dir[h[0]] === undefined) dir[h[0]] = p.find(q => q[2] && q[4] === 0)[0] < 52.5 ? 1 : -1;
      if (s.length && t - s[s.length - 1].t > 0.5) { T.push(s); s = []; } s.push({ t, bx: bx * 105, by: by * 68, p, d: dir[h[0]] }); } T.push(s);
    return T;
  }
}
function deReal(D) { for (const g of [1, 2]) console.log('REAL, partido', g, JSON.stringify(jugadas(tramosReales(D, g)), null, 1)); }
module.exports = { jugadas, jugar, REAL, tenencias, tramosReales };
if (require.main === module) (async () => {
  const args = process.argv.slice(2), op = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; })), nu = args.filter(a => /^\d+$/.test(a));
  if (op.real) return deReal(op.real);
  const { chromium } = require('playwright'), b = await chromium.launch(), r = await jugar(b, { n: +nu[0] || 4, seed: +nu[1] || 1, set: op.set || '', file: op.file }); await b.close(); const J = jugadas(r.tramos);
  for (const k in REAL) console.log(k.padEnd(46), String(J[k]).padEnd(10), 'real: ' + REAL[k].join('  ·  '));
  console.log('\npor partido: ' + Object.entries(r.st).map(([k, v]) => k + ' ' + v.toFixed(1)).join(' · ')); if (r.errs.length) console.log('ERRORES', r.errs.slice(0, 3));
})();
