// Fase 145: cada uno con su lugar · la barrida se termina · el lateral y el
// saque de arco con su ritual · la cámara parada encuadra la cancha.
const path = require('path'), { chromium } = require('playwright');
let mal = 0; const chk = (n, ok, d) => { console.log((ok ? '✅ ' : '❌ ') + n + (d !== undefined ? '  — ' + d : '')); if (!ok) mal++; };
const FILE = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
const ARMAR = `(function(sem,ver){ const rng=s=>{let a=s>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  if(!window._listo){ window._listo=1; Math.random=rng(99); document.getElementById('teamSelect').style.display='none'; startGame('boca'); autoFill(); preseasonSaltear(); closeMod(); const oi=window.fmInit; window.fmInit=function(){ Math.random=rng(window._sem); return oi.apply(this,arguments); }; }
  try{ let d; while((d=dilemaBloqueante())) dilemaResolver(d.id,0); }catch(e){}
  G.calendar.forEach(x=>{ if(x.friendly||/Amistoso/.test(x.comp||'')) x.played=true; }); const nx=G.calendar.find(x=>!x.played); G.week=nx.week; G.day=7; window._sem=sem;
  const raf=window.requestAnimationFrame; let arm=0; window.requestAnimationFrame=cb=>{ if(!arm){ arm=1; cb(performance.now()); arm=0; } return 0; }; startFullMatch(ver!==false); window.requestAnimationFrame=raf; window.matchWeather='soleado'; if(ver===false){ fmCloseHelp(); cancelAnimationFrame(FM.raf); if(FM.phase==='help')FM.phase='kickoff'; } return nx; })`;
