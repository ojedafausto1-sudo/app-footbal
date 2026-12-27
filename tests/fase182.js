// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 182: los jugadores pesan (arrancan, frenan y doblan como
// personas), cada uno tiene su perfil y su ficha se nota y se ve en el partido
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase182.js
const path = require('path'), { chromium } = require('playwright'), { spawn } = require('child_process');
const RAIZ = path.join(__dirname, '..'), F = 'file://' + path.resolve(RAIZ, 'director-tecnico.html'), C = require('../tools/cinematica.js');
let ok = 0, fail = 0; const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };
const nums = s => String(s).split(' · ').map(Number);
(async () => {
  const fichas = new Promise(r => { let o = ''; const h = spawn('node', [path.join(RAIZ, 'tools', 'fichas11.js'), '24', '7'], { env: process.env }); h.stdout.on('data', d => o += d); h.on('close', () => r(o)); });
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), errs = [];
  const abre = async (w, h) => { const p = await b.newPage({ viewport: { width: w || 1000, height: h || 700 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { if (!sessionStorage.x) { localStorage.clear(); sessionStorage.x = 1; } localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); }); await p.goto(F); await p.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } }); return p; };
  const p = await abre();

  console.log('\n═══ CADA UNO CON SU PERFIL ═══');
  const A = await p.evaluate(() => {
    const T = [...G.market, ...G.squad], q = n => T.find(x => _nn182(x.name) === _nn182(n)), D = {}, W = {};
    T.filter(x => x.rat >= 65 && x.rat < 85).forEach(x => { const o = D[x.pos] = D[x.pos] || { n: 0, s: {}, c: {} }; o.n++; for (const k in x.attrs) { const v = x.attrs[k] - x.rat; o.s[k] = (o.s[k] || 0) + v; o.c[k] = (o.c[k] || 0) + v * v; } });
    const sd = (P, k) => { const o = D[P], m = o.s[k] / o.n; return Math.sqrt(o.c[k] / o.n - m * m); };
    // la media del puesto no se mueve: el corrimiento pesado da cero
    let peor = 0; T.slice(0, 4000).forEach(x => { const d = perfil182(x), w = PESO182[x.pos]; if (!d) return; let a = 0, b = 0; for (const k in w) { a += w[k] * d[k]; b += w[k]; } if (Object.values(d).every(v => v > -20 && v < 15)) peor = Math.max(peor, Math.abs(a / b)); });
    const vj = T.filter(x => x.pos === 'EI' && x.rat >= 65 && x.age >= 33), jo = T.filter(x => x.pos === 'EI' && x.rat >= 65 && x.age <= 24), av = (L, k) => L.reduce((a, x) => a + x.attrs[k] - x.rat, 0) / L.length;
    const al = T.filter(x => x.pos === 'DFC' && x.height >= 192), ba = T.filter(x => x.pos === 'DFC' && x.height > 150 && x.height <= 182);
    const pa = q('Leandro Paredes'), mb = q('Kylian Mbappé'), ha = q('Erling Haaland');
    return { sd: [sd('DFC', 'VEL'), sd('DC', 'PAS'), sd('MC', 'VEL')], peor, edad: [av(vj, 'VEL'), av(jo, 'VEL')], alt: [av(al, 'VEL'), av(ba, 'VEL'), av(al, 'FIS'), av(ba, 'FIS')], pa: pa && [pa.attrs.VEL, pa.attrs.PAS, pa.rat], mb: mb && [mb.attrs.VEL, mb.attrs.DEF], ha: ha && [ha.attrs.FIS, ha.attrs.PAS], igual: JSON.stringify(perfil182(pa)) === JSON.stringify(perfil182(pa)), tipo: T.slice(0, 3000).every(x => !TIPO182[x.pos] || tipo182(x)) };
  });
  chk('dos del mismo puesto ya no son el mismo jugador', A.sd.every(x => x > 6), 'desvío VEL de los centrales, PAS de los nueve y VEL de los volantes: ' + A.sd.map(x => x.toFixed(1)).join(' · ') + ' (antes 2,6)');
  chk('lo que sube por un lado baja por el otro: la media queda donde estaba', A.peor < 0.6, A.peor.toFixed(2));
  chk('con los años se pierde velocidad', A.edad[0] < A.edad[1] - 5, A.edad.map(x => x.toFixed(1)).join(' contra '));
  chk('el alto es más lento y más fuerte', A.alt[0] < A.alt[1] && A.alt[2] > A.alt[3], A.alt.map(x => x.toFixed(1)).join(' · '));
  chk('los conocidos juegan como juegan: Paredes lento y con pase, Mbappé rápido, Haaland fuerte', A.pa && A.pa[0] < A.pa[2] - 12 && A.pa[1] > A.pa[2] + 5 && A.mb[0] >= 95 && A.ha[0] >= 95 && A.ha[1] < 80, JSON.stringify([A.pa, A.mb, A.ha]));
  chk('es siempre el mismo y todos tienen su tipo', A.igual && A.tipo);

  console.log('\n═══ UNA PARTIDA DE ANTES ═══');
  const V = await p.evaluate(() => {
    const q = G.squad.find(x => /Paredes/.test(x.name)); G.squad.concat(G.market).forEach(x => { x.attrs = genA(x.pos, x.rat); }); delete G._tp182; const v0 = q.attrs.VEL; saveGame(); G = null; loadGame(); const q1 = G.squad.find(x => /Paredes/.test(x.name)), v1 = q1.attrs.VEL; saveGame(); G = null; loadGame(); const v2 = G.squad.find(x => /Paredes/.test(x.name)).attrs.VEL;
    let fn = 0; const esc = (o, d) => { if (!o || typeof o !== 'object' || d > 6) return; for (const k in o) { if (typeof o[k] === 'function') fn++; else esc(o[k], d + 1); } }; esc(Object.assign({}, G, { market: [] }), 0); return { v0, v1, v2, fn, m: G._tp182 };
  });
  chk('al cargarla, cada uno toma su perfil una sola vez', V.v1 < V.v0 - 8 && V.v2 === V.v1 && V.m === 1, `Paredes VEL ${V.v0} → ${V.v1} → ${V.v2}`);
  chk('nada que viva en la partida es una función', V.fn === 0);

  console.log('\n═══ EL PARTIDO SIMULADO: LOS CRUCES ═══');
  const X = await p.evaluate(() => {
    const nx = G.calendar.find(x => !x.played && !x.friendly), S = matchStrengths(nx), x0 = xgDeS(S), S1 = Object.assign({}, S, { cru: null }), x1 = xgDeS(S1);
    const gv = G.squad.map(q => q.attrs.VEL); const ri = G.calendar.filter(x => !x.played && !x.friendly).slice(0, 8), cu = () => ri.reduce((a, m) => a + matchStrengths(m).cru.my, 0) / ri.length;   // contra uno solo puede estar en el tope
    G.squad.forEach(q => { q.attrs.VEL = Math.min(99, q.attrs.VEL + 14); }); const Sv = cu(); G.squad.forEach((q, i) => { q.attrs.VEL = Math.max(30, gv[i] - 14); }); const Sl = cu(); G.squad.forEach((q, i) => { q.attrs.VEL = gv[i]; });
    let s = 0, n = 0; for (const lg of ['Liga ARG', 'Premier', 'España', 'Italia', 'Brasil']) { const E = clubesDeLiga(lg).map(c => typeof c === 'string' ? c : c.name).filter(c => c !== G.teamName).map(c => { _cru182 = null; return cru182Rival(c); }).filter(Boolean); for (const a of E) for (const z of E) if (a !== z) { s += cru182Lado(a, z).m; n++; } } _cru182 = null;
    const t0 = performance.now(); for (let i = 0; i < 50; i++) matchStrengths(nx); const ms = (performance.now() - t0) / 50; showPreMatch(nx); const h = document.querySelectorAll('.cr182').length; closeMod();
    return { my: S.cru && S.cru.my, op: S.cru && S.cru.op, r: [x0.my / x1.my, x0.op / x1.op], vel: Sv / Sl, med: s / n, ms, h, vieja: xgDeS({ avgR: 75, oppRat: 70, myS: .8, oppS: .75, homeBonus: .03, diffMod: 0 }).my > 0 };
  });
  chk('cuentan en los goles esperados de los dos', X.my && Math.abs(X.r[0] - X.my) < 1e-9 && Math.abs(X.r[1] - X.op) < 1e-9, X.my.toFixed(2) + ' y ' + X.op.toFixed(2));
  chk('más rápidos arriba, más goles (14 puntos menos contra 14 más)', X.vel > 1.03, '×' + X.vel.toFixed(3));
  chk('en promedio no regalan nada (la dificultad no se movió)', Math.abs(X.med - 1) < 0.035, X.med.toFixed(3) + ' en 5 ligas');
  chk('la previa los muestra, y no cuesta', X.h === 10 && X.ms < 12, X.h + ' filas, ' + X.ms.toFixed(1) + ' ms');

  console.log('\n═══ LOS JUGADORES PESAN ═══');
  const [k0, k1] = await Promise.all([C.jugar(b, { file: path.join(RAIZ, 'director-tecnico.html'), seed: 3, n: 3, set: 'FM182.on=false' }), C.jugar(b, { file: path.join(RAIZ, 'director-tecnico.html'), seed: 3, n: 3 })]), v0 = C.cuenta(k0.S), v1 = C.cuenta(k1.S), g = (v, k) => nums(v[Object.keys(v).find(q => q.startsWith(k))]);
  errs.push(...k0.errs, ...k1.errs);
  chk('aceleran como personas', g(v1, 'acelera')[1] < 4.3 && g(v0, 'acelera')[1] > 5, `p90 ${g(v0, 'acelera')[1]} → ${g(v1, 'acelera')[1]} m/s² (real 2)`);
  chk('y frenan', g(v1, 'frena')[1] < 4.8, `p90 ${g(v0, 'frena')[1]} → ${g(v1, 'frena')[1]} (real 2,1)`);
  chk('de caminar a correr tardan', g(v1, 'de 2 a 5')[1] > 0.95, `${g(v0, 'de 2 a 5')[1]} → ${g(v1, 'de 2 a 5')[1]} s (real 1,7)`);
  chk('no se dan vuelta de golpe', g(v1, 'se da vuelta')[0] < g(v0, 'se da vuelta')[0] * 0.5, `${g(v0, 'se da vuelta')[0]} → ${g(v1, 'se da vuelta')[0]} por minuto (real 0,14)`);

  console.log('\n═══ LA FICHA DE CADA UNO SE NOTA (24 partidos comunes) ═══');
  const T = await fichas, L = {}; T.split('\n').forEach(l => { const m = /^(.{34})atributo .*?\s{2,}([\d.]+) → ([\d.]+)/.exec(l); if (m) L[m[1].trim()] = [+m[2], +m[3]]; }); const f = (k, d, t) => { const q = L[Object.keys(L).find(x => x.startsWith(k))] || [0, 0]; chk(t, q[1] - q[0] > d, q.join(' → ')); };
  if (/ERRORES/.test(T)) errs.push(T.split('\n')[0]);
  f('VEL · punta', 2, 'el rápido corre más'); f('PAS', 3, 'al que sabe le llegan más pases'); f('REG · gambetas que salen', 12, 'al habilidoso le salen más gambetas'); f('REG · gambetas que intenta', 0.5, 'y encara más'); f('DEF', 14, 'el que marca gana más quites'); f('altura', 4, 'el alto gana de arriba');

  console.log('\n═══ Y SE VE ═══');
  const Z = await p.evaluate(() => {
    const nx = G.calendar.find(x => !x.played && !x.friendly); G.calendar.forEach(x => { if (x.friendly) x.played = true; }); G.week = nx.week; G.day = 7; let arm = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = cb => { if (!arm) { arm = 1; cb(performance.now()); arm = 0; } return 0; }; startFullMatch(true); window.requestAnimationFrame = raf;
    const f = FM; let t = 0, n = 0, ant = null, ej = [], raro = 0; while (FM && f.phase !== 'done' && t < 60000) { fmTick(1); t++; if (f._du182 && f._du182 !== ant) { ant = f._du182; n++; const x = fm182DuTxt(ant); ej.push(x[0] + ': ' + ant.w.name + ' ' + x[1] + ' le gana a ' + ant.l.name + ' ' + x[2]); if (/undefined|NaN/.test(x.join())) raro++; } }
    // anotar no gasta azar
    let az = 0; const o = Math.random; Math.random = () => { az++; return o(); }; fm182Sigue(f); fm182Fin(f); if (f._du182) fm182DuTxt(f._du182); Math.random = o; fmEnd(); return { n, ej: ej.slice(0, 3), raro, az, l: document.querySelectorAll('.l182 tbody tr').length, tx: (document.querySelector('.l182') || {}).textContent || '' };
  });
  chk('los duelos salen con el número que los decidió', Z.n >= 12 && !Z.raro, Z.n + ' en el partido · ' + Z.ej.join(' | '));
  chk('al final, lo que hizo cada uno al lado de su atributo', Z.l >= 22 && !/undefined|NaN/.test(Z.tx), Z.l + ' jugadores');
  chk('mirar y anotar no cambia el partido', Z.az === 0);
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})();
