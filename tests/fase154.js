// Fase 154: un grande es un grande en cualquier año (reputación), la fecha se lee con
// cualquier camiseta y los íconos no llevan la bandera encima en Windows.
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
let v = 0, x = 0; const chk = (n, c, d) => { c ? v++ : x++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (d !== undefined ? ' — ' + d : '')); };
(async () => {
  const b = await chromium.launch(), errs = [], dir = path.join(__dirname, '..');
  const club = async (anio, liga, clubes) => { const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { try { localStorage.setItem('dt_fondo3d', '0'); } catch (e) { } });
    await p.goto('file://' + path.join(dir, 'director-tecnico.html'), { waitUntil: 'domcontentloaded' });
    const r = await p.evaluate(async ([y, lg, cl]) => { if (y) { await new Promise(r => cargarTemporada(y, r)); aplicarTemporada(y); } setLigaSel(lg);
      return cl.map(c => { startGame(Object.keys(TEAMS).find(k => TEAMS[k].name === c && (TEAMS[k].liga || 'Liga ARG') === lg)); const cr = G.market.filter(p => p.rat >= 83 && !p.freeAgent && p.club !== 'Libre'), at = () => cr.filter(p => jugadorTeAtiende(p).ok).length, o = { rep: G.rep, caja: G.budget, cr: cr.length, si: at() };
        G.rep = 60; o.vieja = at();   // una partida empezada antes, con la reputación mal medida
        const w = document.getElementById('wTop'); o.fecha = getComputedStyle(w).color === getComputedStyle(w.parentElement).color;
        const q = cr[0]; o.sueldo = negPretension(q); return o; }); }, [anio, liga, clubes]); await p.close(); return r; };
  const [A, B, C] = await Promise.all([club(2002, 'España', ['Real Madrid', 'Alavés']), club(2014, 'Premier', ['Man Utd']), club(0, 'España', ['Real Madrid', 'Alavés'])]);
  chk('Real Madrid 2002: reputación de grande (salía 72)', A[0].rep >= 82, A[0].rep);
  chk('y las figuras lo atienden', A[0].si === A[0].cr && A[0].cr > 100, A[0].si + ' de ' + A[0].cr);
  chk('también en una partida empezada antes', A[0].vieja === A[0].cr, A[0].vieja);
  chk('la caja sigue en plata de ese año', A[0].caja < 60, A[0].caja + 'M');
  chk('a un club chico le siguen diciendo que no', A[1].si === 0 && C[1].si === 0, 'Alavés 2002 rep ' + A[1].rep + ' · 2026 rep ' + C[1].rep);
  chk('Man Utd 2014 también', B[0].rep >= 82 && B[0].si === B[0].cr, B[0].rep);
  chk('en 2026 no cambió nada', C[0].rep === 90 && Math.abs(C[1].rep - 64) <= 2, C[0].rep + ' · ' + C[1].rep);
  chk('la fecha de la cabecera tiene el color de la cabecera', A[0].fecha && B[0].fecha && C[0].fecha);
  const css = fs.readFileSync(path.join(dir, 'fonts/fonts.css'), 'utf8');
  chk('los íconos salen del archivo arreglado para Windows', /IconosDT2\.woff2/.test(css) && fs.existsSync(path.join(dir, 'fonts/IconosDT2.woff2')) && !fs.existsSync(path.join(dir, 'fonts/IconosDT.woff2')));
  // ── el partido: dos bloques, y el que falla el quite queda atrás ──
  const pg = await b.newPage({ viewport: { width: 1280, height: 680 } }); pg.on('pageerror', e => errs.push(e.message)); await pg.addInitScript(() => { try { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); } catch (e) { } }); await pg.goto('file://' + path.join(dir, 'director-tecnico.html'));
  await pg.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } G.day = 7; startFullMatch(true); }); await pg.waitForTimeout(1200);
  const M = await pg.evaluate(() => { const f = FM; cancelAnimationFrame(f.raf); f.phase = 'play'; f.restart = null; window.matchWeather = 'soleado'; const s = f.myAttRight ? 1 : -1, o = {};
    const esc = on => { FM154.on = on; f._gkHold = null; f.phase = 'play'; f.restart = null; const c = f.my.find(q => !q.isGK), r = f.opp.find(q => !q.isGK); [...f.my, ...f.opp].forEach((q, i) => { q._cb = null; q._rg = null; q._desT = 0; q._fu154 = 0; q.vx = q.vy = 0; if (q !== c && q !== r && !q.isGK) { q.x = f.VW / 2 - s * 900; q.y = 100 + i * 60; } });
      const X = f.VW / 2 - s * 100, Y = 800; c.x = X; c.y = Y; c._cb = { t0: f.ticks - 10, u: f.ticks, a: s > 0 ? 0 : Math.PI }; f._due142 = c; f.ball.x = X + s * 18; f.ball.y = Y; f.ball.vx = f.ball.vy = f.ball.air = 0; f.ball.isShot = null; f._lastTouch = 'my'; r.x = X + s * 26; r.y = Y + 6; r._fu154 = f.ticks + 38; r._desT = 18;
      let suya = 0, d = 0; for (let i = 0; i < 24; i++) { fmTick(1); if (f.poss === r) suya++; d = Math.hypot(r.x - f.ball.x, r.y - f.ball.y); } return { suya, d }; };
    o.con = []; for (let i = 0; i < 12; i++) o.con.push(esc(true)); FM154.on = true;
    const E = f.my, L = (B, def) => { f._ps171 = { my: def ? 0 : 1, opp: def ? 1 : 0, myA: def ? 0 : 1, oppA: def ? 1 : 0, t: f.ticks }; /* Fase 171: el dibujo depende de quién la tiene hace rato */ const q = E.filter(p => !p.isGK).map(p => fm154Lugar(f, p, 'my', E, f.myAttRight, B, def, { line: .5, width: .5 })); const xs = q.map(z => z[0]), ys = q.map(z => z[1]); return { largo: (Math.max(...xs) - Math.min(...xs)) / 26.4, ancho: (Math.max(...ys) - Math.min(...ys)) / 23.5, cy: (Math.max(...ys) + Math.min(...ys)) / 2, atras: Math.min(...xs.map(x => Math.abs(x - (f.myAttRight ? f.leftGL : f.rightGL)))) / 26.4 }; };
    o.medio = L({ x: f.VW / 2, y: 800 }, true); o.banda = L({ x: f.VW / 2, y: 200 }, true); o.fondo = L({ x: f.myAttRight ? f.leftGL + 60 : f.rightGL - 60, y: 800 }, true);
    const w = document.getElementById('fm-watchbar').getBoundingClientRect(); o.barra = w.height; return o; });
  chk('el que falló el quite no se la queda por estar al lado', M.con.filter(z => z.suya === 0).length >= 11, M.con.map(z => z.suya).join(' '));
  chk('y queda atrás de la pelota', M.con.filter(z => z.d > 28).length >= 10 /* Fase 182: frena de a poco, no clava */, M.con.map(z => Math.round(z.d)).join(' '));
  chk('defendiendo, el equipo ocupa unos 28 por 38 metros (real 30 × 37)', Math.abs(M.medio.largo - 28) /* Fase 155: eran 32; 171: sale de los partidos reales */ < 2 && M.medio.ancho < 41 && M.medio.ancho > 30, M.medio.largo.toFixed(1) + ' × ' + M.medio.ancho.toFixed(1));
  chk('y se corre hacia el lado de la jugada', M.banda.cy < M.medio.cy - 170, Math.round(M.medio.cy - M.banda.cy) + ' px');
  chk('con la pelota en su área, la última línea no se mete en el arco', M.fondo.atras >= 4.9 /* Fase 171: es donde se para la línea en los partidos reales con la pelota en su área chica */, M.fondo.atras.toFixed(1) + ' m');
  chk('los carteles de los técnicos van en un renglón', M.barra < 50, Math.round(M.barra) + ' px'); await pg.close();
  const { medir } = require('../tools/vara-real.js'), Z = await Promise.all([[1, 'FM183.on=false'], [2, 'FM183.on=false'], [1, 'FM183.on=false;FM154.on=false'], [2, 'FM183.on=false;FM154.on=false']].map(([seed, set]) => medir(b, { n: 4, seed, set }))), pr = (k, i) => (Z[i].v[k] + Z[i + 1].v[k]) / 2;
  chk('en el partido, el equipo que defiende es más corto que antes', pr('largo defendiendo', 0) < pr('largo defendiendo', 2) - 2.5, pr('largo defendiendo', 2).toFixed(1) + ' → ' + pr('largo defendiendo', 0).toFixed(1) + ' m (real 30)');
  chk('y más angosto', pr('ancho defendiendo', 0) < pr('ancho defendiendo', 2) - 1, pr('ancho defendiendo', 2).toFixed(1) + ' → ' + pr('ancho defendiendo', 0).toFixed(1) + ' m (real 37)');
  chk('0 errores de página', !errs.length, errs[0]);
  await b.close(); console.log(x ? `❌ ${v} en verde · ${x} en rojo` : `✅ ${v} en verde · 0 en rojo`); process.exit(x ? 1 : 0);
})();
