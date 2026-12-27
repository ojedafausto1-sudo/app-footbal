// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 159: negociar es una charla (dirigentes, representantes,
// todo lo que se puede poner sobre la mesa) y el mercado que se mueve solo.
//   NODE_PATH=/opt/node22/lib/node_modules node tests/fase159.js
// ═══════════════════════════════════════════════════════════════════════
const { chromium } = require('playwright'); const path = require('path');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, mal = 0; const chk = (n, v, d) => { v ? ok++ : mal++; console.log(`  ${v ? '✓' : '✗'} ${n}${d !== undefined ? ' — ' + d : ''}`); };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const errs = [], red = [];
  const abre = async (w, h, modo) => {
    const cx = await b.newContext({ viewport: { width: w, height: h } }); const pg = await cx.newPage(); pg.setDefaultTimeout(9000);
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); }); pg.on('request', r => { if (/^http/.test(r.url())) red.push(r.url()); });
    await pg.goto(F, { waitUntil: 'domcontentloaded' });
    await pg.evaluate((modo) => { if (modo) setModo(modo); startGame('boca'); document.getElementById('teamSelect').style.display = 'none'; autoFill(); try { preseasonSaltear(); } catch (e) { } closeMod(); G.budget = 150; G.wageCap = 9000; G.week = 2;
      window.sirve = (o) => G.market.filter(p => !esLibre(p) && p.loanFin === undefined && p.rat >= 68 && p.rat <= 78 && p.val >= 1 && !pIsForeign(p) && !esClasico(G.teamName, p.club) && !esRivalDirecto(p.club, p.lg) && jugadorTeAtiende(p).ok && !puedePrecontrato(p) && !chPorJug(p.id) && !chFirmado(p.id) && !negCortado(p.club) && !loanRefusal(p).duro && (!o || o(p)));
      window.club = (ch, M) => { chOfertar(ch, M); if (ch.c.esp) { ch.c.esp = 0; chListoClub(ch); } }; }, modo);
    return pg;
  };
  const P = await abre(1280, 800);

  console.log('═══ LOS DIRIGENTES ═══');
  const d = await P.evaluate(() => { const o = {}, C = Object.keys(_ligaMap()).filter(c => c !== G.teamName && c !== 'Libre'); const D = C.map(dirigente); o.n = C.length; o.nom = D.every(x => x.nom && x.nom.split(' ').length > 1); const T = {}; D.forEach(x => T[x.t] = (T[x.t] || 0) + 1); o.T = T;
    const a = dirigente('Lanús').nom; _dirCache.clear(); o.igual = dirigente('Lanús').nom === a; o.nada = !G.dirig; o.rel = [dirRel('River Plate'), dirRel('Racing Club'), dirRel('Lanús')]; return o; });
  chk('todos los clubes tienen dirigente, con nombre y carácter', d.nom && Object.keys(d.T).length === 6 && Object.values(d.T).every(x => x > d.n * 0.05), d.n + ' ' + JSON.stringify(d.T));
  chk('es siempre el mismo y no se guarda nada hasta que lo tratás', d.igual && d.nada);
  chk('arranca mal con el clásico y frío con el rival directo', d.rel[0] < d.rel[1] && d.rel[1] < d.rel[2], d.rel.join());

  console.log('═══ REGATEAR ═══');
  const r = await P.evaluate(() => { const o = {}, L = sirve(), N = 50; const corre = f => { let ok = 0; const x = []; for (let i = 0; i < N; i++) { const p = L[(i * 17) % L.length]; if (chPorJug(p.id)) continue; G.dirig = null; G._negCortes = {}; const ch = chNueva(p, 'compra'), p0 = ch.c.piso; f(ch); if (ch.c.ok || ch.c.esp) { ok++; x.push(ch.c.m.plata / p0); } ch.est = 'cerrada'; } x.sort((a, b) => a - b); return { ok, m: x[~~(x.length / 2)] || 0 }; };
    const sube = (ch, r0, paso) => { for (let n = 0; n < 14 && ch.est === 'abierta' && !ch.c.ok && !ch.c.esp; n++) { chOfertar(ch, { plata: ch.c.piso * r0 }); r0 += paso; } };
    o.acepta = corre(ch => chHace(ch, 'trato')); o.regatea = corre(ch => sube(ch, 0.7, 0.08)); o.rata = corre(ch => sube(ch, 0.4, 0.02));
    o.habla = corre(ch => { chHace(ch, 'hielo'); Object.keys(CH_ARG).forEach(k => { if (CH_ARG[k].v(chJug(ch), ch)) chArgumento(ch, k); }); sube(ch, 0.8, 0.06); });
    // baja a medida que subís; repetir lo mismo cansa
    const ch = chNueva(L[3], 'compra'); chOfertar(ch, { plata: ch.c.piso * 0.8 }); const a = ch.c.pr, q0 = ch.c.pac; chOfertar(ch, { plata: ch.c.piso * 0.88 }); const bb = ch.c.pr, q1 = ch.c.pac; chOfertar(ch, { plata: ch.c.piso * 0.88 }); const q2 = ch.c.pac; o.baja = bb < a; o.cansa = (q1 - q2) > (q0 - q1); ch.est = 'cerrada';
    const p = L[9], c1 = chAbrir(p.id, 'club'), pi = c1.c.piso; chCerrarVentana(); const c2 = chAbrir(p.id, 'club'); o.misma = c1.id === c2.id && c2.c.piso === pi; chCerrarVentana(); c1.est = 'cerrada'; G.charlas = []; G.dirig = null; G._negCortes = {}; return o; });
  chk('lo que pide él siempre cierra', r.acepta.ok >= 49, r.acepta.ok + ' de 50');
  chk('regateando se paga bastante menos', r.regatea.ok >= 40 && r.regatea.m < r.acepta.m - 0.12, r.acepta.m.toFixed(2) + ' contra ' + r.regatea.m.toFixed(2));
  chk('con argumentos que son verdad, menos todavía', r.habla.ok >= 40 && r.habla.m < r.regatea.m, r.habla.m.toFixed(2));
  chk('ofreciendo miseria se levantan', r.rata.ok <= 2, r.rata.ok);
  chk('si subís, él baja; si repetís, se cansa', r.baja && r.cansa);
  chk('cerrar y abrir no cambia el precio', r.misma);

  console.log('═══ TODO LO QUE SE PUEDE PONER EN LA MESA ═══');
  const m = await P.evaluate(() => { const o = {}, L = sirve(p => p.val >= 3); const ch = chNueva(L[2], 'compra'), M = x => Object.assign(chBorrador(ch), x), R = x => chRazon(ch, M(x)), b0 = R({ plata: 2 });
    const mio = G.squad.filter(p => p.val > 1 && !p.injured).sort((a, b) => b.val - a.val)[3]; o.suma = [R({ plata: 2, rev: 20 }), R({ plata: 2, canje: [mio.id] }), R({ plata: 2, bono: 1 }), R({ plata: 2, cede: 1 })].every(x => x > b0); o.cuotas = R({ plata: 2, cuotas: 3 }) < b0; o.parte = R({ modo: 'pct', pc: 0.5, plata: 2 }) > b0 * 1.5; o.prest = R({ modo: 'prestamo', cargo: 2 }) > 1;
    o.pide = Math.abs(chRazon(ch, chPide(ch, M({ cuotas: 2, rev: 10 }), 1.1)) - 1.1) < 0.06; ch.est = 'cerrada'; return o; });
  chk('reventa, canje, objetivos y dejarlo cedido suman; las cuotas restan', m.suma && m.cuotas, JSON.stringify(m));
  chk('un préstamo o una parte del pase salen mucho menos', m.parte && m.prest);
  chk('la contraoferta respeta tu paquete', m.pide);

  console.log('═══ CADA TIPO DE OPERACIÓN, HASTA EL FINAL ═══');
  const t = await P.evaluate(() => { const o = {}, dias = n => { for (let i = 0; i < n; i++) { firmasTick(); weeklyNegotiations(); } }; let L = sirve(p => p.val >= 2 && p.val <= 9); const toma = () => { const x = L.shift(); return x; };
    const jug = ch => { chJugHace(ch, 'trato'); };
    { // compra con canje, cuotas, reventa y objetivos
      const p = toma(), mio = G.squad.filter(q => q.val > 0.5 && !q.injured).find(q => chQuiereIr(q, p.club)), ch = chAbrir(p.id, 'club'), b0 = G.budget, n0 = G.squad.length, cl = p.club;
      club(ch, { plata: Math.round(ch.c.piso * 1.3 * 10) / 10, cuotas: 2, rev: 10, bono: 0.4, canje: [mio.id] }); chLado('j'); jug(ch); const K = chCosto(ch); chFirmar(ch.id); o.pagaHoy = Math.abs(b0 - G.budget - (K.hoy - (K.L.find(x => /Comisi/.test(x[0])) || [0, 0])[1])) < 0.06;
      o.sigueMio = G.squad.includes(mio); dias(8); o.compra = G.squad.includes(p) && !G.squad.includes(mio) && mio.club === cl && G.squad.length === n0; o.cuota = (G.installments || []).some(c => c.player === p.name); o.reventa = Math.abs(p.ownedPct - 0.9) < 0.001; o.rel = dirRel(cl) > 50;
      const b1 = G.budget; o.bono = !!p.bonoPase; p.apps = (p.apps || 0) + 20; bonosPaseTick(); o.bonoPago = !p.bonoPase && Math.abs(b1 - G.budget - 0.4) < 0.01; p.apps -= 20; }
    { // si vendés al que entregabas, se cae y te devuelven lo pagado
      const p = toma(), mio = G.squad.filter(q => q.val > 0.5 && !q.injured).find(q => chQuiereIr(q, p.club)), ch = chAbrir(p.id, 'club'), b0 = G.budget; club(ch, { plata: Math.round(ch.c.piso * 1.3 * 10) / 10, canje: [mio.id] }); jug(ch); chFirmar(ch.id); const pr = Math.round(ch.j.m.w * ch.j.m.y * 4 / 1000 * 100) / 100; sacarDelPlantel(mio, 'libre', {}); dias(8); o.cae = !G.squad.includes(p) && G.market.includes(p) && Math.abs(b0 - G.budget - pr) < 0.15; G.squad.push(mio); }
    { const p = toma(), ch = chAbrir(p.id, 'prestamo'); o.armaPrest = _CH.m.modo === 'prestamo'; club(ch, Object.assign(chPide(ch, Object.assign(chBorrador(ch), { modo: 'prestamo', op: 'opcion' }), ch.c.pr), {})); jug(ch); chFirmar(ch.id); dias(8); o.prestamo = p.onLoanIn && G.squad.includes(p) && p.loanBuyOption > 0; }
    { const p = toma(), ch = chAbrir(p.id, 'pct'); club(ch, chPide(ch, Object.assign(chBorrador(ch), { modo: 'pct', pc: 0.5 }), ch.c.pr)); jug(ch); chFirmar(ch.id); dias(8); o.parte = G.squad.includes(p) && p.ownedPct === 0.5; }
    { const p = L.find(x => clauseOf(x) > 0 && clauseOf(x) < 40 && x.wage < 90 && esLgMia(x.lg)), cl = p.club, ch = chAbrir(p.id, 'clausula'); jug(ch); chFirmar(ch.id); dias(8); o.clausula = G.squad.includes(p) && clubHostil(cl) && dirRel(cl) < 25; }
    { const p = G.market.find(x => esLibre(x) && !pIsForeign(x) && jugadorTeAtiende(x).ok), ch = chAbrir(p.id, 'jug'); o.soloUno = !ch.c; jug(ch); chFirmar(ch.id); dias(8); o.libre = G.squad.includes(p); }
    { const p = G.squad.filter(x => !x.onLoanIn && !x.wantsOut)[4], ch = (openContract(p.id), chActual()), c0 = p.contract; chJugar(ch, { w: ch.j.w0, y: 4, cl: 3 }); chFirmar(ch.id); o.renov = p.contract === G.season + 4 && p.wage === ch.j.w0 && p.clause > p.val * 5; }
    { const p = G.squad.filter(x => !x.onLoanIn).sort((a, b) => a.rat - b.rat)[2]; p.wantsOut = true; const cl = pickBuyer(p.rat); G.offers = [{ player: p, from: cl, amount: p.val, type: 'compra', _techo: p.val * 1.4 }]; openNegSell(0); const a0 = G.offers[0].amount; const ch = chActual(); chVentaPide(ch, { modo: 'venta', precio: p.val * 1.7 }); o.subio = G.offers[0].amount > a0; const b0 = G.budget; chVentaPide(ch, { modo: 'venta', precio: p.val * 1.38 }); const R = Math.random; Math.random = () => 0.01; chFirmar(ch.id); Math.random = R; o.venta = !G.squad.includes(p) && G.budget > b0; }
    try { closeMod(); } catch (e) { } return o; });
  chk('compra con canje, dos cuotas, reventa y objetivos', t.pagaHoy && t.sigueMio && t.compra && t.cuota && t.reventa && t.rel, JSON.stringify(t));
  chk('los objetivos se pagan a los 20 partidos', t.bono && t.bonoPago);
  chk('si el del canje ya no está, se cae y devuelven la plata', t.cae);
  chk('préstamo con opción', t.armaPrest && t.prestamo);
  chk('una parte del pase', t.parte);
  chk('la cláusula cierra y deja un enemigo', t.clausula);
  chk('un libre: sólo con su representante', t.soloUno && t.libre);
  chk('renovar', t.renov);
  chk('vender: sube su oferta y cierra', t.subio && t.venta);

  console.log('═══ LO QUE ESCRIBÍS ═══');
  const e = await P.evaluate(() => { const p = sirve()[0], ch = chNueva(p, 'compra'), q = G.squad.slice().sort((a, b) => b.val - a.val).find(x => dlsNombre(x.name).a.length > 4), x = s => { const L = chLee(ch, s); return Object.assign({ k: L.k, u: L.ult }, L.M || {}); }, y = s => chLeeJug(ch, s).T || {};
    const T = [['12 palos en 3 cuotas y el 10% de una futura venta', x('12 palos en 3 cuotas y el 10% de una futura venta'), { plata: 12, cuotas: 3, rev: 10 }], ['te doy 8,5 millones al contado', x('te doy 8,5 millones al contado'), { plata: 8.5, cuotas: 1 }], ['800 mil', x('800 mil'), { plata: 0.8 }], ['12.500.000', x('12.500.000'), { plata: 12.5 }], ['palo y medio', x('palo y medio'), { plata: 1.5 }], ['dos palos y medio', x('dos palos y medio'), { plata: 2.5 }],
      ['jugador + plata', x('te doy a ' + dlsNombre(q.name).a + ' y 3 palos'), { plata: 3, canje: [q.id] }], ['préstamo por 1 palo con opción de compra de 9', x('un préstamo por 1 palo con opción de compra de 9'), { modo: 'prestamo', cargo: 1, op: 'opcion', opp: 9 }], ['la mitad del pase por 4', x('la mitad del pase por 4 palos'), { modo: 'pct', pc: 0.5, plata: 4 }], ['es lo último: 7', x('es lo último que tengo: 7 palos'), { plata: 7, u: true }],
      ['¿cuánto es lo menos?', x('¿Cuánto es lo menos?'), { k: 'menos', plata: undefined }], ['trato', x('Trato hecho'), { k: 'trato', plata: undefined }], ['no juega', x('allá no juega nunca'), { k: 'banco', plata: undefined }], ['disparate', x('la luna es de queso'), { k: null, plata: undefined }],
      ['45k por 3 años, titular', y('45k por 3 años, titular'), { w: 45, y: 3, rol: 1 }], ['40 mil, 4 años, 10% y sin cláusula', y('40 mil, 4 años, 10% de comisión y sin cláusula'), { w: 40, y: 4, com: 10, cl: 0 }]];
    ch.est = 'cerrada'; return T.filter(([, a, b]) => Object.keys(b).some(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]))).map(([s, a]) => s + ' → ' + JSON.stringify(a)); });
  chk('entiende 16 formas de decirlo', e.length === 0, e.join(' | '));
  const es = await P.evaluate(() => { const p = sirve()[4]; chAbrir(p.id, 'club'); const i = () => document.getElementById('chIn'), o = {}; i().value = '<img src=x onerror=alert(1)> 1 palo'; chEscribe(); o.html = !document.querySelector('#chHilo img'); const ch = chActual(), pa = ch.c.pac; i().value = 'la luna es de queso'; chEscribe(); o.nocuesta = ch.c.pac === pa && ch.c.h.slice(-1)[0][0] === 'd'; o.loMio = ch.c.h.some(m => m[0] === 'y' && m[1] === 'la luna es de queso'); chIrse(ch); chCerrarVentana(); return o; });
  chk('se ve lo que escribiste, sin poder meter HTML; lo que no entiende no cuesta', es.html && es.nocuesta && es.loMio, JSON.stringify(es));

  console.log('═══ LLAMAR A UN DIRIGENTE ═══');
  const l = await P.evaluate(() => { const o = {}; G.charlas = []; G.offers = []; const cl = clubesDeLiga('Liga ARG').find(c => c !== G.teamName && !esClasico(G.teamName, c) && !clubHostil(c) && !esRivalDirecto(c) && clubSobra(c).length && misParaElClub(c).length); o.cl = cl; const r0 = dirRel(cl); dirLlamar(cl); dirPide(cl, 'venden'); o.ops = _CH.ops && _CH.ops.length; dirPide(cl, 'comer'); o.rel = dirRel(cl) - r0; dirPide(cl, 'comer'); o.rel2 = dirRel(cl) - r0; dirPide(cl, 'chisme'); dirPide(cl, 'buscan'); o.busca = _CH.ops && _CH.ops.length; o.txt = document.getElementById('chHilo').innerText.length;
    G.dirig[cl].r = 100; const mio = misParaElClub(cl); let of = false; for (let i = 0; i < 12 && !of; i++) { G.week = 1 + i % 4; for (const q of mio) { dirOfrece(cl, q.id); if (G.offers.some(x => x.from === cl)) { of = true; break; } } } o.of = of; G.week = 2; const pn = clubSobra(cl)[0]; dirLlamar(cl); document.getElementById('chIn').value = 'me interesa ' + dlsNombre(pn.name).a; chEscribe(); o.nombra = chActual() && chActual().t === 'compra' && chActual().club === cl; chCerrarVentana();
    const p = sirve(x => x.club !== cl)[0]; G.dirig[p.club] = { r: 95 }; const a = chNueva(p, 'compra').c.piso; G.charlas = []; G._chSeq--; G.dirig[p.club] = { r: 5 }; const b = chNueva(p, 'compra').c.piso; o.pesa = a < b * 0.9; G.charlas = []; G.offers = []; return o; });
  chk('te dice a quién vendería, qué busca y qué se dice', l.ops > 0 && l.busca > 0 && l.txt > 150, JSON.stringify(l));
  chk('comer juntos mejora la relación, una vez cada tanto', l.rel === 8 && l.rel2 === 8);
  chk('le ofrecés uno tuyo y arma una oferta', l.of);
  chk('nombrando a un jugador se abre la charla por él', l.nombra);
  chk('la relación mueve el precio', l.pesa);

  console.log('═══ EL MERCADO SE MUEVE SOLO ═══');
  const v = await P.evaluate(() => { const o = {}; G.week = 1; G.charlas = []; G.offers = []; G.transferLog = []; G.acecho = null; let ini = 0, mv = 0, ms = 0; const A = _aiMudar; window._aiMudar = function () { mv++; return A.apply(this, arguments); }; const S = addPhoneMsg; window.addPhoneMsg = function (a, b, c, d, e) { if (e && (e.charla || e.oferta || e.hablar)) ini++; return S.apply(this, arguments); };
    G.budget = 60; const B0 = G.budget, n0 = G.squad.length; for (let s = 0; s < 5; s++) { for (let k = 0; k < 7; k++) { const t0 = performance.now(); chTick(); ms = Math.max(ms, performance.now() - t0); } G.offers = G.offers.slice(-2); G.week++; } window._aiMudar = A; window.addPhoneMsg = S; o.ini = ini; o.mv = mv; o.ms = Math.round(ms); o.igual = G.budget === B0 && G.squad.length === n0; o.log = G.transferLog.length; G.week = 2;
    // la que no contestás se apaga sola, y no te insisten
    G.charlas = []; let k = 0; while (!charlas().length && k++ < 60) iniOfrece(); const c = charlas()[0]; o.ofrece = !!(c && c.ini && c.c.h.length === 2); for (let i = 0; i < 12; i++) { const R = Math.random; Math.random = () => 0.999; chTick(); Math.random = R; } o.apaga = c && c.est === 'cerrada' && !c.c.riv;
    const p = sirve()[2]; G.shortlist = [{ id: p.id, club: p.club, m: 20 }]; G.acecho = { pid: p.id, club: 'Lanús', de: p.club, d: 1, m: 3 }; const R = Math.random; Math.random = () => 0.9; acechoTick(); Math.random = R; o.sefue = p.club === 'Lanús'; fichIr('curso'); o.feed = /Lo último del mercado/.test(document.getElementById('secBox').innerText); return o; });
  chk('en la ventana te llaman y los clubes compran todos los días', v.ini >= 2 && v.mv >= 12, `${v.ini} llamados y ${v.mv} pases en 5 semanas`);
  chk('nada de eso te toca la caja ni el plantel', v.igual);
  chk('no pesa', v.ms < 250, v.ms + ' ms el peor día');
  chk('te ofrecen a alguien del puesto que falta; si no contestás, se apaga', v.ofrece && v.apaga, JSON.stringify(v));
  chk('al que seguís se lo pueden llevar', v.sefue);
  chk('Fichajes muestra lo último del mercado', v.feed);

  console.log('═══ GUARDAR, Y LO DE ANTES ═══');
  const g = await P.evaluate(() => { const o = {}; G.charlas = []; const p = sirve()[1], ch = chAbrir(p.id, 'club'); chOfertar(ch, { plata: ch.c.piso * 0.85 }); const id = ch.id, pi = ch.c.piso, n = ch.c.h.length; chCerrarVentana(); const fn = []; (function f(x, k, d) { if (d > 7 || !x) return; if (typeof x === 'function') return void fn.push(k); if (typeof x === 'object') for (const q in x) f(x[q], k + '.' + q, d + 1); })({ c: G.charlas, d: G.dirig, a: G.acecho, f: G.firmas }, 'G', 0); o.fn = fn.length;
    saveGame(); G = null; loadGame(); const c = chDe(id); o.sigue = !!c && c.c.piso === pi && c.c.h.length === n; if (c) c.est = 'cerrada';
    // un guardado viejo: sin charlas y con una negociación a medias
    const q = sirve()[5], j = JSON.parse(leerSave()); delete j.charlas; delete j.dirig; delete j._dia159; j.negs = [{ pid: q.id, name: q.name, club: q.club, stage: 'contraoferta', want: 4, wait: 0, wage: 22, years: 3, playerOk: true, rivals: [], bid: 2 }]; localStorage.setItem('dtg_v7', SAVE_LZ + lzwComp(JSON.stringify(j))); G = null; loadGame(); fichIr('curso'); chTick(); const v = chPorJug(q.id); o.viejo = !!v && v.j.ok === 1 && !G.negs.length; return o; });
  chk('la charla sigue donde estaba después de recargar, sin funciones en la partida', g.sigue && g.fn === 0, JSON.stringify(g));
  chk('una negociación de antes sigue como charla', g.viejo);

  console.log('═══ LOS ROLES Y LAS PANTALLAS ═══');
  const D = await abre(1280, 800, 'dt');
  const dt = await D.evaluate(() => { const o = {}, p = sirve()[0]; openNeg(p.id); o.a = /Pedido al presidente/.test(document.getElementById('modBody').innerText); closeMod(); dirLlamar('Lanús'); for (let i = 0; i < 60; i++) chIniciativa && chTick(); o.b = !(G.charlas || []).length && !document.getElementById('chBox'); fichIr('curso'); o.c = !/Dirigentes/.test(document.querySelector('#secBox .tabs').innerText); return o; });
  chk('siendo DT, las charlas son del presidente', dt.a && dt.b && dt.c, JSON.stringify(dt));
  const an = []; await Promise.all([[320, 640], [390, 844], [844, 390], [1024, 700]].map(async ([w, h]) => { const p = await abre(w, h);
    const x = await p.evaluate(() => { const o = [], W = innerWidth, ve = t => { const m = document.querySelector('#modOv .modal'), r = m.getBoundingClientRect(); if (r.left < -1 || r.right > W + 1 || r.bottom > innerHeight + 1) o.push(t + ' se sale'); if (document.documentElement.scrollWidth > W + 1) o.push(t + ' ancha la página'); const i = document.getElementById('chIn'), pi = document.querySelector('.ch-pie').getBoundingClientRect(); if (pi.bottom > innerHeight + 1) o.push(t + ' pie afuera'); if (i && i.getBoundingClientRect().width < 90) o.push(t + ' campo chico'); if (document.getElementById('chHilo').getBoundingClientRect().height < 60) o.push(t + ' sin lugar para la charla'); };
      const p = sirve(q => clauseOf(q) > 0)[0]; chAbrir(p.id, 'club'); ve('club'); chArma(); const m = document.getElementById('chMesa'); if (m.scrollWidth > m.clientWidth + 1) o.push('mesa ancha'); chArma(); chLado('j'); ve('rep'); chDi(c => chJugHace(c, 'trato')); chLado('c'); chDi(c => { c.c.cons = 1; chHace(c, 'trato'); }); ve('acuerdo'); chCerrarVentana(); dirLlamar('Lanús'); dirPide('Lanús', 'venden'); ve('llamar'); chCerrarVentana(); return o; }); x.forEach(q => an.push(w + ': ' + q)); }));
  chk('la charla entra de 320 a 1280, parado y acostado', an.length === 0, an.join(' | '));
  const bl = await P.evaluate(() => { const p = sirve()[3]; chAbrir(p.id, 'club'); const r = [...document.querySelectorAll('.ch,.ch *')].filter(e => getComputedStyle(e).backdropFilter !== 'none').length; chCerrarVentana(); return r; });
  chk('sin vidrio adentro de la charla', bl === 0, bl);
  const cj = await P.evaluate(() => { const n0 = finTemporada().neto, b0 = G.budget; cdPlata(2, 'otros', 'Palcos'); return [finTemporada().neto - n0, G.budget - b0]; });
  chk('la plata de la Comisión se anota como ingreso (se restaba)', Math.abs(cj[0] - 2) < 0.11 && Math.abs(cj[1] - 2) < 0.11, cj.join());
  chk('0 pedidos por red', red.length === 0, red.slice(0, 2).join());
  chk('0 errores de página', errs.length === 0, [...new Set(errs)].slice(0, 5).join(' | '));
  await b.close(); console.log(`\n${mal ? '❌' : '✅'} ${ok} en verde · ${mal} en rojo`); process.exit(mal ? 1 : 0);
})().catch(e => { console.error('ROMPIÓ', e.message.slice(0, 600)); process.exit(1); });
