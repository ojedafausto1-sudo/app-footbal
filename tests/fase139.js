// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 139: los lectores del Worker, contra lo que se vio en TM
// ═══════════════════════════════════════════════════════════════════════
// Una sesión de Claude Code en la compu del presidente bajó de verdad el
// plantel y el rendimiento de Boca 2017 y encontró tres cosas: el dorsal sale
// vacío (TM escribe `class=rn_nummer` SIN comillas), el "contrato" de una
// temporada pasada era la fecha de llegada o el nacimiento (esa tabla no tiene
// columna de contrato) y el último jugador del rendimiento quedaba con 0
// minutos (la fila arrastraba el resto de la página). Estas filas copian esa
// forma.
//   node tests/fase139.js
const path = require('path'), fs = require('fs'), vm = require('vm');
const R = path.resolve(__dirname, '..');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

const src = fs.readFileSync(path.join(R, 'cloudflare-worker/sportdb-cache.js'), 'utf8');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(src.replace(/export default \{[\s\S]*?\n\};\n/, '') + '\nthis.parseLeist=parseLeist;this.parseKader=parseKader;', ctx);
chk('los cachés cambian de versión (si no, quedaría 30 días lo parseado mal)', /KADER_PARSER = 'v[3-9]'/.test(src) && /LEIST_PARSER = 'v2'/.test(src));

// ── plantel ──
const filaK = (n, id, nom, pos, nac, llega, contrato, valor) => `<tr class="odd"><td class="zentriert rueckennummer bg_Torwart" title="Goalkeeper"><div class=rn_nummer>${n}</div></td>`
  + `<td class="posrela"><table class="inline-table"><tr><td rowspan="2"><img src="x"></td><td class="hauptlink"><a href="/x/profil/spieler/${id}">${nom}</a></td></tr><tr><td>${pos}</td></tr></table></td>`
  + `<td class="zentriert">${nac} (30)</td><td class="zentriert"><img src="f" title="Argentina" alt="Argentina" class="flaggenrahmen" /></td>`
  + `<td class="zentriert"><a title="CA Lanús"><img src="c"></a></td><td class="zentriert">1,92 m</td><td class="zentriert">right</td>`
  + `<td class="zentriert">${llega}</td><td class="zentriert"><a title="CA Lanús: Ablöse €3,50m"><img src="d"></a></td>`
  + (contrato !== null ? `<td class="zentriert">${contrato}</td>` : '')
  + `<td class="rechts hauptlink"><a href="/mw">€${valor}</a></td></tr>`;
const thViejo = '<thead><tr><th>#</th><th>Player</th><th>Date of birth/Age</th><th>Nat.</th><th>Current club</th><th>Height</th><th>Foot</th><th>Joined</th><th>Signed from</th><th>Market value</th></tr></thead>';
const thHoy = thViejo.replace('<th>Market value</th>', '<th>Contract</th><th>Market value</th>');
const pie = '<div class="footer">Quick links Most valuable players in the world 12/04/2026</div>';
const viejo = ctx.parseKader('<table class="items">' + thViejo + '<tbody>'
  + filaK(12, 1, 'Agustín Rossi', 'Goalkeeper', '21/08/1995', '01/02/2017', null, '2,50m')
  + filaK('-', 2, 'Sin Llegada', 'Goalkeeper', '06/04/1996', '-', null, '450k')
  + '</tbody></table>' + pie, '2017');
const a = viejo.players[0], b = viejo.players[1];
chk('el dorsal sin comillas se lee', a && a.num === '12', a && a.num);
chk('un dorsal "-" queda vacío', b && b.num === '', b && b.num);
chk('sin columna de contrato no se inventa uno', a.contract === '' && b.contract === '', a.contract + ' / ' + b.contract);
chk('la llegada va aparte', a.joined === '01/02/2017', a.joined);
chk('el nacimiento nunca es la llegada', b.joined === '', b.joined);
chk('el valor y el traspaso no cambian', a.value === 2.5 && a.fee === 3.5 && b.value === 0.45, a.value + ' ' + a.fee + ' ' + b.value);
chk('el diag lo dice', viejo.diag.conDorsal === 1 && viejo.diag.conContrato === 0 && viejo.diag.columnaContrato === false, JSON.stringify(viejo.diag));
const hoy = ctx.parseKader('<table class="items">' + thHoy + '<tbody>'
  + filaK(1, 3, 'Con Contrato', 'Goalkeeper', '21/08/1995', '01/07/2024', '30/06/2028', '4,00m') + '</tbody></table>', '2026');
chk('con la columna, el contrato es la última fecha y la llegada la primera', hoy.players[0].contract === '30/06/2028' && hoy.players[0].joined === '01/07/2024', JSON.stringify(hoy.players[0]));

// ── rendimiento ──
const filaL = (id, nom, ints, min) => `<tr class="even"><td class="zentriert"><div class=rn_nummer>10</div></td><td class="posrela"><table class="inline-table"><tr><td><a href="/x/profil/spieler/${id}">${nom}</a></td></tr><tr><td>Centre-Forward</td></tr></table></td><td class="zentriert">33</td><td class="zentriert"><img src="x" title="Argentina" class="flaggenrahmen"></td>`
  + ints.map(v => `<td class="zentriert">${v}</td>`).join('') + `<td class="rechts">${min}</td></tr>`;
const L = ctx.parseLeist('<table class="items"><tbody>'
  + filaL(1, 'Agustín Rossi', [39, 39, '-', '-', 1, '-', '-', '-', '-'], "3.510'")
  + filaL(2, 'Carlos Tevez', [26, 24, 7, 2, 3, '-', '-', 4, 9], "1.460'")
  + '</tbody></table><div class="row">12 0 0 0 1 0 0 0 Quick links Most valuable players in the world</div><script>var x=5;</script>', '2017');
const t = L.players.find(p => p.name === 'Carlos Tevez');
chk('el último jugador conserva sus minutos', t && t.minutos === 1460 && t.apps === 24 && t.goals === 7 && t.assists === 2, JSON.stringify(t));
chk('el primero sigue igual', L.players[0].minutos === 3510 && L.players[0].apps === 39, JSON.stringify(L.players[0]));
chk('la fila con comillas simples o sin comillas también corta', ctx.parseLeist("<tbody><tr class=odd>" + filaL(5, 'Uno Más', [5, 5, 1, 0, 0, '-', '-', 3, 2], "400'").replace(/^<tr class="even">/, '') + '</tbody>', '').players.length === 1);

// ── el extractor guarda la llegada en r[9] si no hay contrato ──
const ex = fs.readFileSync(path.join(R, 'extractor.html'), 'utf8');
chk('el extractor usa la llegada cuando no hay contrato', /parseContractYear\(p\.contract\) \|\| parseContractYear\(p\.joined\)/.test(ex));

console.log(`\n${ok} bien · ${fail} mal`);
process.exit(fail ? 1 : 0);
