// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 167: las copas con todos sus cruces, la tabla nueva y las
// chances, los premios del mes y del año, la gala y la entrega de la copa
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase167.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), errs = [];
  const abre = async (club, lg) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 860 } })).newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_caras', '0'); localStorage.setItem('dt_mute', '1'); }); await p.goto(F);
    await p.evaluate(([club, lg]) => { document.getElementById('teamSelect').style.display = 'none'; setModo('ambos'); if (lg) { setLigaSel(lg); club = Object.keys(TEAMS).find(k => TEAMS[k].name === club); } startGame(club); try { preseasonSaltear(); closeMod(); } catch (e) { } autoFill();
      window.juega = (n, h) => { let g = 0; while (g++ < n) { for (let i = 0; i < 9; i++) { const d = dilemaBloqueante(); if (!d) break; dilemaResolver(d.id, 0); } let k = 0; while (prensaFrena() && k++ < 5) prensaResolver(0); const m = G.calendar.find(x => !x.played); if (!m) break; G.week = Math.max(G.week, m.week); G.day = 7; simMatch(true); if (h) h(m); } G.budget = Math.max(G.budget, 20); }; }, [club, lg]); return p;
  };
  // una llave está bien si cada ronda tiene la mitad, los que juegan ganaron la anterior y lo mío es lo que dice el calendario
  const revisa = () => ll7Todas().map(([k, L]) => { const R = L.r, e = []; R.forEach((r, i) => { const T = r.filter(t => t.a); if (T.some(t => !t.w)) e.push('sin definir ' + i); if (i && !L.bye) { const W = R[i - 1].map(t => t.w).filter(Boolean); if (!(k === 'ucl' && i === 1)) T.forEach(t => [t.a, t.b].forEach(c => { if (c && !W.includes(c)) e.push(c + ' no venía de ganar'); })); } const q = T.flatMap(t => [t.a, t.b]).filter(Boolean); if (new Set(q).size !== q.length) e.push('repetido ' + i); T.forEach(t => { if (t.g && t.b && ((t.g[0] > t.g[1] && t.w !== t.a) || (t.g[0] < t.g[1] && t.w !== t.b) || (t.g[0] === t.g[1] && !t.p))) e.push('ganador mal'); }); });
    const mios = R.map(r => r.find(_ll7Mio)).filter(Boolean), C = G.calendar.filter(m => k === 'nac' ? esCopaNac(m.comp) : k.startsWith('po_') ? m.comp.startsWith(ligaComp() + ' - ' + arFaseLabel(k.slice(3))) : m.comp.startsWith(INT_COPAS[k].pref + ' - ') && !esFaseInt(m.comp)), riv = [...new Set(C.map(m => m.home === G.teamName ? m.away : m.home))], rl = mios.map(t => t.a === G.teamName ? t.b : t.a).filter(Boolean); if (riv.join() !== rl.join()) e.push('mis rivales ' + riv + ' / ' + rl);
    return { k, n: R.map(r => r.filter(t => t.a).length).join('/'), ch: L.ch, e, yo: mios.length }; });

  console.log('\n═══ BOCA, UNA TEMPORADA ═══');
  const p = await abre('boca');
  const m1 = await p.evaluate(() => { const o = {}; juega(3); o.nac = ll7('nac') && ll7('nac').r[0].filter(t => t.a).length; o.temprano = chances7(); juega(19); irTab('cal'); c7Ir('liga'); const q = document.querySelector('#calView .t7'), c = chances7(); let mr = 0; const M = Math.random; Math.random = () => { mr++; return M(); }; _ch7.k = ''; const c2 = chances7(); c7Ir('liga'); Math.random = M;
    o.filas = q.querySelectorAll('.t7-r').length; o.yo = q.querySelectorAll('.t7-r.yo').length; o.pts = [...q.querySelectorAll('.t7-r b')].map(e => +e.textContent); o.forma = q.querySelectorAll('.t7-r.yo .f u').length; o.ch = c && c.yo; o.igual = JSON.stringify(c) === JSON.stringify(c2); o.az = mr; o.zona = q.querySelectorAll('.t7-r').length && [...q.querySelectorAll('.t7-r')].filter(e => !/transparent/.test(e.getAttribute('style'))).length; const f1 = document.querySelector('.fl7').parentElement.textContent; document.querySelector('.fl7 button').click(); o.fecha = f1 !== document.querySelector('.fl7').parentElement.textContent; o.tit = f1;
    o.mes = G.meses7.l.length; o.mesOk = G.meses7.l.every(r => r.mes && r.pibe && r.dtm); const x = G.meses7.l[0].pibe, P = G.squad.concat(G.market).find(z => z.id === x.id); o.pibe = P && P.age; return o; });
  chk('la copa nacional arranca con los 32 y sus cruces', m1.nac === 16, String(m1.nac));
  chk('la tabla: 15 de la zona, la mía marcada, ordenada, con los últimos cinco', m1.filas === 15 && m1.yo === 1 && m1.forma === 5 && m1.pts.every((x, i, a) => !i || a[i - 1] >= x) && m1.zona === 8);
  chk('las chances: salen después de unas fechas, fijas y sin gastar azar', !m1.temprano && m1.ch && m1.ch.po >= 0 && m1.ch.po <= 100 && m1.ch.baja !== null && m1.igual && m1.az === 0, JSON.stringify(m1.ch));
  chk('la fecha se recorre con las flechas', m1.fecha, m1.tit);
  chk('cada cuatro fechas: jugador, sub-21 y técnico del mes', m1.mes >= 2 && m1.mesOk && m1.pibe <= 21, m1.mes + ' meses');
  const f1 = await p.evaluate(rev => { G.trophies = G.trophies || []; const t0 = G.trophies.length, o = {}; juega(90); showSeasonSummary(); o.res = document.getElementById('modOv').innerText; closeMod(); o.ll = (0, eval)('(' + rev + ')')(); const A = G.premAnio; o.c = A.c.map(q => q.k); o.xi = A.xi.map(x => x.pos); o.xiN = new Set(A.xi.map(x => x.n)).size; const S = Object.entries(G.league.scorers).filter(([n]) => !/varios/.test(n)).sort((a, b) => b[1].goals - a[1].goals)[0]; o.gol = [A.c.find(q => q.k === 'gol').n[0].d, S[1].goals]; o.orden = A.c.every(q => q.n.length >= 2 && new Set(q.n.map(x => x.n)).size === q.n.length);
    const W = A.c.filter(q => q.n[0].c === G.teamName && !q.n[0].dt).map(q => [q.k, q.n[0].id]); o.mios = W.length; o.enFicha = W.every(([k, id]) => (G.squad.find(z => z.id === id).prem || []).some(z => z[1] === k && z[0] === G.season)); const j = JSON.stringify(G.premAnio); premAnio7(); showSeasonSummary(); closeMod(); o.una = j === JSON.stringify(G.premAnio); o.camp = G.campeones.filter(x => x.s === G.season).map(x => x.c); o.tro = G.trophies.slice(t0).map(x => x.name); o.trOk = o.tro.every(n => /Supercopa|Recopa|Mundial/.test(n) || G.campeones.some(x => x.c === n && x.w === G.teamName)); if (W.length) { openP(W[0][1], true); o.ficha = !!document.querySelector('#modOv .p7-f'); closeMod(); }
    const fn = []; (function f(x, r) { for (const k in x) { if (typeof x[k] === 'function') fn.push(r + k); else if (x[k] && typeof x[k] === 'object' && r.length < 70) f(x[k], r + k + '.'); } })({ a: G.llaves, b: G.campeones, c: G.premAnio, d: G.premHist, e: G.meses7, f: G.pm7 }, ''); o.fn = fn.length; return o; }, String(revisa));
  chk('todas las copas se juegan enteras y tienen campeón', f1.ll.length >= 5 && f1.ll.every(x => x.ch && !x.e.length), f1.ll.map(x => x.k + ' ' + x.n + (x.e.length ? ' ' + x.e : '')).join(' · '));
  chk('el rival que te toca es uno que ganó', f1.ll.filter(x => x.yo).length >= 1 && f1.ll.every(x => !x.e.some(z => /rivales/.test(z))));
  chk('lo que ganaste figura en los campeones', f1.trOk && f1.camp.length >= 4, f1.tro.join(', ') || 'ninguno');
  chk('la gala: nueve premios, el goleador es el goleador', f1.c.length === 9 && f1.gol[0] === f1.gol[1] + ' goles' && f1.orden, f1.gol.join());
  chk('el once ideal: once distintos, con arquero', f1.xi.length === 11 && f1.xiN === 11 && f1.xi[0] === 'ARQ', f1.xi.join(' '));
  chk('al que gana y es tuyo le queda en la ficha', f1.enFicha && (f1.ficha || !f1.mios), f1.mios + ' premios nuestros');
  chk('se vota una sola vez, y nada es una función', f1.una && !f1.fn && /Ir a la gala/.test(f1.res));
  const g = await p.evaluate(() => { gala7(); let n = 0; const o = { t: [] }; while (document.getElementById('gal7') && n++ < 60) { o.t.push(document.querySelector('#gal7 h2').textContent); gala7Sigue(); } o.n = n; o.fuera = !document.getElementById('gal7'); return o; });
  chk('la gala se recorre entera y se cierra', g.fuera && g.n === 20 && /once ideal/.test(g.t.join()), g.n + ' pasos');
  const v = await p.evaluate(() => { const r = {}; irTab('cal'); for (const k of ['liga', 'lib', 'nac', 'cal', 'prem', 'palma', 'otras']) { c7Ir(k); r[k] = document.getElementById('calView').innerText.length; } c7Ir('lib'); r.br = document.querySelectorAll('.br7 .rd7').length; r.sc = document.documentElement.scrollWidth <= innerWidth; irTab('ov'); r.ov = document.querySelectorAll('#standPrev .t7-r').length; r.blur = [...document.querySelectorAll('.t7 *,.li7 *,.br7 *')].filter(e => { const x = getComputedStyle(e).backdropFilter; return x && x !== 'none'; }).length; return r; });
  chk('las siete páginas de Competencias tienen contenido', ['liga', 'lib', 'nac', 'cal', 'prem', 'palma', 'otras'].every(k => v[k] > 120) && v.br === 4 && v.sc && v.ov >= 5 && v.ov <= 9 && !v.blur, JSON.stringify(v));
  const n2 = await p.evaluate(() => { saveFlush(); const s = JSON.parse(leerSave()); const o = { g: !!s.premAnio && !!s.llaves }; nextSeason(); try { closeMod(); preseasonSaltear(); closeMod(); } catch (e) { } if (dilemaBloqueante()) dilemaResolver(dilemaBloqueante().id, 0); juega(8); o.s = G.season; o.lim = ll7Todas().every(([, L]) => L.s === G.season) && G.campeones.some(x => x.s === G.season - 1); o.hist = G.premHist.length > 5;
    // un guardado sin nada de esto
    const d = JSON.parse(JSON.stringify(G)); ['llaves', 'campeones', 'premAnio', 'premHist', 'meses7', 'pm7', '_cer7', '_mate7'].forEach(k => delete d[k]); d.squad.forEach(z => delete z.prem); escribirSave(JSON.stringify(d)); loadGame(); closeMod(); irTab('cal'); c7Ir('liga'); juega(12); o.viejo = !!G.pm7 && G.campeones !== undefined || !!G.pm7; o.cola = _cq7; return o; });
  chk('la temporada que viene arranca limpia y recuerda a los campeones', n2.g && n2.lim && n2.hist); chk('una partida vieja sigue jugando', n2.viejo);

  console.log('\n═══ LA ENTREGA ═══');
  const c = await p.evaluate(async () => { const o = {}; _cq7 = null; G._cer7 = undefined; cer7Mira(); o.ancla = _cq7; G.trophies.push({ name: 'Copa Argentina', season: G.season }); cer7Mira(); o.cola = _cq7 && _cq7.n; cer7Ya(); o.sinCine = !document.getElementById('cer7'); localStorage.setItem('dt_cine', '1'); _cq7 = { n: 'Copa Argentina', s: G.season }; let mr = 0; const M = Math.random; cer7Ya(); const S = _cr7; for (let i = 0; i < 600 && !(S.R && S.pap); i++) await new Promise(r => setTimeout(r, 50)); cancelAnimationFrame(S.raf); if (!S.R) return o; const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; Math.random = () => { mr++; return M(); };
    const y = []; for (const t of [2, 5, 7.6, 8.2, 12]) { S.t = t - 0.05; S.ult = 1000; _cer7Loop(1050); y.push(+S.copa.position.y.toFixed(2)); } o.y = y; o.papel = S.pap.visible; const h = e3dManos140(S.J[0]); o.man = Math.hypot(h[0] - S.copa.position.x, h[2] - S.copa.position.z); S.t = 15.6; S.ult = 1000; _cer7Loop(1030); o.fin = document.getElementById('cer7').classList.contains('fin'); Math.random = M; window.requestAnimationFrame = raf; o.az = mr; o.n = S.J.length; o.cap = S.L[0].id === (G.roles.captain || S.L[0].id); document.querySelector('#cer7 .c7-f button').click(); o.cierra = !document.getElementById('cer7') && !_cr7; localStorage.setItem('dt_cine', '0'); return o; });
  chk('se dispara al ganar una copa y no con las viejas', !c.ancla && c.cola === 'Copa Argentina' && c.sinCine);
  chk('el capitán la levanta: pasa del pedestal a las manos, arriba de la cabeza', c.y && c.y[0] === 1.34 && c.y[1] === 1.34 && c.y[3] > 2.2 && c.man < 0.08, (c.y || []).join(' → '));
  chk('catorce en el podio, papel picado, sin azar, y se cierra', c.n === 14 && c.papel && c.az === 0 && c.fin && c.cierra);

  console.log('\n═══ EN OTRAS LIGAS ═══');
  const [r, x] = await Promise.all([(async () => { const q = await abre('Real Madrid', 'España'); return q.evaluate(rev => { const o = {}; juega(26); const c = chances7(); o.camp = c && c.camp.reduce((a, z) => a + z[1], 0); o.tit = c && c.tit; // campeón antes de tiempo
      ensureLeague(); const T = G.league.table, L0 = JSON.stringify(T); G._mate7 = undefined; Object.values(T).forEach(t => { t.pts = 20; }); T[G.teamName].pts = 120; o.mate = campeon7(); o.dos = campeon7(); G.campeones = (G.campeones || []).filter(z => z.c !== ligaComp()); G.league.table = JSON.parse(L0); G._mate7 = undefined; juega(90); showSeasonSummary(); closeMod(); o.ll = (0, eval)('(' + rev + ')')(); o.liga = G.campeones.filter(z => z.c === ligaComp() && z.s === G.season).length === 1; return o; }, String(revisa)); })(), (async () => { const q = await abre('América', 'Liga MX'); return q.evaluate(rev => { juega(120); showSeasonSummary(); closeMod(); return { ll: (0, eval)('(' + rev + ')')(), tro: G.trophies.map(t => t.name) }; }, String(revisa)); })()]);
  chk('España: las chances de campeón suman 100 y la Champions va con sus 36', r.tit && r.camp >= 95 && r.camp <= 105 && r.ll.some(z => z.k === 'ucl' && /^8\/8\/4\/2\/1$/.test(z.n)) && r.ll.every(z => z.ch && !z.e.length), r.ll.map(z => z.k + ' ' + z.n + ' ' + z.e).join(' · '));
  chk('campeón cuando ya no lo alcanzan, una sola vez', r.mate && !r.dos && r.liga);
  chk('México: las dos liguillas con sus cruces de verdad', x.ll.filter(z => z.k.startsWith('po_')).length === 2 && x.ll.every(z => z.ch && !z.e.length), x.ll.map(z => z.k + ' ' + z.n + ' ' + z.e).join(' · '));
  chk('sin errores', !errs.length, [...new Set(errs)].slice(0, 3).join(' · '));
  await b.close(); console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERROR', e); process.exit(1); });
