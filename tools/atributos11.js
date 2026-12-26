// ════════════════════════════════════════════════════
// ¿SE NOTA LA FICHA EN LA CANCHA? (Fase 147)
// ════════════════════════════════════════════════════
// Juega los MISMOS partidos (misma semilla) con un atributo de TODO tu equipo
// en un valor bajo y en uno alto, y mide lo que ese atributo tiene que mover.
// Se mueve el equipo entero para tener señal: cada jugador pasa por la misma
// cuenta.   node tools/atributos11.js [n=8] [semilla=1] [--solo=sho,alt] [--file=otro.html]
//   --bajo=55 --alto=92   ·   la altura va de 170 a 195 cm
const path = require('path'), { chromium } = require('playwright');
const A = process.argv.slice(2), opt = Object.fromEntries(A.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const pos = A.filter(a => !a.startsWith('--')), N = +pos[0] || 8, SEED = +pos[1] || 1, FILE = path.resolve(opt.file || path.join(__dirname, '..', 'director-tecnico.html'));
const BAJO = +opt.bajo || 55, ALTO = +opt.alto || 92;
// atributo: [clave, qué mide cada uno]
const Q = { pac: ['velMax', 'carreras'], sho: ['alArcoPct', 'golPct', 'goles'], pas: ['paseOk', 'pases', 'huecos', 'huecoOk'], dri: ['regOk', 'malControl', 'posesion'], def: ['quiteOk', 'recup', 'golesC'], phy: ['stamFin', 'hombro', 'aereo'], alt: ['aereo', 'cabezas', 'hombro'], ref: ['atajaPct', 'golesC'], altgk: ['atajaPct', 'golesC'] };
async function correr(b, clave, valor, o) {
  o = o || {}; const pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto('file://' + (o.FILE || FILE), { waitUntil: 'load' }); await pg.waitForTimeout(250);
  const res = await pg.evaluate(({ N, SEED, clave, valor }) => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(SEED * 7919 + 13); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); try { autoFill(); preseasonSaltear(); closeMod(); } catch (e) { }
    let sem = 0, X = null; const hay = typeof fm147Cal === 'function';
    const poner = p => { const gk = clave === 'ref' || clave === 'altgk'; if (!clave || !!p.isGK !== gk) return; const at = p.attrs; if (clave === 'alt' || clave === 'altgk') p.alt = valor; else if (clave === 'ref') { at.REF = at.ATA = at.POS = at.def = at.DEF = valor; if (!hay) p.rat = valor; } else { at[clave] = valor; if (hay) at[{ pac: 'VEL', sho: 'TIR', pas: 'PAS', phy: 'FIS', def: 'DEF', dri: 'REG' }[clave]] = valor; }
      if (hay) Object.assign(p, fm147Cal(at, p.isGK, p.alt)); else if (!p.isGK) Object.assign(p, { spd: 1.30 + at.pac / 100 * 0.65, acel: 0.80 + at.pac / 100 * 0.45, tec: 0.55 + at.dri / 100 * 0.75, vis: 0.50 + at.pas / 100 * 0.85, pun: 0.50 + at.sho / 100 * 0.85 }); };
    const oI = window.fmInit; window.fmInit = function () { Math.random = rng(sem); const r = oI.apply(this, arguments); FM.my.forEach(poner); if (clave === 'ref' || clave === 'altgk') FM.opp.forEach(poner); /* los DOS arqueros: al tuyo le llega un remate por partido */ return r; };
    const oX = window.fmX; window.fmX = function (k) { if (X) { X[k] = (X[k] || 0) + 1; if (k === 'q_si' || k === 'q_no' || k === 'rg_si' || k === 'rg_no' || k === 'control_mal') { const t = FM.possSide === 'my'; const m = k[0] === 'q' ? !t : t; if (m) X['m_' + k] = (X['m_' + k] || 0) + 1; } } return oX.apply(this, arguments); };
    const oBB = window.fmBodyBall; window.fmBodyBall = function (p, b, team) { const a = X && X.control_mal || 0, r0 = X && p._recvTick; const r = oBB.apply(this, arguments); if (X && team === 'my' && r) { if ((X.control_mal || 0) > a) X.m_cm = (X.m_cm || 0) + 1; X.m_ct = (X.m_ct || 0) + 1; } return r; };
    let PV = null; const oTP = window.fmTeamPass; window.fmTeamPass = function (t, i) { const b = FM.ball, a = b.vx, c = b.vy; const r = oTP.apply(this, arguments); if (X && t === 'my' && !(PV && PV.h && PV.t === 0) && (b.vx !== a || b.vy !== c) && Math.hypot(b.vx, b.vy) > 1) PV = { p: FM.my[i], t: 0 }; return r; };
    const oTo = window.fm175Toca; if (oTo) window.fm175Toca = function (p, f, team) { const r = oTo.apply(this, arguments); if (X && team === 'my') { PV = { p, t: 0, h: 1 }; X.m_hu = (X.m_hu || 0) + 1; } return r; };   // el pase al hueco (Fase 175)
    const oS = window.fmStat; window.fmStat = function (t, k) { if (X) X[t + '_' + k] = (X[t + '_' + k] || 0) + 1; return oS.apply(this, arguments); };
    const raf0 = window.requestAnimationFrame, out = [];
    for (let m = 0; m < N; m++) {
      try { let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (prensaPend()) prensaResolver(0); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); if (!nx) break; G.week = nx.week; G.day = 7; sem = (SEED * 100003 + m * 7717) >>> 0; Math.random = rng(sem + 1); X = {};
      window.requestAnimationFrame = cb => { if (!window._arm) { window._arm = 1; cb(performance.now()); window._arm = 0; } return 0; }; try { startFullMatch(true); } catch (e) { out.push({ err: String(e) }); continue; } window.requestAnimationFrame = raf0; window.matchWeather = 'soleado';
      const f = FM; let t = 0, ps = 0, pm = 0, ok = 0, tot = 0, uP = null, V = [], car = 0, rec = 0, ant = null;
      while (FM === f && f.phase !== 'done' && t < 60000) { fmTick(1); t++; if (f.phase !== 'play') { if (PV) { tot++; PV = null; } continue; }
        if (PV) { PV.t++; const h = f.poss; if (h && h !== PV.p) { tot++; if (f.my.indexOf(h) >= 0) { ok++; if (PV.h) X.m_huOk = (X.m_huOk || 0) + 1; } PV = null; } else if (PV.t > 260 || h === PV.p && PV.t > 40) PV = null; }
        if (f.possSide) { ps++; if (f.possSide === 'my') pm++; if (ant && ant !== f.possSide && f.possSide === 'my') rec++; ant = f.possSide; }
        if (t % 6 === 0) for (const p of f.my) if (!p.isGK && !p._sentOff) { const v = Math.hypot(p.vx || 0, p.vy || 0) * 59 / 26.4; V.push(v); } }
      V.sort((a, b) => a - b); const g = k => X[k] || 0, pc = (a, b) => b ? a / b * 100 : null, st = f.my.filter(p => !p.isGK && p.stam !== undefined), A6 = f._aer146 || { my: 0, opp: 0 }, C6 = f._cue146 || { my: 0, opp: 0 };
      out.push({ rival: f.oppName, goles: f.myG, golesC: f.oppG, _sot: g('my_sot'), _sh: g('my_shots'), _ok: ok, _tot: tot, _hu: g('m_hu'), huecos: g('m_huOk'), _rs: g('m_rg_si'), _rn: g('m_rg_no'), _cm: g('m_cm'), _ct: g('m_ct'), posesion: pc(pm, ps), _qs: g('m_q_si'), _qn: g('m_q_no'), recup: rec, stamFin: st.reduce((a, p) => a + p.stam, 0) / st.length, _hm: C6.my, _ho: C6.opp, _am: A6.my, _ao: A6.opp, cabezas: g('r_cabeza'), pases: tot, velMax: V[Math.floor(V.length * 0.985)], carreras: V.filter(v => v > 4.4).length / V.length * 100, _sotC: g('opp_sot') });
      X = null; try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0';
    } return out;
  }, { N: o.N || N, SEED: o.SEED || SEED, clave, valor }); await pg.close();
  const L = res.filter(r => !r.err), S = k => L.reduce((a, r) => a + (r[k] || 0), 0), n = L.length || 1, m = k => S(k) / n, pct = (a, b) => b ? a / b * 100 : 0;
  return { errs: errs.concat(res.filter(r => r.err).map(r => r.err)), n, v: { goles: m('goles'), golesC: m('golesC'), alArcoPct: pct(S('_sot'), S('_sh')), golPct: pct(S('goles'), S('_sh')), paseOk: pct(S('_ok'), S('_tot')), pases: m('pases'), huecos: m('huecos'), huecoOk: pct(S('huecos'), S('_hu')), regOk: pct(S('_rs'), S('_rs') + S('_rn')), malControl: pct(S('_cm'), S('_ct')), posesion: m('posesion'), quiteOk: pct(S('_qs'), S('_qs') + S('_qn')), recup: m('recup'), stamFin: m('stamFin'), hombro: pct(S('_hm'), S('_hm') + S('_ho')), aereo: pct(S('_am'), S('_am') + S('_ao')), cabezas: m('cabezas'), velMax: m('velMax'), carreras: m('carreras'), atajaPct: 100 - pct(S('golesC') + S('goles'), S('_sotC') + S('_sot')) } };
}
module.exports = { correr, Q };
if (require.main === module) (async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), ks = (opt.solo ? String(opt.solo).split(',') : Object.keys(Q)), T = []; ks.forEach(k => { const h = k.startsWith('alt'); T.push([k, h ? 170 : BAJO], [k, h ? 195 : ALTO]); });
  const R = []; let i = 0; await Promise.all(Array.from({ length: Math.min(4, T.length) }, async () => { while (i < T.length) { const j = i++; R[j] = await correr(b, T[j][0], T[j][1]); } })); await b.close();
  ks.forEach((k, j) => { const x = R[j * 2], y = R[j * 2 + 1]; if (x.errs.length || y.errs.length) console.log('ERRORES', k, x.errs.concat(y.errs).slice(0, 3)); console.log(k.padEnd(6) + Q[k].map(q => `${q} ${x.v[q].toFixed(1)} → ${y.v[q].toFixed(1)}`.padEnd(30)).join('') + `goles ${x.v.goles.toFixed(2)}-${x.v.golesC.toFixed(2)} → ${y.v.goles.toFixed(2)}-${y.v.golesC.toFixed(2)}`); });
})();
