// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 134: precontrato y compras con el mercado cerrado
// ═══════════════════════════════════════════════════════════════════════
// Antes: la ficha de un jugador con 6 meses de contrato sólo ofrecía
// "Negociar ficha" con el club, el precontrato se bloqueaba con el mercado
// cerrado (justo cuando a alguien le quedan 6 meses) y, si salía, el jugador
// llegaba en 2-5 días en vez de la temporada siguiente. Y con el mercado
// cerrado no se podía comprar nada.
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase134.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pg = await (await b.newContext()).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  pg.on('dialog', d => d.accept());
  await pg.goto(F, { waitUntil: 'load' }); await pg.waitForTimeout(400);
  await pg.evaluate(() => { localStorage.setItem('dt_fondo3d', '0'); startGame('boca'); autoFill(); try { closeMod(); } catch (e) { } });
  await pg.waitForTimeout(600);

  // semana con el mercado cerrado y gente con 6 meses o menos
  const S = await pg.evaluate(() => {
    let w = 30; while (w < 45) { G.week = w; G.day = 1; if (!isTransferWindowOpen()) break; w++; }
    const cand = G.market.filter(p => puedePrecontrato(p) && !pIsForeign(p) && p.rat >= 60 && p.rat < 78 && !esClasico(p.club, G.teamName));
    return { w, cerrado: !isTransferWindowOpen(), n: cand.length, id: cand[0] && cand[0].id, nom: cand[0] && cand[0].name, contrato: cand[0] && cand[0].contract, temp: G.season };
  });
  chk('semana con el mercado cerrado', S.cerrado, 'semana ' + S.w);
  chk('hay jugadores en zona de precontrato', S.n > 20, S.n + '');

  // ── la ficha ofrece el precontrato ──
  const fi = await pg.evaluate((id) => { openP(id, false); const h = document.getElementById('modBox') ? document.getElementById('modBox').innerHTML : document.body.innerHTML; closeMod(); return h; }, S.id);
  chk('la ficha tiene el botón de precontrato', /Precontrato \(llega gratis en \d+\)/.test(fi));

  // ── el mercado no tiene el botón apagado ──
  const mk = await pg.evaluate(() => { gTab('mkt'); renderMkt(); const bs = [...document.querySelectorAll('#mkList button')].filter(x => /Fichar|Precontrato/.test(x.textContent)); return { n: bs.length, apagados: bs.filter(x => x.disabled).length }; });
  chk('con el mercado cerrado, "Fichar" no está apagado', mk.n > 0 && mk.apagados === 0, mk.n + ' botones, ' + mk.apagados + ' apagados');

  // ── términos con el mercado cerrado: abre el modal de términos ──
  const t = await pg.evaluate((id) => { negStartPlayer(id); const h = document.body.innerText; const bts = [...document.querySelectorAll('button')].map(x => x.textContent); closeMod(); return { libro: /Libro de pases cerrado/.test(h), pre: /precontrato y llega gratis en/.test(h), comprar: bts.some(x => /Comprarlo ahora/.test(x)), nota: (() => { negStartPlayer(id); chPrec(); const ok = /llega cuando abra/.test(document.body.innerText); chPrec(); closeMod(); return ok; })() }; }, S.id);
  chk('ya no frena con "Libro de pases cerrado"', !t.libro);
  chk('ofrece precontrato y comprarlo ahora', t.pre && t.comprar);
  chk('avisa que comprarlo ahora llega cuando abra', t.nota);

  // ── el precontrato llega la temporada siguiente ──
  const P = await pg.evaluate((id) => {
    const p = G.market.find(x => x.id === id), edad = p.age, b0 = G.budget, sq0 = G.squad.length;
    negStartPlayer(id); const w = negPretension(p);
    chJugHace(chActual(), 'trato'); chFirmar(_CH.id);
    const f = (G.firmas || []).find(x => x.pid === id);
    for (let i = 0; i < 30; i++) firmasTick();
    const enPlantel = G.squad.some(x => x.id === id);
    const enMercado = G.market.some(x => x.id === id);
    let html = ''; openNegsPanel(); html = document.body.innerText; closeMod();
    // pasa la temporada
    G.season++; G.week = 1; G.day = 1;
    for (let i = 0; i < 8; i++) firmasTick();
    const q = G.squad.find(x => x.id === id);
    G.season--;
    return { f: f && { llega: f.llega, isPre: f.isPre, price: f.price }, enPlantel, enMercado, html: /Cerrados, por llegar/.test(html) && /llega en/.test(html), llego: !!q, edad0: edad, edad1: q && q.age, contrato: q && q.contract, club: q && q.club, b0, b1: G.budget, sq0 };
  }, S.id);
  chk('el precontrato queda firmado con fecha de llegada', P.f && P.f.isPre && P.f.llega === S.contrato + 1, JSON.stringify(P.f));
  chk('no llega en los días siguientes (antes: 2-5 días)', !P.enPlantel);
  chk('sale del mercado mientras espera', !P.enMercado);
  chk('el panel muestra a los que firmaron y no llegaron', P.html);
  chk('al cambiar la temporada llega, sin ficha', P.llego && P.f.price === 0, 'club ' + P.club);
  chk('cumplió un año mientras esperaba', P.edad1 === P.edad0 + 1, P.edad0 + ' → ' + P.edad1);

  // ── comprar con el mercado cerrado (embudo de firmas) ──
  const C = await pg.evaluate(() => {
    G.week = 30; let w = 30; while (isTransferWindowOpen() && w < 45) { G.week = ++w; }
    const p = G.market.find(x => !esLibre(x) && contractMonths(x) > 12 && x.rat >= 62 && x.rat < 74 && !pIsForeign(x));
    const b0 = G.budget;
    firmaProgramar(p, { price: 1.5, wage: 20, years: 3, motivo: 'fichaje' });
    const f = G.firmas.find(x => x.pid === p.id);
    for (let i = 0; i < 40; i++) firmasTick();
    const antes = G.squad.some(x => x.id === p.id), b1 = G.budget;
    const v = ventanasPases().find(x => x.ini > G.week) || ventanasPases()[0];
    G.week = v.ini; G.day = 1;
    const abierta = isTransferWindowOpen();
    for (let i = 0; i < 8; i++) firmasTick();
    return { ventana: f && f.ventana, antes, b0, b1, abierta, llego: G.squad.some(x => x.id === p.id), b2: G.budget };
  });
  chk('una compra con el mercado cerrado queda esperando la ventana', C.ventana === 1 && !C.antes);
  chk('mientras espera no se cobra', C.b1 === C.b0);
  chk('cuando abre el mercado, llega y se cobra', C.abierta && C.llego && C.b2 < C.b1, C.b0 + ' → ' + C.b2);

  // ── préstamo con el mercado cerrado (negExecDeal) ──
  const L = await pg.evaluate(() => {
    G.week = 30; let w = 30; while (isTransferWindowOpen() && w < 45) { G.week = ++w; }
    const p = G.market.find(x => !esLibre(x) && contractMonths(x) > 12 && x.rat >= 60 && x.rat < 72 && !pIsForeign(x) && !ensureNegs().some(n => n.pid === x.id));
    const n = { pid: p.id, name: p.name, club: p.club, stage: 'club_pend', kind: 'prestamo', wage: 15, years: 1, deal: { cost: 0.3, semanas: 26 }, rivals: [], roleLabel: 'rotación', wait: 0 };
    G.negs.push(n); const b0 = G.budget;
    negExecDeal(n, p);
    const st = n.stage, en = G.squad.some(x => x.id === p.id), b1 = G.budget;
    for (let i = 0; i < 10; i++) weeklyNegotiations();
    const sigue = G.negs.some(x => x.pid === p.id && x.stage === 'espera_ventana');
    const v = ventanasPases().find(x => x.ini > G.week) || ventanasPases()[0];
    G.week = v.ini;
    weeklyNegotiations();
    return { st, en, b0, b1, sigue, llego: G.squad.some(x => x.id === p.id && x.onLoanIn), b2: G.budget };
  });
  chk('un préstamo cerrado con el mercado cerrado espera', L.st === 'espera_ventana' && !L.en && L.b1 === L.b0);
  chk('sigue esperando mientras el mercado está cerrado', L.sigue);
  chk('al abrir el mercado llega a préstamo y se paga el cargo', L.llego && L.b2 < L.b1);

  // ── abrir la negociación con el club con el mercado cerrado ──
  const O = await pg.evaluate(() => {
    G.week = 30; let w = 30; while (isTransferWindowOpen() && w < 45) { G.week = ++w; }
    const p = G.market.find(x => puedePrecontrato(x) && !esClasico(x.club, G.teamName) && !cupoLleno(x) && jugadorTeAtiende(x).ok && !G.firmas.some(f => f.pid === x.id));
    openNeg(p.id); const h = document.body.innerText; closeMod();
    chMostrar(charlas().find(c => c.pid === p.id).id, 'jug'); const h2 = document.body.innerText; closeMod();
    return { abre: /Con el club/.test(h), pre: /Hacer precontrato/.test(h2), nota: /mercado está cerrado/.test(h) };
  });
  chk('"Negociar ficha" abre con el mercado cerrado', O.abre);
  chk('y ofrece ir al precontrato', O.pre);
  chk('y avisa que llega cuando abra', O.nota);

  // ── guardar y cargar ──
  const G2 = await pg.evaluate(() => {
    const p = G.market.find(x => puedePrecontrato(x) && !G.firmas.some(f => f.pid === x.id));
    firmaProgramar(p, { price: 0, wage: 10, years: 2, isPre: true });
    const llega = G.firmas.find(f => f.pid === p.id).llega;
    saveGame(); const pid = p.id; G = null; loadGame();
    const f = G.firmas.find(x => x.pid === pid);
    const fns = []; (function scan(o, k, d) { if (d > 6 || !o) return; if (typeof o === 'function') { fns.push(k); return; } if (typeof o === 'object') for (const kk in o) scan(o[kk], k + '.' + kk, d + 1); })(G, 'G', 0);
    return { ok: f && f.llega === llega, fns: fns.length };
  });
  chk('el precontrato sobrevive al guardado', G2.ok);
  chk('0 funciones en G', G2.fns === 0);

  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(`\n${ok} ok · ${fail} fallan`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
