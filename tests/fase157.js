// Fase 157: la cancha se escucha (hinchada que reacciona, cantitos, relator) y el
// Director Deportivo que ya no vacía la caja en obras.
//   export NODE_PATH=/opt/node22/lib/node_modules; node tests/fase157.js
// El sonido se graba con un OfflineAudioContext y se MIDE: acá nadie lo escucha.
const path = require('path'); const { chromium } = require('playwright');
const FILE = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, mal = 0; const T = (n, c, x) => { c ? ok++ : mal++; console.log((c ? '✅ ' : '❌ ') + n + (x !== undefined ? '  → ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); };
const VOCES = lista => `window.__dicho=[]; const V=${JSON.stringify(lista)}; Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speaking:false,pending:false,getVoices:()=>V,speak(u){ this.speaking=true; this._u=u; window.__dicho.push(u.text); },cancel(){ this.speaking=false; const u=this._u; this._u=null; if(u&&u.onend) u.onend(); }}}); window.SpeechSynthesisUtterance=function(t){ this.text=t; };`;
async function pagina(b, vp, voces) {
  const pg = await b.newPage({ viewport: vp || { width: 1280, height: 720 } }); pg.err = []; pg.red = [];
  pg.on('pageerror', e => pg.err.push(e.message)); pg.on('request', r => { if (/^https?:/.test(r.url())) pg.red.push(r.url()); });
  if (voces) await pg.addInitScript(VOCES(voces)); await pg.goto(FILE, { waitUntil: 'domcontentloaded' });
  await pg.evaluate(() => { localStorage.setItem('dt_fm3d', '0'); startGame('boca'); autoFill(); preseasonSaltear(); const m = G.calendar.find(x => !x.played && x.home === G.teamName && /Liga/.test(x.comp)); G.calendar.forEach(x => { if (x !== m && x.week <= m.week) x.played = true; }); G.week = m.week; G.day = 7; });
  return pg;
}
const partido = async (pg, mira) => { await pg.evaluate(w => startFullMatch(w), mira); await pg.waitForFunction(() => typeof FM !== 'undefined' && FM && FM.my && FM.my.length, null, { polling: 100 }); };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  // ── A · los sonidos y la mesa, grabados ──
  const A = (async () => {
    const pg = await pagina(b); const r = await pg.evaluate(async () => {
      const o = {}; let az = 0; const mr = Math.random; Math.random = () => { az++; return mr(); };
      o.buf = ['murm', 'golpe', 'rugido', 'uuh', 'palmas', 'canto0', 'canto1', 'canto2', 'pitos', 'red', 'ole', 'lluvia'].map(n => { const B = fm157Buf(n); return [n, B.every(x => x.every(isFinite)), Math.max(...B.map(x => x.reduce((a, v) => Math.max(a, Math.abs(v)), 0)))]; });
      // la nota más larga de cada cantito se escucha: energía ahí contra un cuarto de tono al costado… en semitonos vecinos
      const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / 22050; let c = 0, s = 0; for (let i = 0; i < n; i++) { c += x[i0 + i] * Math.cos(w * i); s += x[i0 + i] * Math.sin(w * i); } return c * c + s * s; };
      o.nota = CANTOS157.map((C, k) => { const x = fm157Buf('canto' + k)[0], bt = 60 / C.bpm; let t = 0, best = null; C.n.forEach(q => { if (!best || q[1] > best.d) best = { d: q[1], t, m: q[0] }; t += q[1]; }); const hz = m => 440 * Math.pow(2, (m - 69) / 12), i0 = Math.floor((best.t + 0.25) * bt * 22050), n = Math.floor(best.d * 0.6 * bt * 22050); const ban = m => { let e = 0; for (let j = -4; j <= 4; j++) e += gz(x, i0, n, 2 * hz(m) * (1 + j * 0.005)); return e; }; return { tiempos: t, k: +(ban(best.m) / Math.max(ban(best.m + 2.5), ban(best.m - 2.5))).toFixed(1) }; });
      // una escena de mentira: 6 s tranquilos, 4 s de peligro, gol
      const escena = async (local, quien) => {
        const SEG = 16, ac = new OfflineAudioContext(2, 22050 * SEG, 22050); FM = { phase: 'play', half: 1, minute: 10, myG: 0, oppG: 0, VW: 2960, VH: 1600, leftGL: 92, rightGL: 2868, myAttRight: true, possSide: quien, stat: { my: {}, opp: {} }, my: [], opp: [], ball: { x: 1480, y: 800, vx: 0, vy: 0 }, oppName: 'Lanús', pending: { m: { home: local ? G.teamName : 'Lanús', away: local ? 'Lanús' : G.teamName, comp: 'Liga' } } };
        const p = { name: 'Perez', x: 1480, y: 800 }; FM[quien].push(p); FM._fmScorer = p; fmSndInit({ ac, ya: true }); _S157.cProx = 1e9;
        for (let i = 1; i < SEG * 8; i++) ac.suspend(i / 8).then(() => { const t = i / 8; if (t > 6 && t < 10) FM.ball.x = quien === 'my' ? 2650 : 300; if (t >= 10) { FM.phase = 'goal_' + quien; if (t < 10.2) FM[quien === 'my' ? 'myG' : 'oppG'] = 1; } fm157Paso(); ac.resume(); });
        const L = (await ac.startRendering()).getChannelData(0), rms = (a, z) => { let s = 0; for (let i = a * 22050; i < z * 22050; i++) s += L[i] * L[i]; return +Math.sqrt(s / ((z - a) * 22050)).toFixed(4); }; let pk = 0; for (const v of L) pk = Math.max(pk, Math.abs(v)); fm157Cierra(0); FM = null; return { calma: rms(3, 6), peligro: rms(8, 10), gol: rms(11, 14), pk: +pk.toFixed(2) };
      };
      o.casa = await escena(true, 'my'); o.contra = await escena(true, 'opp'); o.visita = await escena(false, 'my'); o.az = az; Math.random = mr; return o;
    });
    T('los doce sonidos salen enteros y sin recortar', r.buf.every(x => x[1] && x[2] > 0.1 && x[2] < 1), r.buf.map(x => x[0] + ' ' + x[2].toFixed(2)).join(' · '));
    T('los cantitos duran 16 tiempos y se oye la melodía', r.nota.every(n => n.tiempos === 16 && n.k > 3), r.nota);
    T('con peligro del local la cancha sube', r.casa.peligro > r.casa.calma * 1.5, r.casa);
    T('el gol del local es lo más fuerte', r.casa.gol > r.casa.peligro * 1.3 && r.casa.gol > r.casa.calma * 3, r.casa);
    T('el gol del rival la enfría', r.contra.gol < r.casa.gol * 0.45, r.contra);
    T('de visitante, tu gol no lo festejan', r.visita.gol < r.casa.gol * 0.45, r.visita);
    T('no satura', [r.casa, r.contra, r.visita].every(x => x.pk < 1), [r.casa.pk, r.contra.pk, r.visita.pk]);
    T('no gasta el azar del partido', r.az === 0, r.az); T('sin errores ni pedidos a la red', !pg.err.length && !pg.red.length, pg.err.concat(pg.red)); await pg.close();
  })();
  // ── B · el partido de verdad: hilo aparte, relator y panel ──
  const B = (async () => {
    const pg = await pagina(b, null, [{ lang: 'es-ES', localService: true, name: 'España' }, { lang: 'es-AR', localService: false, name: 'por internet' }, { lang: 'es-MX', localService: true, name: 'México' }, { lang: 'en-US', localService: true, name: 'inglés' }]);
    await pg.evaluate(() => { localStorage.setItem('dt_cine', '0'); window.__W = 0; const W = Worker; window.Worker = function (u) { window.__W++; return new W(u); }; });
    await partido(pg, true);
    const li = await pg.waitForFunction(() => _S157 && Object.keys(_S157.b).length >= 9, null, { polling: 100, timeout: 20000 }).then(() => 1).catch(() => 0);
    T('los sonidos se calculan en otro hilo', li && await pg.evaluate(() => window.__W >= 1 && window.__W <= 2 /* el otro es el del guardado */ && !!_S157.sh.murm && !!_S157.sh.rugido));
    T('el relator arranca apagado', await pg.evaluate(() => !fmVoz('hola', 4) && window.__dicho.length === 0));
    await pg.click('#fm-mutebtn'); await pg.waitForSelector('#fm-son');
    const chk = await pg.$$eval('#fm-son input[type=checkbox]', L => L.map(x => x.checked)); T('el 🔊 abre el panel: sonido, hinchada, pelota y relator', chk.length === 4 && chk.join() === 'true,true,true,false', chk);
    await pg.locator('#fm-son .son-f', { hasText: 'Relator' }).click(); const v = await pg.evaluate(() => ({ voz: _V157.voz && _V157.voz.name, d: window.__dicho.slice(), p: fmSon() }));
    T('habla con una voz del aparato, nunca con la de internet', v.voz === 'México' && v.d.length === 1 && v.p.r, v);
    const g = await pg.evaluate(() => { speechSynthesis.cancel(); window.__dicho.length = 0; FM.speed = 1; fm157Mira(_S157, FM, 1, 0.1); FM._fmScorer = FM.my[9]; FM.myG = 0; fm157Mira(_S157, FM, 1.05, 0.1); window.__dicho.length = 0; FM.myG++; fm157Mira(_S157, FM, 1.2, 0.1); const a = window.__dicho.slice(); fmVoz('un nombre', 0); const b = window.__dicho.length; return { a, b, n: FM.my[9].name }; });
    T('canta el gol con el autor y el marcador, y nadie lo pisa', /Gol de Boca/.test(g.a[g.a.length - 1]) && g.a[g.a.length - 1].includes(g.n) && / uno, /.test(g.a[g.a.length - 1]) && g.b === g.a.length, g);
    await pg.locator('#fm-son .son-f', { hasText: 'Hinchada' }).click(); await pg.waitForTimeout(700); T('apagar la hinchada la apaga', await pg.evaluate(() => _S157.gen.gain.value < 0.02 && _S157.fx.gain.value > 0.9), await pg.evaluate(() => [_S157.gen.gain.value, _S157.fx.gain.value]));
    await pg.evaluate(() => fmToggleMute()); await pg.waitForTimeout(500); T('silenciar corta todo', await pg.evaluate(() => _S157.mas.gain.value < 0.01 && document.getElementById('fm-mutebtn').textContent === '🔇')); await pg.evaluate(() => fmToggleMute());
    await pg.evaluate(() => { fmSonPanel(); FM.minute = 90; }); const fin = await pg.waitForFunction(() => !FM, null, { polling: 100, timeout: 15000 }).then(() => 1).catch(() => 0);
    T('al terminar relata el final', fin && await pg.evaluate(() => window.__dicho.some(t => /Final del partido/.test(t))), await pg.evaluate(() => window.__dicho.slice(-1)));
    const c = await pg.waitForFunction(() => !_S157 && !FMS.ac, null, { polling: 200, timeout: 12000 }).then(() => 1).catch(() => 0); T('y después el audio se suelta', !!c);
    T('nada del sonido va a la partida', await pg.evaluate(() => { const s = JSON.stringify(G); return !/dt_snd|_S157/.test(s); })); T('sin errores ni pedidos a la red', !pg.err.length && !pg.red.length, pg.err.concat(pg.red)); await pg.close();
  })();
  // ── C · celular parado y jugadas clave ──
  const C = (async () => {
    const pg = await pagina(b, { width: 360, height: 740 }); await partido(pg, false); await pg.evaluate(() => { try { fmCloseHelp(); } catch (e) { } fmSonPanel(); }); const r = await pg.evaluate(() => { const q = document.getElementById('fm-son').getBoundingClientRect(); return { l: q.left, r: q.right, b: q.bottom, w: innerWidth, h: innerHeight, f: [...document.querySelectorAll('#fm-son .son-f')].map(x => x.getBoundingClientRect().height) }; });
    T('el panel entra en un celular y se puede tocar', r.l >= 0 && r.r <= r.w && r.b <= r.h && r.f.every(h => h >= 36), r); await pg.evaluate(() => { fmClean(); document.getElementById('fm-ov').remove(); }); await pg.waitForTimeout(300);
    const j = await pg.evaluate(async () => { G.day = 7; playMatch(); const a = !!_S157; for (let i = 0; i < 60 && !_S157.b.rugido; i++) await new Promise(r => setTimeout(r, 100)); fm157Jugada('goal'); const g = _S157.b0; fm157Jugada('def_goal'); return { a, g, c: _S157.b0, lm: !!LM }; });
    T('las jugadas clave también suenan', j.a && j.g > 1 && j.c < 0.2, j); T('sin errores', !pg.err.length, pg.err); await pg.close();
  })();
  // ── D · las obras que recomienda el Director Deportivo ──
  const D = (async () => {
    const pg = await pagina(b); const r = await pg.evaluate(() => {
      const o = {}, dir = dirDeportivo(), ob = () => (G.boardApprovals || []).filter(a => a.k === 'obra'), W = window.isTransferWindowOpen; const prueba = (caja, sem, abierta) => { G.boardApprovals = []; G.budget = caja; G.week = sem; window.isTransferWindowOpen = () => !!abierta; juntaObras(dir); return ob()[0]; };
      const w26 = G.squad.reduce((a, p) => a + p.wage, 0) / 1000 * 26; o.w26 = w26;
      o.rico = prueba(300, 12); o.seguida = prueba(300, 16); G._obraRec = 0; o.pobre = prueba(w26 + 1, 12); G._obraRec = 0; o.abierto = prueba(300, 12, true); G._obraRec = 0; o.despues = prueba(300, 23); window.isTransferWindowOpen = W; G._obraRec = undefined; o.viejo = !!prueba(300, 12); window.isTransferWindowOpen = W; return o;
    });
    T('con plata de sobra propone una que no pasa el 25% de la caja', r.rico && r.rico.cost <= 75, r.rico && [r.rico.nombre, r.rico.cost, r.rico.detalle]); T('no vuelve a proponer al mes', !r.seguida); T('sin medio año de sueldos guardado, no propone', !r.pobre, r.w26); T('con el libro de pases abierto, tampoco', !r.abierto); T('a las diez semanas sí, y un guardado viejo también', !!r.despues && r.viejo); T('sin errores', !pg.err.length, pg.err); await pg.close();
  })();
  // ── E · los avisos y los números ──
  const E = (async () => {
    const pg = await pagina(b); const r = await pg.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; document.querySelectorAll('.flash').forEach(x => x.remove()); flash('uno', 'win'); flash('dos', 'loss'); flash('dos', 'loss'); flash('⚖️ 🔪 Operar', 'draw'); const q = [...document.querySelectorAll('.flash')].map(x => ({ t: x.textContent, r: x.getBoundingClientRect() })); let pisa = 0; q.forEach((a, i) => q.slice(i + 1).forEach(c => { if (a.r.bottom > c.r.top + 1 && c.r.bottom > a.r.top + 1) pisa++; })); return { n: q.map(x => x.t), pisa }; });
    T('los avisos no se tapan ni se repiten, y llevan un solo ícono', r.n.length === 3 && r.pisa === 0 && r.n[2].trim() === '🔪 Operar', r);
    await partido(pg, true); const z = await pg.evaluate(() => { flash('en el partido', 'draw'); return +getComputedStyle(document.getElementById('flashes')).zIndex > +getComputedStyle(document.getElementById('fm-ov')).zIndex; }); T('durante el partido se ven', z);
    T('sin errores', !pg.err.length, pg.err); await pg.close();
  })();
  await Promise.all([A, B, C, D, E]); await b.close(); console.log(`\n${ok} bien · ${mal} mal`); process.exit(mal ? 1 : 0);
})();
