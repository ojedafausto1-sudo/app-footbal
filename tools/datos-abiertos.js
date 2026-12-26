// ═══════════════════════════════════════════════════════════════════════
// DTs, CEDIDOS, ESTADÍSTICAS Y VALORES REALES DE CADA TEMPORADA (Fase 179)
// ═══════════════════════════════════════════════════════════════════════
//   node --max-old-space-size=8000 tools/datos-abiertos.js <carpeta> [--escribir]
// <carpeta> = los .csv del repo público github.com/salimt/football-datasets, sueltos o en sus
// carpetas (datalake/transfermarkt). ⚠️ transfer_history y player_performances vienen por Git
// LFS: hay que bajarlos de media.githubusercontent.com/media/salimt/football-datasets/main/…
// Llega hasta septiembre de 2025: la temporada de HOY no sale de acá.
//
// Qué hace con los players-hist-AÑO.js que ya están (no agrega ni saca a nadie):
//  · encuentra a cada jugador por nombre + año de nacimiento (±1) y a cada CLUB por sus
//    jugadores: el id de equipo que más se repite en su plantel. Nada por parecido de nombre.
//  · r[7]: el valor de mercado de verdad de esa temporada (el que muestra Transfermarkt para
//    ese año). Reemplaza al reconstruido desde el traspaso (Fase 103), que queda en r[19]; r[20]=3 o 4.
//  · r[13-15]: goles, asistencias y partidos de la temporada ANTERIOR, en todos los torneos.
//  · datos-hist.js: quién dirigió a cada club (el último de esa temporada) y quién jugaba a
//    préstamo y de quién era. Se baja al elegir una temporada vieja.
// Después: tools/hist-valores.js --escribir y tools/online-historicas.js.
const fs = require('fs'), path = require('path'), vm = require('vm'), rl = require('readline');
const RAIZ = path.join(__dirname, '..'), DIR = process.argv[2], ESC = process.argv.includes('--escribir');
if (!DIR || !fs.existsSync(DIR)) { console.error('uso: node tools/datos-abiertos.js <carpeta con los csv> [--escribir]'); process.exit(1); }
const busca = (d, f) => { let mejor = null; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory() && e.name !== '.git') { const q = busca(p, f); if (q && (!mejor || fs.statSync(q).size > fs.statSync(mejor).size)) mejor = q; } else if (e.name === f && (!mejor || fs.statSync(p).size > fs.statSync(mejor).size)) mejor = p; } return mejor; };
const csv = l => { if (!l.includes('"')) return l.split(','); const o = []; let s = '', q = false; for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === '"') { if (l[i + 1] === '"') { s += '"'; i++; } else q = false; } else s += c; } else if (c === '"') q = true; else if (c === ',') { o.push(s); s = ''; } else s += c; } o.push(s); return o; };
async function filas(f, cb) { const p = busca(DIR, f + '.csv'); if (!p || fs.statSync(p).size < 1000) { console.error('falta ' + f + '.csv (¿quedó el puntero de Git LFS?)'); process.exit(1); } let h = null; for await (const l of rl.createInterface({ input: fs.createReadStream(p) })) { const a = csv(l); if (!h) { h = {}; a.forEach((x, i) => h[x] = i); continue; } cb(a, h); } }
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ı/g, 'i').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const clave = s => norm(s).replace(/ /g, '');
// temporada → número: '14/15' = 2014.5 (europea), '2014' = 2014 (año calendario)
const temp = s => s.includes('/') ? ((+s.slice(0, 2) > 50 ? 1900 : 2000) + +s.slice(0, 2)) + 0.5 : +s;
const DIA = 864e5, sinId = s => String(s || '').replace(/ \(\d+\)$/, '');
const moda = o => { let k = null, m = 0, t = 0; for (const i in o) { t += o[i]; if (o[i] > m) { m = o[i]; k = i; } } return [k, m, t]; };