(async () => {
  const b = await chromium.launch(), errs = [];
  const abrir = async (vp) => { const p = await b.newPage(vp ? { viewport: vp } : {}); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } }); await p.goto(FILE); await p.evaluate(A => { window.armar = (0, eval)(A); }, ARMAR); return p; };
  // ── amontonamiento: los mismos partidos con y sin ──
  const pila = async sem => { const p = await abrir(); const r = await p.evaluate(sem => { const out = {}; for (const on of [false, true]) { FM145.on = on; let T = 0, dos = 0, ep = 0, acost = 0, goles = 0, tel = 0; for (let m = 0; m < 2; m++) { const nx = armar(sem * 100 + m), f = FM; let t = 0, rac = 0; const sl = new Map();
      while (FM === f && f.phase !== 'done' && t < 60000) { const bx = f.ball.x, by = f.ball.y; fmTick(1); t++; for (const p of f.my.concat(f.opp)) { const n = p._slideT > 0 ? (sl.get(p) || 0) + 1 : 0; sl.set(p, n); if (n > 40) acost++; } if (f.phase === 'restart' && Math.hypot(f.ball.x - bx, f.ball.y - by) > 45) tel++; if (f.phase !== 'play') { rac = 0; continue; } T++;
        const c = [...f.my.map(p => [p, 0]), ...f.opp.map(p => [p, 1])].filter(z => !z[0].isGK && !z[0]._sentOff), ad = c.map(() => []); let d2 = 0; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const d = Math.hypot((c[i][0].x - c[j][0].x) / 26.4, (c[i][0].y - c[j][0].y) / 23.5); if (d < 1.7) { ad[i].push(j); ad[j].push(i); } if (d < 1.5 && c[i][1] === c[j][1]) d2 = 1; } dos += d2;
        let mx = 0; const vi = new Set(); for (let i = 0; i < c.length; i++) { if (vi.has(i)) continue; const st = [i]; let n = 0; vi.add(i); while (st.length) { const q = st.pop(); n++; for (const j of ad[q]) if (!vi.has(j)) { vi.add(j); st.push(j); } } mx = Math.max(mx, n); } if (mx >= 4) { if (++rac === 30) ep++; } else rac = 0; }
      goles += f.myG + f.oppG; try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0'; } G.calendar.forEach(x => { }); out[on] = { dos: dos / T * 100, ep, acost, goles, tel }; } FM145.on = true; return out; }, sem); await p.close(); return r; };
  const rit = async () => { const p = await abrir(); const r = await p.evaluate(() => { const o = {}; armar(5); const f = FM; const corre = (fn, n) => { let i = 0; while (i++ < n && !fn()) fmTick(1); return i; }; corre(() => 0, 300);
      // la barrida se descuenta
      const q = f.my[3]; q._slideT = 26; corre(() => 0, 40); o.slide = q._slideT;
      // el lateral
      f.phase = 'play'; f.poss = null; fmSetRestart('throw', 'my', f.VW * 0.6, 8, 'LATERAL'); const L = f.restart, an = []; let saltoL = 0; let lx = f.ball.x, ly = f.ball.y;
      const n1 = corre(() => { const d = Math.hypot(f.ball.x - lx, f.ball.y - ly); lx = f.ball.x; ly = f.ball.y; if (f.phase === 'restart') { saltoL = Math.max(saltoL, d); const a = L._taker && fmAnim106(L._taker, f); if (a && an[an.length - 1] !== a.k) an.push(a.k); } return f.phase === 'play'; }, 700);
      o.lat = { an, n: n1, desde: L._ag, dista: Math.hypot(f.ball.x - L.x, f.ball.y - L.y), mira: !!L._mira, toq: 0 }; const T = L._mira; corre(() => 0, 1); o.latRec = T && T._recvTick ? f.ticks - T._recvTick : null;
      let mio = 0; corre(() => { if (f.poss && f.my.indexOf(f.poss) >= 0 && f.poss !== L._taker) mio = 1; return mio || f.phase !== 'play'; }, 200); o.latMio = mio;
      // el saque de arco, con la orden de cada lado y sin orden
      const saque = (ord) => { f.phase = 'play'; f.restart = null; f._gkHold = null; f.poss = null; f.ord = ord; const eq = 'my', ow = f.myAttRight ? f.leftGL : f.rightGL; f.ball.x = ow; f.ball.y = f.VH * 0.4; f.ball.vx = f.ball.vy = f.ball.air = 0; fmSetRestart('goalkick', eq, ow + (f.myAttRight ? 100 : -100), f.VH / 2, 'SAQUE DE ARCO'); const R = f.restart, et = [], an = [], gk = f.my.find(p => p.isGK); let sal = 0, gx = gk.x, gy = gk.y;
        const n = corre(() => { sal = Math.max(sal, Math.hypot(gk.x - gx, gk.y - gy)); gx = gk.x; gy = gk.y; if (et[et.length - 1] !== R._gs && R._gs !== undefined) et.push(R._gs); const a = fmAnim106(gk, f); if (a && f.phase === 'restart' && an[an.length - 1] !== a.k) an.push(a.k); return f.phase === 'play'; }, 900); const air = f.ball.air; let div = 0; corre(() => { if (gk._diveT > 0) div = 1; return 0; }, 14); return { et, an, n, largo: R._largo, air, sal, div, v: Math.hypot(f.ball.vx, f.ball.vy) }; };
      const base = f.ord; o.sL = saque(Object.assign({}, ordArmar({}) || {}, { arq: -1 })); corre(() => 0, 200); o.sC = saque(Object.assign({}, ordArmar({}) || {}, { arq: 1 })); f.ord = base; corre(() => 0, 200);
      // sin orden: el director al juego corto sale corto más seguido que el directo
      const elige = dir => { let c = 0; const pr = f.myProfEff || f.myProf, d0 = pr.direct; pr.direct = dir; f.ord = null; const gk = f.my.find(p => p.isGK), ow = f.myAttRight ? f.leftGL : f.rightGL, s = f.myAttRight ? 1 : -1; f.my.forEach((p, i) => { if (!p.isGK) { p.x = ow + s * (300 + i * 60); p.y = 120 + i * 130; } }); f.opp.forEach((p, i) => { p.x = ow + s * 1900; p.y = 100 + i * 130; }); for (let i = 0; i < 300; i++) { const r = { team: 'my', x: ow + s * 135, y: f.VH / 2 }; if (fm145Elige(f, r, gk, ow, s, 200, false, 0) === 'corto') c++; } pr.direct = d0; return c / 3; };
      o.pC = elige(0.1); o.pL = elige(0.9);
      f.opp.forEach((p, i) => { const m = f.my.filter(z => !z.isGK)[i % 10]; p.x = m.x; p.y = m.y; }); { const r = { team: 'my', x: (f.myAttRight ? f.leftGL + 135 : f.rightGL - 135), y: f.VH / 2 }; o.tapados = fm145Elige(f, r, f.my.find(p => p.isGK), f.myAttRight ? f.leftGL : f.rightGL, f.myAttRight ? 1 : -1, 200, false, 0); }
      // la pelota en las manos
      f.phase = 'play'; f.restart = null; const gk = f.my.find(p => p.isGK), s = f.myAttRight ? 1 : -1; gk._desT = 0; gk._dvT0 = 0; f._gkPass = null; f._gkHold = { gk, until: f.ticks + 160, t0: f.ticks, pausa: 34 }; f.ball.x = gk.x + s * 15; f.ball.y = gk.y; f.ball.vx = f.ball.vy = f.ball.air = 0; const riv = f.opp.filter(p => !p.isGK).slice(0, 2); riv.forEach((p, i) => { p.x = gk.x + s * (90 + i * 40); p.y = gk.y + 60 - i * 120; p.vx = p.vy = 0; }); const d0 = riv[0].x; o.tiene = corre(() => !f._gkHold, 260); o.atras = (riv[0].x - d0) * s;
      return o; }); await p.close(); return r; };
  const humano = async () => { const p = await abrir(); const r = await p.evaluate(() => { armar(8, false); const f = FM, o = {}; let i = 0; while (i++ < 200) fmTick(1); f.phase = 'play'; f.my.forEach((q, j) => { if (!q.isGK) { q.x = f.VW * 0.6 - 420 + j * 60; q.y = 90 + (j % 4) * 110; } }); /* cerca: si no, el que saca puede tardar 6 s en llegar */ fmSetRestart('throw', 'my', f.VW * 0.6, 8, 'LATERAL'); const L = f.restart; o.pronto = null; i = 0; while (i++ < 700 && f.phase !== 'play') { f.keys.x = i % 12 < 6 ? 1 : 0; fmTick(1); } o.n = i; o.ag = L._ag; o.d = L._agD; return o; }); await p.close(); return r; };
  const cel = async () => { const p = await b.newPage({ viewport: { width: 390, height: 800 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '1'); localStorage.setItem('dt_cine', '1'); } catch (e) { } }); await p.goto(FILE); await p.evaluate(A => { window.armar = (0, eval)(A); armar(3); }, ARMAR);
    await p.waitForFunction(() => typeof _FM3 !== 'undefined' && _FM3.on, null, { timeout: 60000 });
    const r = await p.evaluate(() => { const f = FM, o = {}; fm143IntroFin(); cancelAnimationFrame(f.raf); window.requestAnimationFrame = () => 0; let n = 0, reloj = 1e6; performance.now = () => (reloj += 60); f.phase = 'play'; _FM3.R.render = () => { };
      const pant = (x, z) => { const v = new THREE.Vector3(x, 0, z).project(_FM3.cam); return +((1 - v.y) / 2 * 100).toFixed(1); }; o.cam = {};
      for (const m of ['tv', 'dls']) for (const u of [0.02, 0.5, 0.97]) { const d = f.myAttRight ? 1 : -1; f.ball.x = f.leftGL + (d > 0 ? u : 1 - u) * (f.rightGL - f.leftGL); f.ball.y = f.VH / 2; f.ball.vx = f.ball.vy = 0; _FM3.modo = m; _FM3.th145 = undefined; for (let i = 0; i < 90; i++) fm3DFrame(); _FM3.cam.updateMatrixWorld(); const L = _FM3.E.L / 2, bw = _FM3.J.toW(f.ball); o.cam[m + u] = { linea: pant(d * L, 0), pelota: pant(bw[0], bw[1]) }; }
      o.btn = [...document.querySelectorAll('#fm-ov .fm-btns button')].map(e => { const w = document.createRange(); w.selectNodeContents(e); return Math.round(w.getBoundingClientRect().width - e.getBoundingClientRect().width); });
      const mr = Math.random; Math.random = function () { n++; return mr(); };
      f.ball.y = 6; fmSetRestart('throw', 'my', f.VW * 0.6, 8, 'L'); const vis = new Set(), man = []; for (let i = 0; i < 500 && f.phase === 'restart'; i++) { Math.random = mr; fmTick(1); Math.random = function () { n++; return mr(); }; if (i % 6 === 0) { fm3DFrame(); vis.add(_FM3.cine && _FM3.cine.k); if (_FM3.J._mano) man.push(_FM3.J.pel.position.y); } } o.cine = [...vis]; o.alto = Math.max(...man);
      const ow = f.myAttRight ? f.leftGL : f.rightGL; f.phase = 'play'; f.ball.x = ow; fmSetRestart('goalkick', 'my', ow + (f.myAttRight ? 100 : -100), f.VH / 2, 'S'); const v2 = new Set(); let mano = 0; for (let i = 0; i < 700 && f.phase === 'restart'; i++) { Math.random = mr; fmTick(1); Math.random = function () { n++; return mr(); }; if (i % 6 === 0) { fm3DFrame(); v2.add(_FM3.cine && _FM3.cine.k); if (_FM3.J._mano) mano++; } } o.cine2 = [...v2]; o.mano = mano; o.azar = n; Math.random = mr; return o; }); await p.close(); return r; };
  const [A, B, C, R, H, V] = await Promise.all([pila(1), pila(7), pila(3), rit(), humano(), cel()]);
  const S = (k, on) => [A, B, C].reduce((a, x) => a + x[on][k], 0);
  console.log('\n— Cada uno con su lugar (6 partidos con y sin) —');
  chk('dos compañeros pegados: baja a menos de un tercio', S('dos', true) < S('dos', false) / 3, (S('dos', false) / 3).toFixed(1) + '% → ' + (S('dos', true) / 3).toFixed(1) + '% del tiempo');
  // ⚠️ Pedía "la mitad que sin": desde la Fase 146 sin esto ya hay la mitad de montones
  chk('montones de 4 o más (medio segundo): pocos, y menos que sin', S('ep', true) <= S('ep', false) && S('ep', true) / 6 <= 3.6, (S('ep', false) / 6).toFixed(1) + ' → ' + (S('ep', true) / 6).toFixed(1) + ' por partido');
  // ⚠️ Seis partidos dan 0,8 a 2,8 con el mismo código. La vara fina es tools/arnes11.js con
  // 32 (Fase 153: 1,81 y 2,31 contra 1,75 y 2,19 de antes); acá sólo que no se rompió.
  chk('los goles siguen en rango', S('goles', true) / 6 >= 0.5 && S('goles', true) / 6 <= 4.8, (S('goles', true) / 6).toFixed(2) + ' por partido');
  console.log('\n— La barrida —');
  chk('nadie corre acostado: ninguna barrida dura más de 40 ticks', S('acost', true) === 0 && S('acost', false) === 0, S('acost', true));
  chk('la marca de barrida se descuenta sola', R.slide === 0, R.slide);
  console.log('\n— El lateral —');
  chk('la levanta, la sostiene y recién ahí saca', R.lat.an.join() === 'levanta,latEspera', R.lat.an.join(' → '));
  chk('no sale apenas se marca: llega, 32 ticks de agacharse y 34 de mirar', R.lat.n >= R.lat.desde + 32 + 34 && R.lat.n < 460, R.lat.n + ' ticks (llegó a los ' + Math.round(R.lat.desde) + ')');
  chk('va al que estaba mirando', R.lat.mira && R.latRec !== null && R.latRec <= 3, R.latRec);
  chk('jugando vos: tampoco se puede sacar antes de tenerla en las manos', H.n >= H.ag + H.d, H.n + ' ≥ ' + (H.ag + H.d));
  console.log('\n— El saque de arco —');
  chk('le llega, la levanta, la lleva, la apoya, toma distancia, mira y patea', R.sL.et.join('') === '0123456', R.sL.et.join(' '));
  chk('las poses: levanta, lleva, levanta (al revés), mira', R.sL.an.join() === 'levanta,lleva,levanta,mira', R.sL.an.join(' → '));
  chk('no se teletransporta', R.sL.sal < 4 && R.sC.sal < 4, R.sL.sal.toFixed(1) + ' px por tick');
  chk('no se tira al piso después de patear', !R.sL.div && !R.sC.div);
  chk('orden larga: la manda larga, por arriba', R.sL.largo === true && R.sL.air > 60, 'vuelo ' + Math.round(R.sL.air));
  chk('orden corta: sale jugando por abajo', R.sC.largo === false && !(R.sC.air > 5), 'vuelo ' + Math.round(R.sC.air || 0));
  chk('sin orden manda la idea del técnico: de toque sale corto más que uno directo', R.pC > R.pL + 25, Math.round(R.pC) + '% contra ' + Math.round(R.pL) + '%');
  chk('si están todos tapados, la manda larga', R.tapados === 'largo', R.tapados);
  chk('la que atrapa: la aguanta y mira antes de soltarla', R.tiene >= 46 && R.tiene <= 170, R.tiene + ' ticks (antes 16-34)');
  chk('y los rivales retroceden', R.atras > 20 /* Fase 183: arrancan más despacio */, Math.round(R.atras) + ' px para atrás');
  chk('la pelota parada no pega saltos', S('tel', true) === 0, S('tel', true));
  console.log('\n— En la pantalla —');
  const cs = Object.entries(V.cam); chk('celular parado: la línea de fondo rival queda arriba, sin comerse la pantalla', cs.every(([k, c]) => c.linea > 3 && c.linea < 24), cs.map(([k, c]) => k + ':' + c.linea + '%').join(' '));
  chk('y la pelota siempre en cuadro', cs.every(([k, c]) => c.pelota > 5 && c.pelota < 95), cs.map(([k, c]) => c.pelota + '%').join(' '));
  chk('los rótulos entran en los botones', V.btn.every(x => x <= 0), V.btn.join(' '));
  chk('la cinemática del lateral: agarrarla y sacarla', V.cine.includes('lateral') && V.cine.includes('lateral2'), V.cine.join(' '));
  chk('la pelota va en las manos, arriba de la cabeza al sacar', V.alto > 2, V.alto.toFixed(2) + ' m');
  chk('la cinemática del saque de arco, con la pelota en las manos', V.cine2.includes('saque') && V.mano > 5, V.cine2.join(' ') + ' · ' + V.mano);
  chk('dibujar no usa el azar', V.azar === 0, V.azar);
  chk('sin errores de página', !errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(mal ? '\n' + mal + ' EN ROJO' : '\nTODO EN VERDE'); process.exit(mal ? 1 : 0);
})();
