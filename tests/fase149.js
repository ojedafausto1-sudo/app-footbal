// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 149: la interfaz de la sede (colores del club, luz de
// día y de noche, letra e íconos propios, navegación y planilla del plantel)
//   node tests/fase149.js
// ═══════════════════════════════════════════════════════════════════════
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, mal = 0; const chk = (t, c, d) => { c ? ok++ : mal++; console.log(`  ${c ? '✓' : '✗'} ${t}${!c && d !== undefined ? ' — ' + d : ''}`); };
const mezcla = `(function(){
  const num=c=>(c.match(/[\\d.]+/g)||[]).map(Number);
  const lum=r=>{const f=r.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
  window.__con=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  window.__fondo=e=>{let cap=[];for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.backgroundImage!=='none'||+s.opacity<1)return null;const c=num(s.backgroundColor);const a=c[3]===undefined?1:c[3];if(a>0){cap.push([c.slice(0,3),a]);if(a===1)break}}
    if(!cap.length||cap[cap.length-1][1]<1)return null;let r=cap.pop()[0];while(cap.length){const [c,a]=cap.pop();r=r.map((v,i)=>v*(1-a)+c[i]*a)}return r};
  window.__audita=(raiz)=>{const out=[];const W=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT);const vis=new Set();while(W.nextNode()){const e=W.currentNode.parentElement;if(!W.currentNode.textContent.trim()||vis.has(e))continue;vis.add(e);const r=e.getBoundingClientRect();if(!r.width||!r.height||e.closest('svg,button:disabled,option'))continue;const b=__fondo(e);if(!b)continue;const c=num(getComputedStyle(e).color);if(c[3]!==undefined&&c[3]<1)continue;const fs=parseFloat(getComputedStyle(e).fontSize),k=__con(c.slice(0,3),b);if(k<(fs>=18?3:4.5)-.05)out.push(k.toFixed(1)+' '+e.textContent.trim().slice(0,26))}return out};
})()`;
(async () => {
  const b = await chromium.launch(), err = [];
  const abre = async (club, w, luz) => {
    const pg = await (await b.newContext({ viewport: { width: w, height: 850 } })).newPage(); pg.on('pageerror', e => err.push(e.message));
    await pg.addInitScript(l => { if (l) localStorage.setItem('dt_luz', l); }, luz);
    await pg.goto(F, { waitUntil: 'domcontentloaded' }); await pg.evaluate(mezcla);
    await pg.evaluate(c => { startGame(c); autoFill(); document.getElementById('teamSelect').style.display = 'none'; preseasonSaltear(); closeMod(); updateUI(); }, club);
    await pg.waitForTimeout(700); await pg.evaluate(() => { closeMod(); }); return pg;
  };
  console.log('═══ LOS COLORES SALEN DEL CLUB ═══');
  const boca = await abre('boca', 1280), river = await abre('river', 1280, 'noche');
  const cab = p => p.evaluate(() => ({ f: getComputedStyle(document.querySelector('.fhead')).backgroundColor, luz: document.documentElement.dataset.luz || 'dia', kit: getComputedStyle(document.documentElement).getPropertyValue('--kit1').trim(), ac: getComputedStyle(document.documentElement).getPropertyValue('--gold').trim(), fondo: getComputedStyle(document.body).backgroundColor, bufanda: getComputedStyle(document.querySelector('.fhead'), '::after').backgroundImage }));
  const cb = await cab(boca), cr = await cab(river);
  chk('la cabecera es la camiseta: Boca y River no son iguales', cb.f !== cr.f && cb.kit !== cr.kit, cb.f + ' / ' + cr.f);
  chk('abajo corre la bufanda del club', /gradient/.test(cb.bufanda) && /gradient/.test(cr.bufanda) && cb.bufanda !== cr.bufanda);
  chk('de día es clara y de noche oscura', cb.fondo === 'rgb(227, 232, 228)' && cr.luz === 'noche' && cr.fondo !== cb.fondo, cr.fondo);
  const cam = await boca.evaluate(() => { luzPoner('noche'); const n = getComputedStyle(document.body).backgroundColor, g = localStorage.getItem('dt_luz'); luzPoner('dia'); return { n, g, G: 'luz' in G }; });
  chk('la luz se cambia en el momento y es del navegador, no de la partida', cam.n !== cb.fondo && cam.g === 'noche' && !cam.G);
  const todos = await boca.evaluate(() => { const out = []; ['boca', 'river', 'racing'].concat(Object.keys(TEAMS).slice(5, 45)).forEach(k => { const n = (TEAMS[k] || {}).name; if (!n) return; tema149(n); const s = document.documentElement.style, h = x => _kitRGB(s.getPropertyValue(x).trim());
    const a = _con149(h('--ac-l'), [255, 255, 255]), d = _con149(h('--ac-d'), [40, 47, 44]), c = _con149(h('--kitx'), h('--kit1')); if (a < 4.5 || d < 4.5 || c < 3) out.push(n + ' ' + [a, d, c].map(x => x.toFixed(1))); }); tema149(G.teamName); return out; });
  chk('el acento se lee con cualquier camiseta, de día y de noche', !todos.length, todos.slice(0, 4).join(' | '));

  console.log('═══ SE LEE ═══');
  for (const [n, p] of [['de día', boca], ['de noche', river]]) {
    const r = await p.evaluate(() => { const o = []; ['ov', 'sq', 'mkt', 'sec', 'juv', 'trn', 'ct', 'cal', 'stats', 'pres', 'stad', 'pat', 'ges', 'news'].forEach(t => { if (t === 'ges' && !gesEst().as.length) ['recital', 'juicio'].filter(k => ASU[k]).forEach(k => gesAsunto(k)); irTab(t); (t === 'pres' ? ['cargo', 'comi', 'plata', 'club'] : t === 'cal' ? ['liga', 'nac', 'cal', 'prem', 'palma', 'otras'] : ['']).forEach(g => { if (g) (t === 'cal' ? c7Ir : presIr)(g); __audita(document.getElementById('tab-' + t)).forEach(x => o.push(t + g + ': ' + x)); }); }); return o; });
    chk(`${n}: el texto de las páginas pasa el contraste (hasta 6 excepciones)`, r.length <= 6, r.length + ' ' + [...new Set(r)].slice(0, 45).join(' | '));
  }
  for (const [n, p] of [['de día', boca], ['de noche', river]]) {
    const r = await p.evaluate(() => { const o = [], ov = () => document.getElementById('lpOv'); ligaPresAbrir(); __audita(ov()).forEach(x => o.push('inicio: ' + x)); document.querySelector('#lpOv .lp-liga').click(); LP_TABS.forEach(([t]) => { lpTab(t); __audita(ov()).forEach(x => o.push(t + ': ' + x)); }); lpTab('asam'); const b = document.querySelector('#lpOv .lp-prop'); if (b) { b.click(); __audita(document.getElementById('drOfer')).forEach(x => o.push('propuesta: ' + x)); } ligaPresCerrar(); return o; });
    chk(`${n}: Presidente de la liga se lee entera`, r.length <= 4, r.length + ' ' + [...new Set(r)].slice(0, 25).join(' | '));
  }
  const pisos = await boca.evaluate(() => { const o = []; ['ov', 'sq', 'mkt', 'sec', 'juv', 'cal', 'pres'].forEach(t => { irTab(t); document.querySelectorAll('#tab-' + t + ' *').forEach(e => { if (e.closest('.osc,.pitch,.fo-pitch,svg') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 11 && e.getBoundingClientRect().width) o.push(t + ' ' + f + ' ' + e.textContent.trim().slice(0, 18)); }); }); return o; });
  chk('ninguna letra de menos de 11 px en las páginas', pisos.length === 0, pisos.length + ' ' + [...new Set(pisos.map(x=>x.slice(0,30)))].slice(0, 40).join(' | '));
  const may = await boca.evaluate(() => { irTab('sq'); openP(G.squad[0].id, true); const r = [...document.querySelectorAll('#modOv .modal *')].filter(e => getComputedStyle(e).textTransform === 'uppercase' && e.getBoundingClientRect().width && !e.closest('.osc,.fj')).length; closeMod(); return r; });
  chk('sin rótulos en mayúsculas en la ficha', may === 0, may);

  for (const [n, p] of [['de día', boca], ['de noche', river]]) {
    const r = await p.evaluate(() => { const o = [], m = () => document.querySelector('#modOv .modal'); const q = G.squad.slice().sort((a, b) => b.rat - a.rat)[3], k = G.market.find(x => x.pos === 'DC' && isKnown(x) && x.club !== G.teamName && !esLibre(x));
      const A = { ficha: () => openP(q.id, true), mercado: () => openP(k.id, false), contrato: () => openContract(q.id), venta: () => sellPlayer(q.id), negociar: () => openNeg(k.id), terminos: () => negStartPlayer(k.id), llamar: () => { dirLlamar('Lanús'); dirPide('Lanús', 'venden'); }, oferta: () => { G.offers = [buildBuyOffer(q, false)]; openNegSell(0); chEnviar(); G.offers = []; }, acuerdo: () => { const c = charlas().find(x => x.pid === k.id); chMostrar(c.id, 'club'); chDi(x => { x.c.esp = 0; x.c.cons = 1; chHace(x, 'trato'); }); chLado('j'); chDi(x => chJugHace(x, 'trato')); }, encurso: () => { fichIr('curso'); __audita(document.getElementById('tab-sec')).forEach(x => o.push('encurso: ' + x)); fichIr('dirig'); __audita(document.getElementById('tab-sec')).forEach(x => o.push('dirig: ' + x)); showMod('<p>.</p>'); }, funcion: () => funcionModal(), ofrecer: () => ofrecerModal(q.id), encargo: () => encargoModal(), informe: () => abrirInforme(), dorsales: () => abrirDorsales(), directiva: () => abrirReunion(), tienda: () => abrirTienda(), apariencia: () => aparienciaModal(), pibe: () => juvFicha(G.youth.players[0].id), conflicto: () => { hisArranca('pelea'); const d = dilemaBloqueante(); __audita(m()).forEach(x => o.push('conflicto: ' + x)); d.resuelto = 0; G._dilemaAbierto = null; }, deuda: () => { hisArranca('acreedor'); const d = dilemaBloqueante(); __audita(m()).forEach(x => o.push('deuda: ' + x)); d.resuelto = 0; G._dilemaAbierto = null; }, previa: () => showPreMatch(G.calendar.find(x => !x.played)) };
      Object.keys(A).forEach(t => { try { A[t](); __audita(m()).forEach(x => o.push(t + ': ' + x)); } catch (e) { o.push(t + ' NO ABRE ' + e.message); } closeMod(); }); return o; });
    chk(`${n}: las ventanas también (hasta 6 excepciones)`, r.length <= 6, r.length + ' ' + [...new Set(r)].slice(0, 30).join(' | '));
  }

  console.log('═══ ÍCONOS Y LETRA PROPIOS ═══');
  const ic = await boca.evaluate(async () => { await document.fonts.ready; return { ico: document.fonts.check('16px IconosDT', '🏆'), let: document.fonts.check('16px ArchivoVF'), fam: getComputedStyle(document.body).fontFamily }; });
  chk('la letra y los íconos son locales y están cargados', ic.ico && ic.let && /IconosDT/.test(ic.fam), JSON.stringify(ic));
  const css = fs.readFileSync(path.join(__dirname, '../fonts/fonts.css'), 'utf8');
  chk('están en la carpeta y en fonts.css (se guardan para jugar sin internet)', /IconosDT2\.woff2/.test(css) && fs.existsSync(path.join(__dirname, '../fonts/IconosDT2.woff2')));
  chk('la licencia de los íconos está en el repo', /Noto Emoji/.test(fs.readFileSync(path.join(__dirname, '../fonts/LICENCIA.txt'), 'utf8')));

  console.log('═══ LA NAVEGACIÓN ═══');
  const nav = await boca.evaluate(() => { const o = { falta: [] }; Object.keys(TAB_SEC).forEach(t => { irTab(t); const e = document.querySelector('#fsub button.on'); if (!e) o.falta.push(t); }); irTab('mkt'); o.sub = [...document.querySelectorAll('#fsub button')].map(e => e.textContent); o.tel = !!document.querySelector('#fnav #phoneBtn'); return o; });
  chk('cada página se marca en la fila de abajo', !nav.falta.length, nav.falta.join());
  chk('desde cualquier página del mercado se llega a las demás', nav.sub.includes('Fichajes') && nav.sub.includes('Cuerpo técnico'), nav.sub.join());
  chk('los mensajes están en la barra', nav.tel);
  console.log('═══ LA PLANILLA DEL PLANTEL ═══');
  const pl = await boca.evaluate(() => { irTab('sq'); const v = () => [...document.querySelectorAll('.plt .plc')].map(e => e.getAttribute('onclick').match(/'([^']+)'/)[1]).map(id => G.squad.find(p => p.id === id)); sqOrdenar('val'); const a = v().map(p => p.val); sqOrdenar('age'); const b = v().map(p => p.age); const mono = L => L.every((x, i) => !i || L[i - 1] >= x) || L.every((x, i) => !i || L[i - 1] <= x); return { n: a.length, a: mono(a), b: mono(b), eda: b.slice(0, 5) }; });
  chk('se ordena tocando la columna', pl.n === 30 && pl.a && pl.b, JSON.stringify(pl));

  console.log('═══ EN EL CELULAR ═══');
  const cel = await abre('boca', 360); const sale = await cel.evaluate(() => { const o = []; Object.keys(TAB_SEC).forEach(t => { irTab(t); if (document.documentElement.scrollWidth > 361) o.push(t + ' ' + document.documentElement.scrollWidth); }); return o; });
  chk('ninguna página se sale en 360 px', !sale.length, sale.join());
  const anchos = []; for (const w of [320, 390, 601, 667, 740, 844, 932, 1024, 1080, 1280]) { await cel.setViewportSize({ width: w, height: w > 600 ? 390 : 800 }); const x = await cel.evaluate(() => { irTab('ov'); return document.documentElement.scrollWidth - document.documentElement.clientWidth; }); if (x > 1) anchos.push(w + ': +' + x); }
  chk('la cabecera entra en cualquier ancho (también con el celular acostado)', !anchos.length, anchos.join());
  chk('0 errores de página', !err.length, [...new Set(err)].slice(0, 3).join(' | '));
  console.log(`\n${mal ? '❌' : '✅'} ${ok} en verde · ${mal} en rojo`); await b.close(); process.exit(mal ? 1 : 0);
})();
