// tests/fase132.js — la extracción se retoma: si se cierra la pestaña a la mitad,
// al volver a abrir el extractor sigue desde el club donde quedó, sin volver a
// pedir lo que ya bajó, y el resultado es el mismo que de un tirón.
// Transfermarkt va simulado (desde el entorno de desarrollo da 403).
const path = require('path');
const { chromium } = require('playwright');
const URL = 'file://' + path.resolve(__dirname, '..', 'extractor.html');

// Lo que se inyecta en cada carga: TM simulado + contadores + las descargas.
const MOCK = () => {
  window.__ped = { clubes: [], plantel: [], tm: [] };
  window.__desc = [];
  window.__wake = 0;
  try { Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { window.__wake++; return { release() {} }; } }, configurable: true }); } catch (e) {}
  window.addEventListener('DOMContentLoaded', () => { ['histZip','histDTs'].forEach(i=>{document.getElementById(i).checked=false;});
    window.histClubes = async (c, y) => { __ped.clubes.push(c + '/' + y);
      return Array.from({ length: 6 }, (_, i) => ({ id: c + '-' + i, name: 'club ' + c + ' ' + i })); };
    window.histPlantel = async (id, y) => { __ped.plantel.push(id + '/' + y);
      // si en algún momento queremos pausar a mitad de camino
      if (window.__pausarEn && __ped.plantel.length === window.__pausarEn) xPausar();
      return { players: Array.from({ length: 14 }, (_, i) => ({ name: 'J ' + id + ' ' + y + ' ' + i, pos: 'Centre-Back', nat: 'Argentina', age: 20 + i, value: 0.3 + i })) }; };
    window.rawGet = async () => ({ status: 200, body: '' });
    window.histDescargar = (y, f, c, pl) => __desc.push({ y, n: f.length, h: JSON.stringify(f).length });
    window.histIdxDescargar = () => __desc.push({ idx: 1 });
    window.confirm = () => true; window.alert = () => {};
    // TransferMarkt (la extracción de hoy)
    window.clubsDeLiga = async (lg) => Array.from({ length: 5 }, (_, i) => ({ id: lg.id + 'c' + i, name: lg.name + ' club ' + i }));
    window.apiGet = async (p, api) => { __ped.tm.push(api + p);
      if (window.__pausarTM && __ped.tm.filter(x => /^transfermarkt.*players$/.test(x)).length === window.__pausarTM) xPausar();
      if (api === 'tmcoach') return { coach: { name: 'DT ' + p } };
      if (api === 'tmapi') return { players: [] };
      if (/\/players$/.test(p)) return Array.from({ length: 10 }, (_, i) => ({ name: 'P ' + p + ' ' + i, position: 'Goalkeeper', age: 25, nationality: 'Brazil', marketValue: '€1.00m' }));
      return null; };
  });
};
const marcar = () => { histMarcar(0); ['Liga ARG', 'Uruguay'].forEach(lg => { const i = HIST_LIGAS.findIndex(L => L.lg === lg); document.getElementById('hl' + i).checked = true; document.getElementById('hc2' + i) && (document.getElementById('hc2' + i).value = ''); document.getElementById('hc3' + i) && (document.getElementById('hc3' + i).value = ''); });
  document.getElementById('histDesde').value = 2022; document.getElementById('histHasta').value = 2024; };
