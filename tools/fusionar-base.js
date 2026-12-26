// ═══════════════════════════════════════════════════════════════════════
// FUSIONAR UNA EXTRACCIÓN NUEVA CON LA BASE (Fase 158)
// ═══════════════════════════════════════════════════════════════════════
//   node tools/fusionar-base.js <players_sportdb.csv o .js> <dts-db.js nuevo> [--escribir]
// Sin --escribir sólo informa. ⚠️ Una extracción NUNCA se pisa encima de la base:
// siempre pierde algo (clubes enteros, jugadores sueltos, un país mal bajado).
// Qué hace, en orden:
//  1. Nombres de club: los de la base mandan (RENOMBRES). De ellos cuelgan estadios,
//     clásicos, camisetas, temporadas históricas, cartas y las partidas guardadas.
//  2. Categoría de cada club por el ORDEN del archivo: el extractor baja la 1ª entera,
//     después la 2ª, después la 3ª (CORTES). Antes el juego la adivinaba por valor.
//  3. El que TM no tasó llega con €1M de relleno: en los clubes donde eso es casi todo el
//     plantel pasa a 0,1 (si no, un amateur vale más que uno de Primera).
//  4. Rescata los clubes que no vinieron y los jugadores sueltos que se cayeron.
//  5. Completa pie, edad, altura, puesto y contrato con la base anterior.
//  6. DTs: manda quién dirige HOY; edad y nacionalidad salen de la base curada, y el
//     curado que perdió el banco queda libre.
const fs = require('fs'), path = require('path'), vm = require('vm'); const RAIZ = path.join(__dirname, '..');
const [CSV, DTS] = process.argv.slice(2).filter(a => !a.startsWith('--')), ESCRIBIR = process.argv.includes('--escribir');
const lee = (f, k) => { const c = { window: {} }; vm.runInNewContext(fs.readFileSync(f, 'utf8'), c); return c.window[k]; };
const csv = t => { const o = []; let r = [], c = '', q = false; for (let i = 0; i < t.length; i++) { const h = t[i]; if (q) { if (h === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += h; } else if (h === '"') q = true; else if (h === ',') { r.push(c); c = ''; } else if (h === '\n') { r.push(c); o.push(r); r = []; c = ''; } else if (h !== '\r') c += h; } if (c || r.length) { r.push(c); o.push(r); } return o; };
const lista = t => JSON.parse(t.slice(t.indexOf('[', t.indexOf('=')), t.lastIndexOf(']') + 1).replace(/,\s*\]$/, ']'));   // el .js del extractor es JSON puro: no se ejecuta

// Fase 178: el extractor también guarda la base como .js (una fila por renglón, con las columnas del juego). Se lee sin ejecutarlo.
const deJs = t => t.split('\n').filter(l => l.startsWith('[')).map(l => { const o = []; l.replace(/'((?:[^'\\]|\\.)*)'|-?\d+(?:\.\d+)?/g, (m, q) => { o.push(q === undefined ? +m : q.replace(/\\(.)/g, '$1')); return m; }); return o; }).map(r => { const c = Array(17).fill(''); c[0] = r[1]; c[1] = r[2]; c[2] = r[3]; c[3] = r[4]; c[4] = r[8]; c[5] = r[5]; c[6] = r[6]; c[10] = r[7]; c[11] = r[9]; c[12] = r[10]; c[7] = r[13] || 0; c[8] = r[14] || 0; c[9] = r[15] || 0; c[15] = r[16] || ''; c[16] = r[22] || ''; c[17] = r[11] || ''; return c; });
const RENOMBRES = { 'Man United': 'Man Utd', 'FC Bayern': 'Bayern Munich', 'Gent': 'KAA Gent', 'Charleroi': 'R Charleroi SC', 'Westerlo': 'KVC Westerlo', 'Beveren': 'SK Beveren', 'Sint-Truidense': 'Sint-Truiden', 'Lommel': 'Lommel SK', 'Kortrijk': 'KV Kortrijk', 'Mechelen': 'KV Mechelen', 'Twente': 'FC Twente', 'Rubio Ñu': 'Rubio Ñú', 'Remo-PA': 'Remo' };
const NAT = { 'ST.': 'SKN', 'N/A': 'UNK' };      // lo que mapNat no supo leer
// [hasta qué club del orden, etiqueta]; null = no entra
const CORTES = {
  'Premier': [[20, 'Premier'], [44, 'Championship']], 'España': [[20, 'España'], [42, 'LaLiga 2'], [82, 'Primera RFEF'], [172, 'Segunda RFEF']],
  'Italia': [[20, 'Italia'], [40, 'Serie B']], 'Alemania': [[18, 'Alemania'], [36, '2. Bundesliga'], [68, null]], 'Francia': [[18, 'Francia'], [36, 'Ligue 2']],
  'Portugal': [[18, 'Portugal'], [36, 'Liga Portugal 2']], 'Bélgica': [[18, 'Bélgica'], [33, 'Challenger Pro']], 'Turquía': [[18, 'Turquía'], [38, '1. Lig']],
  'Grecia': [[14, 'Grecia'], [30, 'Super League 2']], 'Brasil': [[20, 'Brasil'], [40, 'Série B']], 'Liga MX': [[18, 'Liga MX'], [34, 'Liga de Expansión']],
  'MLS': [[30, 'MLS'], [61, null]], 'Arabia': [[18, 'Arabia'], [36, 'Arabia 2']], 'Chile': [[16, 'Chile'], [33, 'Chile 2']], 'Perú': [[18, 'Perú'], [35, 'Perú 2']],
  'Uruguay': [[16, 'Uruguay'], [30, 'Uruguay 2']], 'Paraguay': [[12, 'Paraguay'], [30, 'Paraguay 2']], 'Venezuela': [[14, 'Venezuela'], [29, 'Venezuela 2']],
};
// A dónde van los clubes que la extracción no trajo (los que bajaron de categoría)
const RESCATE = { 'Liga ARG': 'Liga ARG', 'Chile': 'Chile 2', 'Ecuador': 'Ecuador 2', 'Bolivia': 'Bolivia 2' };

