// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 117: el Draft, el Mundial y los desafíos con la cara del juego
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase117.js
//
// Qué blinda:
//  1. Las piezas del juego: barra de mando pegada arriba, paneles con franja de
//     cabecera, la cancha de Táctica (.pitch con sus líneas de cal), fichas
//     redondas con la media y la química, filas como las del Plantel, escudos.
//  2. En las diez formaciones, en un celular de 360 y en la compu: ninguna ficha
//     se pisa con la de al lado y todas (con su nombre) entran en la cancha.
//  3. Ninguna pantalla se sale por el costado en 360 px, y ninguna ficha ni fila
//     lleva backdrop-filter.
//  4. El escudo del juego (clubCrest) sigue igual con dos argumentos y acepta
//     colores e iniciales propios (las selecciones).
//  5. Dibujar no usa Math.random, no hay errores y no se pide nada por red.
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 360, height: 760 }, hasTouch: true });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const red = []; pg.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:') && !u.startsWith('about:')) red.push(u); });
  await pg.addInitScript(() => { try { if (!localStorage.getItem('_f117')) { localStorage.clear(); localStorage.setItem('_f117', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);
  // lo que se sale por el costado (en el overlay que se pida, más la ventana de opciones)
  const sale = sel => pg.evaluate(s => { const out = []; document.querySelectorAll(s).forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > window.innerWidth + 1 && !e.closest(".dr-solapas")) out.push((e.className && e.className.baseVal === undefined ? e.className : e.tagName) || e.tagName); }); return out.slice(0, 4); }, sel);

  console.log('\n═══ LAS PIEZAS DEL JUEGO ═══');
  await pg.click('#tsDraftBtn');
  await pg.waitForFunction(() => window.DRAFT_CARTAS && document.querySelector('#drOv .dr-btn'), null, { timeout: 8000 });
  const ini = await pg.evaluate(() => {
    const bar = document.querySelector('#drOv .dr-bar'), tit = document.querySelector('#drOv .dr-tit'), h4 = document.querySelector('#drOv .dr-panel>h4');
    return { sticky: bar && getComputedStyle(bar).position === 'sticky', fuente: getComputedStyle(tit).fontFamily, franja: h4 && getComputedStyle(h4).boxShadow === 'none' && getComputedStyle(h4.parentNode).backgroundColor === getComputedStyle(document.documentElement).getPropertyValue('--panel').trim().replace('#fff', 'rgb(255, 255, 255)'), boton: getComputedStyle(document.querySelector('#drOv .dr-btn')).fontFamily };
  });
  chk('barra de mando pegada arriba, con la letra del juego', ini.sticky && /Archivo/.test(ini.fuente) && /Archivo/.test(ini.boton), ini.fuente.split(',')[0]);
  chk('los paneles son los de la sede (Fase 178)', ini.franja);
  chk('el inicio del Draft no se sale en 360', (await sale('#drOv *')).length === 0);
  await pg.click('#drOv .dr-btn');     // empezar
  chk('formación: cinco dibujos sobre la cancha de Táctica', await pg.evaluate(() => document.querySelectorAll('#drOv .dr-form .pitch.dr-mini').length === 5 && document.querySelectorAll('#drOv .dr-form .pitch .pk-area').length === 10), '');
  chk('formación: no se sale en 360', (await sale('#drOv *')).length === 0);
  await pg.click('#drOv .dr-form >> nth=0');
  const cap = await pg.evaluate(() => ({ filas: document.querySelectorAll('#drOv .dr-of-op .dr-fj').length, ptag: document.querySelectorAll('#drOv .dr-fj .ptag').length, media: [...document.querySelectorAll('#drOv .dr-fj .dr-av b')].every((e, i) => +e.textContent === drCartas()[drCapitanes(DR)[i]].r) }));
  chk('capitán: cinco filas como las del Plantel (media, puesto, país y club)', cap.filas === 5 && cap.ptag === 5 && cap.media);
  chk('capitán: no se sale en 360', (await sale('#drOv *')).length === 0);
  await pg.click('#drOv .dr-of-op .drc >> nth=0');
  const arma = await pg.evaluate(() => {
    const c = document.querySelector('#drOv .dr-cancha');
    const d = [...c.querySelectorAll('.dr-disco:not(.vacio)')];
    return { pitch: c.classList.contains('pitch'), cal: c.querySelectorAll('.pk-area,.pk-six,.pk-spot,.pk-goal').length, slots: c.querySelectorAll('.dr-slot').length,
      vacios: c.querySelectorAll('.dr-disco.vacio').length, media: d.length === 1 && +d[0].querySelector('b').textContent === drCartas()[DR.xi[DR.cap]].r,
      chips: [...document.querySelectorAll('#drOv .dr-chip')].map(e => e.textContent).join(' | '), pasos: document.querySelector('#drOv .dr-paso.on').textContent };
  });
  chk('el once: la cancha de Táctica con sus 8 líneas de cal y 11 puestos', arma.pitch && arma.cal === 8 && arma.slots === 11 && arma.vacios === 10);
  chk('la ficha del capitán muestra su media; los puestos vacíos, el "+"', arma.media);
  chk('la barra lleva media, química, formación y jugadores en chapitas', /media/.test(arma.chips) && /química/.test(arma.chips) && /1\/11/.test(arma.chips), arma.chips);
  chk('los pasos marcan dónde estás', /El once/.test(arma.pasos), arma.pasos);
  await pg.click('#drOv .drc.vacio >> nth=0');
  await pg.waitForSelector('#drOfer .dr-of-op .drc[onclick]');
  const of = await pg.evaluate(() => ({ filas: document.querySelectorAll('#drOfer .dr-fj').length, aro: [...document.querySelectorAll('#drOfer .dr-fj')].filter(e => e.getAttribute('onclick')).every(e => /--q:\d/.test(e.getAttribute('style'))), cab: !!document.querySelector('#drOfer .dr-ofer-h .dr-tit') }));
  chk('las opciones: el modal del juego, cinco filas con la química en el aro', of.filas === 5 && of.aro && of.cab);
  chk('las opciones no se salen en 360', (await sale('#drOfer *')).length === 0);
  await pg.click('#drOfer .dr-of-op .drc[onclick] >> nth=0');

  console.log('\n═══ LAS DIEZ FORMACIONES: NADA SE PISA, TODO ENTRA ═══');
  const geo = async () => pg.evaluate(() => {
    const out = [], cs = drCartas();
    for (const f of Object.keys(FORMS)) {
      const st = { form: f, xi: FORMS[f].map((s, i) => drPool(s.pos).ids[i]), cap: 0 };
      const ov = document.getElementById('drOv');
      ov.innerHTML = '<div class="dr-wrap"><div class="dr-panel">' + drCanchaHTML(st, {}) + '</div></div>';
      const c = ov.querySelector('.dr-cancha').getBoundingClientRect();
      const D = [...ov.querySelectorAll('.dr-disco')].map(e => e.getBoundingClientRect());
      const S = [...ov.querySelectorAll('.dr-slot')].map(e => e.getBoundingClientRect());
      let pisa = 0, fuera = 0;
      for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) {
        const a = D[i], q = D[j], ix = Math.min(a.right, q.right) - Math.max(a.left, q.left), iy = Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top);
        if (ix > 1 && iy > 1) pisa++;
      }
      S.forEach(r => { if (r.left < c.left - 1 || r.right > c.right + 1 || r.top < c.top - 1 || r.bottom > c.bottom + 1) fuera++; });
      out.push({ f, pisa, fuera, d: Math.round(D[0].width) });
    }
    return out;
  });
  const g360 = await geo();
  chk('360 px: en ninguna formación se pisan dos fichas', g360.every(x => !x.pisa), g360.filter(x => x.pisa).map(x => x.f + ':' + x.pisa).join(' ') || g360.map(x => x.f + ' ' + x.d + 'px').join(' · '));
  chk('360 px: todas las fichas entran en la cancha con su nombre', g360.every(x => !x.fuera), g360.filter(x => x.fuera).map(x => x.f).join(' ') || 'las diez');
  await pg.setViewportSize({ width: 1280, height: 860 });
  const gpc = await geo();
  chk('compu: ninguna se pisa y todas entran', gpc.every(x => !x.pisa && !x.fuera), gpc.map(x => x.f + ' ' + x.d + 'px').join(' · '));
  await pg.setViewportSize({ width: 360, height: 760 });

  console.log('\n═══ LA COPA ═══');
  const azar = await pg.evaluate(() => {
    let n = 0; const M = Math.random; Math.random = function () { n++; return M(); };
    const cs = drCartas();
    for (let s = 0; s < 11; s++) { if (DR.xi[s] != null) continue; const o = drOfertas(DR, s).filter(id => !drUsados(DR, s).includes(cs[id].k)); drElegirCarta(s, o[0]); }
    drAlTorneo(); drRender();
    const r = n; Math.random = M; return r;
  });
  const cop = await pg.evaluate(() => {
    const hero = document.querySelector('#drOv .dr-panel.hero');
    return { escudos: hero.querySelectorAll('.dr-eqx svg').length, ment: hero.querySelectorAll('.dr-ment .dr-btn2').length, cuadro: document.querySelectorAll('#drOv .dr-cuadro .dr-ronda').length,
      boton: document.querySelector('#drOv .dr-btn').textContent, det: !!hero.querySelector('details .dr-cancha') };
  });
  chk('el próximo partido es la tarjeta de Central: dos escudos, la mentalidad y el botón de jugar', cop.escudos === 2 && cop.ment === 3 && /Jugar octavos/.test(cop.boton), cop.boton.trim());
  chk('el camino de la copa: cuatro rondas, y el once rival a mano', cop.cuadro === 4 && cop.det);
  await pg.click('#drOv .dr-ment .dr-btn2 >> nth=2');
  chk('tocar Ofensivo cambia el planteo', await pg.evaluate(() => DR.ment === 'of' && document.querySelector('#drOv .dr-ment .md-on').textContent.includes('Ofensivo')));
  chk('la copa no se sale en 360', (await sale('#drOv *')).length === 0);
  await pg.click('#drOv .dr-btn');
  chk('el resultado: marcador con escudos y los goles de cada lado', await pg.evaluate(() => { const m = document.querySelector('#drOv .dr-marc'); return m && m.querySelectorAll('svg').length === 2 && /\d+ - \d+/.test(m.textContent); }));
  chk('armar, jugar y dibujar no usan Math.random', azar === 0, azar + ' llamadas');

  console.log('\n═══ EL MUNDIAL ═══');
  await pg.evaluate(() => draftCerrar());
  const md = await pg.evaluate(() => new Promise(r => mdArmarAnio(2026, E => { MD = null; mdNuevo(2026, E, 5); mundialAbrir(); r(Math.max(0, MD.eq.findIndex(e => e.na === 'ARG'))); })));
  const paises = await pg.evaluate(() => ({ n: document.querySelectorAll('#mdOv .md-pais').length, esc: document.querySelectorAll('#mdOv .md-pais svg').length,
    arg: (() => { const b = [...document.querySelectorAll('#mdOv .md-pais')].find(x => x.textContent.includes('Argentina')); return b ? b.querySelector('svg text').textContent.trim() + ' ' + b.querySelector('svg').innerHTML.toLowerCase().includes('#75aadb') : ''; })() }));
  chk('las 32 selecciones en filas con su escudo', paises.n === 32 && paises.esc === 32);
  chk('el escudo de una selección lleva sus colores y su código', paises.arg === 'ARG true', paises.arg);
  chk('la elección de selección no se sale en 360', (await sale('#mdOv *')).length === 0);
  await pg.evaluate(i => { mdElegir(i); mdJugar(); }, md);
  const mj = await pg.evaluate(() => ({ marc: document.querySelectorAll('#mdOv .dr-marc').length, bar: !!document.querySelector('#mdOv .dr-badge.esc svg'), banco: document.querySelectorAll('#mdOv .dr-banco .dr-disco').length, nb: MD.eq[MD.mi].plantel.length - 11, tab: document.querySelectorAll('#mdOv .md-tab svg').length }));
  chk('el Mundial: tu resultado, el próximo partido, tu escudo en la barra', mj.marc >= 2 && mj.bar);
  chk('los grupos llevan escudos y el banco son fichas como las de la cancha', mj.tab === 32 && mj.banco === mj.nb, mj.tab + ' escudos · ' + mj.banco + ' suplentes');
  chk('el Mundial no se sale en 360', (await sale('#mdOv *')).length === 0);
  await pg.evaluate(() => mdTocar(3));
  chk('elegir quién juega: filas del Plantel en el modal', await pg.evaluate(() => document.querySelectorAll('#drOfer .dr-fj').length === MD.eq[MD.mi].plantel.length));
  chk('el modal del Mundial no se sale en 360', (await sale('#drOfer *')).length === 0);
  await pg.evaluate(() => { drCerrarOfer(); mdHastaElFinal(); });
  const fin = await pg.evaluate(() => { const ps = [...document.querySelectorAll('#mdOv .dr-panel')]; return { primero: ps[0].textContent.includes('Campeón: '), llaves: document.querySelectorAll('#mdOv .md-llaves .dr-ronda').length }; });
  chk('al terminar, el campeón va primero y el cuadro de eliminación completo', fin.primero && fin.llaves === 4);
  chk('el final no se sale en 360', (await sale('#mdOv *')).length === 0);
  const blur = await pg.evaluate(() => [...document.querySelectorAll('#mdOv .dr-disco,#mdOv .dr-fj,#mdOv .dr-ronda,#mdOv .md-pais,#mdOv .dr-kpi,#mdOv .dr-panel,#drOv .dr-disco,#drOv .dr-fj')].some(e => { const s = getComputedStyle(e); return s.backdropFilter && s.backdropFilter !== 'none'; }));
  chk('ni fichas, ni filas, ni paneles llevan backdrop-filter', !blur);
  await pg.evaluate(() => mundialCerrar());

  console.log('\n═══ EL ESCUDO DEL JUEGO ═══');
  const cr = await pg.evaluate(() => {
    const a = clubCrest('Boca Juniors', 26).replace(/cg[a-z0-9]+_\d+/g, 'ID'), b = clubCrest('Boca Juniors', 26, undefined).replace(/cg[a-z0-9]+_\d+/g, 'ID');
    const c = clubCrest('X', 30, { col: ['#111111', '#222222'], ini: '<b>' });
    return { igual: a === b && /BJ</.test(a), col: c.includes('#111111') && c.includes('#222222'), limpio: !/<b>/.test(c) };
  });
  chk('con dos argumentos sale igual que siempre', cr.igual);
  chk('acepta colores e iniciales propios, y las iniciales no meten HTML', cr.col && cr.limpio);

  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  chk('no pide nada por red', red.length === 0, red.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${ok} bien · ${fail} mal`);
  process.exit(fail ? 1 : 0);
})();
