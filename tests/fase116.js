// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 116: salas de torneos online
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase116.js
//
// Corre el Worker REAL (cloudflare-worker/sportdb-cache.js) en la compu con un
// KV en memoria (tools/worker-local.js) y cuatro navegadores separados, como
// cuatro amigos con su celular. Qué blinda:
//  1. El Worker: crear, unirse, ver, cerrar; códigos inválidos, sala llena,
//     clave del creador, pedidos grandes, CORS con POST, ping con salas:true.
//  2. Los cuatro ven exactamente el mismo cuadro y el mismo campeón.
//  3. Un código falsificado queda afuera en todos los celulares por igual.
//  4. Cerrar la inscripción antes juega con los que hay (con libres).
//  5. Si dos se suman a la vez y uno se pisa, al actualizar se vuelve a sumar.
//  6. Un Worker viejo (sin salas) da un mensaje que dice qué hacer.
//  7. Sólo se habla con el Worker, y sólo en la parte online.
const path = require('path'), http = require('http');
const { chromium } = require('playwright');
const { arrancar } = require(path.resolve(__dirname, '..', 'tools', 'worker-local.js'));
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const W = await arrancar(0);
  // un Worker de antes de las salas: contesta lo que contestaba
  // un Worker de antes de las salas, como el real: el preflight sólo permite GET
  // (el navegador corta el POST), el ping no dice salas y lo demás pide la key
  const viejo = http.createServer((q, r) => {
    const h = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
    if (q.method === 'OPTIONS') { r.writeHead(200, h); r.end(); return; }
    if (/api=ping/.test(q.url)) { r.writeHead(200, h); r.end(JSON.stringify({ ok: true, worker: 'sportdb-cache', version: '2026.11-valor', historicos: true })); return; }
    r.writeHead(400, h); r.end(JSON.stringify({ error: 'Missing API key' }));
  });
  await new Promise(o => viejo.listen(0, '127.0.0.1', o));
  const VIEJO = 'http://127.0.0.1:' + viejo.address().port;

  console.log('\n═══ EL WORKER ═══');
  const P = (op, b) => fetch(W.url + '/?api=sala&op=' + op, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async r => ({ st: r.status, j: await r.json() }));
  const ping = await fetch(W.url + '/?api=ping').then(r => r.json());
  // la versión cambia con cada fase del Worker (Fase 138: 2026.12-stats): lo que lee el juego es `salas:true`
  chk('el ping dice salas:true y una versión 2026.12 o posterior', ping.salas === true && /^2026\.12/.test(ping.version), ping.version);
  const c1 = await P('crear', { nombre: 'Los <b>pibes</b> de la cuadra con un nombre larguísimo', cupo: 4 });
  chk('crear devuelve una sala de 6 letras, el nombre limpio y una clave', /^[A-Z2-9]{6}$/.test(c1.j.sala.id) && !/[<>]/.test(c1.j.sala.nombre) && c1.j.sala.nombre.length <= 30 && /^[A-Z2-9]{12}$/.test(c1.j.clave), c1.j.sala.nombre);
  chk('la sala pública no muestra la clave', !('clave' in c1.j.sala));
  chk('un cupo que no es 4, 8 o 16 se rechaza', (await P('crear', { cupo: 5 })).st === 400);
  chk('un código de equipo que no es DT1- se rechaza', (await P('unirse', { id: c1.j.sala.id, cod: 'hola' })).st === 400);
  chk('una sala que no existe da 404', (await fetch(W.url + '/?api=sala&op=ver&id=ZZZZZZ')).status === 404);
  chk('un pedido de más de 4 KB se rechaza', (await fetch(W.url + '/?api=sala&op=crear', { method: 'POST', body: 'x'.repeat(5000) })).status === 413);
  const opt = await fetch(W.url + '/?api=sala', { method: 'OPTIONS' });
  chk('CORS permite POST (y la red privada, para probarlo en la compu)', /POST/.test(opt.headers.get('access-control-allow-methods')) && opt.headers.get('access-control-allow-private-network') === 'true');
  chk('cerrar sin la clave no se puede', (await P('cerrar', { id: c1.j.sala.id, clave: 'XXXXXXXXXXXX' })).st === 403);

  // ── cuatro amigos, cada uno con su navegador y su equipo
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const amigos = [];
  for (const [k, nombre] of [[11, 'Fausto'], [22, 'Juan'], [33, 'Pedro'], [44, 'Lucas']]) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const pg = await ctx.newPage();
    const a = { pg, nombre, errs: [], red: [] };
    pg.on('pageerror', e => a.errs.push(e.message));
    pg.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:') && !u.startsWith('about:')) a.red.push(u); });
    await pg.addInitScript(() => { try { if (!localStorage.getItem('_f116')) { localStorage.clear(); localStorage.setItem('_f116', '1'); } localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
    await pg.goto(F, { waitUntil: 'load' }); await pg.waitForTimeout(300);
    a.redInicio = a.red.length;
    a.cod = await pg.evaluate(async ([seed, nom]) => {
      await new Promise(r => drCargar(r)); const cs = drCartas();
      DR = null; drNuevo(seed * 7919); drElegirForma(drFormas(DR)[seed % 5]); drElegirCapitan(drCapitanes(DR)[0]);
      for (let s = 0; s < 11; s++) { if (DR.xi[s] != null) continue; const o = drOfertas(DR, s).filter(id => !drUsados(DR, s).includes(cs[id].k)); drElegirCarta(s, o[0]); }
      drGuardar(); drSetApodo(nom); const c = drCodigo(DR); DR = null; drGuardar(); return c;
    }, [k, nombre]);
    amigos.push(a);
  }
  const [A, B, C, D] = amigos;
  chk('abrir el juego no habla con nadie', amigos.every(a => a.redInicio === 0));

  console.log('\n═══ CREAR Y SUMARSE ═══');
  await A.pg.evaluate(() => drVsAbrir());
  await A.pg.waitForSelector('#drWk');
  await A.pg.fill('#drWk', W.url); await A.pg.dispatchEvent('#drWk', 'change');
  await A.pg.fill('#drSalaNom', 'La copa del barrio'); await A.pg.selectOption('#drSalaCupo', '4');
  await A.pg.click('text=＋ Crear sala');
  await A.pg.waitForFunction(() => _drVista === 'sala' && _drSala.data && _drSala.data.equipos.length === 1, null, { timeout: 8000 });
  const sid = await A.pg.evaluate(() => _drSala.id);
  chk('el creador queda adentro de su sala', !!sid, sid);
  // los otros tres entran con el link (que trae el Worker) y su equipo
  for (const x of [B, C, D]) {
    // el link con el juego ya abierto (hashchange): navegar a otra página en el
    // Chromium de prueba a veces pierde el localStorage entero de la pestaña
    // (medido: 1 de 3 corridas sin el equipo). La carga completa del link la prueba la Fase 115.
    await x.pg.evaluate(h => { location.hash = h; }, '#sala=' + sid + '&w=' + encodeURIComponent(W.url));
    await x.pg.waitForFunction(() => typeof _drVista !== 'undefined' && _drVista === 'vs' && document.getElementById('drSalaEnt'), null, { timeout: 8000 });
    chk(x.nombre + ': el link abre con la sala y el Worker puestos', await x.pg.evaluate(([s, w]) => document.getElementById('drSalaEnt').value === s && drWorker() === w, [sid, W.url]));
    await x.pg.click('text=Entrar con mi equipo');
    try { await x.pg.waitForFunction(() => _drVista === 'sala' && _drSala.data, null, { timeout: 8000 }); }
    catch (e) { console.log('    DEBUG', JSON.stringify(await x.pg.evaluate(() => ({ err: _drSala.err, carg: _drSala.cargando, eqs: drEqs().length, sel: _drVs.sel, vista: _drVista, w: drWorker() }))), x.red.slice(-3)); throw e; }
  }
  const llena = await P('unirse', { id: sid, cod: 'DT1-2-zzz-00-o0p00-eq-X-zz' });
  chk('con 4 adentro, la sala no acepta un quinto', llena.st === 409, llena.j.error);
  // todos actualizan
  for (const x of amigos) await x.pg.evaluate(() => drSalaRefrescar());
  const vista = [];
  for (const x of amigos) vista.push(await x.pg.evaluate(() => { const C = drSalaCuadro(_drSala.data); return { completa: C.completa, campeon: C.campeon && C.campeon.nombre, txt: document.querySelector('#drOv').innerText.replace(/\(¡vos!\)/g, ''), rondas: C.rondas.map(R => R.map(p => p.a.nombre + ' ' + p.ga + '-' + p.gb + ' ' + (p.b ? p.b.nombre : '-')).join(' | ')).join(' // ') }; }));
  chk('los cuatro ven la sala completa con campeón', vista.every(v => v.completa && v.campeon), vista[0].campeon);
  chk('los cuatro ven EXACTAMENTE el mismo cuadro y los mismos resultados', vista.every(v => v.rondas === vista[0].rondas), vista[0].rondas);
  chk('semis y final (cuatro equipos, sin libres)', vista[0].rondas.split(' // ').length === 2 && !/ -$/.test(vista[0].rondas));
  chk('cada uno ve su equipo marcado', await A.pg.evaluate(() => !!document.querySelector('#drOv .md-yo')));
  const anot = await Promise.all(amigos.map(x => x.pg.evaluate(() => drSalas()[0])));
  chk('la sala queda en "Mis salas" de los cuatro, y sólo el campeón la anota ganada', anot.every(s => s.id === sid && s.fin) && anot.filter(s => s.gano).length === 1);

  console.log('\n═══ CÓDIGOS FALSOS, CIERRE ANTICIPADO, CHOQUES ═══');
  const c2 = await P('crear', { nombre: 'Con trampa', cupo: 8 });
  const s2 = c2.j.sala.id;
  // A, B y C con sus equipos, y uno con un código que no salió de un draft
  const falso = await A.pg.evaluate(c => { const P = c.split('-'); const x = [P[0], P[1], P[2], P[3], 'p09p19p29', P[5], P[6]].join('-'); return x + '-' + drControl(x); }, A.cod);
  for (const cod of [A.cod, B.cod, C.cod, falso]) await P('unirse', { id: s2, cod });
  await P('cerrar', { id: s2, clave: c2.j.clave });
  const v2 = [];
  for (const x of [A, B, C]) { await x.pg.evaluate(id => drSalaAbrir(id), s2); await x.pg.waitForFunction(() => _drSala.data && _drSala.data.cerrada, null, { timeout: 8000 });
    v2.push(await x.pg.evaluate(() => { const C = drSalaCuadro(_drSala.data); return { inval: C.eqs.filter(e => e.err).length, rondas: C.rondas.map(R => R.map(p => p.a.nombre + (p.b ? ' ' + p.ga + '-' + p.gb + ' ' + p.b.nombre : ' libre')).join(' | ')).join(' // '), txt: document.querySelector('#drOv').innerText }; })); }
  chk('el código falso queda afuera, igual en todos', v2.every(v => v.inval === 1 && v.rondas === v2[0].rondas) && /código inválido/.test(v2[0].txt));
  chk('cerrada antes de llenarse: se juega con los 3 que valen (uno pasa libre)', /libre/.test(v2[0].rondas) && v2[0].rondas.split(' // ').length === 2, v2[0].rondas);
  // choque: dos se suman a la vez y el segundo pisa al primero
  const c3 = await P('crear', { nombre: 'Choque', cupo: 4 });
  const s3 = c3.j.sala.id;
  await A.pg.evaluate(([id, w, cod]) => drSalaAnotar({ id, w, nombre: 'Choque', cod }), [s3, W.url, A.cod]);
  await P('unirse', { id: s3, cod: B.cod });          // A "se sumó" pero su escritura se perdió
  await A.pg.evaluate(id => drSalaAbrir(id), s3);
  await A.pg.waitForFunction(() => _drSala.data && _drSala.data.equipos.length === 2, null, { timeout: 8000 });
  chk('si un choque lo dejó afuera, al actualizar se vuelve a sumar solo', await A.pg.evaluate(c => _drSala.data.equipos.some(e => e.cod === c), A.cod));

  console.log('\n═══ ERRORES QUE SE ENTIENDEN ═══');
  await D.pg.evaluate(w => { drSetWorker(w); _drVista = 'vs'; drRender(); }, VIEJO);
  await D.pg.click('text=＋ Crear sala');
  await D.pg.waitForFunction(() => !_drSala.cargando && _drSala.err, null, { timeout: 8000 });
  chk('un Worker viejo avisa que hay que actualizarlo', await D.pg.evaluate(() => /actualizalo/.test(_drSala.err) && /actualizalo/.test(document.getElementById('drOv').innerText)));
  await D.pg.evaluate(() => { drSetWorker(''); try { localStorage.removeItem('cf_worker'); } catch (e) { } _drVista = 'vs'; drRender(); });
  await D.pg.click('text=＋ Crear sala');
  await D.pg.waitForFunction(() => !_drSala.cargando && _drSala.err, null, { timeout: 8000 });
  chk('sin Worker configurado, lo pide', await D.pg.evaluate(() => /Worker de Cloudflare/.test(_drSala.err)));
  await D.pg.evaluate(w => { drSetWorker(w); }, W.url);
  await D.pg.fill('#drSalaEnt', 'QQQQQQ'); await D.pg.click('text=Entrar con mi equipo');
  await D.pg.waitForFunction(() => !_drSala.cargando && _drSala.err, null, { timeout: 8000 });
  chk('una sala que no existe lo dice', await D.pg.evaluate(() => /No existe/.test(_drSala.err)));

  console.log('\n═══ CELULAR Y RED ═══');
  await B.pg.setViewportSize({ width: 360, height: 760 });
  await B.pg.evaluate(id => drSalaAbrir(id), sid); await B.pg.waitForFunction(() => _drSala.data, null, { timeout: 8000 });
  const cel = await B.pg.evaluate(() => { const out = []; document.querySelectorAll('#drOv *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > window.innerWidth + 1) out.push(e.className || e.tagName); }); return out.slice(0, 5); });
  chk('la sala entra en un celular de 360', cel.length === 0, cel.join(' | ') || 'nada');
  const raras = amigos.flatMap(a => a.red).filter(u => !u.startsWith(W.url) && !u.startsWith(VIEJO));
  chk('sólo se habla con el Worker', raras.length === 0, raras.slice(0, 3).join(' | ') || 'nada más');
  chk('ninguna sala toca la partida (G sigue sin existir)', (await Promise.all(amigos.map(a => a.pg.evaluate(() => typeof G === 'undefined' || G === null)))).every(Boolean));
  const errs = amigos.flatMap(a => a.errs);
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));

  await b.close(); await W.cerrar(); viejo.close();
  console.log(`\n${ok} bien · ${fail} mal`);
  process.exit(fail ? 1 : 0);
})();
