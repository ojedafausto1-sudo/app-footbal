// Fase 173: las cuentas cierran. El mes cuenta todo lo que entra, la prima de club grande no se
// lleva hasta la ganancia del campeón, la tele paga según la liga y nadie arranca sin sponsors.
//   NODE_PATH=/opt/node22/lib/node_modules node tests/fase173.js
const path = require('path'), { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0; const chk = (n, c, d) => { c ? ok++ : fail++; console.log(`  ${c ? '✓' : '✗'} ${n}${d !== undefined && d !== '' ? ' — ' + d : ''}`); };
(async () => {
  const b = await chromium.launch(), errs = [];
  // una temporada con resultados fijos (nada de suerte): gana dos de cada tres
  const temp = async (an, lg, club, compra) => { const p = await (await b.newContext()).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(F, { waitUntil: 'load' }); await p.waitForTimeout(300);
    const r = await p.evaluate(async ([an, lg, club, compra]) => {
      let a = 91; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      if (an < 2026) await new Promise(r => cargarTemporada(an, r)); aplicarTemporada(an); setModo('pres'); setLigaSel(lg); startGame(Object.keys(TEAMS).find(k => TEAMS[k].name === club && (TEAMS[k].liga || 'Liga ARG') === lg)); document.getElementById('teamSelect').style.display = 'none'; await new Promise(r => setTimeout(r, 650)); try { closeMod(); preseasonSaltear(); } catch (e) { } closeMod(); autoFill();
      const o = { b0: G.budget, sp: (G.sponsors || []).map(s => s.cat).join(' · '), tv: tvLiga(), mult: granClubPrimaMult(92) * granClubTam() * granEpoca() };
      if (compra) { let q = 0; const X = G.squad.reduce((a, p) => a + p.rat, 0) / G.squad.length; G.market.filter(p => p.val > o.b0 * .15 && p.val < o.b0 * .3 && p.rat > X && !cupoLleno(p)).sort((a, b) => b.rat - a.rat).slice(0, 40).forEach(p => { if (q < 3 && firmaProgramar(p, { price: p.val * 1.1, wage: _negWageExpect(p), years: 3 })) q++; }); }
      const T = G.season; let k = 0, min = o.b0, v = 0; F168.PROB = 0; const dr = () => { let d, g = 0; while ((d = dilemaBloqueante()) && g++ < 9) { try { dilemaResolver(d.id, 0); } catch (e) { d.resuelto = 0; } } try { if (prensaPend()) prensaResolver(0); } catch (e) { } closeMod(); };
      o.cuadra = true; let cj = null; const _c = finMesCierre; window.finMesCierre = function () { const c = _c(); const s = c.ing - c.egr + c.aparte; if (cj !== null && Math.abs(G.budget - cj - s) > 0.9) { o.cuadra = false; o.dif = [G.week, Math.round((G.budget - cj) * 10) / 10, Math.round(s * 10) / 10].join('/'); } cj = G.budget; o.meses = (o.meses || 0) + 1; return c; };
      while (k++ < 90 && G.season === T && !juegoTerminado()) { dr(); (G.sponsorOffers || []).slice().forEach(z => { try { spnFirmar(z.oid); } catch (e) { } }); closeMod(); if (!G.calendar.some(m => !m.played)) break; for (let d = 0; d < 6; d++) advanceDay(true); dr(); simMatch(true); dr(); min = Math.min(min, G.budget); }
      window.finMesCierre = _c; /* el dilema puede vender a una figura (285M por Bellingham): eso no es el balance del año */ o.fin = Math.round(G.budget - (((G.fin || {})[T] || {}).ventas || 0)); o.min = Math.round(min); o.rep = G.rep; o.pj = G.calendar.filter(m => m.played).length; o.msg = ((G.phoneMsgs.find(m => /Balance del mes/.test(m.body)) || {}).body || '').replace(/<[^>]+>/g, ''); return o; }, [an, lg, club, compra]); await p.close(); return r; };
  const [M, I, B, R] = await Promise.all([temp(2026, 'España', 'Real Madrid', 0), temp(2000, 'Italia', 'Inter', 1), temp(2026, 'Premier', 'Brighton', 1), temp(2026, 'Liga ARG', 'Boca Juniors', 0)]);
  const t = o => `${Math.round(o.b0)} → ${o.fin} (mínimo ${o.min}, ${o.pj} partidos)`;
  chk('el Madrid, sin comprar ni vender, no pierde plata en el año', M.fin > M.b0 * 0.97 && M.fin < M.b0 + 160, t(M));
  chk('el Inter del 2000 gasta tres cuartos de la caja y no se funde', I.min > -5 && I.fin > 0, t(I));
  chk('un club de cancha chica de la Premier, tampoco', B.min > -5, t(B));
  chk('Boca sigue con el balance de siempre', R.fin > R.b0 - 15 && R.fin < R.b0 + 70, t(R));
  chk('la prima de club grande pesa menos en un club más chico y en el 2000', M.mult > 1.5 && M.mult < 2.6 && B.mult < M.mult * 0.6 && I.mult < M.mult * 0.6, [M, B, I].map(x => x.mult.toFixed(2)).join(' · '));
  chk('la tele paga según la liga; en la Argentina, lo de siempre', B.tv > M.tv && M.tv > 1.3 && R.tv === 1 && I.tv < 1.25, [B, M, I, R].map(x => x.tv.toFixed(2)).join(' · '));
  chk('se arranca con sponsor en el pecho y en la ropa', [M, I, B, R].every(x => /Principal/.test(x.sp) && /Camiseta/.test(x.sp)), R.sp);
  chk('lo que dice el mes es lo que se movió la caja', [M, I, B, R].every(x => x.cuadra && x.meses > 6), [M, I, B, R].map(x => x.dif || 'bien').join(' · '));
  chk('el mensaje cuenta entradas y sponsors, y dice si ganaste o perdiste', /(ganamos|perdimos) .*Entraron .*entradas.*sponsors.*Salieron .*sueldos/.test(M.msg), M.msg.slice(0, 200));
  chk('y la prima no está escondida adentro de los sueldos', /primas e imagen/.test(M.msg) || M.rep <= 78);
  // un guardado de antes
  const p = await (await b.newContext()).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(F, { waitUntil: 'load' });
  const g = await p.evaluate(async () => { setModo('pres'); startGame('boca'); document.getElementById('teamSelect').style.display = 'none'; await new Promise(r => setTimeout(r, 600)); try { preseasonSaltear(); } catch (e) { } closeMod(); const raw = JSON.parse(leerSave() || (saveGame(), leerSave())); delete raw._finCorte; raw.sponsors = []; localStorage.setItem('dtg_v7', SAVE_LZ + lzwComp(JSON.stringify(raw))); G = null; loadGame(); const n = (G.sponsors || []).length, c = finMesCierre(); return n === 0 && isFinite(c.neto) && !/undefined|NaN/.test(finMesTxt(c)); });
  chk('una partida anterior carga: no le aparecen contratos y el mes se calcula', g);
  chk('0 errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} en verde, ${fail} en rojo`); process.exit(fail ? 1 : 0);
})();
