// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 138: estadísticas por temporada y la media que las usa
// ═══════════════════════════════════════════════════════════════════════
// El Worker lee la página de rendimiento del club (tmleist), el extractor la
// baja con la casilla 📊 y guarda goles/asistencias/partidos en las columnas
// 13-15 (y los minutos en r[21]); el juego corrige la media con eso.
// ⚠️ El parser se prueba contra filas ARMADAS como las de Transfermarkt: el
// sitio da 403 desde donde se programa esto.
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase138.js
const path = require('path'), fs = require('fs'), vm = require('vm'), os = require('os'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const R = path.resolve(__dirname, '..');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  // ── el Worker ──
  const src = fs.readFileSync(path.join(R, 'cloudflare-worker/sportdb-cache.js'), 'utf8');
  chk('el ping anuncia estadísticas y la fuente tmleist', /estadisticas: true/.test(src) && /apis: \[[^\]]*'tmleist'/.test(src));
  chk('el caché de tmleist lleva la versión del parser', /api === 'tmleist' \? `\$\{api\}:\$\{LEIST_PARSER\}/.test(src));
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(src.replace(/export default \{[\s\S]*?\n\};\n/, '') + '\nthis.parseLeist=parseLeist;', ctx);
  const fila = (id, nom, ints, min) => `<tr class="odd"><td class="zentriert"><div class="rn_nummer">9</div></td><td class="posrela"><table class="inline-table"><tr><td><a href="/x/profil/spieler/${id}" title="${nom}">${nom}</a></td></tr><tr><td>Centre-Forward</td></tr></table></td><td class="zentriert">27</td><td class="zentriert"><img src="x" title="Argentina" class="flaggenrahmen"></td>` + ints.map(v => `<td class="zentriert">${v}</td>`).join('') + `<td class="zentriert">1,85</td><td class="rechts">${min}</td></tr>`;
  const html = '<table class="items"><tbody>' +
    fila(1, 'Goleador Uno', [36, 34, 25, 7, 4, '-', '-', 2, 10], "2.890'") +
    fila(2, 'Suplente Dos', [30, 9, '-', 1, 1, '-', '-', 7, 1], "312'") + '</tbody></table>';
  const P = ctx.parseLeist(html, '2017');
  const g = P.players.find(p => p.name === 'Goleador Uno'), s = P.players.find(p => p.name === 'Suplente Dos');
  chk('parsea partidos, goles, asistencias y minutos de la vista detallada', g && g.apps === 34 && g.goals === 25 && g.assists === 7 && g.minutos === 2890, JSON.stringify(g));
  chk('un "-" es 0', s && s.goals === 0 && s.apps === 9 && s.minutos === 312, JSON.stringify(s));
  chk('trae el diag (filas, parseados, con partidos, con minutos)', P.diag && P.diag.filas === 2 && P.diag.parseados === 2 && P.diag.conMinutos === 2, JSON.stringify(P.diag));

  // ── tools/hist-valores.js no borra los minutos ──
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'f138-'));
  const filaJ = [9, 'Jugador Con Minutos', 'DC', 27, 'ARG', 'Club Prueba', 'Liga ARG', 3, 'der', 2020, 180, '', 0, 12, 3, 30, '', 0, 0, 0, 0, 2400];
  fs.writeFileSync(path.join(tmp, 'players-hist-2015.js'), '(window.PLAYERS_DB_HIST=window.PLAYERS_DB_HIST||{})[2015]=[\n' + JSON.stringify(filaJ) + '\n];\n');
  execFileSync('node', [path.join(R, 'tools/hist-valores.js'), '--dir=' + tmp, '--escribir'], { encoding: 'utf8' });
  const c2 = { window: {} }; vm.createContext(c2); vm.runInContext(fs.readFileSync(path.join(tmp, 'players-hist-2015.js'), 'utf8'), c2);
  const r2 = c2.window.PLAYERS_DB_HIST[2015][0];
  chk('tools/hist-valores.js conserva r[21] (minutos) y las columnas 13-15', r2[21] === 2400 && r2[13] === 12 && r2[15] === 30, JSON.stringify(r2));
  fs.rmSync(tmp, { recursive: true, force: true });

  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];

  // ── el extractor ──
  const ex = await (await b.newContext()).newPage();
  ex.on('pageerror', e => errs.push('extractor: ' + e.message)); ex.on('dialog', d => d.accept());
  await ex.goto('file://' + path.join(R, 'extractor.html'), { waitUntil: 'load' });
  const E = await ex.evaluate(async () => {
    const o = { casilla: !!document.getElementById('histStats') };
    const pedidos = [];
    window.apiGet = async (p, api) => { pedidos.push(api);
      if (api === 'tmkader') return { players: [{ id: '11', name: 'Goleador Uno', pos: 'Centre-Forward', age: 27, nat: 'Argentina', value: 5 }, { id: '12', name: 'Arquero Dos', pos: 'Goalkeeper', age: 30, nat: 'Argentina', value: 1 }], diag: {} };
      if (api === 'tmleist') return { players: [{ id: '11', name: 'Goleador Uno', apps: 34, goals: 25, assists: 7, minutos: 2890 }, { id: '99', name: 'Arquero Dos', apps: 30, goals: 0, assists: 0, minutos: 2700 }], diag: { parseados: 2 } };
    };
    const sin = await histPlantel('5', 2017, false); o.pedSin = pedidos.slice();
    pedidos.length = 0;
    const con = await histPlantel('5', 2017, true); o.pedCon = pedidos.slice();
    o.fila = histFila(con.players[0], 'Club Prueba', 'Liga ARG');
    o.filaArq = histFila(con.players[1], 'Club Prueba', 'Liga ARG');   // pegado por NOMBRE (otro id)
    o.filaSin = histFila(sin.players[0], 'Club Prueba', 'Liga ARG');
    o.diag = con.diag;
    return o;
  });
  chk('el extractor tiene la casilla 📊', E.casilla);
  chk('sin la casilla, un pedido por club; con la casilla, dos', E.pedSin.join() === 'tmkader' && E.pedCon.join() === 'tmkader,tmleist', E.pedSin + ' / ' + E.pedCon);
  chk('la fila guarda goles, asistencias y partidos en 13-15 y los minutos en r[21]', E.fila[13] === 25 && E.fila[14] === 7 && E.fila[15] === 34 && E.fila[21] === 2890, JSON.stringify(E.fila));
  chk('si el id no coincide, se pega por nombre', E.filaArq[15] === 30 && E.filaArq[21] === 2700);
  chk('sin estadísticas la fila queda como antes (17 columnas)', E.filaSin.length === 17 && E.filaSin[15] === 0);

  // ── el juego ──
  const pg = await (await b.newContext()).newPage();
  pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto('file://' + path.join(R, 'director-tecnico.html'), { waitUntil: 'load' }); await pg.waitForTimeout(400);
  const J = await pg.evaluate(() => {
    const o = {};
    o.adj = { gol: statsAdj('DC', 25, 7, 34), nada: statsAdj('DC', 2, 1, 30), central: statsAdj('DFC', 1, 0, 32), pocos: statsAdj('DC', 5, 0, 6), arq: statsAdj('ARQ', 0, 0, 34), banco: statsAdj('MC', 0, 0, 9) };
    // la base de hoy no trae estadísticas: no se mueve ninguna media
    o.base = PLAYERS_DB.filter(r => statsAdj(r[2], r[13], r[14], r[15]) !== 0).length;
    // dos jugadores iguales, uno con 25 goles y otro con 2
    const fA = [9, 'Prueba Goles', 'DC', 26, 'ARG', 'Boca Juniors', 'Liga ARG', 6, 'der', 2028, 180, '', 0, 25, 7, 34, ''];
    const fB = fA.slice(); fB[1] = 'Prueba Nada'; fB[13] = 2; fB[14] = 1; fB[15] = 30;
    const fC = fA.slice(); fC[1] = 'Prueba Sin'; fC[13] = 0; fC[14] = 0; fC[15] = 0;
    const a = _filaAJugador(fA), bb = _filaAJugador(fB), c = _filaAJugador(fC);
    o.rat = [a.rat, bb.rat, c.rat];
    o.temporada = [a.apps, a.goals, JSON.stringify(a.statsPrev), c.statsPrev === undefined];
    startGame('boca'); autoFill(); try { closeMod(); } catch (e) { }
    const p = G.squad[3]; p.statsPrev = { g: 14, a: 3, pj: 30 };
    openP(p.id, true); o.ficha = /Temporada anterior/.test(document.body.innerText); closeMod();
    return o;
  });
  chk('25 goles en 34 partidos de un 9 suben la media', J.adj.gol >= 2, '+' + J.adj.gol);
  chk('2 goles en 30 partidos de un 9 la bajan', J.adj.nada < 0, '' + J.adj.nada);
  chk('a un central lo mueve poco el gol; con 32 partidos suma por regularidad', J.adj.central > 0 && J.adj.central <= 1.6, '' + J.adj.central);
  chk('con menos de 8 partidos no toca nada', J.adj.pocos === 0);
  chk('el arquero sólo suma por regularidad', J.adj.arq > 0 && J.adj.arq <= 1);
  chk('la base de hoy (sin estadísticas) no cambia una sola media', J.base === 0, J.base + ' filas');
  chk('mismo valor: el goleador queda arriba del que no hizo goles', J.rat[0] > J.rat[2] && J.rat[2] > J.rat[1], J.rat.join(' / '));
  chk('las estadísticas son de la temporada ANTERIOR: no arrancan como partidos de la actual', J.temporada[0] === 0 && J.temporada[1] === 0 && /"pj":34/.test(J.temporada[2]) && J.temporada[3], J.temporada.join(' · '));
  chk('la ficha muestra la temporada anterior', J.ficha);
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(`\n${ok} ok · ${fail} fallan`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
