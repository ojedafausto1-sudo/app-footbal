// ════════════════════════════════════════════════════
// ¿SE PARECE A UN PARTIDO DE VERDAD? (Fase 146)
// ════════════════════════════════════════════════════
// La MISMA cuenta para un partido real y para el 11v11 del juego: cuántos hay
// alrededor de la pelota, montones, adelantados, largo y ancho de cada equipo y
// a qué velocidad se mueven.
//
//   node tools/vara-real.js [partidos=4] [semilla=1] [--jugar] [--set="FM146.on=false"] [--file=otro.html]
//   node tools/vara-real.js --real=<carpeta>   → recalcula la columna real
//
// Los dos partidos reales son los datos abiertos de Metrica Sports (posición de
// los 22 y la pelota, 25 veces por segundo): github.com/metrica-sports/sample-data.
// No están en el repo (120 MB); REAL guarda lo que dan. Para recalcular hay que
// bajar los CSV de Sample_Game_1 y _2 como g1_Raw…csv y g2_Raw…csv.
const path = require('path'), fs = require('fs');
const VARA = `(function(g){ g.Vara=function(){
  const o={n:0,c5:0,c10:0,c15:0,g3:0,g4:0,m15:0,r1:0,off1:0,off2:0,off3:0,offN:0,offT:0,odf2:0,largoA:[],anchoA:[],largoD:[],anchoD:[],cer:[],sp:[0,0,0,0,0],spN:0,run:{},c10h:{}};
  const prev=new Map();
  return { o, cuadro(c,dt){ o.n++; const all=[...c.H.map(p=>[p,0]),...c.A.map(p=>[p,1])].filter(z=>!z[0][2]);
      let a=0,b=0,d=0; for(const [p] of all){ const q=Math.hypot(p[0]-c.bx,p[1]-c.by); if(q<5)a++; if(q<10)b++; if(q<15)d++; } o.c5+=a;o.c10+=b;o.c15+=d; o.c10h[b]=(o.c10h[b]||0)+1;
      const adj=all.map(()=>[]); let m=0,r=0; for(let i=0;i<all.length;i++){ let near=99; for(let j=0;j<all.length;j++){ if(i===j)continue; const q=Math.hypot(all[i][0][0]-all[j][0][0],all[i][0][1]-all[j][0][1]); if(q<2.5)adj[i].push(j); if(all[i][1]===all[j][1]){ near=Math.min(near,q); if(q<1.5)m=1; } else if(q<1)r=1; } if(o.n%5===0)o.cer.push(near); }
      let mx=0; const vis=new Set(); for(let i=0;i<all.length;i++){ if(vis.has(i))continue; const st=[i]; vis.add(i); let n=0; while(st.length){ const q=st.pop(); n++; for(const j of adj[q]) if(!vis.has(j)){vis.add(j);st.push(j);} } mx=Math.max(mx,n); }
      if(mx>=4)o.g3++; if(mx>=5)o.g4++; if(m)o.m15++; if(r)o.r1++;
      if(c.pos){ const E=c.pos==='H'?c.H:c.A, V=c.pos==='H'?c.A:c.H, s=(c.pos==='H')===(c.dirH>0)?1:-1; const xs=V.map(p=>p[0]*s).sort((x,y)=>y-x), L=Math.max(xs[1],c.bx*s), md=52.5*s; let k=0; for(const p of E){ if(p[2])continue; const X=p[0]*s; if(X>L+0.3&&X>md) k++; } o.offT++; o.offN+=k; if(k>=1)o.off1++; if(k>=2)o.off2++; if(k>=3)o.off3++;
        // y los que NO la tienen: cuántos quedaron adelantados
        const xs2=E.map(p=>-p[0]*s).sort((x,y)=>y-x), L2=xs2[1]; let k2=0; for(const p of V){ if(!p[2]&&-p[0]*s>L2+0.3&&-p[0]*s>-md) k2++; } if(k2>=2)o.odf2++;
        if(o.n%5===0){ const f=(T)=>{ const x=T.filter(p=>!p[2]).map(p=>p[0]).sort((a,b)=>a-b), y=T.filter(p=>!p[2]).map(p=>p[1]).sort((a,b)=>a-b); return [x[x.length-1]-x[0],y[y.length-1]-y[0]]; }; const A=f(E),D=f(V); o.largoA.push(A[0]);o.anchoA.push(A[1]);o.largoD.push(D[0]);o.anchoD.push(D[1]); } }
      all.forEach(([p])=>{ const q=p[3]; const w=prev.get(q); if(w&&c.t-w[2]<dt*1.5){ const v=Math.hypot(p[0]-w[0],p[1]-w[1])/(c.t-w[2]); if(v<13){ o.sp[v<0.6?0:v<2?1:v<4?2:v<5.5?3:4]++; o.spN++; } } prev.set(q,[p[0],p[1],c.t]); });
    },
    fin(){ const md=a=>{a=a.slice().sort((x,y)=>x-y);return +(a[a.length>>1]||0).toFixed(1);}, pc=(x,n)=>+(100*x/n).toFixed(1); const h=Object.entries(o.c10h).map(([k,v])=>[+k,v]).sort((a,b)=>a[0]-b[0]); let ac=0,p90=0; for(const [k,v] of h){ ac+=v; if(ac>=o.n*0.9){p90=k;break;} }
      return { cuadros:o.n, 'a 5 m de la pelota':+(o.c5/o.n).toFixed(2),'a 10 m':+(o.c10/o.n).toFixed(2),'a 10 m p90':p90,'a 15 m':+(o.c15/o.n).toFixed(2),'% montón de 4+ (2,5 m)':pc(o.g3,o.n),'% montón de 5+':pc(o.g4,o.n),'% dos compañeros <1,5 m':pc(o.m15,o.n),'% dos rivales <1 m':pc(o.r1,o.n),'compañero más cercano (m)':md(o.cer),'adelantados (media)':+(o.offN/o.offT).toFixed(2),'% con 1+ adelantado':pc(o.off1,o.offT),'% con 2+':pc(o.off2,o.offT),'% con 3+':pc(o.off3,o.offT),'% sin pelota con 2+ adelantados':pc(o.odf2,o.offT),'largo atacando':md(o.largoA),'ancho atacando':md(o.anchoA),'largo defendiendo':md(o.largoD),'ancho defendiendo':md(o.anchoD),'velocidad % quieto/camina/trota/corre/sprint':o.sp.map(x=>pc(x,o.spN)).join(' / ') }; } }; };
})(typeof window!=='undefined'?window:globalThis);`;
(0, eval)(VARA);
// lo que da cada partido real con esta misma cuenta
const REAL = {
  'a 10 m': [3.47, 3.68], '% montón de 4+ (2,5 m)': [4.7, 2.3], '% dos compañeros <1,5 m': [7.6, 5.9],
  '% con 1+ adelantado': [16.2, 8.7], '% con 2+': [3.1, 1.2], '% con 3+': [0.2, 0.1], '% sin pelota con 2+ adelantados': [2.7, 0.5],
  'compañero más cercano (m)': [9.9, 10], 'largo atacando': [33.7, 33.8], 'ancho atacando': [48, 48.3], 'largo defendiendo': [30.5, 28.6], 'ancho defendiendo': [37.7, 36.4],
  'velocidad % quieto/camina/trota/corre/sprint': ['8.8 / 41.5 / 36.3 / 9.8 / 3.6', '6.2 / 43.8 / 37.9 / 9 / 3'],
};
const FILE0 = path.join(__dirname, '..', 'director-tecnico.html');
// juega N partidos en un navegador ya abierto y devuelve { v: la vara, C: por partido }
async function medir(b, { file, seed = 1, n = 4, set = '', jugar = false } = {}) {
  const pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '0'); localStorage.setItem('dt_replay', '0'); } catch (e) { } });
  await pg.goto('file://' + path.resolve(file || FILE0)); await pg.waitForTimeout(250); await pg.addScriptTag({ content: VARA });
  const r = await pg.evaluate(({ N, SEED, SET, JUG }) => {
    const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    Math.random = rng(SEED * 7919 + 13); document.getElementById('teamSelect').style.display = 'none'; startGame('boca'); autoFill(); try { preseasonSaltear(); closeMod(); } catch (e) { } if (SET) (0, eval)(SET);
    let sem = 0; const oI = window.fmInit; window.fmInit = function () { Math.random = rng(sem); return oI.apply(this, arguments); }; const raf = window.requestAnimationFrame;
    const C = {}, X = (k, d) => C[k] = (C[k] || 0) + (d === undefined ? 1 : d);
    const oB = window.fmMandarALaBanda; window.fmMandarALaBanda = function () { X('a la banda a propósito'); return oB.apply(this, arguments); };
    const oS = window.fmSetRestart; window.fmSetRestart = function (tp, t, x, y, m) { X('saque ' + tp); if (/VUELVE/.test(m || '')) X('vuelve a la falta'); return oS.apply(this, arguments); };
    const V = Vara();
    for (let m = 0; m < N; m++) {
      try { let d; while ((d = dilemaBloqueante())) dilemaResolver(d.id, 0); if (prensaPend()) prensaResolver(0); } catch (e) { }
      G.calendar.forEach(x => { if (x.friendly || /Amistoso/.test(x.comp || '')) x.played = true; }); const nx = G.calendar.find(x => !x.played); if (!nx) break; G.week = nx.week; G.day = 7; sem = (SEED * 100003 + m * 7717) >>> 0; Math.random = rng(sem + 1);
      let arm = 0; window.requestAnimationFrame = cb => { if (!arm) { arm = 1; cb(performance.now()); arm = 0; } return 0; }; startFullMatch(!JUG); window.requestAnimationFrame = raf; const f = FM; window.matchWeather = 'soleado';
      if (JUG) { try { fmCloseHelp(); } catch (e) { } cancelAnimationFrame(f.raf); if (f.phase === 'help') f.phase = 'kickoff'; }
      let t = 0, hold = 0, holdB = 0, sold = 0, quieta = 0, qMax = 0; const P = (p, i, t) => [(p.x - f.leftGL) / 26.4, p.y / 23.5, !!p.isGK, p.name + t];
      while (FM === f && f.phase !== 'done' && t < 60000) {
        if (JUG) { const k = f.keys; Object.keys(k).forEach(q => k[q] = 0); f.joyVec = null; const p = f.my[f.ctrl], B = f.ball;     // un jugador tosco: va a la pelota, la lleva al arco, patea cerca, pasa si lo apuran
          if (p && (f.phase === 'play' || f.phase === 'restart')) { const gx = f.myAttRight ? f.rightGL : f.leftGL, mid = f.VH / 2, dB = Math.hypot(B.x - p.x, B.y - p.y), tengo = dB < 40 && f.possSide !== 'opp'; let tx = B.x + (B.vx || 0) * 8, ty = B.y + (B.vy || 0) * 8; if (tengo) { tx = gx; ty = mid + (p.y - mid) * 0.35; } const dx = tx - p.x, dy = ty - p.y, dd = Math.hypot(dx, dy) || 1; f.joyVec = { x: dx / dd, y: dy / dd, mag: tengo && t % 400 < 200 ? 1 : 0.8 };
            if (tengo) { const D = Math.abs(gx - p.x), ri = f.opp.reduce((a, o) => Math.min(a, o.isGK ? 1e9 : Math.hypot(o.x - p.x, o.y - p.y)), 1e9); if (D < 470) { if (hold < 24) { k.z = 1; hold++; } else hold = 0; } else if (holdB > 0 || (ri < 105 && t - sold > 70)) { if (holdB < 9) { k.x = 1; holdB++; } else { holdB = 0; sold = t; } } } else { hold = 0; holdB = 0; if (dB < 95 && f.possSide === 'opp' && t % 60 < 30) k.z = 1; } } }
        fmTick(1); t++; if (f.phase === 'play' && !f._gkHold && Math.hypot(f.ball.vx, f.ball.vy) < 0.1 && !f.poss) { quieta++; qMax = Math.max(qMax, quieta); } else quieta = 0;
        if (f.phase === 'play' && t % 6 === 0) V.cuadro({ t: t / 59, bx: (f.ball.x - f.leftGL) / 26.4, by: f.ball.y / 23.5, H: f.my.filter(p => !p._sentOff).map((p, i) => P(p, i, 'a')), A: f.opp.filter(p => !p._sentOff).map((p, i) => P(p, i, 'b')), pos: f.possSide === 'my' ? 'H' : f.possSide === 'opp' ? 'A' : null, dirH: f.myAttRight ? 1 : -1 }, 6 / 59);
      }
      Object.entries(f._x100 || {}).forEach(([k, v]) => X('x_' + k, v)); ['my', 'opp'].forEach(q => Object.entries(f.stat[q]).forEach(([k, v]) => { X(k, v); X(q + '_' + k, v); })); X('goles', f.myG + f.oppG); X('gF', f.myG); X('gC', f.oppG); C.quieta = Math.max(C.quieta || 0, qMax);
      try { fmClean(); } catch (e) { } FM = null; nx.played = true; nx.score = '0-0';
    }
    Object.keys(C).forEach(k => { if (k !== 'quieta') C[k] = +(C[k] / N).toFixed(2); }); return { v: V.fin(), C };
  }, { N: n, SEED: seed, SET: set, JUG: jugar });
  await pg.close(); return { ...r, errs };
}
function deReal(D) {
  for (const g of [1, 2]) {
    const rd = f => fs.readFileSync(path.join(D, 'g' + g + '_' + f), 'utf8').split('\n'), H = rd('RawTrackingData_Home_Team.csv'), A = rd('RawTrackingData_Away_Team.csv'), EV = rd('RawEventsData.csv').slice(1).filter(Boolean).map(l => l.split(','));
    const col = L => { const h = L[2].split(','), r = []; h.forEach((x, i) => { if (/^Player/.test(x)) r.push([x, i]); }); return { r, b: h.indexOf('Ball') }; }, cH = col(H), cA = col(A);
    const T = EV.filter(e => ['PASS', 'RECOVERY', 'SHOT', 'SET PIECE'].includes(e[1])).map(e => [+e[4], e[0][0]]), gk = { H: 'Player11', A: 'Player25' }, V = Vara(), dirH = {}; let ti = 0;      // la tiene el del último evento
    for (let i = 3; i < H.length; i += 5) {
      const h = H[i].split(','), a = A[i] && A[i].split(','); if (!a || h.length < 10) continue; const fr = +h[1], t = +h[2], per = h[0]; while (ti + 1 < T.length && T[ti + 1][0] <= fr) ti++;
      const bx = +h[cH.b], by = +h[cH.b + 1], P = (v, c, k) => c.r.map(([n, j]) => [+v[j] * 105, +v[j + 1] * 68, n === k, n]).filter(p => !isNaN(p[0])), Hp = P(h, cH, gk.H), Ap = P(a, cA, gk.A); if (Hp.length < 9 || Ap.length < 9) continue;
      if (dirH[per] === undefined) { const k = Hp.find(p => p[2]); dirH[per] = k ? (k[0] < 52.5 ? 1 : -1) : 1; }
      if (isNaN(bx) || bx < 0 || bx > 1 || by < 0 || by > 1) continue; V.cuadro({ t, bx: bx * 105, by: by * 68, H: Hp, A: Ap, pos: T[ti][1], dirH: dirH[per] }, 0.2);
    }
    console.log('REAL, partido', g, JSON.stringify(V.fin(), null, 1));
  }
}
module.exports = { VARA, REAL, medir };
if (require.main === module) (async () => {
  const args = process.argv.slice(2), op = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; })), nu = args.filter(a => /^\d+$/.test(a));
  if (op.real) return deReal(op.real);
  const { chromium } = require('playwright'), b = await chromium.launch(), r = await medir(b, { n: +nu[0] || 4, seed: +nu[1] || 1, set: op.set || '', jugar: !!op.jugar, file: op.file }); await b.close();
  for (const k in REAL) console.log(k.padEnd(48), String(r.v[k]).padEnd(32), 'real: ' + REAL[k].join('  ·  '));
  console.log('\npor partido: ' + Object.keys(r.C).sort().map(k => k + ' ' + r.C[k]).join(' · ')); if (r.errs.length) console.log('ERRORES', r.errs.slice(0, 3));
})();
