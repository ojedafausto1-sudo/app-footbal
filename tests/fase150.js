// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 150: la secretaría técnica (fichajes) y los roles
//   node tests/fase150.js
// ═══════════════════════════════════════════════════════════════════════
const { chromium } = require('playwright'); const path = require('path');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, mal = 0; const chk = (t, c, d) => { c ? ok++ : mal++; console.log(`  ${c ? '✓' : '✗'} ${t}${!c && d !== undefined ? ' — ' + d : ''}`); };
(async () => {
  const b = await chromium.launch(), err = [];
  const abre = async modo => { const pg = await (await b.newContext({ viewport: { width: 1200, height: 850 } })).newPage(); pg.on('pageerror', e => err.push(e.message)); pg.on('console', m => m.type() === 'error' && !/ERR_FILE/.test(m.text()) && err.push(m.text()));
    await pg.goto(F, { waitUntil: 'domcontentloaded' }); await pg.evaluate(m => { setModo(m); startGame('boca'); autoFill(); preseasonSaltear(); closeMod(); }, modo); await pg.waitForTimeout(700); await pg.evaluate(() => { closeMod(); G.budget = 50; }); return pg; };
  const P = await abre('pres');
  console.log('═══ EL PLAN ═══');
  const pl = await P.evaluate(() => { const o = {}; const n = planAgregar('DC', 'titular'), h = planAgregar('MC', 'heredero'); const t = planTitular('DC');
    n.nivel = 70; n.tope = 8; const C = planCandidatos(n, 8), H = planCandidatos(h, 8), mios = new Set(G.squad.map(p => p.id));
    o.n = C.length; o.cumple = C.every(x => (x.p.pos === 'DC' || x.p.pos2 === 'DC') && ratEst(x.p) >= 70 && x.p.age <= n.edad && x.c <= 8 && !mios.has(x.p.id) && !esClasico('Boca Juniors', x.p.club));
    o.cupo = foreignCount(G.squad) >= cupoExt() ? C.every(x => !pIsForeign(x.p)) : 'sin lleno'; o.joven = H.length && H.every(x => x.p.age <= 22 && potEst(x.p) >= ratEst(x.p) + 5);
    fichIr('plan'); const T = document.getElementById('secBox'); o.txt = T.innerText.includes(C[0].p.name) && T.innerText.includes(t.name);
    // la niebla: el que no tiene informe no muestra su media real
    const s = G.market.find(p => !isKnown(p) && p.pos === 'DC'); o.niebla = !planCandHTML(n, { p: s, c: 1 }).includes(`>${s.rat}</span>`) || ratEst(s) === s.rat;
    planPone(n.id, 'tope', 0); o.vacio = planCandidatos(planDe(n.id), 9).every(x => x.c === 0); planPone(n.id, 'tope', 8);
    const np = Object.assign({}, C[0].p); movAnota('entra', np, {}); o.hecho = planDe(n.id).hecho === np.name; o.otro = !planDe(h.id).hecho; return o; });
  chk('muestra gente que encaja en puesto, media, edad y precio', pl.n > 0 && pl.cumple, JSON.stringify(pl));
  chk('con el cupo lleno no propone a los que ocupan plaza', pl.cupo === true || pl.cupo === 'sin lleno', pl.cupo);
  chk('un juvenil a futuro es joven y con techo', pl.joven);
  chk('la página dice quién juega hoy y quién puede venir', pl.txt);
  chk('al que no tiene informe no se le ve la media real', pl.niebla);
  chk('cambiar el tope cambia la lista', pl.vacio);
  chk('el que entra tacha su puesto del plan (y sólo ese)', pl.hecho && pl.otro);

  console.log('═══ INTOCABLES Y OFRECIDOS ═══');
  const s = await P.evaluate(() => { const o = {}, L = G.squad.slice().sort((a, b) => b.val - a.val), p = L[0]; p.rat = Math.max(p.rat, 82); p._llegoS = 0;
    const pide = () => { let n = 0; for (let i = 0; i < 500; i++) n += genOffers().filter(x => x.player.id === p.id).length; return n; };
    const otros = G.squad.filter(q => q !== p).map(q => [q, q.injured]); otros.forEach(([q]) => q.injured = true); o.antes = pide(); const m0 = p.morale = 60; estadoPoner(p.id, 'intoc'); o.moral = p.morale - m0; o.despues = pide();
    estadoPoner(p.id, 'intoc'); o.moral2 = p.morale - m0; otros.forEach(([q, v]) => q.injured = v);
    L.slice(1, 6).forEach(q => estadoPoner(q.id, 'intoc')); o.max = G.squad.filter(q => q._intoc).length;
    // ofrecer: barato consigue más que caro
    const q = L[8]; const juega = f => { let n = 0, sinClas = true; for (let i = 0; i < 60; i++) { G.offers = []; G.ofrecidos = [{ pid: q.id, name: q.name, tipo: 'venta', precio: q.val * f, dest: 'todos', sem: semAbs() - 1 }]; ofrecerTick(); n += G.offers.length; sinClas = sinClas && G.offers.every(x => x.player.id === q.id && x.from !== G.teamName && !esClasico(G.teamName, x.from)); } return [n / 60, sinClas]; };
    const ba = juega(0.7), ca = juega(1.35); o.barato = ba[0]; o.caro = ca[0]; o.lim = ba[1] && ca[1];
    G.offers = []; G.ofrecidos = []; _of = { pid: q.id, tipo: 'cesion', dest: 'todos' }; q.morale = 60; o.mando = ofrecerMandar(); o.dolio = q.morale < 60; const n0 = G.offers.length; ofrecerTick(); o.espera = G.offers.length === n0 && G.ofrecidos.length === 1;
    G.week++; ofrecerTick(); o.contesto = !G.ofrecidos.length; o.tipo = G.offers.every(x => x.type === 'préstamo'); G.week--; G.offers = []; return o; });
  chk('a un intocable casi no lo llaman', s.antes > 20 && s.despues < s.antes * 0.5, s.antes + ' → ' + s.despues);
  chk('lo valora, una vez por temporada', s.moral === 5 && s.moral2 === 5, s.moral + ' ' + s.moral2);
  chk('hasta cuatro intocables', s.max === 4, s.max);
  chk('ofrecerlo barato consigue más clubes que caro', s.barato > s.caro + 0.4 && s.caro < 1, s.barato.toFixed(2) + ' contra ' + s.caro.toFixed(2));
  chk('nunca contesta el clásico ni tu club', s.lim);
  chk('contestan a la semana, y al jugador no le gusta', s.mando && s.dolio && s.espera && s.contesto && s.tipo, JSON.stringify(s));

  console.log('═══ LAS CUENTAS, LOS CONTRATOS Y LA FICHA ═══');
  const c = await P.evaluate(() => { const o = {}; G.firmas = []; G.negs = []; const a = fichCuentas(); const p = G.market.find(x => x.pos === 'DC' && !esLibre(x) && x.club !== G.teamName); firmaProgramar(p, { price: 3, wage: 20, years: 3 }); const b = fichCuentas(); o.comp = +(a.libre - b.libre).toFixed(1); G.firmas = [];
    for (const t of ['curso', 'plan', 'salidas', 'contr']) { fichIr(t); o[t] = document.getElementById('secBox').innerText.length; } o.filas = document.querySelectorAll('#secBox .fx-r:not(.fx-h)').length; o.sq = G.squad.length;
    const m = G.market.find(x => !isKnown(x) && x.pos === 'MC'), k = G.market.find(x => isKnown(x) && x.pos === 'MC' && x.club !== G.teamName); o.enc = /Cómo queda en tu plantel/.test(fichaEncaje(k)); openP(k.id, false); o.enFicha = /Cómo queda en tu plantel/.test(document.getElementById('modBody').innerText); closeMod(); o.mio = fichaEncaje(G.squad[0]) === ''; o.rango = !!fichaEncaje(m);
    o.vidrio = [...document.querySelectorAll('#secBox *')].some(e => getComputedStyle(e).backdropFilter !== 'none'); return o; });
  chk('lo comprometido se descuenta de la caja', c.comp === 3, c.comp);
  chk('las cuatro solapas tienen contenido', c.curso > 200 && c.plan > 200 && c.salidas > 800 && c.contr > 800 && c.filas >= c.sq - 2, JSON.stringify(c));
  chk('la ficha del mercado dice cómo queda en tu plantel (y la de los tuyos no)', c.enc && c.enFicha && c.mio && c.rango);
  chk('sin vidrio en las filas', !c.vidrio);

  console.log('═══ CADA ROL, LO SUYO ═══');
  const D = await abre('dt'), A = await abre('ambos');
  const d = await D.evaluate(() => { const o = {}, p = G.squad[10], m = G.market.find(x => x.pos === 'DC'), b0 = G.budget;
    estadoPoner(p.id, 'cesion'); o.ped = (G.pedidosDT || []).some(x => x.k === 'ceder' && x.pid === p.id); o.noToca = pedidos()[0].estado === 'si' && p.listed === 'loan'; p.listed = null; G.pedidosDT.forEach(x => { x.pid = 'x' + x.pid; });
    loanPlayer(p.id); o.no1 = pedidos()[0].k === 'ceder'; closeMod(); negStartPlayer(m.id); o.no2 = /Pedido al presidente/.test(document.getElementById('modBody').innerText); closeMod(); _of = { pid: p.id, tipo: 'venta', dest: 'todos' }; ofrecerMandar(); o.no3 = !(G.ofrecidos || []).length; closeMod();
    openP(m.id, false); const t = document.getElementById('modBody').innerText; o.ficha = /Pedirle al presidente/.test(t) && !/Negociar ficha|Cláusula/.test(t); closeMod();
    const n = planAgregar('DC', 'titular'); planPasar(n.id); o.pasa = G.pedidosDT.some(x => x.k === 'puesto' && x.pos === 'DC' && x.min === n.nivel); o.plata = G.budget === b0;
    o.cedio = o.noToca; const A = funcionAreas(); o.areas = [A[0][1], A[2][1] === _esc(presIA().name)]; fichIr('curso'); o.txt = document.getElementById('secBox').innerText.includes('Lo que le pediste'); return o; });
  chk('DT: marca y pide; no compra, no cede, no ofrece ni gasta', d.ped && d.noToca && d.no1 && d.no2 && d.no3 && d.plata, JSON.stringify(d));
  chk('DT: la ficha ofrece pedirlo, no negociar', d.ficha);
  chk('DT: el plan se le pasa al presidente y él contesta', d.pasa && d.cedio && d.txt, JSON.stringify([d.pasa, d.cedio, d.txt]));
  const f = await P.evaluate(() => funcionAreas().map(x => x[1])), fa = await A.evaluate(() => ({ r: rolJuego(), a: funcionAreas().map(x => x[1]) }));
  chk('«Tu función» dice quién decide: el DT, el equipo; el presidente, la plata; los dos, todo', d.areas[0] === 'Vos' && d.areas[1] && f[0] !== 'Vos' && f[2] === 'Vos' && fa.r === 'ambos' && fa.a.every(x => /^Vos|Sos vos/.test(x)), JSON.stringify([d.areas, f, fa]));
  const dl = await P.evaluate(() => { const o = {}; const p = G.squad[5]; G.offers = [{ player: p, from: 'X', amount: p.val * 0.5, type: 'compra' }, { player: p, from: 'Y', amount: p.val * 1.2, type: 'compra' }]; ofertasFiltra(); o.sin = G.offers.length; delegacion().ofertas = true; ofertasFiltra(); o.con = G.offers.map(x => x.from).join(); delegacion().ofertas = false; G.offers = []; return o; });
  chk('delegar las ofertas bajas las corta (y sólo si delegás)', dl.sin === 2 && dl.con === 'Y', JSON.stringify(dl));

  console.log('═══ GUARDADO ═══');
  const g = await P.evaluate(() => { const o = {}; let fn = 0; (function sc(x, k) { if (k > 7 || !x || typeof x !== 'object') return; for (const i in x) { if (typeof x[i] === 'function') fn++; else sc(x[i], k + 1); } })(G, 0); o.fn = fn; saveGame(); const n = G.planFich.length; G = null; loadGame(); o.plan = G.planFich.length === n;
    const r = JSON.parse(leerSave()); delete r.planFich; delete r.ofrecidos; delete r._planSeq; r.squad.forEach(p => { delete p._intoc; delete p._intocS; }); localStorage.setItem(SAVE_KEY, SAVE_LZ + lzwComp(JSON.stringify(r))); G = null; loadGame(); planTick(); ofrecerTick(); ofertasFiltra(); fichIr('plan'); o.viejo = document.getElementById('secBox').innerText.length > 100 && !planFich().length; return o; });
  chk('0 funciones en G, el plan se guarda y un guardado viejo anda', !g.fn && g.plan && g.viejo, JSON.stringify(g));
  chk('0 errores de página', !err.length, [...new Set(err)].slice(0, 3).join(' | '));
  console.log(`\n${mal ? '❌' : '✅'} ${ok} en verde · ${mal} en rojo`); await b.close(); process.exit(mal ? 1 : 0);
})();
