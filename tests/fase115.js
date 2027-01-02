// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 115: jugar contra un amigo con un código
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase115.js
//
// Qué blinda:
//  1. El código rearma EXACTAMENTE el equipo: once, capitán, cambios de lugar,
//     planteo y nombre, aunque las ofertas de un puesto se hayan abierto antes.
//  2. No se puede inventar un equipo: un dígito cambiado, un pick que no
//     existe, otra versión de las cartas o un código cortado se rechazan.
//  3. La serie al mejor de tres es la misma vista desde los dos lados, y otra
//     pareja de equipos da otra serie. Sin Math.random.
//  4. Cada once completo del draft queda en "Mis equipos".
//  5. El link #dt=<código> abre el desafío con el código del rival puesto, y la
//     pantalla entra en un celular, no toca G y no sale a internet.
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const red = []; pg.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:') && !u.startsWith('about:')) red.push(u); });
  await pg.addInitScript(() => { try { if (!localStorage.getItem('_f115')) { localStorage.clear(); localStorage.setItem('_f115', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
  await pg.goto(F, { waitUntil: 'load' });
  await pg.waitForTimeout(400);

  // dos drafts de verdad: ofertas abiertas antes de elegir, cambios de lugar y planteo
  const A = await pg.evaluate(async () => {
    await new Promise(r => drCargar(r)); const cs = drCartas();
    let azar = 0; const M = Math.random;
    const arma = (seed, conCambios, ment, apodo) => {
      DR = null; drNuevo(seed); Math.random = function () { azar++; return M(); };
      drElegirForma(drFormas(DR)[seed % 5]); drElegirCapitan(drCapitanes(DR)[seed % 5]);
      drOfertas(DR, 10); drOfertas(DR, 3);                 // se abren antes: las ofertas quedan congeladas
      for (let s = 0; s < 11; s++) { if (DR.xi[s] != null) continue; const o = drOfertas(DR, s).filter(id => !drUsados(DR, s).includes(cs[id].k)); drElegirCarta(s, o[seed % o.length]); }
      if (conCambios) { _drSel = 1; drTocar(2); _drSel = DR.cap; drTocar(5); }
      DR.ment = ment; drGuardar();
      const r = { cod: drCodigo(DR, apodo), xi: DR.xi.join(','), cap: DR.cap, form: DR.form };
      Math.random = M; return r;
    };
    const a = arma(424242, true, 'of', 'Fausto Ñandú'), b = arma(909090, false, 'de', 'Juan');
    Math.random = function () { azar++; return M(); };
    const ra = drLeerCodigo(a.cod), rb = drLeerCodigo(b.cod);
    const s1 = drSerie(a.cod, b.cod), s2 = drSerie(b.cod, a.cod), s3 = drSerie(a.cod, b.cod);
    Math.random = M;
    const P = a.cod.split('-');
    const firmar = partes => { const c = partes.join('-'); return c + '-' + drControl(c); };
    const pruebas = {
      digito: a.cod.slice(0, 20) + (a.cod[20] === '1' ? '2' : '1') + a.cod.slice(21),
      cortado: a.cod.slice(0, a.cod.length - 12),
      inventado: firmar([P[0], P[1], P[2], P[3], 'p09p19p29', P[5], P[6]]),
      otraVersion: firmar([P[0], '99', P[2], P[3], P[4], P[5], P[6]]),
      fueraDeRango: firmar([P[0], P[1], P[2], '97', P[4], P[5], P[6]]),
      basura: 'hola qué tal'
    };
    const err = {}; for (const k in pruebas) err[k] = drLeerCodigo(pruebas[k]).err || '';
    // otro equipo da otra serie
    const c = arma(333, false, 'eq', ''), s4 = drSerie(a.cod, c.cod);
    return {
      len: a.cod.length, ap: ra.apodo, okA: ra.st.xi.join(',') === a.xi && ra.st.cap === a.cap && ra.st.form === a.form && ra.st.ment === 'of',
      okB: rb.st.xi.join(',') === b.xi && rb.st.ment === 'de', nombre: ra.nombre,
      espejo: s1.par.length === s2.par.length && s1.par.every((x, i) => x.ga === s2.par[i].gb && x.gb === s2.par[i].ga && x.goles.length === s2.par[i].goles.length) && s1.yo === s2.el && s1.el === s2.yo,
      igual: JSON.stringify(s1.par) === JSON.stringify(s3.par), serie: s1.yo + '-' + s1.el, mejorDe3: s1.par.length >= 2 && s1.par.length <= 3 && Math.max(s1.yo, s1.el) === 2,
      otra: JSON.stringify(s4.par) !== JSON.stringify(s1.par), err, azar,
      eqs: drEqs().length, eqCod: drCodigo(drEqs().find(e => e.seed === 424242), 'Fausto Ñandú') === a.cod,
      mismo: drSerie(a.cod, a.cod).err || ''
    };
  });
  console.log('\n═══ EL CÓDIGO ═══');
  chk('el código mide menos de 120 caracteres', A.len < 120, A.len + ' caracteres');
  chk('rearma el mismo once, capitán, formación y planteo (con cambios de lugar y ofertas abiertas antes)', A.okA && A.okB);
  chk('el nombre viaja sin tildes ni símbolos', A.ap === 'Fausto Nandu' && A.nombre === 'El equipo de Fausto Nandu', A.nombre);
  chk('un dígito cambiado o un código cortado se rechazan', /error/.test(A.err.digito) && /(incompleto|error)/.test(A.err.cortado), A.err.digito + ' / ' + A.err.cortado);
  chk('un equipo que no salió de las ofertas no pasa (aunque el control esté bien)', /draft de verdad/.test(A.err.inventado), A.err.inventado);
  chk('otra versión de las cartas avisa que hay que actualizar', /versión/.test(A.err.otraVersion));
  chk('una formación o un capitán fuera de rango, y un texto cualquiera, se rechazan', !!A.err.fueraDeRango && /DT1/.test(A.err.basura));
  chk('tu propio código contra vos mismo no se juega', /mismo equipo/.test(A.mismo));

  console.log('\n═══ LA SERIE ═══');
  chk('la serie es al mejor de tres (2 o 3 partidos, el ganador llega a 2)', A.mejorDe3, A.serie);
  chk('los dos ven lo mismo: desde el otro lado, los marcadores dados vuelta', A.espejo);
  chk('jugarla otra vez da lo mismo, y contra otro equipo da otra', A.igual && A.otra);
  chk('ni rearmar ni jugar usa Math.random', A.azar === 0, A.azar + ' llamadas');
  chk('los equipos completos quedan en "Mis equipos" con el mismo código', A.eqs === 3 && A.eqCod);

  console.log('\n═══ LA PANTALLA ═══');
  // Fase 202: pedir otros cinco, una sola vez, y que el código lo rearme igual
  const ot = await pg.evaluate(() => { const arma = n => { DR = null; drNuevo(n); drElegirForma(DR.formOf[0]); drElegirCapitan(DR.capOf[0]); const libres = () => DR.xi.map((x, i) => x == null ? i : -1).filter(i => i >= 0), us = s => drOfertas(DR, s).find(id => !drUsados(DR, s).includes(drCartas()[id].k)); const s0 = libres()[2], a = drOfertas(DR, s0).slice(); const si = drOtras(DR, s0), b = drOfertas(DR, s0).slice(), s1 = libres()[0]; drOfertas(DR, s1); const no = drOtras(DR, s1); for (const s of libres()) drElegirCarta(s, us(s)); return { si, no, otros: b.length === 5 && !b.some(x => a.includes(x)), r: DR.ev.filter(e => e[0] === 'r').length, cod: drCodigo(DR, 'Pepe'), xi: DR.xi.join() }; }; const L = [777, 778, 779].map(arma); return L.map(o => { const q = drLeerCodigo(o.cod); return o.si && !o.no && o.otros && o.r === 1 && !q.err && q.st.xi.join() === o.xi; }); });
  chk('otros cinco: distintos, una sola vez, y el código rearma el mismo equipo', ot.every(Boolean), ot.join());
  const cod = await pg.evaluate(() => drCodigo(drEqs().find(e => e.seed === 909090), 'Juan'));
  await pg.evaluate(() => { DR = null; drGuardar(); drSetApodo('Fausto'); });
  await pg.setViewportSize({ width: 360, height: 760 });
  await pg.goto('about:blank');
  await pg.goto(F + '#dt=' + encodeURIComponent(cod), { waitUntil: 'load' });
  await pg.waitForFunction(() => typeof _drVista !== 'undefined' && _drVista === 'vs' && document.getElementById('drVsRival'), null, { timeout: 8000 });
  chk('el link #dt= abre el desafío con el código del rival puesto', await pg.evaluate(c => document.getElementById('drVsRival').value === c, cod));
  // elegir el equipo de Fausto (el 424242) y jugar tocando
  await pg.click('#drOv .dr-eq >> nth=2');
  await pg.click('#drOv .dr-btn >> text=Jugar la serie');
  const vs = await pg.evaluate(() => ({ res: !!_drVs.res, txt: document.getElementById('drOv').textContent, hist: JSON.parse(localStorage.getItem('dt_desafios') || '[]').length }));
  chk('jugar la serie muestra el resultado y la cancha del rival', vs.res && /la serie/.test(vs.txt) && /Partido 1/.test(vs.txt) && /El equipo de tu amigo/.test(vs.txt));
  chk('el desafío queda anotado', vs.hist === 1);
  const cel = await pg.evaluate(() => { const out = []; document.querySelectorAll('#drOv *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > window.innerWidth + 1 && !e.closest('.dr-solapas')) out.push(e.className || e.tagName); }); return out.slice(0, 5); });
  chk('en un celular de 360 no se sale nada por el costado', cel.length === 0, cel.join(' | ') || 'nada');
  await pg.fill('#drVsRival', 'DT1-roto'); await pg.click('#drOv .dr-btn >> text=Jugar la serie');
  chk('un código roto muestra el error en pantalla', await pg.evaluate(() => /código/.test(document.getElementById('drOv').textContent) && !_drVs.res));
  chk('no se toca la partida (G sigue sin existir)', await pg.evaluate(() => typeof G === 'undefined' || G === null));

  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  chk('no pide nada por red', red.length === 0, red.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${ok} bien · ${fail} mal`);
  process.exit(fail ? 1 : 0);
})();