function fusionar(V, crudo, DV, DN) {
  const inf = [], nk = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(), ren = c => RENOMBRES[c] || c;
  crudo = crudo.map(r => { r = r.slice(); r[0] = r[0].replace(/\s+/g, ' ').trim(); return r; });      // "Cristiano  Ronaldo", con dos espacios
  const orden = {}; crudo.forEach(r => { const L = orden[r[6]] = orden[r[6]] || []; if (!L.includes(r[5])) L.push(r[5]); });
  const cat = (lg, club) => { const C = CORTES[lg]; if (!C) return lg; const i = orden[lg].indexOf(club) + 1; const c = C.find(x => i <= x[0]); return c ? c[1] : null; };
  Object.keys(CORTES).forEach(l => { const C = CORTES[l], n = (orden[l] || []).length; if (n !== C[C.length - 1][0]) throw new Error(`${l}: el archivo trae ${n} clubes y CORTES espera ${C[C.length - 1][0]}. Revisá los cortes antes de fusionar.`); });
  // relleno de €1M
  const tot = {}, uno = {}; crudo.forEach(r => { const k = r[6] + '|' + r[5]; tot[k] = (tot[k] || 0) + 1; if (+r[10] === 1) uno[k] = (uno[k] || 0) + 1; });
  const enSuClub = new Set(crudo.map(r => nk(r[0]) + '|' + ren(r[5])));      // el de antes sigue en su club: entonces éste es otro que se llama igual
  const porNom = new Map(); V.forEach(r => { const k = nk(r[1]); (porNom.get(k) || porNom.set(k, []).get(k)).push(r); });
  const viejo = (nom, nat, club, edad) => { const L = (porNom.get(nk(nom)) || []).filter(r => r[5] === club || (r[4] === nat && !enSuClub.has(nk(nom) + '|' + r[5]) && (!edad || !r[3] || Math.abs(r[3] - edad) <= 1))); return L.find(r => r[5] === club) || (L.length === 1 ? L[0] : null); };
  let sinTasar = 0, sinEdad = 0, pieR = 0; const num = p => p === 'ARQ' ? 1 : /^DF/.test(p) ? 4 : /^MC/.test(p) ? 8 : 9;
  let N = []; crudo.forEach(r => { const lg = cat(r[6], r[5]); if (!lg) return; const club = ren(r[5]), v = viejo(r[0], r[3], club, +r[2]), k = r[6] + '|' + r[5]; let val = +r[10] || 0.1; if (val === 1 && uno[k] / tot[k] >= 0.45) { val = 0.1; sinTasar++; }
    let ed = +r[2] >= 14 && +r[2] <= 50 ? +r[2] : v && v[3] || 0; if (!ed) { ed = 24; sinEdad++; } let pie = r[4] || v && v[8] || ''; if (!r[4] && pie) pieR++; pie = pie || 'der';
    const alt = +r[12] >= 150 && +r[12] <= 215 ? +r[12] : v && v[10] || 0, con = +r[11] || (v && v[9] >= 2026 ? v[9] : 0), n2 = r[15] && r[15] !== r[3] ? r[15] : '';
    N.push([v ? v[0] : num(r[1]), r[0], r[1], ed, NAT[r[3]] || r[3], club, lg, val, pie, con, alt, v && v[11] !== r[1] && v[11] || '', 0, +r[7] || 0, +r[8] || 0, +r[9] || 0, n2 || (v && v[16] && v[16] !== r[3] ? v[16] : '')]); if (r[16]) N[N.length - 1].push(0, 0, 0, 0, 0, ren(r[16])); });      // r[22]: a préstamo de…
  // el mismo jugador en dos clubes (la filial y el primer equipo): queda en la categoría más alta, y a igual categoría, en el más valioso
  const nivel = r => { const C = Object.values(CORTES).find(c => c.some(x => x[1] === r[6])); return C ? C.findIndex(x => x[1] === r[6]) : 0; }, vis = new Map(); let rep = 0;
  N.forEach(r => { const k = nk(r[1]) + '|' + r[4]; const L = vis.get(k) || vis.set(k, []).get(k), q = L.findIndex(x => Math.abs(x[3] - r[3]) <= 1 && x[7] === r[7] && x[2] === r[2] && (x[10] === r[10] || !x[10] || !r[10])); if (q < 0) L.push(r); else { rep++; if (nivel(r) < nivel(L[q])) L[q] = r; } });
  N = [...vis.values()].flat();
  const paisDe = lg => Object.keys(CORTES).find(l => CORTES[l].some(x => x[1] === lg)) || Object.keys(RESCATE).find(l => RESCATE[l] === lg) || lg, K = r => paisDe(r[6]) + '|' + r[5];   // ⚠️ hay clubes con el mismo nombre en dos países (Estudiantes, Atlanta, Racing Club)
  const clubes = new Set(N.map(K)), hay = r => (vis.get(nk(r[1]) + '|' + r[4]) || []).some(x => Math.abs(x[3] - r[3]) <= 1);
  // clubes que no vinieron
  const falt = [...new Set(V.filter(r => !clubes.has(K(r))).map(r => r[6] + '|' + r[5]))]; let resc = 0; const R = [];
  falt.forEach(k => { const [lg, club] = k.split('|'); const des = RESCATE[lg] || lg; if (!des) throw new Error('club sin destino: ' + k); V.filter(r => r[5] === club && r[6] === lg && !hay(r)).forEach(r => { R.push(r.slice(0, 6).concat(des, r.slice(7))); resc++; }); });
  // jugadores sueltos: estaban, no aparecen en ningún lado y su club sigue. Dos motivos: el extractor sacaba
  // repetidos por NOMBRE (dos Marquinhos: quedaba uno) y los huecos de la fuente. El que está en el mismo club
  // con el nombre escrito distinto no falta; el de 34+ sin homónimo se da por retirado.
  const en = {}; N.forEach(r => (en[K(r)] = en[K(r)] || []).push(r)); const antes = new Set(V.map(r => nk(r[1]) + '|' + K(r))), nombres = new Set(N.map(r => nk(r[1]))), catDe = {}; N.forEach(r => catDe[K(r)] = r[6]); let otro = 0, retira = 0;
  const suel = V.filter(r => clubes.has(K(r)) && !hay(r) && !en[K(r)].some(x => nk(x[1]) === nk(r[1]))).filter(r => {
    const pal = nk(r[1]).split(' '), igual = en[K(r)].some(x => { if (Math.abs(x[3] - r[3]) > 1 || antes.has(nk(x[1]) + '|' + K(x)) || !(x[4] === r[4] || x[16] === r[4])) return false; const p2 = nk(x[1]).split(' '), com = pal.some(w => w.length > 2 && p2.some(z => z.length > 2 && z.slice(0, 4) === w.slice(0, 4))); return (com ? 2 : 0) + (x[10] === r[10] && r[10] ? 1 : 0) + (x[2] === r[2] ? 1 : 0) >= 3; });
    if (igual) { otro++; return false; } if (r[3] >= 34 && r[7] < 1 && !nombres.has(nk(r[1]))) { retira++; return false; } return true; }).map(r => r.slice(0, 6).concat(catDe[K(r)], r.slice(7)));
  const lgDe = Object.assign({}, catDe); R.forEach(r => lgDe[K(r)] = r[6]);
  // técnicos
  const cur = new Map(); DV.forEach(d => { const k = nk(d[0]), a = cur.get(k); if (!a || !a[1] && d[1]) cur.set(k, d); });
  const D = [], conDT = new Set(), puesto = new Set(); DN.forEach(d => { const club = ren(d[3]), k = d[4] + '|' + club; if (!d[0] || !lgDe[k] || conDT.has(k)) return; const c = cur.get(nk(d[0])); conDT.add(k); puesto.add(nk(d[0])); D.push([c ? c[0] : d[0], c && c[1] || 0, c && c[2] || '', club, lgDe[k]]); });
  DV.forEach(d => { const k = paisDe(d[4]) + '|' + d[3]; if (!d[3] || !lgDe[k] || conDT.has(k) || puesto.has(nk(d[0]))) return; conDT.add(k); puesto.add(nk(d[0])); D.push([d[0], d[1], d[2], d[3], lgDe[k]]); });
  let libres = 0; cur.forEach((d, k) => { if (puesto.has(k) || !(d[1] || !d[3])) return; puesto.add(k); D.push([d[0], d[1], d[2], '', '']); libres++; });
  const sinDT = Object.keys(lgDe).filter(k => !conDT.has(k));
  return { N, R, suel, D, sinDT, lgDe, falt, paisDe, inf: { otroNombre: otro, retirados: retira, crudo: crudo.length, sinTasar, sinEdad, pieR, rep, resc, sueltos: suel.length, dts: D.length, dtLibres: libres, dtConEdad: D.filter(d => d[1]).length, clubes: Object.keys(lgDe).length, sinDT: sinDT.length }, nk, ren, cat };
}
module.exports = { fusionar, lee, csv, deJs, lista, RENOMBRES, CORTES, RESCATE };
if (require.main === module) {
  const V = lee(path.join(RAIZ, 'players-db.js'), 'PLAYERS_DB'), DV = lee(path.join(RAIZ, 'dts-db.js'), 'DTS_DB'), txt = fs.readFileSync(CSV, 'utf8'), crudo = /\.js$/.test(CSV) ? deJs(txt) : csv(txt).slice(1).filter(r => r.length > 5), DN = lista(fs.readFileSync(DTS, 'utf8'));
  const F = fusionar(V, crudo, DV, DN); console.log(F.inf); console.log('clubes rescatados:', F.falt.length);
  const ed = {}; F.suel.forEach(r => { const k = r[3] <= 23 ? '≤23' : r[3] <= 29 ? '24-29' : r[3] <= 33 ? '30-33' : '34+'; ed[k] = (ed[k] || 0) + 1; }); console.log('sueltos por edad:', ed, F.suel.filter(r => r[7] >= 8).sort((a, b) => b[7] - a[7]).slice(0, 25).map(r => `${r[1]} ${r[3]} ${r[5]} ${r[7]}M`).join(' · '));
  const T = F.N.concat(F.R, F.suel), porLg = {}; T.forEach(r => { const o = porLg[r[6]] = porLg[r[6]] || { j: 0, c: new Set() }; o.j++; o.c.add(r[5]); }); console.log(Object.entries(porLg).map(([l, o]) => `${l} ${o.c.size}/${o.j}`).join(' · '));
  console.log('total', T.length, '· sin DT:', F.sinDT.slice(0, 12).join(', '));
  if (!ESCRIBIR) process.exit(0);
  // Por país y categoría, en el orden de la extracción: así un diff se puede leer
  const ordLg = Object.keys(porLg), q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'", cel = v => typeof v === 'number' ? String(v) : q(v), fila = r => '[' + r.map(cel).join(',') + ']';
  const ordC = {}; T.forEach((r, i) => { const k = r[6] + '|' + r[5]; if (ordC[k] === undefined) ordC[k] = i; }); T.sort((a, b) => ordLg.indexOf(a[6]) - ordLg.indexOf(b[6]) || ordC[a[6] + '|' + a[5]] - ordC[b[6] + '|' + b[5]]);
  fs.writeFileSync(path.join(RAIZ, 'players-db.js'), `// BASE DE JUGADORES — la escribe tools/fusionar-base.js (extracción + base anterior)
// Formato: [num,nombre,pos,edad,nac,club,liga,valorM,pie,
//           contratoHasta,alturaCm,pos2,clausulaM,goles,asistencias,partidos,nac2]
// ${T.length} jugadores · ${F.inf.clubes} clubes · ${ordLg.length} categorías
// ⚠️ No la pises con la salida del extractor: fusionala (la extracción siempre pierde algo).
window.PLAYERS_DB=[
${T.map(fila).join(',\n')}
];
`);
  fs.writeFileSync(path.join(RAIZ, 'dts-db.js'), `// DTs — FUSIÓN de la extracción nueva con la base curada a mano (tools/fusionar-base.js).
// ⚠️ NO pisar este archivo con la salida del extractor: trae los nombres y
//    los clubes, pero CERO edades, CERO nacionalidades y ningún DT libre.
// [nombre,edad,nac,club,liga]
// ${F.D.length} DTs · ${F.inf.clubes - F.sinDT.length} clubes cubiertos · ${F.inf.dtConEdad} con edad y nacionalidad · ${F.inf.dtLibres} libres
window.DTS_DB=[
${F.D.map(fila).join(',\n')}
];
`); console.log('escritos players-db.js y dts-db.js');
}
