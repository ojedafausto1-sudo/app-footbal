// FASE 142 — se mueven como futbolistas: control, regates, conducciones, desmarques, mano a mano y pelota parada
//   NODE_PATH=/opt/node22/lib/node_modules node tests/fase142.js        (~1 minuto: juega partidos)
const path = require('path'), fs = require('fs'), os = require('os'), { execFile } = require('child_process'), { chromium } = require('playwright');
let ok = 0, mal = 0; const chk = (n, c, d) => { c ? ok++ : mal++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (d !== undefined ? ' — ' + d : '')); };
const RAIZ = path.resolve(__dirname, '..'), URL = 'file://' + path.join(RAIZ, 'director-tecnico.html'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'f142-'));
// los partidos, en paralelo: mirando con el motor nuevo, con el viejo, y jugando con un bot
const movi = (n, args) => new Promise(r => { const j = path.join(TMP, n + '.json'); execFile('node', [path.join(RAIZ, 'tools/movi11.js'), ...args, '--json=' + j], { maxBuffer: 1e8 }, (e, out) => { let res = []; try { res = JSON.parse(fs.readFileSync(j, 'utf8')).res; } catch (x) { } r({ res, out: String(out), m: k => res.reduce((a, x) => a + (x[k] || 0), 0) / (res.length || 1), x: k => res.reduce((a, x) => a + ((x.x || {})[k] || 0), 0) / (res.length || 1) }); }); });
(async () => {
  const partidos = Promise.all([movi('nuevo', ['8', '3']), movi('viejo', ['8', '3', '--set=FM142.on=false']), movi('jugar', ['8', '3', '--jugar'])]);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), errs = [], pg = await b.newPage({ viewport: { width: 1000, height: 700 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); }); await pg.goto(URL, { waitUntil: 'load' });
  await pg.evaluate(() => {
    document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); } catch (e) { } closeMod();
    G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); G.week = nx.week; G.day = 7;
    window.arma = async (mirar) => { try { fmClean(); } catch (e) { } window.matchWeather = 'soleado'; startFullMatch(mirar !== false); await new Promise(r => setTimeout(r, 900)); cancelAnimationFrame(FM.raf); window.matchWeather = 'soleado'; if (mirar === false) { fmCloseHelp(); cancelAnimationFrame(FM.raf); } FM.raf = 0; window.__ruta = 0; for (let i = 0; i < 400; i++) fmTick(1); FM.phase = 'play'; FM.restart = null; return FM; };
    window.fmLoop = () => { };
  });

  console.log('\n═══ LA PELOTA PARADA, ARMADA ═══');
  const P = await pg.evaluate(async () => {
    const o = {}, f = await arma(true), s = f.myAttRight ? 1 : -1, gx = s > 0 ? f.rightGL : f.leftGL, X = 26.4, Y = 23.5, mid = f.VH / 2, d = (a, x, y) => Math.hypot(a.x - x, a.y - y);
    const hasta = (c, n) => { let i = 0; while (i++ < (n || 700) && !c()) fmTick(1); return i; };
    // tiro libre directo a 22 m
    f.opp.forEach((q, i) => { if (!q.isGK) { q.x = gx - s * (6 + i * 2.4) * X; q.y = mid + ((i * 37) % 30 - 15) * Y; } });   // parados donde estarían: entre la pelota y su arco
    f._lastTouch = 'opp'; fmSetRestart('freekick', 'my', gx - s * 22 * X, mid + 60, 'FALTA'); const r = f.restart; hasta(() => r._corre || !f.restart, 460);
    const m2 = q => Math.hypot((q.x - r.x) / X, (q.y - r.y) / Y); o.cl = r._cl; o.muro = (r._muro || []).length; const mu = r._muro || []; o.dMuro = mu.map(q => m2(q)); o.junta = mu.length > 1 ? Math.max(...mu.slice(1).map((q, i) => Math.hypot(q.x - mu[i].x, q.y - mu[i].y))) : 0;
    o.cerca = f.opp.filter(q => !q.isGK && m2(q) < 8.4).length; const t = r._taker; o.carrera = d(t, r.x, r.y) / X; hasta(() => !f.restart, 120); o.tiro = f.ball.isShot === 'my' || f.phase !== 'play'; o.alto = !!f.ball._fk142; o.salta = mu.some(q => q._toqK === TOQ106.salta);
    // de lejos no hay barrera de cuatro
    f.phase = 'play'; f.ball.isShot = null; fmSetRestart('freekick', 'my', f.VW / 2, mid, 'FALTA'); o.lejos = fm142Clase(f, f.restart); hasta(() => !f.restart, 300); o.lejosSale = !f.restart;
    // el lateral
    f.phase = 'play'; fmSetRestart('throw', 'my', f.VW / 2 + s * 100, 10, 'LATERAL'); const L = f.restart; hasta(() => !f.restart, 700); o.latK = L._taker && L._taker._toqK; o.ofrecen = L._pl.filter(z => z.t === 'op').length; o.latMano = f._lat106 && f._lat106.p === L._taker; o.sinOff = !!(f._sinOffside && f._sinOffside.team === 'my');
    // el penal
    f.phase = 'play'; f.ball.vx = f.ball.vy = 0; fmSetRestart('penalty', 'my', gx, mid, 'PENAL'); const Q = f.restart; hasta(() => Q._corre || !f.restart, 460); o.penD = Math.abs(gx - Q.x) / X; o.adentro = f.my.concat(f.opp).filter(p => !p.isGK && p !== Q._taker && Math.abs(gx - p.x) < 16 * X && Math.abs(p.y - mid) < 19 * Y).length; hasta(() => !f.restart, 100); o.penVuela = Math.abs(f.ball.vx) > 5; o.gkVuela = f.opp.some(g => g.isGK && g._dvT0 > 0);
    return o;
  });
  chk('el tiro libre cerca del arco es directo, con barrera de 3 a 5', P.cl === 'directo' && P.muro >= 3 && P.muro <= 5, P.muro + ' hombres');
  chk('la barrera, a 9,15 m y hombro con hombro', P.dMuro.every(m => m > 7.4 && m < 11) && P.junta < 60, P.dMuro.map(m => m.toFixed(1)).join(' · ') + ' m');
  chk('ningún rival adentro de los 9,15', P.cerca === 0, P.cerca);
  chk('el pateador toma carrera y le pega al arco por arriba de la barrera, que salta', P.carrera > 1.2 && P.tiro && P.alto && P.salta, P.carrera.toFixed(1) + ' m de carrera');
  chk('en mitad de cancha no: se juega en corto', P.lejos === 'corto' && P.lejosSale);
  chk('el lateral sale con las manos y se ofrecen 4', P.latMano && P.ofrecen >= 3, P.ofrecen);
  chk('del lateral no hay fuera de juego', P.sinOff);
  chk('el penal: a 11 m, área vacía, y el arquero se tira', Math.abs(P.penD - 11) < 0.6 && P.adentro === 0 && P.penVuela && P.gkVuela, P.adentro + ' en el área');

  console.log('\n═══ REGATES Y EL MANO A MANO ═══');
  const R = await pg.evaluate(async () => {
    const o = { tipos: {}, gana: 0, n: 0, ganaMal: 0, nMal: 0 }, f = await arma(true), s = f.myAttRight ? 1 : -1, p = f.my[9], q = f.opp[3];
    const C = { players: f.my, rivals: f.opp, attRight: f.myAttRight, dirF: s, fieldW: f.rightGL - f.leftGL, mid: f.VH / 2, tgx: s > 0 ? f.rightGL : f.leftGL, ownGX: s > 0 ? f.leftGL : f.rightGL, prof: {}, O: null };
    const duelo = (dri, def) => { p.attrs = Object.assign({}, p.attrs, { dri }); q.attrs = Object.assign({}, q.attrs, { def }); p.stam = 90; let g = 0; for (let i = 0; i < 160; i++) { p.x = f.VW / 2; p.y = f.VH / 2; q.x = p.x + s * 60; q.y = p.y; p._rg = null; q._desT = 0; f.ball.x = p.x + s * 22; f.ball.y = p.y; f.ticks += 200; p._cb = { t0: f.ticks - 40, u: f.ticks, a: 0 }; p._rgN = 0; fm142RegateYa(p, f, q, C); o.tipos[TOQ106_NOM[p._toqK] || p._toqK] = 1; f.ticks += p._rg.T + 1; fm142Regate(p, f, 'my', 1, C); if (p._rg && p._rg.res) g++; f.phase = 'play'; f.restart = null; } return g / 160; };
    o.bueno = duelo(90, 60); o.malo = duelo(60, 90);
    // solo contra el arquero: lo reconoce, y el arquero sale
    f.opp.forEach(z => { if (!z.isGK) { z.x = f.VW / 2 - s * 300; } }); p.x = C.tgx - s * 24 * 26.4; p.y = f.VH / 2; f.ball.x = p.x + s * 20; f.ball.y = p.y; o.solo = fm142Solo(f, p, f.opp, f.myAttRight, f.VH / 2);
    const z = f.opp[4]; z.x = p.x + s * 120; z.y = p.y; o.conUno = fm142Solo(f, p, f.opp, f.myAttRight, f.VH / 2);
    return o;
  });
  chk('hay varios regates distintos', Object.keys(R.tipos).length >= 4, Object.keys(R.tipos).join(', '));
  chk('el gambeteador bueno pasa más que el malo', R.bueno > R.malo + 0.15, (R.bueno * 100).toFixed(0) + '% contra ' + (R.malo * 100).toFixed(0) + '%');
  chk('sabe cuándo está solo contra el arquero', R.solo === true && !R.conUno);

  console.log('\n═══ LOS PARTIDOS ═══');
  const [N, V, J] = await partidos, f1 = x => x.toFixed(1), f2 = x => x.toFixed(2);
  chk('se jugaron los 24', N.res.length === 8 && V.res.length === 8 && J.res.length === 8);
  chk('la pelota se controla: el que la recibe la tiene', N.m('holdMed') > 0.35 && N.m('holdMed') > V.m('holdMed') * 2, f2(V.m('holdMed')) + ' s → ' + f2(N.m('holdMed')) + ' s');
  chk('los pases llegan', N.m('complPct') > 55 && N.m('complPct') > V.m('complPct') + 12, f1(V.m('complPct')) + '% → ' + f1(N.m('complPct')) + '%');
  chk('carreras con la pelota (más de 8 m)', N.m('llevadas8') > 6 && N.m('llevadas8') > V.m('llevadas8') * 1.8, f1(V.m('llevadas8')) + ' → ' + f1(N.m('llevadas8')) + ' por partido');
  chk('sin la pelota caminan y trotan, no corren siempre', N.m('camina') + N.m('quieto') > 13 && N.m('camina') > 24 && N.m('camina') > V.m('camina'), f1(V.m('camina')) + '% → ' + f1(N.m('camina')) + '% caminando');
  // desde la Fase 192 se dan vuelta bien también con la 142 apagada: ya no hay un «antes» peor
  chk('no zigzaguean: van derecho a donde van', N.m('giroGr') < 38 && N.m('giroGr') < V.m('giroGr') * 1.1 && N.m('eficiencia') > 90, f1(V.m('giroGr')) + ' → ' + f1(N.m('giroGr')) + ' °/s');
  chk('hay desmarques al espacio, de apoyo y desdobles', N.x('d_ruptura') > 5 && N.x('d_apoyo') > 1 /* Fase 155: el que viene atrasado no baja a pedirla */ && N.x('d_desdoble') > 1.5, f1(N.x('d_ruptura')) + ' · ' + f1(N.x('d_apoyo')) + ' · ' + f1(N.x('d_desdoble')));
  chk('regates de verdad, y no siempre salen', N.x('rg_si') > 2.5 && N.x('rg_no') > 1.5, f1(N.x('rg_si')) + ' salen, ' + f1(N.x('rg_no')) + ' no');
  chk('el mano a mano se resuelve de varias maneras', ['mm_coloca', 'mm_gambeta', 'mm_area', 'mm_pica', 'mm_pasa'].filter(k => N.x(k) > 0).length >= 3 && N.x('achica') > 1 /* Fase 155: contra una defensa que vuelve hay menos (2,5 a 3 por partido; eran 4) */);
  // Fase 154: medido en los dos partidos reales: 12,6 de 20 en el tercio y 2,7 a menos de 8 m
  chk('no se amontonan', N.m('cerca8') < 4 && N.m('tercio') < 14.5, f1(N.m('cerca8')) + ' a menos de 8 m de la pelota, ' + f1(N.m('tercio')) + ' de 20 en el tercio');
  chk('los goles siguen siendo de fútbol', N.m('goles') > 0.7 && N.m('goles') < 4.6, f2(N.m('goles')) + ' por partido (antes ' + f2(V.m('goles')) + ')');
  // Fase 146: hay 1-3 laterales por partido (antes 20, casi todos regalados), así que acá es ruido: con 80 forzados se mide en fase146
  chk('el lateral casi siempre lo aprovecha el que lo saca', N.m('latRet') / N.m('lat') > 0.35, f1(N.m('latRet') / N.m('lat') * 100) + '%');
  chk('jugando vos: se puede ganar y se puede perder', J.res.some(x => x.gF >= x.gC) && J.m('goles') > 0.8 && J.m('goles') < 5.5, f2(J.m('gF')) + '-' + f2(J.m('gC')));
  chk('sin errores de página', !errs.length && !/ERRORES/.test(N.out + V.out + J.out), errs.join(' | '));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`\n${ok} ✓ · ${mal} ✗`); process.exit(mal ? 1 : 0);
})();
