// FASE 178 — el online y los minijuegos con la cara del juego: mide contraste, letra, tamaño de botones y que nada se salga,
// en compu y celular, de día y de noche. ~25 s.   NODE_PATH=/opt/node22/lib/node_modules node tests/fase178.js [--fotos=carpeta]
const { chromium } = require('playwright'), path = require('path'), { arrancar } = require('../tools/online-local.js');
const RAIZ = process.env.DT_RAIZ || path.resolve(__dirname, '..'), FOTOS = (process.argv.find(a => a.startsWith('--fotos=')) || '').slice(8);
let ok = 0, mal = 0; const chk = (t, c, d) => { c ? ok++ : mal++; console.log(`  ${c ? '✓' : '✗'} ${t}${!c && d !== undefined ? ' — ' + JSON.stringify(d) : ''}`); };
const AUD = `(function(){ const num=c=>(c.match(/[\\d.]+/g)||[]).map(Number), lum=r=>{const f=r.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*f[0]+.7152*f[1]+.0722*f[2]}, con=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const fondo=e=>{let cap=[];for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.backgroundImage!=='none'||+s.opacity<1)return null;if(/color\\(|color-mix/.test(s.backgroundColor))return null;const c=num(s.backgroundColor),a=c[3]===undefined?1:c[3];if(a>0){cap.push([c.slice(0,3),a]);if(a===1)break}}if(!cap.length||cap[cap.length-1][1]<1)return null;let r=cap.pop()[0];while(cap.length){const [c,a]=cap.pop();r=r.map((v,i)=>v*(1-a)+c[i]*a)}return r};
  window.__aud=(id,min)=>{const o=document.getElementById(id),out=[],W=document.createTreeWalker(o,NodeFilter.SHOW_TEXT),vis=new Set();while(W.nextNode()){const e=W.currentNode.parentElement;if(!W.currentNode.textContent.trim()||vis.has(e))continue;vis.add(e);const r=e.getBoundingClientRect();if(!r.width||!r.height||e.closest('svg,button:disabled,option,.pitch,.off'))continue;const s=getComputedStyle(e),z=parseFloat(s.fontSize);if(z<min)out.push('letra '+z+' '+e.textContent.trim().slice(0,24));const b=fondo(e);if(!b)continue;const c=num(s.color),k=con(c.slice(0,3),b);if(k<(z>=18?3:4.5)-.05)out.push(k.toFixed(1)+' '+e.textContent.trim().slice(0,24))}
    if(o.scrollWidth>o.clientWidth+1)out.push('se sale '+(o.scrollWidth-o.clientWidth));o.querySelectorAll('button').forEach(b=>{const r=b.getBoundingClientRect();if(r.width&&r.height<37.5&&!b.closest('.pitch'))out.push('botón de '+r.height.toFixed(0)+': '+b.textContent.trim().slice(0,20))});return [...new Set(out)].slice(0,7)}; })()`;
