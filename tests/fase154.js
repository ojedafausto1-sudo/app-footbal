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
  chk('en 2026 no cambió nada', C[0].rep === 90 && C[1].rep === 64, C[0].rep + ' · ' + C[1].rep);
  chk('la fecha de la cabecera tiene el color de la cabecera', A[0].fecha && B[0].fecha && C[0].fecha);
  const css = fs.readFileSync(path.join(dir, 'fonts/fonts.css'), 'utf8');
  chk('los íconos salen del archivo arreglado para Windows', /IconosDT2\.woff2/.test(css) && fs.existsSync(path.join(dir, 'fonts/IconosDT2.woff2')) && !fs.existsSync(path.join(dir, 'fonts/IconosDT.woff2')));
  chk('0 errores de página', !errs.length, errs[0]);
  await b.close(); console.log(x ? `❌ ${v} en verde · ${x} en rojo` : `✅ ${v} en verde · 0 en rojo`); process.exit(x ? 1 : 0);
})();
