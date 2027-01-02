// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 187: los pases se parecen a los de la realidad (quién viene, quién no, y
// adónde van los demás), y la charla lo explica
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase187.js     (~40 segundos)
const path = require('path'), { chromium } = require('playwright'), F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0; const errs = [], chk = (n, c, d) => { c ? ok++ : fail++; console.log(`  ${c ? '✓' : '✗'} ${n}${d !== undefined ? ' — ' + d : ''}`); };
(async () => {
  const b = await chromium.launch();
  const abre = async (anio, club, lg, modo) => { const p = await (await b.newContext({ viewport: { width: 412, height: 860 } })).newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE/.test(m.text())) errs.push(m.text().slice(0, 160)); });
    await p.addInitScript(() => { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); }); await p.goto(F);
    await p.evaluate(async ([anio, club, lg, modo]) => { if (anio) { await new Promise(r => cargarTemporada(anio, r)); aplicarTemporada(anio); } setLigaSel(lg); document.getElementById('teamSelect').style.display = 'none'; setModo(modo || 'pres'); startGame(Object.keys(TEAMS).find(k => TEAMS[k].name === club && (TEAMS[k].liga || 'Liga ARG') === lg)); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { }
      window.bus = (n, c) => G.market.find(x => x.name === n && (!c || x.club === c)); window.va = (n, c) => { const p = bus(n, c); return p ? jugadorTeAtiende(p) : null; }; }, [anio, club, lg, modo]); return p; };

  console.log('\n═══ BOCA DEL 2000, SIENDO DT (la captura) ═══');
  const a = await abre(2000, 'Boca Juniors', 'Liga ARG', 'dt');
  const A = await a.evaluate(() => { const o = {}; o.no = [['Raúl', 'Real Madrid'], ['Zinédine Zidane'], ['Steven Gerrard'], ['Alessandro Del Piero'], ['Luís Figo'], ['Álvaro Recoba', 'Inter'], ['Zlatko Zahovic'], ['Hernán Crespo']].map(([n, c]) => [n, va(n, c)]);
    o.si = [['Gabriel Heinze'], ['Lucas Bernardi'], ['Gabriel Milito'], ['Fernando Redondo'], ['Diego Cagna'], ['Pablo Cavallero']].map(([n, c]) => [n, va(n, c)]);
    const L = G.market.filter(q => !esLibre(q) && q.rat >= 74); o.p = L.filter(q => jugadorTeAtiende(q).ok).length / L.length;
    o.sug = []; for (const pos of ['ARQ', 'DFC', 'DFI', 'DFD', 'MCD', 'MC', 'MCO', 'EI', 'ED', 'DC']) for (const q of pedCand({ pos, k: 'puesto' }, [], 6)) o.sug.push([q.name, q.nat, q.lg, q.nat2]); o.sud = o.sug.filter(x => MD_CONF[x[1]] === 'CONMEBOL' || MD_CONF[x[3]] === 'CONMEBOL' || conf187(x[2]) === 'CONMEBOL').length;
    o.dt = necesidadPlantel().flatMap(n => candidatosPara(n, 3)).every(x => jugadorTeAtiende(x.p).ok); o.pl = planCandidatos({ id: 'x', pos: 'DC', tipo: 'titular', nivel: 70, tope: 20, edad: 33 }, 8).every(x => jugadorTeAtiende(x.p).ok);
    o.rec = hbTexto('pres', 'Puede ser Recoba').join(' ').replace(/<[^>]+>/g, ''); o.raul = hbTexto('pres', 'quiero a Raúl').join(' ').replace(/<[^>]+>/g, '');
    o.pal = ['Palermo no se vende', 'ni se te ocurra vender a Palermo', 'a Palermo no lo vendas', 'no quiero que vendan a Palermo', 'Palermo es intransferible'].map(t => { const p = G.squad.find(x => /Palermo/.test(x.name)); p.listed = null; p._dtVende = 0; p._dtProtege = 0; hbTexto('pres', t); return p.listed === 'sale' || p._dtVende ? 0 : 1; });
    openP(bus('Raúl', 'Real Madrid').id, false); o.ficha = (document.querySelector('.fx-va') || {}).textContent; closeMod(); return o; });
  chk('las figuras de Europa no vienen', A.no.every(([, j]) => j && !j.ok), A.no.map(([n, j]) => `${n}: ${j ? j.por : 'no está'}`).join(' · '));
  chk('los que en la realidad podían venir, sí', A.si.filter(([, j]) => j && j.ok).length >= 5, A.si.map(([n, j]) => n + (j ? j.ok ? ' sí' : ' no' : ' —')).join(' · '));
  chk('ya no te atiende cualquiera', A.p < 0.25, (A.p * 100).toFixed(0) + '% de los de 74 o más (antes, 100%)');
  chk('el presidente ofrece sudamericanos o gente que juega acá', A.sug.length >= 12 && A.sud === A.sug.length, (A.sud === A.sug.length ? '' : JSON.stringify(A.sug.filter(x => !/ARG|URU|BRA|COL|PAR|CHI|PER|ECU|BOL|VEN/.test(x[1])))) + A.sug.map(x => x[0]).slice(0, 12).join(', '));
  chk('el técnico y el plan sólo nombran a los que vendrían', A.dt && A.pl);
  chk('cuando dice que no, dice por qué', /Inter/.test(A.rec) && /24/.test(A.rec) && /Europa/.test(A.raul), A.rec);
  chk('«Palermo no se vende» no lo pone en venta', A.pal.every(Boolean), A.pal.join(''));
  chk('la ficha lo avisa antes de llamar', /Hoy no vendría/.test(A.ficha || ''), A.ficha);

  console.log('\n═══ HOY, DESDE TRES CLUBES ═══');
  const B = await abre(0, 'Boca Juniors', 'Liga ARG'), R = await B.evaluate(() => { const o = {}; o.bra = G.market.filter(q => q.nat === 'BRA' && !q.nat2 && q.lg === 'Brasil' && q.rat >= 74 && jugadorTeAtiende(q).ok).length; o.eu = G.market.filter(q => conf187(q.lg) === 'UEFA' && MD_CONF[q.nat] === 'UEFA' && (!q.nat2 || MD_CONF[q.nat2] === 'UEFA') && jugadorTeAtiende(q).ok).length; o.vet = G.market.filter(q => q.nat === 'ARG' && conf187(q.lg) === 'UEFA' && q.rat >= 74 && jugadorTeAtiende(q).ok).length;
    irTab('mkt'); document.getElementById('mkEstado').value = 'vendria'; const t = performance.now(); renderMkt(); o.ms = performance.now() - t; o.fil = document.querySelectorAll('#mkList .mkrow').length; o.op = oportunidades().every(x => x.p.age <= 36); return o; });
  chk('ningún brasileño deja Brasil para venir (0 de 398 en la realidad)', R.bra === 0, R.bra); chk('ni un europeo que juega en Europa', R.eu === 0, R.eu); chk('los argentinos de afuera que ya pueden volver, sí', R.vet >= 8, R.vet);
  chk('el filtro «los que vendrían» anda y no pesa', R.fil > 10 && R.ms < 900 && R.op, `${R.fil} filas, ${R.ms.toFixed(0)} ms`);
  const M = await B.evaluate(() => { const T = [], L = _ligaMap(), S = clubRank().length, o0 = _aiMudar; window._aiMudar = function (q, c, f, t) { T.push({ e: q.age, na: nivelClub(q.club), nb: nivelClub(c), m: ligaBase(L[q.club] || '') === ligaBase(L[c] || ''), rol: rol187(q), t: t || '', nat: q.nat, l: L[c], cl: q.club, c }); return o0.apply(this, arguments); }; for (let i = 0; i < 160; i++) aiUnDia(4); window._aiMudar = o0;
    const med = A => { A = A.map(x => x.nb - x.na).sort((x, y) => x - y); return A.length ? A[A.length >> 1] : 0; }, V = T.filter(x => x.t !== 'prestamo'), jf = V.filter(x => x.rol === 'fig' && x.e < 30); return { n: T.length, misma: T.filter(x => x.m).length / T.length, jf: jf.length, baja: jf.filter(x => x.nb < x.na - 5).length, mf: med(jf), mr: med(V.filter(x => x.rol === 'rec')), mio: T.some(x => x.c === G.teamName), igual: T.some(x => x.c === x.cl) }; });
  chk('tres de cada cuatro pases ajenos, en la misma liga', M.n > 300 && M.misma > 0.62 && M.misma < 0.88, `${(M.misma * 100).toFixed(0)}% de ${M.n} (real 75%, antes 26-37%)`);
  chk('la figura joven sube; el recambio baja', M.mf > 1 && M.mr < -1 && M.baja <= M.jf * 0.03, `figuras ${M.mf.toFixed(1)}, recambios ${M.mr.toFixed(1)} (real +5 y −5); ${M.baja} de ${M.jf} figuras bajaron mucho`);
  chk('nadie se muda a tu club ni al suyo', !M.mio && !M.igual);
  const O = await B.evaluate(() => { const L = _ligaMap(), Q = G.squad.slice().sort((a, b) => b.val - a.val), f = [], s = []; for (let i = 0; i < 40; i++) { f.push(buildBuyOffer(Q[0], false).from); s.push(buildBuyOffer(Q[16], true).from); } const nv = A => A.map(nivelClub).sort((a, b) => a - b)[20]; return { f: nv(f), s: nv(s), mio: nivelClub(G.teamName), loc: s.filter(c => ligaBase(L[c]) === 'Liga ARG').length, w: [sellWillingness(Object.assign({}, Q[0], { wantsOut: false }), { from: 'Guillermo Brown' }), sellWillingness(Object.assign({}, Q[0], { wantsOut: false }), { from: f[0] })], von: f.concat(s).every(c => c && c !== G.teamName) }; });
  chk('por tu figura vienen de arriba; por el suplente, casi siempre de acá', O.f > O.mio && O.s < O.mio && O.loc >= 15 && O.von, `nivel ${O.f} y ${O.s} (Boca ${O.mio}); ${O.loc} de 40 argentinos`);
  await B.context().close(); await a.context().close();
  const c = await abre(0, 'Real Madrid', 'España'), C = await c.evaluate(() => { const L = G.market.filter(q => q.rat >= 84 && !esLibre(q)), h = bus('Erling Haaland'); return { p: L.filter(q => jugadorTeAtiende(q).ok).length / L.length, f: negFactores(h).map(x => x.t).join(' · '), fn: Object.keys(G).filter(k => typeof G[k] === 'function').length }; });
  chk('al Real Madrid sí le atienden las figuras', C.p > 0.9, (C.p * 100).toFixed(0) + '%'); chk('pero al City hay que pagarle que no lo quiera vender', /no necesitan venderla/.test(C.f), C.f); await c.context().close();
  const d = await abre(0, 'Getafe', 'España'), D = await d.evaluate(() => { const h = bus('Erling Haaland'), L = G.market.filter(q => q.lg === 'España' && q.rat >= 72 && q.rat <= 77 && !esLibre(q)); const s = document.getElementById('modOv'); return { h: jugadorTeAtiende(h), p: L.filter(q => jugadorTeAtiende(q).ok).length / L.length, w: _negWageExpect(L.filter(q => (jugadorTeAtiende(q).x || 0) > 0.8 && jugadorTeAtiende(q).ok)[0] || L[0]) }; });
  chk('a Getafe no va Haaland, y sí los de su nivel', !D.h.ok && D.p > 0.6 && D.w > 0, `${(D.p * 100).toFixed(0)}% de los de 72 a 77 de LaLiga`); await d.context().close();
  const e = await abre(0, 'Boca Juniors', 'Liga ARG'), E = await e.evaluate(() => { fundarCrear; const p = G.market.find(q => q.lg === 'Liga ARG' && q.rat >= 68 && q.rat <= 71); G.fundado = { nombre: 'x' }; const n = nivDest187(G.teamName); const s = JSON.parse(JSON.stringify(G.squad)); _rankCache = null; _nivMap = null; G.squad = G.squad.map(q => Object.assign({}, q, { val: 0.1 })); const n2 = nivDest187(G.teamName); G.fundado = null; const n3 = nivDest187(G.teamName); G.squad = s; _rankCache = null; _nivMap = null; F187.on = false; const off = jugadorTeAtiende(bus('Erling Haaland')).ok; F187.on = true; return { n2, n3, off }; });
  chk('un club recién fundado se presenta con el proyecto, no con sus pibes', E.n2 > E.n3 + 3 && E.n2 >= 60, `${E.n2.toFixed(0)} contra ${E.n3.toFixed(0)}`);
  console.log('\n═══ LOS DE AFUERA, DE DONDE COMPRA CADA LIGA ═══');
  const g = await abre(0, 'Boca Juniors', 'Liga ARG', 'dt'), X = await g.evaluate(() => { const o = {}, lim = s => String(s).replace(/<[^>]+>/g, ''), dice = t => { pedidos().length = 0; hbCx('pres').esp = null; return hbTexto('pres', t).map(lim).join(' '); }, S0 = G.squad;
    const sug = () => { const m = {}; let n = 0; const s0 = G.season; for (let s = 0; s < 3; s++) { G.season = s0 + s; for (const pos of ['ARQ', 'DFC', 'DFI', 'DFD', 'MCD', 'MC', 'MCO', 'EI', 'ED', 'DC']) pedCand({ pos, k: 'puesto' }, [], 4).forEach(p => { m[p.nat] = (m[p.nat] || 0) + 1; n++; }); } G.season = s0; m.n = n; return m; };
    o.cupo = [foreignCount(G.squad), cupoExt()]; const lleno = foreignCount(G.squad) >= cupoExt(); o.lleno = lleno ? dice('Traeme un delantero colombiano') : null;
    G.squad = S0.filter(p => !pIsForeign(p)); o.m = sug(); const L = () => { const f = (pedidosAbiertos()[0] || {}).f, p = f && _pm(f.pid); return p ? [p.nat, p.nat2, p.pos, askingPrice(p)] : null; };
    o.ped = [['Traeme un delantero colombiano', 'COL', 'DC'], ['quiero un central paraguayo', 'PAR', 'DFC'], ['un chileno para el medio', 'CHI', 'MC'], ['me gustaría algún sudamericano', '*', null], ['necesito un 9 uruguayo de menos de 9 palos', 'URU', 'DC']].map(([t, n, pos]) => { const r = dice(t), j = L(); return [t, !!j && (n === '*' ? !!j && j[0] !== 'ARG' : j[0] === n || j[1] === n) && (!pos || j[2] === pos), j || r]; });
    _opCache = null; const oe = []; for (let w = 1; w < 9; w++) { G.week = w; oportunidades().forEach(x => { if (/^🌎/.test(x.tag)) oe.push([x.p.nat, x.p.lg]); }); } o.oe = oe; o.des = /undefined|null/.test(JSON.stringify(oportunidades().map(x => x.tag))); G.squad = S0; o.fn = JSON.stringify(G).length > 0; return o; });
  const af = X.m.n - (X.m.ARG || 0), pc = n => Math.round(100 * (X.m[n] || 0) / X.m.n);
  chk('con lugar en el cupo, no son todos argentinos y uruguayos', af / X.m.n > 0.25 && ['COL', 'CHI', 'PAR', 'ECU', 'PER', 'VEN'].filter(n => X.m[n]).length >= 3 && pc('COL') >= 3, Object.entries(X.m).filter(x => x[0] !== 'n').sort((p, q) => q[1] - p[1]).map(x => x[0] + ' ' + pc(x[0]) + '%').join(', '));
  chk('se le puede pedir por país', X.ped.filter(x => x[1]).length >= 4, X.ped.map(x => x[0] + ' → ' + (Array.isArray(x[2]) ? x[2].slice(0, 3).join(' ') : x[2])).join(' · '));
  chk('con el cupo lleno lo dice, y quién habría que vender', X.lleno === null || /plaza de extranjero/.test(X.lleno) && /hacer lugar/.test(X.lleno), X.lleno || X.cupo.join('/'));
  chk('entre las oportunidades hay uno que rinde afuera', X.oe.length >= 5 && X.oe.every(x => x[0] !== 'ARG' && x[1] !== 'Liga ARG') && !X.des, X.oe.map(x => x.join(' de ')).join(', '));
  await g.context().close();
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})();
