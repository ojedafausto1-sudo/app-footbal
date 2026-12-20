// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 136: los ex clubes de cada jugador
// ═══════════════════════════════════════════════════════════════════════
// trayectorias.js (tools/trayectorias.js) da los clubes por los que pasó cada
// jugador. El que vuelve pide menos y puede llegar como ídolo; el que se hizo
// en tu clásico no viene; el que pasó por tu club y se retira puede volver a
// la Junta.
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase136.js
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
  const arranque = await pg.evaluate(() => ({ cargado: window.TRAYECTORIAS !== undefined }));
  chk('al abrir el juego no se carga (0,9 MB a demanda)', !arranque.cargado);
  await pg.evaluate(() => { localStorage.setItem('dt_fondo3d', '0'); startGame('boca'); autoFill(); try { closeMod(); } catch (e) { } });
  await pg.waitForFunction(() => window.TRAYECTORIAS, null, { timeout: 8000 }).catch(() => { });

  const A = await pg.evaluate(() => {
    const T = window.TRAYECTORIAS, o = { n: T ? Object.keys(T.t).length : 0 };
    const par = G.squad.find(p => p.name === 'Leandro Paredes');
    o.par = par && { cant: !!par.canterano, debuto: par.debuto === 1, temps: par.seasonsAtClub, tray: trayDe(par).map(x => x.club + ' ' + x.d + '-' + x.h + (x.cant ? '*' : '')).join(' > ') };
    // ficha de alguien con pasado
    const conPasado = G.market.find(p => trayDe(p).length >= 3);
    openP(conPasado.id, false); o.ficha = /EX CLUBES/.test(document.body.innerText); closeMod();
    return o;
  });
  chk('el archivo se carga al arrancar la partida', A.n > 10000, A.n + ' jugadores');
  chk('Paredes: canterano de Boca, la antigüedad cuenta lo que jugó antes', A.par && A.par.cant && A.par.temps >= 5, A.par && (A.par.temps + ' temporadas · ' + A.par.tray));
  chk('la ficha muestra los ex clubes', A.ficha);
  chk('y como ya jugaba antes, su primer partido no cuenta como debut', A.par && A.par.debuto);

  // ── el que se hizo en River no viene ──
  const R = await pg.evaluate(() => {
    G.week = 2; const o = {};
    const p = G.market.find(x => { const r = trayRival(x); return r && r.duro && !esClasico(G.teamName, x.club) && x.club !== 'Libre'; });
    o.quien = p && (p.name + ' (' + p.club + ')');
    o.r = p && trayRival(p);
    o.atiende = p && jugadorTeAtiende(p).ok;
    const sq0 = G.negs ? G.negs.length : 0;
    openNeg(p.id); o.abrio = /Fichaje:/.test(document.body.innerText); try { closeMod(); } catch (e) { }
    negStartPlayer(p.id); o.terminos = /Términos personales/.test(document.body.innerText); try { closeMod(); } catch (e) { }
    o.msg = (G.phoneMsgs[0] || {}).body || (G.phoneMsgs[0] || {}).txt || '';
    const blanda = G.market.find(x => { const r = trayRival(x); return r && !r.duro; });
    o.blanda = blanda && negWageFactores(blanda).some(f => f.ic === '😠' && f.m > 1);
    return o;
  });
  chk('un jugador hecho en River no atiende a Boca', R.r && R.atiende === false, R.quien + ' · ' + JSON.stringify(R.r));
  chk('no se abre la negociación, y el agente explica por qué', !R.abrio && /traicionar/.test(R.msg));
  chk('tampoco por el botón "Fichar" del mercado (antes no tenía portero)', !R.terminos);
  chk('el que estuvo poco en el clásico viene, pero cobra más', R.blanda === undefined || R.blanda === true, String(R.blanda));

  // ── el que vuelve pide menos y llega como ídolo ──
  const V = await pg.evaluate(() => {
    G.week = 2; G.day = 1; const o = {};
    const p = G.market.find(x => { const c = trayCon(x, G.teamName); return (c.temps >= 4 || (c.cant && c.temps >= 2)) && x.club !== G.teamName && !esClasico(G.teamName, x.club) && !esLibre(x); })
      || G.market.find(x => trayCon(x, G.teamName).temps && x.club !== G.teamName);
    const c = trayCon(p, G.teamName); o.quien = p.name + ' · ' + JSON.stringify(c);
    o.factor = negWageFactores(p).filter(f => f.ic === '🏠' || f.ic === '💙').map(f => f.m);
    const conPasado = _negWageExpect(p);
    const TT = window.TRAYECTORIAS; window.TRAYECTORIAS = null; _trayCache.clear();
    const sinPasado = _negWageExpect(p);
    window.TRAYECTORIAS = TT; _trayCache.clear();
    o.pide = [conPasado, sinPasado];
    const fm0 = G.fanMood, leg0 = (G.legends || []).length;
    firmaProgramar(p, { price: 1, wage: 20, years: 2, motivo: 'fichaje' });
    G.firmas.forEach(f => f.dias = 0); firmasTick();
    const q = G.squad.find(x => x.id === p.id);
    o.llego = !!q; o.temps = q && q.seasonsAtClub; o.c = c.temps;
    o.idolo = c.temps >= 4 || (c.cant && c.temps >= 2);
    o.fan = G.fanMood - fm0; o.leyenda = (G.legends || []).length - leg0; o.debeLeyenda = c.temps >= 5 || (c.cant && c.temps >= 3);
    return o;
  });
  chk('el que ya jugó en tu club tiene el factor de vuelta', V.factor.length === 1 && V.factor[0] < 1, V.quien + ' · ×' + V.factor);
  chk('y pide menos sueldo que sin su pasado', V.pide[0] < V.pide[1], V.pide.join('k contra ') + 'k');
  chk('al llegar, la antigüedad cuenta las temporadas de antes', V.llego && V.temps >= V.c, V.temps + ' (' + V.c + ' antes)');
  chk('si fue de la casa, la hinchada lo festeja', !V.idolo || V.fan >= 3, 'humor +' + V.fan);
  chk('con 5+ temporadas (o canterano con 3+) entra a la historia del club', V.debeLeyenda ? V.leyenda === 1 : V.leyenda === 0, V.leyenda + '');

  // ── el que pasó por tu club se retira y vuelve a la Junta ──
  const J = await pg.evaluate(() => {
    const o = {};
    const p = G.market.find(x => { const c = trayCon(x, G.teamName); return (c.temps >= 3 || (c.cant && c.temps >= 2)) && x.club !== G.teamName; });
    o.quien = p && p.name;
    G.board = (G.board || []).slice(0, 1); G.legends = (G.legends || []).filter(l => l.activo);
    trayRetiro(p); o.ex = (G.exIdolos || []).some(x => x.name === p.name);
    G.season += 2; juntaTick(); G.season -= 2;
    o.junta = junta().some(m => m.name === p.name);
    o.sale = !(G.exIdolos || []).some(x => x.name === p.name);
    return o;
  });
  chk('el ex jugador del club que se retira queda anotado', J.ex, J.quien);
  chk('dos temporadas después entra a la Comisión Directiva', J.junta && J.sale);

  // ── sin el archivo no se rompe nada, y guardar/cargar ──
  const S = await pg.evaluate(() => {
    const TT = window.TRAYECTORIAS; window.TRAYECTORIAS = null; _trayCache.clear();
    let err = '';
    try { const p = G.market[5]; trayDe(p); trayRival(p); negWageFactores(p); jugadorTeAtiende(p); openP(p.id, false); closeMod(); trayLlegada(G.squad[0]); } catch (e) { err = e.message; }
    window.TRAYECTORIAS = TT; _trayCache.clear();
    saveGame(); G = null; loadGame();
    const fns = []; (function scan(o, k, d) { if (d > 6 || !o) return; if (typeof o === 'function') { fns.push(k); return; } if (typeof o === 'object') for (const kk in o) scan(o[kk], k + '.' + kk, d + 1); })(G, 'G', 0);
    return { err, fns: fns.length, ok: !!G && G.squad.length > 0 };
  });
  chk('sin trayectorias.js todo sigue andando', !S.err, S.err);
  chk('guarda y carga, 0 funciones en G', S.ok && S.fns === 0);
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(`\n${ok} ok · ${fail} fallan`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
