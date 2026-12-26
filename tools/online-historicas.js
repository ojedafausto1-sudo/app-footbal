// Genera los planteles históricos de la liga online (Fase 177), con las medias y las cuentas del juego.
//   NODE_PATH=/opt/node22/lib/node_modules node tools/online-historicas.js        (~2 minutos)
//   · online/historicas.mjs   las ligas especiales del inicio (EVENTOS): sus equipos y 6 más, de donde salen los libres
//   · online/anios/AÑO.json   {c: todos los clubes de ese año con 18 jugadores o más, p: qué clubes juegan cada liga (LaLiga 2005, la Liga Profesional de hoy…)}
// Van como fueron: el servidor los empareja al crear la sala. Correlo de nuevo si cambian las bases.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), RAIZ = path.resolve(__dirname, '..'), DIR = path.join(RAIZ, 'online', 'anios');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(RAIZ, 'director-tecnico.html')); await p.waitForTimeout(500);
  const anios = await p.evaluate(() => {
    window.__m = {}; window.__lg = {}; const X = window.__m; for (const k in EVENTOS) X[k] = {};
    window.__col = c => { const q = clubColors(c); return [q[0], q[1] || '#fff']; };
    // el plantel de un club: 24 como mucho, 3 arqueros como mucho. [nombre, puesto, segundo puesto, edad, país, media]
    window.__pl = (rows, y) => { _DB_SEASON = 2026; const v = new Set(), F = rows.map(r => { const x = r.slice(0, 17); x[7] = _evFilaHoy(r, y); x[9] = 0; _DB_SEASON = 2026; return _filaAJugador(x, 0); }).sort((a, b) => b.rat - a.rat || b.val - a.val).filter(x => !v.has(x.name) && v.add(x.name)), A = F.filter(x => x.pos === 'ARQ').slice(0, 3), L = A.concat(F.filter(x => x.pos !== 'ARQ').slice(0, 24 - A.length)); return L.map(x => [x.name.replace(/[<>&"]/g, ''), x.pos, x.pos2 || '', x.age, x.nat, Math.round(x.rat)]); };
    window.__anio = (db, y) => {
      for (const k in EVENTOS) { const E = EVENTOS[k]; if (y === 2026 ? E.hoy === false || (E.hasta || 2025) < 2025 : y < (E.desde || 1990) || y > (E.hasta || 2025)) continue; const C = _evClubes(db, E.ligas, E.clubs); for (const q in C) { const rows = C[q]; if (rows.length < 18) continue; const f = _evFuerza(rows, y); if (!(f > 0)) continue; const c = rows[0][5], L = X[k][_evClave(rows[0][6], c)] || (X[k][_evClave(rows[0][6], c)] = []); L.push({ c, y, lg: rows[0][6], f }); L.sort((a, b) => b.f - a.f); if (L.length > (E.porClub || 1) + 6) L.length = (E.porClub || 1) + 6; L.forEach(z => { if (z.y === y && z.c === c) z.L = z.L || __pl(rows, y); }); } }
      const C = _evClubes(db), S = []; for (const q in C) { const rows = C[q]; if (rows.length < 18 || /Leyendas/.test(rows[0][6])) continue; const L = __pl(rows, y); if (L.length < 18 || !L.some(x => x[1] === 'ARQ')) continue; S.push([rows[0][6], rows[0][5], __col(rows[0][5]), L]); }
      aplicarTemporada(y); const P = {}; for (const lg of ligasJugables()) { if (lg === EVENTO_LIGA) continue; const T = [lg, ligaDB(lg)], I = clubesDeCategoria(lg).map(c => { for (const t of T) { const i = S.findIndex(x => x[0] === t && x[1] === c); if (i >= 0) return i; } return -1; }).filter(i => i >= 0); if (I.length >= 6) { P[lg] = I; __lg[lg] = [LIGA_NOMBRE[lg] || lg, ((LIGA_PAIS[lg] || LIGA_PAIS[ligaBase(lg)] || {}).p) || '', LIGA_PAIS[lg] ? 1 : 0]; } } aplicarTemporada(2026); return { c: S, p: P };
    };
    return temporadasDB().map(Number).filter(y => y !== 2026).sort((a, b) => a - b).concat(2026);
  });
  fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true }); let tot = 0;
  for (const y of anios) { const S = await p.evaluate(async y => { let db; if (y === 2026) db = _PDB_ACTUAL || PLAYERS_DB; else { await new Promise(r => cargarTemporada(y, r)); db = PLAYERS_DB_HIST[y]; } const S = __anio(db, y); if (y !== 2026) _evSoltar(y); return S; }, y); const t = JSON.stringify(S); fs.writeFileSync(path.join(DIR, y + '.json'), t); tot += t.length; console.log(y, S.c.length, 'clubes', Object.keys(S.p).length, 'ligas', Math.round(t.length / 1024), 'KB'); }
  const ev = await p.evaluate(() => Object.keys(EVENTOS).map(k => { const E = EVENTOS[k], por = E.porClub || 1, G = Object.values(__m[k]), T = E.total || EVENTO_TAM, o = (a, b) => b.f - a.f, si = [].concat(...G.map(L => L.slice(0, por))).sort(o), C = si.slice(0, T), us = new Set(C), R = si.slice(T).concat(...G.map(L => L.slice(por))).filter(x => !us.has(x)).sort(o).slice(0, 6), f = x => [x.y, x.lg, x.c, __col(x.c), x.L]; return { id: k, n: E.n.replace(/^\S+\s/, ''), d: E.d, c: C.map(f), l: R.map(f) }; }));
  const lgs = await p.evaluate(() => __lg); await b.close(); for (const e of ev) if (e.c.length < 20 || e.l.length < 4) { console.log('FLOJO', e.id, e.c.length, e.l.length); process.exitCode = 1; }
  // muchos equipos están en varias ligas: cada plantel va una sola vez
  const Q = [], ix = {}, r = x => { const k = x.slice(0, 3).join('|'); if (ix[k] === undefined) { ix[k] = Q.length; Q.push(x); } return ix[k]; };
  const EV = ev.map(e => ({ id: e.id, n: e.n, d: e.d, c: e.c.map(r), l: e.l.map(r) }));
  fs.writeFileSync(path.join(RAIZ, 'online', 'historicas.mjs'), '// GENERADO por tools/online-historicas.js. No se edita a mano.\n// Q: [año, liga, club, colores, plantel]. EV: c = los equipos, l = de dónde salen los libres (posiciones en Q).\nexport const ANIOS=' + JSON.stringify(anios.slice().reverse()) + ';\n// liga: [cómo se llama, de qué país es, 1 si es la primera]\nexport const LIGAS=' + JSON.stringify(lgs) + ';\nexport const EV=[\n' + EV.map(e => JSON.stringify(e)).join(',\n') + '\n];\nexport const Q=[\n' + Q.map(q => JSON.stringify(q)).join(',\n') + '\n];\n');
  console.log(Q.length, 'planteles en', EV.length, 'ligas;', Math.round(tot / 1048576), 'MB de años'); for (const e of EV) console.log(e.n + ': ' + e.c.slice(0, 6).map(i => Q[i][2] + ' ' + Q[i][0]).join(', '));
})();
