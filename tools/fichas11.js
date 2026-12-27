// ════════════════════════════════════════════════════
// ¿SE NOTA LA FICHA DE CADA UNO? (Fase 182)
// ════════════════════════════════════════════════════
// tools/atributos11.js cambia un atributo de TODO el equipo. Esto mira partidos
// comunes, con los planteles como son, y separa a los jugadores en tres según el
// atributo que manda en cada cosa: el tercio más bajo contra el más alto.
//   node tools/fichas11.js [partidos=12] [semilla=1] [--set=] [--file=] [--club=boca]
const path = require('path'), { chromium } = require('playwright');
const A = process.argv.slice(2), o = Object.fromEntries(A.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; })), pos = A.filter(a => !a.startsWith('--')), N = +pos[0] || 12, SEED = +pos[1] || 1;
async function correr(b, n, seed) {
  const pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto('file://' + path.resolve(o.file || path.join(__dirname, '..', 'director-tecnico.html'))); await pg.waitForTimeout(200);
  const r = await pg.evaluate(({ N, SEED, SET, CLUB }) => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(SEED * 7919 + 13); document.getElementById('teamSelect').style.display = 'none'; startGame(CLUB); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } if (SET) (0, eval)(SET);
    let sem = 0; const oI = window.fmInit; window.fmInit = function () { Math.random = rng(sem); return oI.apply(this, arguments); }; const raf = window.requestAnimationFrame, L = [], M = [];
    for (let m = 0; m < N; m++) {
      try { let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (prensaPend()) prensaResolver(0); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); if (!nx) break; G.week = nx.week; G.day = 7; sem = (SEED * 100003 + m * 7717) >>> 0; Math.random = rng(sem + 1);
      let arm = 0; window.requestAnimationFrame = cb => { if (!arm) { arm = 1; cb(performance.now()); arm = 0; } return 0; }; startFullMatch(true); window.requestAnimationFrame = raf; const f = FM; window.matchWeather = 'soleado'; let t = 0; while (FM === f && f.phase !== 'done' && t < 60000) { fmTick(1); t++; }
      f.my.concat(f.opp).map(p => p._l182).concat((f._lv182 || []).map(z => z.l)).forEach(l => { if (l && l.at0) L.push(l); }); const s = f.stat; M.push([f.myG + f.oppG, s.my.shots + s.opp.shots, s.my.sot + s.opp.sot, s.my.pass + s.opp.pass, s.my.foul + s.opp.foul, s.my.corner + s.opp.corner]);
      try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0';
    } return { L, M };
  }, { N: n, SEED: seed, SET: o.set || '', CLUB: o.club || 'boca' }); await pg.close(); return { ...r, errs };
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), k = Math.min(4, N), R = await Promise.all(Array.from({ length: k }, (_, i) => correr(b, Math.ceil(N / k), SEED * 10 + i))); await b.close();
  const E = R.flatMap(r => r.errs); if (E.length) console.log('ERRORES', E.slice(0, 3)); const L = R.flatMap(r => r.L), M = R.flatMap(r => r.M), C = L.filter(l => !l.at0.g);
  const T = (nom, a, val, w) => { const X = C.filter(l => w(l) > 0).sort((x, y) => x.at0[a] - y.at0[a]), n = X.length / 3 | 0, g = q => { let s = 0, t = 0, z = 0; q.forEach(l => { s += val(l) * w(l); t += w(l); z += l.at0[a]; }); return [t ? s / t : 0, z / q.length, t]; }, b0 = g(X.slice(0, n)), a0 = g(X.slice(-n)); console.log(nom.padEnd(34) + `atributo ${b0[1].toFixed(0)} → ${a0[1].toFixed(0)}`.padEnd(24) + `${b0[0].toFixed(1)} → ${a0[0].toFixed(1)}`.padEnd(18) + `(${b0[2].toFixed(0)} y ${a0[2].toFixed(0)} casos)`); };
  T('VEL · punta (km/h)', 'v', l => l.v * 3.6, l => l.d > 400 ? 1 : 0); T('PAS · pases que llegan %', 'p', l => l.pa[1] ? l.pa[0] / l.pa[1] * 100 : 0, l => l.pa[1]); T('REG · gambetas que salen %', 'r', l => l.rg[1] ? l.rg[0] / l.rg[1] * 100 : 0, l => l.rg[1]); T('REG · gambetas que intenta', 'r', l => l.rg[1], l => l.d > 400 ? 1 : 0); T('DEF · quites que gana %', 'd', l => l.df[1] ? l.df[0] / l.df[1] * 100 : 0, l => l.df[1]); T('altura · gana de arriba %', 'h', l => l.ae[1] ? l.ae[0] / l.ae[1] * 100 : 0, l => l.ae[1]); T('TIR · goles cada 100 remates', 't', l => l.ti[1] ? l.ti[2] / l.ti[1] * 100 : 0, l => l.ti[1]); T('VEL · carreras que gana %', 'v', l => l.ca[1] ? l.ca[0] / l.ca[1] * 100 : 0, l => l.ca[1]); T('FIS · metros que corre', 'f', l => l.d, l => l.d > 400 ? 1 : 0);
  const m = i => (M.reduce((a, x) => a + x[i], 0) / M.length).toFixed(1); console.log(`${M.length} partidos · goles ${m(0)} · remates ${m(1)} · al arco ${m(2)} · pases ${m(3)} · faltas ${m(4)} · córners ${m(5)}`);
})();