(async () => {
  const J = {}, porNom = {}, DT = {}, EQ = {};
  await filas('player_profiles', (a, h) => { const y = +String(a[h.date_of_birth]).slice(0, 4); if (!y) return; const n = sinId(a[h.player_name]), p = J[a[0]] = { id: a[0], n, y, v: [], t: {}, m: [] }; // el nombre falta en varios con apóstrofe (Eto'o, Kanté): también vale el de la dirección
    for (const k of new Set([clave(n), clave(a[h.player_slug])])) if (k) (porNom[k] = porNom[k] || []).push(p); });
  await filas('player_market_value', (a, h) => { const p = J[a[h.player_id]]; if (p) p.v.push([Date.parse(a[h.date_unix]), +a[h.value] / 1e6]); });
  await filas('player_performances', (a, h) => { const p = J[a[h.player_id]]; if (!p) return; const s = temp(a[h.season_name]), t = p.t[s] = p.t[s] || {}, e = t[a[h.team_id]] = t[a[h.team_id]] || [0, 0, 0]; e[0] += +a[h.nb_on_pitch] || 0; e[1] += +a[h.goals] || 0; e[2] += +a[h.assists] || 0; EQ[a[h.team_id]] = a[h.team_name]; });
  await filas('transfer_history', (a, h) => { const p = J[a[h.player_id]]; if (!p) return; p.m.push([Date.parse(a[h.transfer_date]), a[h.from_team_id], a[h.to_team_id], a[h.transfer_type], a[h.from_team_name]]); });
  await filas('team_competitions_seasons', (a, h) => { const n = a[h.season_manager_manager_name]; if (!n || +a[h.season_league_level_level_number] > 4) return; (DT[a[h.club_id]] = DT[a[h.club_id]] || {})[a[h.season_id]] = n; });
  for (const i in J) { J[i].v.sort((a, b) => a[0] - b[0]); J[i].m.sort((a, b) => a[0] - b[0]); }

  const anios = fs.readdirSync(RAIZ).map(f => (f.match(/^players-hist-(\d{4})\.js$/) || [])[1]).filter(Boolean).map(Number).sort();
  const PRE = {}, DTS = {}, CLUBES = {}, VISTOS = {}; const T = { filas: 0, ok: 0, val: 0, st: 0, pre: 0, dt: 0, cl: 0 };
  for (const y of anios) {
    const f = path.join(RAIZ, `players-hist-${y}.js`), src = fs.readFileSync(f, 'utf8'), c = { window: {} }; vm.runInNewContext(src, c); const H = c.window.PLAYERS_DB_HIST[y];
    const cand = H.map(r => (porNom[clave(r[1])] || []).filter(p => Math.abs(y - r[3] - p.y) <= 1));
    // 1) ¿qué temporada es este archivo en cada liga? (las de año calendario no arrancan igual)
    const LG = {}; H.forEach((r, i) => { const L = LG[r[6]] = LG[r[6]] || {}; (L[r[5]] = L[r[5]] || []).push(i); });
    for (const lg in LG) {
      let best = null; const inf = [];
      for (const s of [y - 1, y, y + 0.5, y + 1]) {
        let m = 0, t = 0; const eq = {};
        for (const cl in LG[lg]) { const o = {}; LG[lg][cl].forEach(i => { if (cand[i].length !== 1) return; const e = cand[i][0].t[s]; if (e) for (const k in e) o[k] = (o[k] || 0) + 1; }); const [k, mm, tt] = moda(o); if (mm >= 5 && mm >= 0.35 * Object.values(o).reduce((a, b) => a + b, 0)) eq[cl] = [k, mm]; m += mm; t += tt; }
        { const de = {}; for (const cl in eq) { const [k, mm] = eq[cl]; if (!de[k] || de[k][1] < mm) de[k] = [cl, mm]; } for (const cl in eq) if (de[eq[cl][0]][0] === cl) eq[cl] = eq[cl][0]; else delete eq[cl]; }
        inf.push(s + ':' + m); if (!best || m > best.m) best = { s, m, eq };
      }
      // 2) el valor: la fecha con la que Transfermarkt arma ese plantel (se mide con las filas sin reparar)
      let dm = null; for (const t of [Date.UTC(y, 0, 15), Date.UTC(y, 6, 15), Date.UTC(y + 1, 0, 15), Date.UTC(y + 1, 6, 15)]) { let b = 0, n = 0; for (const cl in LG[lg]) for (const i of LG[lg][cl]) { const r = H[i]; if (cand[i].length !== 1 || r[20] || !(r[7] > 0.3)) continue; let u = 0; for (const x of cand[i][0].v) if (x[0] <= t) u = x[1]; n++; if (u && Math.abs(u - r[7]) < 0.011 * Math.max(1, r[7])) b++; } if (!dm || b > dm.b) dm = { t, b, n }; }
      // ⚠️ En las ligas de año calendario el archivo «2019» trae el plantel de 2020 con los valores de ENERO de
      // 2019 (así lo sirve Transfermarkt): los valores se toman todos a julio del año siguiente. De paso, esa
      // fecha dice de qué calendario era la liga ese año (la argentina cambió cuatro veces).
      const esCal = best.s % 1 === 0 && !(dm.n >= 12 && dm.b / dm.n > 0.6 && dm.t === Date.UTC(y + 1, 6, 15)); const mide = dm.t; dm.t = Date.UTC(y + 1, 6, 15);
      if (process.env.VER) console.log(y, lg, 'temporada', inf.join(' '), '· clubes', Object.keys(best.eq).length + '/' + Object.keys(LG[lg]).length, '· valor', new Date(mide).toISOString().slice(0, 7), dm.b + '/' + dm.n);
      const ini = esCal ? Date.UTC(best.s, 0, 1) : Date.UTC(y, 6, 1), fin = esCal ? Date.UTC(best.s, 11, 31) : Date.UTC(y + 1, 5, 30), medio = (ini + fin) / 2;
      LG[lg]._ = { s: best.s, eq: best.eq, tv: dm.t, ini, fin, medio };
    }
    const deEq = {}; for (const lg in LG) for (const cl in LG[lg]._.eq) deEq[LG[lg]._.eq[cl]] = [cl, lg];
    // 3) cada jugador
    let nv = 0, ns = 0, ok = 0; const hallado = {}; VISTOS[y] = new Set(); const P = PRE[y] = [];
    H.forEach((r, i) => {
      T.filas++; const L = LG[r[6]]._, eq = L.eq[r[5]]; let c = cand[i];
      if (c.length > 1) { const d = c.filter(p => (p.t[L.s] || {})[eq] || p.m.some(m => (m[1] === eq || m[2] === eq) && Math.abs(m[0] - L.medio) < 700 * DIA)); c = d.length === 1 ? d : []; }
      if (!c.length) return; const p = c[0]; ok++; hallado[i] = 1; VISTOS[y].add(r[1]);
      while (r.length < 17) r.push(r.length === 11 || r.length === 16 ? '' : 0);
      // el valor real, si lo hay y no es de otra época
      let v = null; for (const x of p.v) if (x[0] <= L.tv) v = x; if (!v && p.v[0] && p.v[0][0] - L.tv < 120 * DIA) v = p.v[0];
      const est = r[20] > 0 || !(r[7] > 0.1);          // reconstruido o sin tasar
      if (v && v[1] > 0 && L.tv - v[0] < 800 * DIA && (est || y < 2025)) { const n = Math.round(v[1] * 1000) / 1000; if (Math.abs(n - r[7]) > 1e-6) nv++;
        // r[20]: 3 = valor real (en r[19], el traspaso que traía el archivo) · 4 = además, ese traspaso es de un pase futuro
        if (r[20] || n !== r[7]) { while (r.length < 21) r.push(0); r[20] = r[20] === 2 || r[20] === 4 ? 4 : 3; }
        r[7] = n; T.val++; }
      // la temporada anterior, en el torneo que sea (y el club que sea)
      const e = {}; for (const s of [L.s - 1, L.s % 1 ? Math.floor(L.s) : L.s - 0.5]) { if (Object.keys(e).length) break; for (const k in p.t[s] || {}) e[k] = p.t[s][k]; }
      const st = [0, 0, 0]; for (const k in e) for (let q = 0; q < 3; q++) st[q] += e[k][q];
      r[13] = st[1]; r[14] = st[2]; r[15] = st[0]; if (st[0]) { ns++; T.st++; }
      // ¿a préstamo? el último movimiento hacia este club, y que no haya vuelto antes de mitad de temporada
      if (eq) { let pr = null; for (const m of p.m) { if (m[0] > L.fin - 60 * DIA) break; if (m[2] === eq) pr = m[3] === 'Loan' ? m : null; else if (m[1] === eq) pr = null; }
        if (pr && pr[1] !== eq && L.medio - pr[0] < 900 * DIA) { const A = deEq[pr[1]]; P.push([r[1], r[5], A ? A[0] : pr[4], A ? A[1] : '', r[6]]); T.pre++; } }
    });
    if (process.env.FALTAN) console.log("   faltan:", H.map((r, i) => [r, cand[i].length]).filter((x, i) => !hallado[i]).sort((a, b) => b[0][7] - a[0][7]).slice(0, 14).map(x => x[0][1] + " " + x[0][3] + " " + x[0][5] + " " + x[0][7] + " c" + x[1]).join(" · "));
    T.ok += ok;
    // 4) los técnicos. ⚠️ el id de temporada de los de año calendario va uno atrás (2019 = '18/19')
    const D = DTS[y] = []; for (const lg in LG) { const L = LG[lg]._, sid = L.s % 1 ? Math.floor(L.s) : L.s - 1; for (const cl in L.eq) { T.cl++; const n = (DT[L.eq[cl]] || {})[sid]; if (n) { D.push([cl, lg, n]); T.dt++; } } }
    console.log(`${y}: ${H.length} filas · ${ok} encontrados · ${nv} valores corregidos · ${ns} con estadísticas · ${P.length} a préstamo · ${D.length} técnicos`);
    if (ESC) { const cab = src.split('\n').filter((l, i, a) => l.startsWith('//') && a.slice(0, i).every(x => x.startsWith('//')) && !l.includes('datos-abiertos.js'));
      H.forEach(r => { if (r.length > 19 && !(r[19] > 0) && !r[20] && !(r[21] > 0)) r.length = 19; if (r.length === 19 && !(r[17] > 0) && !(r[18] > 0)) r.length = 17; });
      fs.writeFileSync(f, cab.join('\n') + `\n// valores reales, goles, asistencias y partidos: tools/datos-abiertos.js (Fase 179)\n(window.PLAYERS_DB_HIST=window.PLAYERS_DB_HIST||{})[${y}]=[\n` + H.map(r => JSON.stringify(r)).join(',\n') + '\n];\n'); }
    CLUBES[y] = LG;
  }
  console.log(JSON.stringify(T));
  // Los que no están en los datos abiertos conservan el préstamo que dedujo tools/prestamos.js.
  const w = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(RAIZ, 'prestamos.js'), 'utf8'), w); let ded = 0;
  for (const y in PRE) { PRE[y] = PRE[y].filter(x => x[3]); for (const x of (w.window.PRESTAMOS[y] || [])) if (!VISTOS[y].has(x[0]) && x[3]) { PRE[y].push(x); ded++; } }
  const sale = ESC ? RAIZ : (process.env.SALE || '/tmp'), todos = Object.values(DTS).flat();
  const N = [...new Set(todos.map(x => x[2]))].sort(), ix = {}; N.forEach((n, i) => ix[n] = i);
  const ligaDe = {}; for (const y in CLUBES) { ligaDe[y] = {}; for (const lg in CLUBES[y]) for (const cl in CLUBES[y][lg]) if (cl !== '_') (ligaDe[y][cl] = ligaDe[y][cl] || []).push(lg); }
  const C = [], cx = {}, C_ = (lg, cl) => { const k = lg + '|' + cl; if (cx[k] === undefined) { cx[k] = C.length; C.push(k); } return cx[k]; };
  const t = {}, p = {}; for (const y in DTS) { t[y] = DTS[y].flatMap(x => [C_(x[1], x[0]), ix[x[2]]]); p[y] = PRE[y].flatMap(x => [x[0], C_(x[4] || ligaDe[y][x[1]][0], x[1]), C_(x[3], x[2])]); }
  const f = path.join(sale, 'datos-hist.js');
  fs.writeFileSync(f, `// Quién dirigió a cada club y quién estaba a préstamo en cada temporada (Fase 179). Lo genera tools/datos-abiertos.js: no lo edites a mano.
// ${N.length} técnicos · ${Object.values(p).reduce((a, l) => a + l.length / 3, 0)} préstamos (${ded} deducidos) · c = clubes, n = técnicos, t[año] = [club, técnico, …], p[año] = [jugador, dónde juega, de quién es, …]
// Fuente: github.com/salimt/football-datasets
window.DATOS_HIST=${JSON.stringify({ c: C, n: N, t, p })};
(function(D){ var P=window.PRESTAMOS=window.PRESTAMOS||{}; for(var y in D.p){ var L=D.p[y], o=[]; for(var i=0;i<L.length;i+=3){ var a=D.c[L[i+1]].split('|'), b=D.c[L[i+2]].split('|'); o.push([L[i],a[1],b[1],b[0]]); } P[y]=o; } })(window.DATOS_HIST);
`);
  console.log('datos-hist.js', Math.round(fs.statSync(f).size / 1024) + ' KB', '·', ded, 'préstamos deducidos');
})();
