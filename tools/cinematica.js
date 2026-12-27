// ════════════════════════════════════════════════════
// ¿SE MUEVEN COMO PERSONAS? (Fase 182)
// ════════════════════════════════════════════════════
// Cómo arranca, frena y dobla cada jugador: la MISMA cuenta para el juego y para
// los dos partidos reales de Metrica (datos abiertos, ver tools/vara-real.js).
// En segundos de PANTALLA (3D). Posiciones a 25 por segundo, suavizadas igual.
//   node tools/cinematica.js [partidos=4] [semilla=1] [--set=] [--file=]
//   node tools/cinematica.js --real=<carpeta>
const path = require('path'), fs = require('fs');
// lo que da cada partido real con esta misma cuenta
const REAL = { "acelera p50 · p90 · p99 (m/s²)": ["0.8 · 1.9 · 3.8", "0.8 · 2 · 4"], "frena p50 · p90 · p99": ["0.8 · 2.1 · 4.7", "0.8 · 2.1 · 4.9"], "% del tiempo a más de 3 m/s²": ["1.8", "2"], "de 2 a 5 m/s: segundos (p10 · p50)": ["0.92 · 1.72", "0.88 · 1.72"], "dobla °/s p50 · p90 · p99": ["11 · 39 · 84", "12 · 39 · 86"], "corriendo dobla °/s p50 · p90 · p99": ["8 · 26 · 51", "9 · 26 · 53"], "fuerza de costado p90 · p99 (m/s²)": ["1.9 · 3.8", "1.9 · 3.8"], "cambia de ritmo (por jugador y minuto)": ["5.2", "5.4"], "se da vuelta en 1 s (por minuto)": ["0.13", "0.14"], "arranca a correr (por minuto)": ["0.8", "0.84"], "corre: dura s (p50 · p90)": ["2.3 · 6.2", "2 · 5.4"], "corre: largo m (p50 · p90)": ["10.5 · 33", "9.2 · 28.2"], "camino derecho en 3 s (%)": ["94", "94"], "tirones: jerk p50 · p90": ["0.8 · 3.2", "0.9 · 3.6"] };
// S: tramos de juego vivo; cada tramo = { jugador: [[x,y] a 25/s en metros] }
function cuenta(S) {
  const W = 5, dt = 0.04, q = (a, p) => { if (!a.length) return 0; a.sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * p))]; };
  const acel = [], fren = [], giro = [], giroR = [], lat = [], arr = [], dur = [], lar = [], jer = []; let seg = 0, camb = 0, vueltas = 0, arranques = 0, rec = 0, dsp = 0, n = 0, fuerte = 0;
  for (const s of S) for (const P of Object.values(s)) {
    if (P.length < 40) continue; const N = P.length, X = [], Y = [];
    for (let i = 0; i < N; i++) { let a = 0, b = 0, c = 0; for (let k = Math.max(0, i - W); k <= Math.min(N - 1, i + W); k++) { a += P[k][0]; b += P[k][1]; c++; } X.push(a / c); Y.push(b / c); }
    const vx = [], vy = [], v = []; for (let i = 2; i < N - 2; i++) { const a = (X[i + 2] - X[i - 2]) / (4 * dt), b = (Y[i + 2] - Y[i - 2]) / (4 * dt); vx.push(a); vy.push(b); v.push(Math.hypot(a, b)); }
    seg += v.length * dt; let ini = -1, ulV = -9, pA = 0;
    for (let i = 3; i < v.length - 3; i++) {
      n++; const at = (v[i + 3] - v[i - 3]) / (6 * dt); if (Math.abs(at) < 15) { if (at > 0.3) acel.push(at); else if (at < -0.3) fren.push(-at); if (Math.abs(at) > 3) fuerte++; if (i > 3) jer.push(Math.abs(at - pA) / dt); pA = at; }
      if (v[i] > 1.5) { let d = Math.atan2(vy[i + 3], vx[i + 3]) - Math.atan2(vy[i - 3], vx[i - 3]); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const g = Math.abs(d) / (6 * dt); giro.push(g * 57.3); if (v[i] > 4) giroR.push(g * 57.3); lat.push(g * v[i]); }
      if (v[i] > 4) { if (ini < 0) ini = i; } else if (ini >= 0) { const t = (i - ini) * dt; if (t > 0.25) { dur.push(t); let L = 0; for (let k = ini; k < i; k++) L += v[k] * dt; lar.push(L); } ini = -1; }
      // de caminando (menos de 2) a corriendo (más de 5): cuánto tarda
      if (v[i] <= 2 && v[i + 1] > 2) { for (let k = i + 1; k < Math.min(v.length, i + 100); k++) { if (v[k] <= 2) break; if (v[k] > 5) { arr.push((k - i) * dt); arranques++; break; } } }
    }
    for (let i = 0; i + 25 < v.length; i += 25) { const a = v[i], b = v[i + 25]; if (Math.abs(a - b) > 1.5) camb++; if (a > 1.8 && b > 1.8) { const c = (vx[i] * vx[i + 25] + vy[i] * vy[i + 25]) / (a * b); if (c < 0) vueltas++; } }
    for (let i = 0; i + 75 < N; i += 75) { let L = 0; for (let k = i + 1; k <= i + 75; k++) L += Math.hypot(X[k] - X[k - 1], Y[k] - Y[k - 1]); if (L > 4) { rec += L; dsp += Math.hypot(X[i + 75] - X[i], Y[i + 75] - Y[i]); } }
  }
  const M = seg / 60 || 1, r = (x, k = 1) => +x.toFixed(k);
  return { 'acelera p50 · p90 · p99 (m/s²)': [q(acel, .5), q(acel, .9), q(acel, .99)].map(x => r(x)).join(' · '), 'frena p50 · p90 · p99': [q(fren, .5), q(fren, .9), q(fren, .99)].map(x => r(x)).join(' · '), '% del tiempo a más de 3 m/s²': r(100 * fuerte / n),
    'de 2 a 5 m/s: segundos (p10 · p50)': [q(arr, .1), q(arr, .5)].map(x => r(x, 2)).join(' · '), 'dobla °/s p50 · p90 · p99': [q(giro, .5), q(giro, .9), q(giro, .99)].map(x => r(x, 0)).join(' · '), 'corriendo dobla °/s p50 · p90 · p99': [q(giroR, .5), q(giroR, .9), q(giroR, .99)].map(x => r(x, 0)).join(' · '), 'fuerza de costado p90 · p99 (m/s²)': [q(lat, .9), q(lat, .99)].map(x => r(x)).join(' · '),
    'cambia de ritmo (por jugador y minuto)': r(camb / M), 'se da vuelta en 1 s (por minuto)': r(vueltas / M, 2), 'arranca a correr (por minuto)': r(arranques / M, 2), 'corre: dura s (p50 · p90)': [q(dur, .5), q(dur, .9)].map(x => r(x)).join(' · '), 'corre: largo m (p50 · p90)': [q(lar, .5), q(lar, .9)].map(x => r(x)).join(' · '), 'camino derecho en 3 s (%)': r(100 * dsp / rec, 0), 'tirones: jerk p50 · p90': [q(jer, .5), q(jer, .9)].map(x => r(x)).join(' · ') };
}
async function jugar(b, { file, seed = 1, n = 4, set = ''}) {
  const pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto('file://' + path.resolve(file || path.join(__dirname, '..', 'director-tecnico.html'))); await pg.waitForTimeout(250);
  const r = await pg.evaluate(({ N, SEED, SET }) => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(SEED * 7919 + 13); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } if (SET) (0, eval)(SET);
    let sem = 0; const oI = window.fmInit; window.fmInit = function () { Math.random = rng(sem); return oI.apply(this, arguments); }; const raf = window.requestAnimationFrame, S = [], paso = 0.04 / (0.0093 / 0.55);
    for (let m = 0; m < N; m++) {
      try { let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (prensaPend()) prensaResolver(0); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); if (!nx) break; G.week = nx.week; G.day = 7; sem = (SEED * 100003 + m * 7717) >>> 0; Math.random = rng(sem + 1);
      let arm = 0; window.requestAnimationFrame = cb => { if (!arm) { arm = 1; cb(performance.now()); arm = 0; } return 0; }; startFullMatch(true); window.requestAnimationFrame = raf; const f = FM; window.matchWeather = 'soleado';
      let t = 0, c = null, prox = 0; const all = () => [...f.my.map((p, i) => ['m' + i, p]), ...f.opp.map((p, i) => ['o' + i, p])], ant = {};
      while (FM === f && f.phase !== 'done' && t < 60000) { for (const [k, p] of all()) ant[k] = [p.x, p.y]; fmTick(1); t++; if (f.phase !== 'play') { if (c) { S.push(c); c = null; } continue; } if (!c) { c = {}; prox = t; }
        while (prox <= t) { const u = 1 - (t - prox); for (const [k, p] of all()) { if (p.isGK || p._sentOff) continue; const a = ant[k]; (c[k] = c[k] || []).push([+((a[0] + (p.x - a[0]) * u - f.leftGL) / 26.4).toFixed(3), +((a[1] + (p.y - a[1]) * u) / 23.5).toFixed(3)]); } prox += paso; } }
      if (c) S.push(c); try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0';
    } return S;
  }, { N: n, SEED: seed, SET: set }); await pg.close(); return { S: r, errs };
}
function reales(D) { // tramos de juego vivo de cada partido
  return [1, 2].map(g => { const rd = t => fs.readFileSync(path.join(D, `g${g}_RawTrackingData_${t}_Team.csv`), 'utf8').split('\n').slice(3), H = rd('Home'), A = rd('Away'), EV = fs.readFileSync(path.join(D, `g${g}_RawEventsData.csv`), 'utf8').split('\n').slice(1).filter(Boolean).map(l => l.split(','));
    // vivo: hay pelota en los datos (Metrica la deja vacía con el juego parado)
    const S = []; let c = null; for (let i = 0; i < H.length; i++) { const h = H[i].split(','), a = (A[i] || '').split(','); if (h.length < 10) break; const bx = +h[h.length - 2]; if (!isFinite(bx) || h[h.length - 2] === 'NaN') { if (c) { S.push(c); c = null; } continue; } if (!c) c = {};
      [[h, 'H'], [a, 'A']].forEach(([l, k]) => { for (let j = 3; j < l.length - 2; j += 2) { if (l[j] === 'NaN') continue; if (j === 3) continue; const x = +l[j], y = +l[j + 1]; if (isFinite(x)) (c[k + j] = c[k + j] || []).push([x * 105, y * 68]); } }); }
    if (c) S.push(c); return cuenta(S); });
}
module.exports = { cuenta, jugar, REAL };
if (require.main === module) (async () => {
  const A = process.argv.slice(2), o = Object.fromEntries(A.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; })), pos = A.filter(a => !a.startsWith('--'));
  if (o.real) { console.log(JSON.stringify(reales(o.real), null, 1)); return; }
  const { chromium } = require('playwright'), b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), n = +pos[0] || 4, s = +pos[1] || 1;
  const R = await Promise.all([0, 1].map(k => jugar(b, { file: o.file, seed: s + k, n: Math.ceil(n / 2), set: o.set || '' }))); await b.close(); const E = R.flatMap(r => r.errs); if (E.length) console.log('ERRORES', E.slice(0, 3));
  const V = cuenta(R.flatMap(r => r.S)); for (const k in V) console.log(k.padEnd(44) + String(V[k]).padEnd(22) + (REAL[k] ? 'real ' + REAL[k].join('  |  ') : ''));
})();