const LIGAS = [{ id: 'L1', name: 'Uno', country: 'A', api: 'transfermarkt' }, { id: 'L2', name: 'Dos', country: 'B', api: 'transfermarkt' }, { id: 'L3', name: 'Tres', country: 'C', api: 'transfermarkt' }];

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];
  const ok = {};

  // ── referencia: la misma corrida de un tirón ──
  const cRef = await b.newContext(); await cRef.addInitScript(MOCK);
  const pRef = await cRef.newPage(); pRef.on('pageerror', e => errs.push(e.message));
  await pRef.goto(URL);
  const ref = await pRef.evaluate(async (m) => { eval('(' + m + ')')(); await extraerHistorico(); return { desc: __desc, ped: __ped.plantel.length }; }, marcar.toString());
  const refTM = await pRef.evaluate(async (L) => { document.getElementById('apiKey').value = 'x'; discoveredLeagues = L;
    document.getElementById('leagueChecks').innerHTML = L.map((l, i) => `<input type="checkbox" value="${i}" checked>`).join('');
    await extractAll(); return { n: allPlayers.length, dts: allCoaches.length, out: document.getElementById('output').value.length, ped: __ped.tm.filter(x => /^transfermarkt.*players$/.test(x)).length }; }, LIGAS);
  await cRef.close();

  // ── la corrida que se corta ──
  const ctx = await b.newContext(); await ctx.addInitScript(MOCK);
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(URL);
  // 2 ligas × 6 clubes = 12 por año. Pausa en el club 17: 2024 terminado, 2023 con 5 guardados.
  const a = await pg.evaluate(async (m) => { eval('(' + m + ')')(); window.__pausarEn = 17;
    let durante = null;
    const p = extraerHistorico();
    await new Promise(r => setTimeout(r, 0));
    await p;
    const run = await xdbGet('hist.run');
    return { desc: __desc.map(d => d.y), run: { hechos: run.hechos, actual: run.actual, clubsAct: run.clubsAct, fin: run.fin },
      corre: !!_xCorre, wake: __wake, pausa: document.querySelector('.btnPausa').style.display,
      log: document.getElementById('status').textContent.slice(0, 300) }; }, marcar.toString());
  ok.pausaGuarda_anioTerminado = a.run.hechos.join() === '2024' && a.desc.join() === '2024';
  ok.pausaGuarda_clubsDelAnioEnCurso = a.run.actual === 2023 && a.run.clubsAct === 5 && !a.run.fin;
  ok.pantallaPrendida_wakeLock = a.wake >= 1;
  ok.alPausar_noQuedaCorriendo = !a.corre && a.pausa === 'none';

  // ── se "cierra la pestaña": recarga ──
  await pg.reload();
  await pg.waitForTimeout(400);
  const cartel = await pg.evaluate(() => { const bx = document.getElementById('retomarBox'); return { vis: bx.style.display !== 'none', txt: bx.textContent, btn: !!bx.querySelector('button[onclick="histRetomar()"]') }; });
  ok.alVolver_cartelConRetomar = cartel.vis && cartel.btn && /a medias: 1 de 3 años/.test(cartel.txt);

  const r = await pg.evaluate(async () => { await histRetomar(); const run = await xdbGet('hist.run');
    return { desc: __desc, ped: __ped.plantel.slice(), clubes: __ped.clubes.slice(), run: { hechos: run.hechos, fin: run.fin },
      quedan: (await xdbClaves('h|' + run.id + '|p|')).length,
      log: document.getElementById('status').textContent.slice(0, 2000) }; });
  // al retomar: 2024 no se pide, de 2023 faltan 7, y 2022 entero (12) → 19
  ok.retomar_noVuelveAPedir = r.ped.length === 19 && !r.ped.some(x => /\/2024$/.test(x)) && r.ped.filter(x => /\/2023$/.test(x)).length === 7;
  ok.retomar_listasDeClubesGuardadas = !r.clubes.some(x => /\/2024$/.test(x) || x === "AR1N/2023");  // la de Uruguay 2023 todavía no se había pedido if (!ok.retomar_listasDeClubesGuardadas) console.log("clubes pedidos:", r.clubes);
  const anios = r.desc.filter(d => d.y).map(d => d.y).sort().join();
  ok.retomar_bajaLosQueFaltan = anios === '2022,2023' && r.desc.some(d => d.idx);
  const igual = y => { const x = r.desc.concat(a.desc.map(yy => ({ y: yy }))).find(d => d.y === y && d.h), z = ref.desc.find(d => d.y === y); return x && z && x.h === z.h && x.n === z.n; };
  ok.mismoResultadoQueDeUnTiron = igual(2023) && igual(2022);
  ok.terminado_yLimpio = r.run.fin && r.run.hechos.sort().join() === '2022,2023,2024' && r.quedan === 0;

  const re = await pg.evaluate(async () => { __desc.length = 0; await histRebajar(); return __desc.filter(d => d.y).map(d => d.y).sort().join(); });
  ok.bajarDeNuevo_losTresAnios = re === '2022,2023,2024';

  // empezar de cero con una a medias pregunta
  const preg = await pg.evaluate(async () => { const run = await xdbGet('hist.run'); run.fin = false; await xdbPut('hist.run', run);
    let pregunto = false; window.confirm = () => { pregunto = true; return false; }; await extraerHistorico();
    const sigue = await xdbGet('hist.run'); window.confirm = () => true; return pregunto && !!sigue && sigue.id === run.id; });
  ok.empezarDeCero_pregunta = preg;

  // ── TransferMarkt (la extracción de hoy) ──
  const t1 = await pg.evaluate(async (L) => { __ped.tm.length = 0; document.getElementById('apiKey').value = 'x'; discoveredLeagues = L;
    document.getElementById('leagueChecks').innerHTML = L.map((l, i) => `<input type="checkbox" value="${i}" checked>`).join('');
    window.__pausarTM = 7; await extractAll(); const run = await xdbGet('tm.run');
    return { hechas: run.ligasHechas, fin: run.fin, ped: __ped.tm.filter(x => /^transfermarkt.*players$/.test(x)).length }; }, LIGAS);
  ok.tm_pausaGuarda = t1.hechas.join() === '0' && !t1.fin;
  await pg.reload(); await pg.waitForTimeout(400);
  const t2 = await pg.evaluate(async () => { const bx = document.getElementById('retomarBox');
    const cart = /a medias: 1 de 3 ligas/.test(bx.textContent);
    // sin API key no arranca
    let aviso = ''; window.alert = m => { aviso = m; }; await tmRetomar(); const sinKey = /API key/.test(aviso); window.alert = () => {};
    document.getElementById('apiKey').value = 'x'; await tmRetomar(); const run = await xdbGet('tm.run');
    return { cart, sinKey, n: allPlayers.length, dts: allCoaches.length, out: document.getElementById('output').value.length, fin: run.fin,
      ped: __ped.tm.filter(x => /^transfermarkt.*players$/.test(x)).length }; });
  ok.tm_cartelAlVolver = t2.cart;
  ok.tm_sinApiKey_avisa = t2.sinKey;
  ok.tm_retomar_soloLoQueFalta = t2.ped === refTM.ped - 7 && t2.fin;
  ok.tm_mismoResultado = t2.n === refTM.n && t2.dts === refTM.dts && t2.out === refTM.out;

  const des = await pg.evaluate(async () => { await xDescartar('hist'); await xDescartar('tm');
    return !(await xdbGet('hist.run')) && !(await xdbGet('tm.run')) && document.getElementById('retomarBox').style.display === 'none'; });
  ok.descartar_borraTodo = des;
  ok.sinErrores = !errs.length;

  Object.entries(ok).forEach(([k, v]) => console.log((v ? '  ✓ ' : '  ✗ ') + k));
  if (Object.values(ok).some(v => !v)) { console.log(JSON.stringify({ a, r: { ped: r.ped, desc: r.desc, run: r.run, quedan: r.quedan }, refTM, t1, t2, errs }, null, 1).slice(0, 4000)); process.exitCode = 1; }
  await b.close();
})();
