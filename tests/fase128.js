// Fase 128: el guardado va comprimido, y una partida nueva nunca deja que vuelva la anterior.
// node tests/fase128.js
const { chromium } = require('playwright');
const path = require('path');
const U = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, mal = 0;
const chk = (n, c, x) => { if (c) { ok++; console.log('  ✅ ' + n + (x !== undefined ? ' — ' + x : '')); } else { mal++; console.log('  ❌ ' + n + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const espera = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext();
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(U, { waitUntil: 'domcontentloaded' }); await espera(1500);

  console.log('\n— el formato');
  const f = await pg.evaluate(() => {
    localStorage.clear(); startGame('boca'); try { closeMod(); } catch (e) { }
    const t0 = performance.now(); saveGame(); const ms = performance.now() - t0;
    const raw = localStorage.getItem('dtg_v7'), json = leerSave();
    const meta = JSON.parse(localStorage.getItem('dtg_v7_meta') || 'null');
    const p = G.market[1234], sq = G.squad[3];
    const antes = { team: G.teamName, week: G.week, season: G.season, mk: G.market.length, p: JSON.stringify([p.name, p.rat, p.val, p.attrs]), sq: JSON.stringify(sq) };
    G = null; const cargo = loadGame();
    const p2 = G.market[1234], sq2 = G.squad.find(x => x.id === sq.id);
    const funcs = Object.keys(G).filter(k => typeof G[k] === 'function');
    return { ms: Math.round(ms), lz: raw.slice(0, 5), raw: raw.length, json: json.length, meta, antes, cargo,
      despues: { team: G.teamName, week: G.week, season: G.season, mk: G.market.length, p: JSON.stringify([p2.name, p2.rat, p2.val, p2.attrs]), sq: JSON.stringify(sq2) }, funcs };
  });
  chk('el guardado va comprimido (LZW1:)', f.lz === 'LZW1:');
  chk('ocupa menos de la quinta parte del JSON', f.raw * 5 < f.json, f.raw + ' contra ' + f.json + ' (' + (f.json / f.raw).toFixed(1) + '×)');
  // Fase 158: el automático se comprime en un hilo aparte (la base tiene 25.000)
  const ap = await pg.evaluate(async () => {
    const o = {}, duerme = ms => new Promise(r => setTimeout(r, ms)), vuelo = async () => { for (let i = 0; i < 400 && _saveVuelo; i++) await duerme(25); };
    if (_saveT) { clearTimeout(_saveT); _saveT = null; }
    const t = f => { const a = performance.now(); f(); return performance.now() - a; };
    o.acto = Math.min(t(() => saveGame()), t(() => saveGame()), t(() => saveGame()));
    const raw = localStorage.getItem('dtg_v7'); G.budget += 1;
    o.aparte = t(() => saveGame(true)); o.todavia = localStorage.getItem('dtg_v7') === raw;
    await vuelo(); o.llego = JSON.parse(leerSave()).budget === G.budget && leerSaveMeta().teamName === G.teamName;
    // cerrar la app con uno en camino: se guarda en el acto y el viejo no lo pisa
    G.budget += 1; saveGame(true); G.budget += 1; saveFlush();
    const z = localStorage.getItem('dtg_v7'); o.cierre = JSON.parse(leerSave()).budget === G.budget;
    await duerme(2500); o.noPisa = localStorage.getItem('dtg_v7') === z;
    // pedir otro mientras uno viaja: el que vuelve no anula al pedido nuevo
    saveGame(true); G.budget += 1; saveSoon(3000); await vuelo(); o.sigue = _savePend; saveFlush(); o.sigue = o.sigue && JSON.parse(leerSave()).budget === G.budget;
    // borrada con uno en camino: no resucita
    saveGame(true); borrarSave(); await duerme(2500); o.noResucita = localStorage.getItem('dtg_v7') === null;
    saveGame(); return o;
  });
  chk('el guardado automático no frena: menos de la mitad que en el acto', ap.aparte < ap.acto * 0.5, Math.round(ap.aparte) + ' contra ' + Math.round(ap.acto) + ' ms');
  chk('se comprime aparte y llega entero', ap.todavia && ap.llego, ap);
  chk('al cerrar con uno en camino se guarda en el acto, y el viejo no lo pisa', ap.cierre && ap.noPisa, ap);
  chk('el que vuelve no anula al pedido siguiente', ap.sigue);
  chk('una partida borrada no resucita', ap.noResucita);
  chk('la ficha tiene club, semana, temporada, año y marca de partida', f.meta && f.meta.teamId === 'boca' && f.meta.week === f.antes.week && f.meta.season === f.antes.season && f.meta.dbSeason === 2026 && /^p/.test(f.meta.pid || ''), f.meta);
  chk('carga', f.cargo === true);
  chk('vuelve igual: club, semana, temporada, mercado', JSON.stringify([f.antes.team, f.antes.week, f.antes.season, f.antes.mk]) === JSON.stringify([f.despues.team, f.despues.week, f.despues.season, f.despues.mk]));
  chk('un jugador del mercado vuelve igual (media, valor, atributos)', f.antes.p === f.despues.p);
  chk('un jugador del plantel vuelve igual', f.antes.sq === f.despues.sq);
  chk('0 funciones en G', f.funcs.length === 0, f.funcs.join(','));

  console.log('\n— el compresor');
  const z = await pg.evaluate(() => {
    const casos = ['', 'a', 'aaaa', 'ñandú €😀 "x" \\ \n', 'abc'.repeat(5000) + 'é'.repeat(300)];
    let malos = casos.filter(x => lzwDesc(lzwComp(x)) !== x).length;
    // determinista y con texto al azar (un generador propio, sin tocar Math.random)
    let s = 7; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 300; i++) { let r = ''; const n = rnd() * 600 | 0; for (let j = 0; j < n; j++) r += String.fromCharCode(rnd() < .8 ? 97 + (rnd() * 5 | 0) : (rnd() * 0xD7FF | 0)); if (lzwDesc(lzwComp(r)) !== r) malos++; }
    const zz = lzwComp(leerSave()); let mn = 1e9, mx = 0; for (let i = 0; i < zz.length; i++) { const c = zz.charCodeAt(i); if (c < mn) mn = c; if (c > mx) mx = c; }
    return { malos, mn, mx };
  });
  chk('ida y vuelta exacta en 305 textos (acentos, emojis, comillas)', z.malos === 0, z.malos);
  chk('todos los caracteres entre 32 y 32799 (texto válido, sin sustitutos)', z.mn >= 32 && z.mx <= 32799, z.mn + '..' + z.mx);

  console.log('\n— EL BUG: el lugar ocupado dejaba la partida anterior');
  // Una partida vieja sin comprimir + otra cosa en el navegador: el guardado
  // nuevo sin comprimir (3,3 M) no entraba y quedaba la vieja.
  const b1 = await pg.evaluate(() => {
    localStorage.clear(); G = null;
    const vieja = JSON.stringify({ teamId: 'river', teamName: 'LA VIEJA', week: 9, season: 2026, relleno: 'x'.repeat(2600000) });
    localStorage.setItem('dtg_v7', vieja);
    localStorage.setItem('dt_relleno', 'y'.repeat(2400000));
    let sinComp = 'entra';
    try { localStorage.setItem('dt_prueba', 'z'.repeat(3260000)); localStorage.removeItem('dt_prueba'); } catch (e) { sinComp = 'no entra'; }
    selectTeam('boca'); try { closeMod(); } catch (e) { }
    G._saveFail = false; saveGame();
    return { sinComp, fail: !!G._saveFail, meta: leerSaveMeta() };
  });
  chk('sin comprimir, un guardado del tamaño de uno real no entraría', b1.sinComp === 'no entra');
  chk('la partida nueva se guarda igual', !b1.fail && b1.meta && b1.meta.teamName === 'Boca Juniors', b1.meta && b1.meta.teamName);
  await espera(1200);
  await pg.reload({ waitUntil: 'domcontentloaded' }); await espera(1800);
  const b2 = await pg.evaluate(() => ({ lbl: document.getElementById('continueSaveLbl').textContent, vis: document.getElementById('continueSaveBtn').style.display, cargo: loadGame(), team: G && G.teamName }));
  chk('al volver, "Seguir la partida" es la NUEVA', /Boca Juniors/.test(b2.lbl) && b2.vis === 'block', b2.lbl);
  chk('y carga la nueva', b2.cargo && b2.team === 'Boca Juniors', b2.team);

  console.log('\n— si igual no entra, la vieja se borra (y una versión vieja de la MISMA partida no)');
  const r = await pg.evaluate(() => {
    localStorage.removeItem('dt_relleno');
    // un navegador que cuenta lo viejo + lo nuevo: falla si ya hay algo en la clave
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === 'dtg_v7' && this.getItem(k) !== null) throw new DOMException('lleno', 'QuotaExceededError'); return orig.call(this, k, v); };
    const out = {};
    try {
      // 1) partida NUEVA con la vieja ocupando el lugar
      localStorage.removeItem('dtg_v7'); localStorage.removeItem('dtg_v7_meta');
      orig.call(localStorage, 'dtg_v7', JSON.stringify({ teamId: 'river', teamName: 'LA VIEJA', week: 9, season: 2026 }));
      selectTeam('racing'); try { closeMod(); } catch (e) { }
      G._saveFail = false; saveGame();
      out.nueva = { fail: !!G._saveFail, team: (leerSaveMeta() || {}).teamName };
      // 2) la MISMA partida: no se borra lo que hay
      G.week = 7; G._saveFail = false; saveGame();
      out.misma = { fail: !!G._saveFail, week: (leerSaveMeta() || {}).week, team: (leerSaveMeta() || {}).teamName };
    } finally { Storage.prototype.setItem = orig; }
    return out;
  });
  chk('partida nueva: se borra la vieja y se guarda la nueva', !r.nueva.fail && r.nueva.team === 'Racing Club', r.nueva);
  chk('misma partida: no se borra la versión anterior (es mejor que nada) y avisa', r.misma.fail && r.misma.team === 'Racing Club' && r.misma.week !== 7, r.misma);

  console.log('\n— un guardado viejo (JSON sin comprimir)');
  const v = await pg.evaluate(() => {
    startGame('boca'); try { closeMod(); } catch (e) { } G.week = 5; saveGame();
    const s = JSON.parse(leerSave()); delete s._pid; s.market = s.market.slice(0, 20000);      // el tamaño de cuando se guardaba sin comprimir
    localStorage.setItem('dtg_v7', JSON.stringify(s)); localStorage.removeItem('dtg_v7_meta');
    const meta = leerSaveMeta();
    G = null; const cargo = loadGame(); const w = G.week;
    saveGame(); const raw = localStorage.getItem('dtg_v7');
    return { meta, cargo, w, lz: raw.slice(0, 5) };
  });
  chk('la ficha sale del JSON viejo', v.meta && v.meta.teamName === 'Boca Juniors' && v.meta.week === 5, v.meta);
  chk('carga', v.cargo && v.w === 5);
  chk('al guardar de nuevo queda comprimido', v.lz === 'LZW1:');

  console.log('\n— importar');
  const im = await pg.evaluate(() => new Promise(res => {
    startGame('river'); try { closeMod(); } catch (e) { } G.week = 11; saveGame();
    const json = leerSave(); borrarSave(); G = null;
    const inp = { files: [new File([json], 'p.json', { type: 'application/json' })], value: 'x' };
    importSave(inp);
    setTimeout(() => res({ raw: (localStorage.getItem('dtg_v7') || '').slice(0, 5), team: G && G.teamName, w: G && G.week, meta: leerSaveMeta() }), 1500);
  }));
  chk('una partida importada (JSON) entra comprimida y carga', im.raw === 'LZW1:' && im.team === 'River Plate' && im.w === 11 && im.meta && im.meta.week === 11, im);

  console.log('\n— nueva partida borra la ficha también');
  const np = await pg.evaluate(() => { window.confirm = () => true; newGame(); return { k: localStorage.getItem('dtg_v7'), m: localStorage.getItem('dtg_v7_meta'), meta: leerSaveMeta() }; });
  chk('"↩ nueva partida" borra el guardado y su ficha', np.k === null && np.m === null && np.meta === null);

  console.log('\n— una partida de otra temporada vuelve con su año');
  const h = await pg.evaluate(() => new Promise(res => { try { cargarTemporada(2015, () => res(true)); } catch (e) { res(false); } }));
  if (h) {
    await pg.evaluate(() => { aplicarTemporada(2015); startGame('boca'); try { closeMod(); } catch (e) { } saveGame(); });
    await espera(1200);
    await pg.reload({ waitUntil: 'domcontentloaded' }); await espera(2000);
    const h2 = await pg.evaluate(() => ({ cargada: temporadaCargada(2015), cargo: loadGame(), season: G && G.season, db: G && G.dbSeason }));
    chk('el arranque lee el año de la ficha y carga 2015 antes que nada', h2.cargada && h2.cargo && h2.db === 2015 && h2.season === 2015, h2);
  } else console.log('  🔶 no está la temporada 2015 en la carpeta: se saltea');

  chk('0 errores de página', errs.length === 0, errs.slice(0, 3));
  await b.close();
  console.log(`\n${ok} bien, ${mal} mal`);
  process.exit(mal ? 1 : 0);
})();
