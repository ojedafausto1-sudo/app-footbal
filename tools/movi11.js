// ════════════════════════════════════════════════════
// ¿SE MUEVEN COMO FUTBOLISTAS? (Fase 142)
// ════════════════════════════════════════════════════
// Juega partidos deterministas (mismas reglas que arnes11.js) y mide lo que se
// VE: cuánto caminan, trotan y esprintan los que no tienen la pelota, cuánto
// zigzaguean, cuánto la lleva cada uno, los regates, los desmarques, los mano a
// mano con el arquero y qué pasa después de cada pelota parada.
//   node tools/movi11.js [n=8] [semilla=1] [--jugar] [--file=] [--set="FM142.x=0"] [--json=] [--vs=]
//   --jugar: el modo JUGAR, con un bot en el joystick (corre, encara, toca y patea)
// Los m/s son los de la pantalla en 3D (59 ticks por segundo; 26,4 px por metro).
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), pos = args.filter(a => !a.startsWith('--')), opt = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const N = +pos[0] || 8, SEED = +pos[1] || 1, FILE = path.resolve(opt.file || path.join(__dirname, '..', 'director-tecnico.html'));
async function correr(b) {
  const pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto('file://' + FILE, { waitUntil: 'load' }); await pg.waitForTimeout(250);
  const res = await pg.evaluate(({ N, SEED, CLUB, SET, JUGAR }) => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(SEED * 7919 + 13); document.getElementById('teamSelect').style.display = 'none';
    startGame(CLUB); try { autoFill(); preseasonSaltear(); closeMod(); } catch (e) { } if (SET) (0, eval)(SET);
    let sem = 0, cur = null; const oX = window.fmX; window.fmX = function (k) { if (FM && /^(r_|tl_d|pen_|ck_|tl_c)/.test(k)) FM._ultR = k; return oX.apply(this, arguments); }; const oInit = window.fmInit; window.fmInit = function () { Math.random = rng(sem); return oInit.apply(this, arguments); };
    const oDR = window.fmDoRestart; window.fmDoRestart = function () { const r = FM && FM.restart; if (cur && r) { const atR = (r.team === 'my') === FM.myAttRight, gx = atR ? FM.rightGL : FM.leftGL; cur.rs.push({ k: r.type, team: r.team, t: FM.ticks, d: Math.abs(gx - FM.ball.x) / 26.4, g0: FM.myG + FM.oppG }); } return oDR.apply(this, arguments); };
    const oFS = window.fmStat; window.fmStat = function (t, k) { if (cur && k === 'shots') { cur.sh++; const f = FM, atR = (t === 'my') === f.myAttRight, gx = atR ? f.rightGL : f.leftGL; cur.shD.push(Math.abs(gx - f.ball.x) / 26.4); if (cur.mm) cur.mm.sh = 1; const r = cur.rs[cur.rs.length - 1]; if (r && f.ticks - r.t < 200) r.sh = 1; } return oFS.apply(this, arguments); };
    const raf0 = window.requestAnimationFrame, out = [], TS = 59, PM = 26.4;
    for (let m = 0; m < N; m++) {
      try { let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (typeof prensaPend === 'function' && prensaPend()) prensaResolver(0); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); if (!nx) break; G.week = nx.week; G.day = 7;
      sem = (SEED * 100003 + m * 7717) >>> 0; Math.random = rng(sem + 1);
      cur = { rs: [], sh: 0, shD: [], mm: null, mms: [] };
      window.requestAnimationFrame = cb => { if (!window._arm) { window._arm = 1; cb(performance.now()); window._arm = 0; } return 0; }; try { startFullMatch(!JUGAR); } catch (e) { out.push({ err: String(e) }); continue; } window.requestAnimationFrame = raf0;
      const f = FM; if (!f) { out.push({ err: 'sin FM' }); continue; } window.matchWeather = 'soleado'; if (JUGAR) { try { fmCloseHelp(); } catch (e) { } cancelAnimationFrame(f.raf); f.raf = 0; if (f.phase === 'help') f.phase = 'kickoff'; }
      let t = 0, h = 0, hold = 0, holdB = 0, sold = 0; const V = [0, 0, 0, 0, 0]; let vN = 0, giro = 0, girN = 0, rev = 0, pas = 0, net = 0, cer8 = 0, cerN = 0, jun = 0, junN = 0, stdT = 0, tel = 0, run = 0, runN = 0, posT = 0, tercio = 0, comp = [], sue = 0, sueN = 0, pass = 0, passOk = 0, ult = null, uP = null;
      const S = new Map(); let hp = null, ht = 0, hx = 0, hy = 0, holds = []; const cam = [];
      while (FM === f && f.phase !== 'done' && t < 60000) {
        if (JUGAR) { const k = f.keys; Object.keys(k).forEach(q => k[q] = 0); f.joyVec = null; const p = f.my[f.ctrl], B = f.ball;
          if (p && (f.phase === 'play' || f.phase === 'restart')) { const gx = f.myAttRight ? f.rightGL : f.leftGL, mid = f.VH / 2, s = f.myAttRight ? 1 : -1, dB = Math.hypot(B.x - p.x, B.y - p.y), tengo = dB < 40 && f.possSide !== 'opp';
            let tx = B.x + (B.vx || 0) * 8, ty = B.y + (B.vy || 0) * 8; if (tengo) { tx = gx; ty = mid + (p.y - mid) * 0.35; }
            const dx = tx - p.x, dy = ty - p.y, dd = Math.hypot(dx, dy) || 1; f.joyVec = { x: dx / dd, y: dy / dd, mag: tengo && t % 400 < 200 ? 1 : 0.8 }; /* flick */ if (tengo) { const ce = f.opp.find(o => Math.hypot(o.x - p.x, o.y - p.y) < 85); if (ce && t % 90 < 14) { const q = Math.atan2(dy, dx) + (ce.y > p.y ? -1.1 : 1.1); f.joyVec = { x: Math.cos(q), y: Math.sin(q), mag: 1 }; } }
            if (tengo) { posT++; const D = Math.abs(gx - p.x), ri = f.opp.reduce((a, o) => Math.min(a, o.isGK ? 1e9 : Math.hypot(o.x - p.x, o.y - p.y)), 1e9);
              if (D < 470) { if (hold < 24) { k.z = 1; hold++; } else hold = 0; } else if (holdB > 0 || (ri < 105 && t - sold > 70)) { if (holdB < 9) { k.x = 1; holdB++; } else { holdB = 0; sold = t; } } } else { hold = 0; holdB = 0; } } }
        const antes = f.phase; fmTick(1); t++;
        if (t % 500 === 0) h = (Math.imul(h, 31) + Math.round(f.ball.x * 10) * 7 + Math.round(f.ball.y * 10)) | 0;
        const campo = [...f.my.map(p => [p, 'my']), ...f.opp.map(p => [p, 'opp'])].filter(z => !z[0].isGK && !z[0]._sentOff);
        for (const [p, eq] of campo) { let s = S.get(p); if (!s) { s = { x: p.x, y: p.y, a: null, L: 0, x0: p.x, y0: p.y, sp: 0 }; S.set(p, s); }
          const dx = p.x - s.x, dy = p.y - s.y, v = Math.hypot(dx, dy); if (v > 14 && f.phase !== 'kickoff') tel++; s.x = p.x; s.y = p.y;
          if (f.phase !== 'play' || antes !== 'play') { s.a = null; s.L = 0; s.x0 = p.x; s.y0 = p.y; s.sp = 0; continue; }
          if (p === f.poss) { s.a = null; continue; }
          const ms = v * TS / PM; V[ms < 0.6 ? 0 : ms < 2 ? 1 : ms < 3.6 ? 2 : ms < 5 ? 3 : 4]++; vN++;
          if (v > 0.25) { const a = Math.atan2(dy, dx); if (s.a != null) { let d = Math.abs(a - s.a); if (d > Math.PI) d = 2 * Math.PI - d; giro += d; girN++; } s.a = a; }
          s.L += v; if (t % 118 === 0) { const n = Math.hypot(p.x - s.x0, p.y - s.y0); if (s.L > 40) { pas += s.L; net += n; } s.L = 0; s.x0 = p.x; s.y0 = p.y; }
          const atR = (eq === 'my') === f.myAttRight; if (f.possSide === eq && ms > 3.6 && dx * (atR ? 1 : -1) > 0) { s.sp += Math.abs(dx); if (s.sp > 10 * PM && !s.co) { run++; s.co = 1; } } else if (ms < 2.4 || f.possSide !== eq) { s.sp = 0; s.co = 0; } }
        if (f.phase === 'play') { const b = f.ball;
          if (f.poss !== hp) { if (hp && !hp.isGK) holds.push([t - ht, Math.hypot(hp.x - hx, hp.y - hy) / PM]); hp = f.poss; ht = t; if (hp) { hx = hp.x; hy = hp.y; } if (hp) { const eq = f.my.indexOf(hp) >= 0 ? 'my' : 'opp'; if (uP && uP.p !== hp) { pass++; if (uP.eq === eq) passOk++; } uP = { p: hp, eq }; } }
          if (!f.poss) sue++; sueN++;
          if (t % 20 === 0) { const c = campo.map(z => z[0]); cer8 += c.filter(p => Math.hypot(p.x - b.x, p.y - b.y) < 8 * PM).length; cerN++; let j = 0; for (let i = 0; i < c.length; i++) for (let q = i + 1; q < c.length; q++) if (Math.hypot(c[i].x - c[q].x, c[i].y - c[q].y) < 2.2 * PM) j++; jun += j; junN++; tercio += c.filter(p => Math.abs(p.x - b.x) < f.VW / 6).length; }
          const c = f.poss; let mm = false; if (c && !c.isGK) { const my = f.my.indexOf(c) >= 0, R = my ? f.opp : f.my, atR = my === f.myAttRight, gx = atR ? f.rightGL : f.leftGL, D = Math.abs(gx - c.x), md = f.VH / 2; if (D < 34 * PM && Math.abs(c.y - md) < 16 * 23.5) { mm = !R.some(o => { if (o.isGK || o._sentOff) return false; const dq = Math.abs(gx - o.x); if (dq > D - 6) return false; const ly = md + (c.y - md) * dq / D; return Math.abs(o.y - ly) < 75; }); } if (mm && !cur.mm) cur.mm = { t, D: D / PM, g0: f.myG + f.oppG, eq: my ? 'my' : 'opp' }; }
          if (cur.mm && !mm && t - cur.mm.t > 150) { cur.mms.push(cur.mm); cur.mm = null; } }
        else if (cur.mm) { if (f.phase === 'goal_my' || f.phase === 'goal_opp') cur.mm.g = 1; cur.mms.push(cur.mm); cur.mm = null; }
        if ((f.phase === 'goal_my' || f.phase === 'goal_opp') && antes === 'play') { const X = f._x100 || (f._x100 = {}), k = 'golDe_' + (f._ultR || '?'); X[k] = (X[k] || 0) + 1; }
        for (const r of cur.rs) if (!r.done && (f.ticks - r.t >= 150 || f.phase === 'goal_my' || f.phase === 'goal_opp')) { r.done = 1; r.ret = f.possSide === r.team; r.g = f.myG + f.oppG > r.g0; } }
      const L = f.learn || {}, rs = k => { const a = cur.rs.filter(r => r.k === k && r.done); return { n: a.length, ret: a.filter(r => r.ret).length, sh: a.filter(r => r.sh).length, g: a.filter(r => r.g).length }; }, md = a => { a = a.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; }, fk = cur.rs.filter(r => r.k === 'freekick' && r.done && r.d < 30);
      out.push({ rival: f.oppName, gF: f.myG, gC: f.oppG, goles: f.myG + f.oppG, rem: cur.sh, sot: f.stat.my.sot + f.stat.opp.sot, quieto: V[0] / vN * 100, camina: V[1] / vN * 100, trota: V[2] / vN * 100, corre: V[3] / vN * 100, pique: V[4] / vN * 100,
        giroGr: giro / girN * TS * 57.3, eficiencia: net / pas * 100, holdMed: md(holds.map(x => x[0])) / TS, holdProm: holds.reduce((a, x) => a + x[0], 0) / holds.length / TS, llevadas8: holds.filter(x => x[1] > 8).length, llevadas15: holds.filter(x => x[1] > 15).length, toques: holds.length, gamb: L.dribbles || 0, desmarques: run, cerca8: cer8 / cerN, pegados: jun / junN, tercio: tercio / cerN, suelta: sue / sueN * 100, pases: f.stat.my.pass + f.stat.opp.pass, complPct: passOk / Math.max(1, pass) * 100, manoMano: cur.mms.length, mmRem: cur.mms.filter(x => x.sh).length, mmGol: cur.mms.filter(x => x.g).length, saltos: tel,
        lat: rs('throw').n, latRet: rs('throw').ret, tl: rs('freekick').n, tlCerca: fk.length, tlRem: fk.filter(r => r.sh).length, tlGol: fk.filter(r => r.g).length, sa: rs('goalkick').n, saRet: rs('goalkick').ret, ck: rs('corner').n, ckRem: rs('corner').sh, pen: rs('penalty').n, faltas: f.stat.my.foul + f.stat.opp.foul, off: (f.stat.my.off || 0) + (f.stat.opp.off || 0), dRem: cur.shD.reduce((a, x) => a + x, 0) / Math.max(1, cur.shD.length), poses: JUGAR ? posT / t * 100 : 0, hash: h, x: f._x100 || {} });
      cur = null; try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0';
    } return out;
  }, { N, SEED, CLUB: opt.club || 'boca', SET: opt.set || '', JUGAR: !!opt.jugar });
  await pg.close(); return { res, errs };
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), A = await correr(b); await b.close();
  const ok = A.res.filter(x => !x.err); if (A.errs.length || ok.length < A.res.length) console.log('ERRORES', A.errs.slice(0, 3), A.res.filter(x => x.err).slice(0, 3));
  const K = Object.keys(ok[0]).filter(k => !['rival', 'hash', 'x'].includes(k)), R = {}; K.forEach(k => R[k] = +(ok.reduce((a, x) => a + (x[k] || 0), 0) / ok.length).toFixed(2));
  let V = null; if (opt.vs) V = JSON.parse(fs.readFileSync(opt.vs, 'utf8')).res;
  console.log(K.map(k => { let s = (k + '            ').slice(0, 12) + String(R[k]).padStart(8); if (V) { let u = 0, d = 0, pv = 0; ok.forEach((x, i) => { if (!V[i]) return; pv += V[i][k] || 0; if (x[k] > V[i][k] + 1e-9) u++; else if (x[k] < V[i][k] - 1e-9) d++; }); s += '  antes ' + String(+(pv / ok.length).toFixed(2)).padStart(8) + '  ' + u + '↑ ' + d + '↓'; } return s; }).join('\n'));
  const X = {}; ok.forEach(x => Object.entries(x.x).forEach(([k, v]) => { if (typeof v === 'number') X[k] = (X[k] || 0) + v; })); console.log('contadores/partido', JSON.stringify(Object.fromEntries(Object.entries(X).map(([k, v]) => [k, +(v / ok.length).toFixed(2)]))));
  if (opt.jugar) console.log('G/E/P', ok.filter(x => x.gF > x.gC).length, ok.filter(x => x.gF === x.gC).length, ok.filter(x => x.gF < x.gC).length);
  if (opt.json) fs.writeFileSync(opt.json, JSON.stringify({ res: ok }));
})();
