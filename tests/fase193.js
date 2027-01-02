// VERIFICACIÓN FASE 193: las historias de barrio, los periodistas, las redes, tu nombre y el menú de años
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase193.js
const path = require('path'), { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { c ? ok++ : fail++; console.log(`  ${c ? '✓' : '✗'} ${n}${d ? ' — ' + d : ''}`); };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), errs = [];
  const abre = async (modo, o = {}) => {
    const p = await (await b.newContext({ viewport: { width: o.w || 1280, height: o.h || 860 } })).newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.addInitScript(n => { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_mute', '1'); if (n !== null) localStorage.setItem('dt_yo', n); }, o.n === undefined ? 'Fausto' : o.n); await p.goto(F);
    if (modo) await p.evaluate(m => { document.getElementById('teamSelect').style.display = 'none'; setModo(m); startGame('boca'); try { preseasonSaltear(); closeMod(); } catch (e) { } autoFill(); G.week = 14; G.budget = 60; }, modo);
    return p;
  };
  const juega = (p, n) => p.evaluate(n => { let j = 0, v = 0; while (j < n && v++ < n * 6) { let g = 0; while (g++ < 20 && (dilemaBloqueante() || prensaPend())) { const d = dilemaBloqueante(); if (d) dilemaResolver(d.id, ~~(Math.random() * d.ops.length)); else prensaResolver(0); } const m = G.calendar.find(x => !x.played); if (!m) break; G.week = Math.max(G.week, m.week); G.day = 7; simMatch(true); closeMod(); if (m.played && !m.friendly) j++; } return j; }, n);

  console.log('\n═══ ANTES DE EMPEZAR ═══');
  const i = await abre(null), I = await i.evaluate(async () => { const o = {}; ini170('carrera'); o.yo = document.getElementById('tsYo').value; const L = () => [...document.querySelectorAll('#tsLista .tsn')].map(x => x.textContent.trim());
    o.cer = document.querySelector('.an-l').hidden; _an193 = true; tsRender(); const B = [...document.querySelectorAll('.an-b')]; o.n = B.length; o.txt = B.filter(x => !x.querySelector('span').textContent).length; o.act = document.querySelectorAll('.an-b.on').length;
    _an193 = false; tsIr(2, 'Argentina'); tsIr(3, 'Liga ARG'); const a = L(); o.abc = a.every((x, k) => !k || _tsNorm(a[k - 1]).localeCompare(_tsNorm(x), 'es') <= 0); o.k = a.length; ordPoner193('niv'); o.niv = L()[0]; o.igual = L().length === a.length; ordPoner193('abc'); return o; });
  chk('el menú de años: cerrado de entrada, con qué tenía cada uno', I.cer && I.n >= 26 && !I.txt && I.act === 1, I.n + ' años');
  chk('los clubes salen por abecedario, o por nivel si lo pedís', I.abc && I.k === 30 && I.niv === 'River Plate' && I.igual, I.niv);
  await i.evaluate(() => tsSetTemporada(2005)); await i.waitForFunction(() => tempActual() === 2005, null, { timeout: 20000 });
  chk('elegir un año lo carga y el menú se cierra', await i.evaluate(() => document.querySelector('.an-l').hidden && /2005/.test(document.querySelector('.an-c').textContent) && /Ronaldinho/.test(document.querySelector('.an-c').textContent)));

  console.log('\n═══ TU NOMBRE ═══');
  chk('queda de una carrera a la otra', I.yo === 'Fausto');
  const p = await abre('pres'), d = await abre('dt'), s = await abre('dt', { n: '' });
  const N = await d.evaluate(() => { const o = { a: G.dt.name, t: document.getElementById('dtTop').textContent }; yoCambia('<b>El "Loco"</b>'); o.b = G.dt.name; yoCambia('Fausto'); saveGame(); G = null; loadGame(); o.c = G.dt.name + '|' + yoNombre(); closeMod(); funcionModal(); o.m = document.querySelector('.mtitle').textContent; o.i = document.querySelector('.yo193 input').value; closeMod(); return o; });
  chk('siendo DT, el técnico se llama como vos', N.a === 'Fausto' && /Fausto/.test(N.t) && N.c === 'Fausto|Fausto', N.t);
  chk('se cambia desde Tu función y no deja meter código', /^Fausto, sos director/.test(N.m) && N.i === 'Fausto' && !/[<>"]/.test(N.b), N.b);
  chk('sin nombre sigue como siempre', await s.evaluate(() => G.dt.name) === 'Vos');

  console.log('\n═══ LAS HISTORIAS ═══');
  const H = await p.evaluate(() => { const o = { k: 0, mal: [], txt: [] }, foto = JSON.stringify(G), nom = G.squad.map(q => q.name); for (const k in H168) { if (!H168[k].pic) continue; o.k++; G = JSON.parse(foto); const x = H168[k].x ? H168[k].x() : {}; for (const c in H168[k].a) { const A = H168[k].a[c]; if (!A.auto && !A.ops(x).some(z => !z[4])) o.mal.push(k + '.' + c + ' todas cuestan'); for (let i = 0; i < (A.auto ? 1 : A.ops(x).length); i++) for (let v = 0; v < 3; v++) { G = JSON.parse(foto); closeMod(); hisAbre(k, c, JSON.parse(JSON.stringify(x))); let t; if (A.auto) t = G.his.h[0].t; else { const q = dilemaBloqueante(); if (!q) { o.mal.push(k + '.' + c); continue; } const z = q.txt + q.tit + JSON.stringify(q.ops); dilemaResolver(q.id, i); t = q.msg + z; if (q.resuelto !== i || q.msg === 'Decisión tomada.') o.mal.push(k + '.' + c + '.' + i); } if (/undefined|NaN|\[object/.test(t)) o.mal.push(k + ' ' + t.slice(0, 80)); if (k === 'cuernos' && nom.some(n => t.includes(n))) o.mal.push('nombra a un jugador'); } } } G = JSON.parse(foto); closeMod();
    tonoPoner193('tranqui'); let P = 0; for (let i = 0; i < 60; i++) { G.his = null; G.dilemas = []; closeMod(); hisArranca(); Object.keys(G.his.u).forEach(q => { if (H168[q].pic) P++; }); } o.tr = P; tonoPoner193('picante'); P = 0; for (let i = 0; i < 60; i++) { G.his = null; G.dilemas = []; closeMod(); hisArranca(); Object.keys(G.his.u).forEach(q => { if (H168[q].pic) P++; }); } o.pi = P; G = JSON.parse(foto); closeMod(); return o; });
  chk('todas las salidas de las nuevas, y siempre una que no cuesta', H.k >= 13 && !H.mal.length, H.k + ' historias ' + [...new Set(H.mal)].slice(0, 3).join(' | '));
  chk('en tono tranquilo no salen, en picante sí', H.tr === 0 && H.pi > 15, H.pi + ' de 60');

  console.log('\n═══ LOS PERIODISTAS Y LAS REDES ═══');
  const j = await juega(p, 24), C = await p.evaluate(() => { const o = {}, c = G.col; o.n = c.length; o.k = new Set(c.map(q => q.k)).size; o.g = new Set(c.map(q => q.g)).size; o.mal = c.filter(q => /undefined|NaN/.test(q.t) || (/emp[aá]t/i.test(q.t) && !/^(\d+)-\1 /.test(q.p))).map(q => q.t + ' (' + q.p + ')'); o.rep = c.filter((q, i) => c.slice(i + 1, i + 8).some(z => z.t === q.t)).length;
    const q = c[0]; G._perS = -1; G._perAs = -9; const r0 = per193(q.k).r; perHace193(q.id, 'asado'); o.as = per193(q.k).r > r0; perHace193(c[1].id, 'dato'); o.una = !c[1].a; G._perS = -1; const e = c[1].k, r1 = per193(q.k).r; perHace193(c[1].id, 'dato'); o.dato = per193(q.k).r <= r1;
    const f = G.red.f; o.f = f.length; o.fk = new Set(f.map(x => x.k)).size; o.fm = f.filter(x => /undefined|NaN/.test(x.t)).length; o.par = Object.values(CTA193).filter(x => x.par).length; const s0 = G.red.s; redPublica193('banca'); redPublica193('meme'); o.pub = f.filter(x => x.k === 'yo').length; o.kb = JSON.stringify([G.col, G.red, G.per]).length / 1024; o.fn = [G.col, G.red, G.per, G.yo].every(z => JSON.stringify(z) === JSON.stringify(JSON.parse(JSON.stringify(z)))); return o; });
  chk('después de cada partido escriben dos, de todos los colores', j >= 20 && C.n === 24 && C.k >= 5 && C.g >= 2, j + ' partidos, ' + C.k + ' firmas');
  chk('lo que escriben coincide con el partido y no se repite seguido', !C.mal.length && C.rep === 0, C.mal.slice(0, 2).join(' | '));
  chk('un asado acerca, una por semana, y la primicia molesta al resto', C.as && C.una && C.dato);
  chk('las redes se llenan solas, y los famosos dicen que son parodia', C.f >= 30 && C.fk >= 12 && !C.fm && C.par >= 10, C.f + ' posteos de ' + C.fk + ' cuentas');
  chk('publicás una vez por semana', C.pub === 1);
  chk('ocupan poco en la partida', C.kb < 22 && C.fn, C.kb.toFixed(1) + ' KB');
  const P2 = await p.evaluate(() => { const o = {}, K = Object.keys(PER193); o.n = K.length; o.sobre = PERA193().some(a => a[0] === 'sobre') || /sobre'/.test(perHace193.toString()); o.par = K.every(k => COL193[k] && COL193[k].every(z => z.length)) && K.every(k => TIB193[k] || ['lucre', 'gordo'].includes(k));
    const c = { yo: 'Boca', ri: 'River', m: '2-1', gol: '', fig: 'Paredes', peo: '', yc: 'el presidente', p5: 7, pos: 50, rem: 9, gf: 2, ga: 1 }, T = K.flatMap(k => [...COL193[k].flat(), ...Object.values(TIB193[k] || {}).flat()].map(f => f(c))); o.mal = T.filter(t => /undefined|NaN/.test(t)); o.feo = T.filter(t => /mujer|marido|borrach|coim|plata|chorro|ladr/i.test(t)); o.t = T.length;
    const q = col193()[0]; q.a = 0; G._perS = -1; const r = per193(q.k).r; perHace193(q.id, 'piso'); o.piso = per193(q.k).r > r && !!q.m; const foto = JSON.stringify(G); o.dice = perHTML193().includes(PER_AV193); G._col2 = undefined; G.col = [{ id: 1, k: 'gordo', t: 'lo de antes', s: G.season, w: 1, g: 1, p: '' }]; G.red.f.push({ k: 'nacho', t: 'x' }); perHTML193(); o.viejo = !G.col.length && !G.red.f.some(z => PER193[z.k]); G = JSON.parse(foto); return o; });
  chk('son doce periodistas reales, con sus frases, y nadie recibe un sobre', P2.n === 12 && !P2.sobre && P2.par && !P2.mal.length && P2.piso, P2.t + ' frases');
  chk('la pantalla aclara que las frases son del juego, y hablan sólo del partido', P2.dice && !P2.feo.length, P2.feo.slice(0, 2).join(' | '));
  chk('lo que escribió la gente inventada de la 202 no se le adjudica a nadie', P2.viejo);
  const c = await abre('pres', { w: 360, h: 740 }); await juega(c, 3);
  const M = await c.evaluate(() => { let g = 0; while (g++ < 9 && dilemaBloqueante()) dilemaResolver(dilemaBloqueante().id, 0); closeMod(); const o = {}, an = () => document.documentElement.scrollWidth <= innerWidth + 1; irTab('social'); o.r = an() && !!document.querySelector('.po193'); irTab('news'); newsFilter('per'); o.n = an() && document.querySelectorAll('.qq193').length === 12; newsFilter('all'); o.t = !!document.querySelector('.cp193'); G.red = undefined; G.col = undefined; G.per = undefined; irTab('social'); irTab('news'); newsFilter('per'); o.v = document.querySelectorAll('.qq193').length === 12; return o; });
  chk('entran en un celular de 360, y una partida vieja arranca de cero', M.r && M.n && M.t && M.v);
  chk('0 errores de página', !errs.length, [...new Set(errs)].slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})();
