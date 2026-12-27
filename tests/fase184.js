// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 184: las medias tienen sentido, en todas las épocas
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase184.js
// El reporte: Iwobi 2025 con 87, Zidane 2000 con 81 y Wirtz 2025 con 91.
const path = require('path'), { chromium } = require('playwright'), { execFileSync } = require('child_process');
const RAIZ = path.join(__dirname, '..'), F = 'file://' + path.resolve(RAIZ, 'director-tecnico.html');
let ok = 0, fail = 0; const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };
// dónde los pondría cualquiera que mire fútbol: nombre, temporada, piso, techo
const LISTA = `Zinédine Zidane 2000 92 94|Zinédine Zidane 2001 92 94|Zinédine Zidane 2003 90 94|Luís Figo 2000 91 94|Ronaldo 2002 91 94|Ronaldinho 2004 92 94|Ronaldinho 2005 93 94|Thierry Henry 2003 92 94|Paolo Maldini 2002 88 93|Kaká 2007 91 94|Gianluigi Buffon 2005 90 94|Andriy Shevchenko 2004 90 94|Francesco Totti 2006 90 93|Steven Gerrard 2008 89 92|Fabio Cannavaro 2006 88 92|Lionel Messi 2011 94 94|Lionel Messi 2014 93 94|Lionel Messi 2018 93 94|Cristiano Ronaldo 2011 92 94|Cristiano Ronaldo 2016 92 94|Xavi 2010 90 93|Andrés Iniesta 2010 90 93|Zlatan Ibrahimović 2012 89 92|Luis Suárez 2015 90 93|Luka Modrić 2017 88 91|Luka Modrić 2021 84 89|Sergio Ramos 2016 88 91|Manuel Neuer 2014 90 93|Kylian Mbappé 2022 90 93|Erling Haaland 2023 90 93|Kevin De Bruyne 2019 90 93|Virgil van Dijk 2019 88 91|Rodri 2023 88 91|Florian Wirtz 2025 86 89|Florian Wirtz 2023 85 89|Jamal Musiala 2024 86 89|Lamine Yamal 2025 87 91|Alex Iwobi 2025 78 82|Alex Iwobi 2018 77 81|Owen Hargreaves 2006 82 86|Nemanja Matić 2017 83 86|Casemiro 2023 82 87|Casemiro 2021 86 90|Harry Kane 2024 88 92|Mohamed Salah 2024 88 92|Robert Lewandowski 2020 89 93|Robert Lewandowski 2024 86 90|Vinicius Junior 2024 89 92|Jude Bellingham 2024 88 91|Pedri 2025 87 90|Juan Román Riquelme 2005 86 90|Juan Román Riquelme 2000 81 87|Martín Palermo 2000 78 85|Carlos Tevez 2004 80 86|Enzo Pérez 2014 79 85|Marko Arnautovic 2017 78 82|Edwin van der Sar 2006 86 90|Iker Casillas 2009 89 92|Thibaut Courtois 2023 87 91|Alisson 2023 87 91|Marc Cucurella 2025 81 86|Endrick 2024 74 80|Filippo Inzaghi 2009 76 83|Javier Zanetti 2008 84 89|Ángel Di María 2014 86 90|Gonzalo Higuaín 2015 86 91|Antoine Griezmann 2016 88 92|Antoine Griezmann 2024 84 88|Raphinha 2024 86 90|Declan Rice 2025 86 90|Bukayo Saka 2024 86 90|Cole Palmer 2024 85 89`.split('|').map(l => { const w = l.split(' '); return [w.slice(0, -3).join(' '), ...w.slice(-3).map(Number)]; });
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } }); await pg.goto(F);
  const R = await pg.evaluate(async L => {
    const s = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), por = {}; L.forEach(l => (por[l[1]] = por[l[1]] || []).push(l)); const o = { m: [], q: {} };
    for (const y of [...new Set([...Object.keys(por).map(Number), 2002, 2008, 2020, 2026])].sort()) {
      if (y !== 2026) await new Promise(r => cargarTemporada(y, r)); aplicarTemporada(y);
      for (const [n, , lo, hi] of por[y] || []) { const p = PLAYERS_DB.filter(r => s(r[1]) === s(n)).map(r => _filaAJugador(r, 1, r[5])).sort((a, c) => c.val - a.val)[0]; o.m.push([n + ' ' + y, p ? p.rat : 0, lo, hi]); }
      const v = PLAYERS_DB.map(r => _filaAJugador(r, 1, r[5]).rat); o.q[y] = [90, 85, 80, 75].map(t => v.filter(x => x >= t).length); if (y !== 2026) delete PLAYERS_DB_HIST[y];
    }
    aplicarTemporada(2026);
    // ida y vuelta precio ↔ media, y que no baje si vale más
    let peor = 0, mono = true; for (const age of [18, 21, 24, 27, 30, 33, 36]) for (const pos of ['ARQ', 'DFC', 'MC', 'DC']) { let a = 0; for (const v of [0.1, 0.3, 1, 3, 8, 20, 50, 100, 180]) { const r = valToRat(v, age, pos, 2026); if (r < a) mono = false; a = r; if (r > 56 && r < 93) peor = Math.max(peor, Math.abs(valToRat(ratToVal(r, age, pos, 2026), age, pos, 2026) - r)); } }
    o.peor = peor; o.mono = mono;
    // el precio de hoy no se toca y no salta al recalcularlo
    document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); const M = G.market.filter(p => p.val > 1).slice(0, 4000), sal = M.map(p => { const c = calcVal(Object.assign({}, p, { _valSeason: undefined })); return Math.abs(Math.log(c / p.val)); }).sort((a, c) => a - c); o.salto = sal[~~(sal.length * 0.95)];
    const por2 = {}; PLAYERS_DB.forEach(r => { por2[r[1] + '|' + r[5]] = r[7]; }); o.precio = M.filter(p => por2[p.name + '|' + p.club] !== undefined && Math.abs(por2[p.name + '|' + p.club] - p.val) > 1e-9).length;
    o.ver = G.nivV; o.boca = G.squad.map(p => p.rat).sort((a, c) => c - a).slice(0, 15).reduce((a, c) => a + c, 0) / 15;
    // una partida guardada con la escala de antes sigue con la de antes
    const nueva = [ratToVal(84, 27, 'DC'), valToRat(28, 30, 'MC')]; G.nivV = undefined; const vieja = [ratToVal(84, 27, 'DC'), valToRat(28, 30, 'MC')]; saveGame(); G = null; loadGame(); o.v = [vieja, [ratToVal(84, 27, 'DC'), valToRat(28, 30, 'MC')], nueva]; advanceDay(); updateUI();
    return o;
  }, LISTA);
  console.log('\n═══ LOS 72 ═══'); const d = R.m.map(([n, r, lo, hi]) => [n, r, r < lo ? r - lo : r > hi ? r - hi : 0]), fuera = d.filter(x => Math.abs(x[2]) > 2);
  chk('Iwobi, Zidane y Wirtz, donde corresponde', ['Alex Iwobi 2025', 'Zinédine Zidane 2000', 'Florian Wirtz 2025'].every(n => { const x = d.find(z => z[0] === n); return x && (n.startsWith('Zin') ? x[1] >= 89 : x[2] === 0); }), d.filter(x => /Iwobi|Zidane|Wirtz/.test(x[0])).map(x => x[0] + ' ' + x[1]).join(' · '));
  chk('casi todos en su rango (hasta 2 puntos)', fuera.length <= 3, (d.length - fuera.length) + ' de ' + d.length + (fuera.length ? ' · ' + fuera.map(x => x[0] + ' ' + x[1]).join(', ') : ''));
  chk('y el desvío total es chico', d.reduce((a, x) => a + Math.abs(x[2]), 0) <= 45, d.reduce((a, x) => a + Math.abs(x[2]), 0) + ' puntos entre los ' + d.length);
  console.log('\n═══ TODAS LAS ÉPOCAS, LA MISMA VARA ═══'); const Q = Object.entries(R.q);
  chk('90 o más son pocos, siempre', Q.every(([, q]) => q[0] >= 1 && q[0] <= 14), Q.map(([y, q]) => y + ': ' + q[0]).join(' · '));
  chk('de 85 para arriba, parecidos en cada época', Math.max(...Q.map(x => x[1][1])) / Math.min(...Q.map(x => x[1][1])) < 2.6, Q.map(([y, q]) => y + ': ' + q[1]).join(' · '));
  console.log('\n═══ EL PRECIO ═══');
  chk('de precio a media y de vuelta', R.peor <= 1 && R.mono, 'peor desvío ' + R.peor);
  chk('el precio de Transfermarkt no se toca', R.precio === 0); chk('y al recalcularlo no salta', R.salto < 0.2, 'el 95% se mueve menos del ' + (R.salto * 100).toFixed(0) + '%');
  console.log('\n═══ LAS PARTIDAS ═══');
  chk('una partida nueva usa la escala nueva', R.ver === 184, 'los 15 mejores de Boca: ' + R.boca.toFixed(1)); chk('una guardada sigue con la suya', JSON.stringify(R.v[0]) === JSON.stringify(R.v[1]) && JSON.stringify(R.v[0]) !== JSON.stringify(R.v[2]), JSON.stringify(R.v));
  chk('sin errores de página', !errs.length, errs[0]); await b.close();
  console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})();