(async () => {
  const b = await chromium.launch(), err = [], mira = {}, R = {};
  const uno = async (n, w, h, luz) => {
    const s = await arrancar(0, RAIZ); s.reloj.mas = ((39 - new Date().getUTCHours()) % 24) * 36e5;   // siempre a la tarde: a medianoche la primera fecha cae un día después
    const c = await b.newContext({ viewport: { width: w, height: h }, locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires' }), p = await c.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => err.push(n + ' ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(l => localStorage.setItem('dt_luz', l), luz); await p.goto(s.url + '/director-tecnico.html', { waitUntil: 'domcontentloaded' }); await p.evaluate(AUD);
    const ve = async (t, id) => { await p.waitForTimeout(60); const r = await p.evaluate(([i, m]) => __aud(i, m), [id || 'drOv', id === 'loOv' ? 13 : 12.5]); if (r.length) mira[n + ' ' + t] = r; if (FOTOS) await p.screenshot({ path: `${FOTOS}/${n}-${t}.png` }); };
    const listo = () => p.waitForFunction(() => window._LO && !_LO.carga);

    // ── el online ──
    const kit0 = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--kit1'));
    await p.evaluate(() => loAbrir()); await p.waitForSelector('#loNom'); await p.fill('#loNom', 'Ana ' + n.replace(/\W/g, '')); await p.click('.lo-b.pri'); await p.waitForFunction(() => _LO.cta); await listo(); await ve('inicio', 'loOv');
    for (const v of ['ligas', 'mini', 'packs', 'cuenta', 'ayuda']) { await p.evaluate(v => loIr(v), v); await ve('online ' + v, 'loOv'); }
    if (n === 'pc día') R.mini = await p.evaluate(() => { loIr('mini'); return [...document.querySelectorAll('.lo-m .lo-f b')].map(e => e.textContent); });
    const yo = await p.evaluate(() => JSON.parse(localStorage.getItem('dt_online'))), K = await p.evaluate(() => _LO.cat.clubes.filter(c => !c.pack).map(c => c.k)), A = async (op, o) => (await s.atender({ op, ...o }, null))[1];
    const L = await A('crear', { nom: 'Los martes', pub: false, tipo: 'parejo', n: 8, vueltas: 1, hora: 75, k: K[0], ...yo }), id = L.liga.id; for (let i = 0; i < 4; i++) { const o = await A('cuenta', { nom: 'Amigo ' + i }); await A('entrar', { liga: id, k: K[20 + i], id: o.cuenta.id, clave: o.clave }); }
    await p.evaluate(i => loVer(i), id); await p.waitForFunction(() => _LO.L); await listo(); await ve('sala', 'loOv');
    await A('empezar', { liga: id, ...yo }); s.reloj.mas += 2 * 864e5; await p.evaluate(i => loVer(i), id); await p.waitForFunction(() => _LO.L.est === 'jugando' && _LO.L.fe > 1); await listo();
    for (const t of ['fecha', 'nov', 'plantel', 'equipo', 'mercado', 'ofertas', 'sala', 'ayuda', 'tabla', 'fix', 'gol']) { await p.evaluate(t => loTab(t), t); await ve('liga ' + t, 'loOv'); }
    if (n === 'pc día') {
      R.sec = await p.evaluate(() => [...document.querySelectorAll('.lo-nav button')].map(e => e.textContent)); R.juego = await p.evaluate(() => [...document.querySelectorAll('#fnav .fs')].map(e => e.firstChild.textContent));
      R.color = await p.evaluate(() => [getComputedStyle(document.querySelector('.lo-cab')).backgroundColor, _hex149(_colores149('Boca Juniors').c1)]);
      R.orden = await p.evaluate(() => { loTab('plantel'); loOrd('v'); const v = [...document.querySelectorAll('.lo-pl .plc-val')].map(e => parseFloat(e.textContent.replace('€', '').replace(',', '.'))); return v.length > 15 && v.every((x, i) => !i || x <= v[i - 1]); });
      R.reloj = await p.evaluate(() => { loTab('fecha'); return [...document.querySelectorAll('.loCd')].map(e => e.textContent); });
    }
    if (n === 'cel día') R.barra = await p.evaluate(() => { const r = document.querySelector('.lo-nav').getBoundingClientRect(); return Math.round(r.bottom) === innerHeight && r.height < 70; });
    // un minijuego se abre encima y al cerrarlo se vuelve al online
    await p.evaluate(() => { loInicio(); miniIr('draft'); }); await p.waitForSelector('#drOv .dr-panel'); R[n] = await p.evaluate(() => { draftCerrar(); return getComputedStyle(document.getElementById('loOv')).display === 'block' && getComputedStyle(document.getElementById('drOv')).display === 'none'; });
    await listo(); await p.evaluate(() => loCerrar()); R['kit ' + n] = await p.evaluate(k => getComputedStyle(document.documentElement).getPropertyValue('--kit1') === k, kit0);

    // ── los minijuegos ──
    await p.evaluate(() => miniIr('draft')); await p.waitForSelector('.dr-solapas'); await ve('draft'); R['sol ' + n] = await p.evaluate(() => document.querySelectorAll('.dr-solapas button').length);
    for (const k of ['tema', 'amigo', 'duelo']) { await p.evaluate(k => miniIr(k), k); await p.waitForTimeout(80); await ve(k); }
    await p.evaluate(() => { duNuevo('Ana', 'Beto', 5); drRender(); }); await ve('duelo dibujo'); await p.evaluate(() => { duForma(DU.formOf[0]); }); await ve('duelo capitán'); await p.evaluate(() => { DU = null; duGuardar(); _drVista = ''; DR = null; drNuevo(7); drRender(); }); await ve('draft dibujo');
    await p.evaluate(() => drElegirForma(DR.formOf[0])); await ve('draft capitán'); await p.evaluate(() => { document.querySelector('#drOv .dr-fj').click(); }); await ve('draft once');
    await p.evaluate(() => { const i = DR.xi.findIndex(x => x == null); drTocar(i); }); await p.waitForTimeout(60); await ve('draft opciones', 'drOfer');
    await p.evaluate(() => { drCerrarOfer(); for (let i = 0; i < 11; i++) if (DR.xi[i] == null) drElegirCarta(i, drOfertas(DR, i)[0]); drRender(); }); await ve('draft armado'); await p.evaluate(() => { const b = [...document.querySelectorAll('#drOv .dr-btn')][0]; if (b) b.click(); }); await ve('draft copa'); await p.evaluate(() => { const b = [...document.querySelectorAll('#drOv .dr-btn')][0]; if (b) b.click(); }); await ve('draft jugado');
    await p.evaluate(() => { DR = null; drGuardar(); miniIr('mundial'); }); await ve('mundial', 'mdOv'); await p.evaluate(() => mdEmpezar(2026)); await p.waitForFunction(() => MD && MD.eq); await p.waitForSelector('.md-pais'); await ve('mundial países', 'mdOv'); await p.evaluate(() => { mdElegir(0); }); await ve('mundial equipo', 'mdOv'); await p.evaluate(() => mdHastaElFinal()); await ve('mundial final', 'mdOv');
    await c.close(); await s.cerrar();
  };
  await Promise.all([['pc día', 1280, 800, 'dia'], ['pc noche', 1280, 800, 'noche'], ['cel día', 390, 800, 'dia'], ['cel noche', 320, 640, 'noche']].map(a => uno(...a).catch(e => { mira[a[0] + ' SE CORTÓ'] = e.message.slice(0, 300); })));
  console.log('═══ EL ONLINE ═══');
  chk('las mismas cinco secciones que la partida', R.sec && R.sec.join() === R.juego.join(), [R.sec, R.juego]);
  chk('la cabecera lleva los colores de tu club', R.color && R.color[0].match(/\d+/g).map(Number).map(v => v.toString(16).padStart(2, '0')).join('') === R.color[1].slice(1), R.color);
  chk('y al cerrar vuelven los que estaban', ['pc día', 'pc noche', 'cel día', 'cel noche'].every(n => R['kit ' + n]));
  chk('en el celular las secciones van abajo', R.barra === true);
  chk('el plantel es una planilla que se ordena', R.orden === true); chk('la cuenta regresiva está en la cabecera y en la tapa', R.reloj && R.reloj.length === 2 && R.reloj.every(t => /\d/.test(t)), R.reloj);
  chk('los nueve minijuegos están en el menú online', R.mini && R.mini.length === 9, R.mini); chk('se abren encima y al cerrar volvés al online', ['pc día', 'pc noche', 'cel día', 'cel noche'].every(n => R[n]));
  chk('entre los minijuegos se pasa con las solapas', R['sol pc día'] === 7);
  console.log('═══ SE LEE Y SE PUEDE TOCAR ═══'); chk('compu y celular (390 y 320), de día y de noche, 34 pantallas cada uno', !Object.keys(mira).length, mira); chk('sin errores de página', !err.length, err.slice(0, 4));
  await b.close(); console.log(`\n${ok} ✓ · ${mal} ✗`); process.exit(mal ? 1 : 0);
})().catch(e => { console.log('  ✗ se cortó: ' + e.message.slice(0, 400)); process.exit(1); });
