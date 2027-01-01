// Fase 175: el pase al hueco, la pared y el que se va solo. NODE_PATH=… node tests/fase175.js
const path=require('path'),{chromium}=require('playwright'),J=require('../tools/jugada-real.js'),{pases}=require('../tools/pases-real.js'); const F=path.resolve(__dirname,'..','director-tecnico.html');
let ok=0,mal=0; const T=(n,c,d)=>{ c?ok++:mal++; console.log(`${c?'✓':'✗'} ${n}${d!==undefined?'  → '+(typeof d==='string'?d:JSON.stringify(d)):''}`); };
(async()=>{ const b=await chromium.launch(), S=[1,2,3,4], SOLO=process.argv.includes('--escenas');
  // ── partidos enteros ──
  const corre=async set=>{ const R=await Promise.all(S.map(s=>J.jugar(b,{n:4,seed:s,set,file:F}))), M=R.map(r=>Object.assign(pases(r.tramos),{goles:r.st.goles,remates:r.st.shots})), o={err:R.flatMap(r=>r.errs)}; for(const k in M[0]) o[k]=+(M.reduce((a,m)=>a+m[k],0)/M.length).toFixed(2); return o; };
  if(!SOLO){ const A=await corre(''), V=await corre('FM175.on=false'), v=(k)=>`${A[k]} (antes ${V[k]})`;
  T('al compañero se la ponen adelante (real 16-20%)',A['al espacio, de los que van adelante %']>9&&A['al espacio, de los que van adelante %']>V['al espacio, de los que van adelante %']*2,v('al espacio, de los que van adelante %'));
  T('a la espalda de la defensa le llega (real 6 de 10)',A['a la espalda, llegan %']>35&&A['a la espalda, llegan %']>V['a la espalda, llegan %']+8,v('a la espalda, llegan %'));
  T('hay paredes',A['paredes por minuto']>V['paredes por minuto']-0.03&&A['paredes por minuto']>0.2,v('paredes por minuto'));
  T('el que se va solo corre al arco (real 3,2)',A['con campo libre, m/s hacia el arco']>2.7&&A['con campo libre, m/s hacia el arco']>V['con campo libre, m/s hacia el arco']+0.8,v('con campo libre, m/s hacia el arco'));
  // Fase 192: con la defensa ordenada casi nadie queda con campo libre (0,5 por minuto; eran 1,8): son 2 o 3 casos por tanda (0 a 13%, real 9)
  T('y no la pasa atrás',A['campo libre: la pasa atrás %']<15,v('campo libre: la pasa atrás %'));
  T('los goles siguen siendo de fútbol',A.goles>1.4&&A.goles<3.6,v('goles')); T('sin errores',!A.err.length,A.err.slice(0,2)); }
  // ── escenas ──
  const p=await b.newPage(), er=[]; p.on('pageerror',e=>er.push(e.message)); await p.addInitScript(()=>{ try{ localStorage.setItem('dt_fm3d','0'); localStorage.setItem('dt_replay','0'); }catch(e){} }); await p.goto('file://'+F); await p.waitForTimeout(250);
  const E=await p.evaluate(()=>{ const o={}; document.getElementById('teamSelect').style.display='none'; startGame('boca'); autoFill(); try{ preseasonSaltear(); closeMod(); }catch(e){} G.calendar.forEach(x=>{ if(x.friendly) x.played=true; }); const nx=G.calendar.find(x=>!x.played); G.week=nx.week; G.day=7;
    let a=5; const rng=()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; }; const raf=requestAnimationFrame;
    const abre=w=>{ let z=0; window.requestAnimationFrame=cb=>{ if(!z){ z=1; cb(performance.now()); z=0; } return 0; }; startFullMatch(w); window.requestAnimationFrame=raf; try{ if(!w) fmCloseHelp(); }catch(e){} window.matchWeather='soleado'; Math.random=rng; return FM; };
    const arma=(f,s,cx,rx)=>{ f.phase='play'; f.restart=null; f._par175=null; f._pase109=null; f._gkHold=null; f._es155=null; f.my.forEach((q,i)=>{ q.x=q.isGK?(s>0?f.leftGL+30:f.rightGL-30):cx-s*(500+i*14); q.y=100+i*125; }); f.opp.forEach((q,i)=>{ q.x=q.isGK?(s>0?f.rightGL-30:f.leftGL+30):cx+s*rx; q.y=100+i*130; }); f.my.concat(f.opp).forEach(q=>{ q.vx=q.vy=0; q._car=null; q._cb=null; q._rg=null; q._desT=0; q._recvTick=0; q._giveGo=0; }); };
    let f=abre(true), s=f.myAttRight?1:-1, mid=f.VH/2; const gx=s>0?f.rightGL:f.leftGL, n=30;
    const solo=on=>{ FM175.on=on; let av=0, atr=0; for(let k=0;k<n;k++){ const cx=gx-s*26.4*55; arma(f,s,cx,-260); const A=f.my[9]; A.x=cx; A.y=mid+(k%5-2)*70; f.ball.x=A.x+s*12; f.ball.y=A.y; f.ball.vx=f.ball.vy=f.ball.air=0; f.ball.isShot=null; f.poss=A; f.possSide='my'; f._lastTouch='my'; f._transSide='opp'; const x0=A.x; for(let t=0;t<180&&f.phase==='play';t++){ fmTick(1); if(f._lastPasser&&f._lastPasser.i===9&&f.ball.vx*s<-1){ atr++; f._lastPasser=null; break; } } av+=(A.x-x0)*s/26.4/n; } FM175.on=true; return {metros:+av.toFixed(1),atras:atr}; };
    o.solo=solo(true); o.antes=solo(false);
    // el que pica por el medio de dos centrales
    let hu=0, nh=0; for(let k=0;k<20;k++){ const cx=gx-s*26.4*48; arma(f,s,cx,330); const A=f.my[6], B=f.my[9]; A.x=cx; A.y=mid; B.x=cx+s*300; B.y=mid+60; B.vx=s*1.6; f.opp.forEach((q,i)=>{ if(!q.isGK&&i!==3&&i!==4) q.x=cx-s*400; }); f.opp[3].y=mid-170; f.opp[4].y=mid+260; f.ball.x=A.x+s*12; f.ball.y=A.y; B._car={k:'ruptura',t:f.ticks,h:95,tx:cx+s*700,ty:mid+40}; const C={players:f.my,rivals:f.opp,attRight:s>0,dirF:s,mid}; const H=fm175Hueco(A,f,'my',C,null); if(H&&H.q===B&&(H.x-B.x)*s>90) hu++; B.x=cx+s*420; const L=fmOffsideLine(f.opp,s>0,f); B.x=L+s*60; const Z=fm175Hueco(A,f,'my',C,B); if(Z) nh++; }
    o.hueco=hu; o.adelantado=nh; try{ fmClean(); }catch(e){} FM=null;
    // jugando vos: la toco, sigue, y se la devuelvo
    G.day=7; f=abre(false); s=f.myAttRight?1:-1; const cx=(f.leftGL+f.rightGL)/2; let par=0, dev=0, m=0; for(let k=0;k<20;k++){ arma(f,s,cx,520); const A=f.my[6], B=f.my[9], R=f.opp[5]; A.x=cx; A.y=mid; B.x=cx+s*130; B.y=mid+150; R.x=cx+s*110; R.y=mid-10; f.ctrl=6; f.ball.x=A.x+s*14; f.ball.y=A.y; f.ball.vx=f.ball.vy=f.ball.air=0; f.possSide='my'; f.poss=A; f._lastTouch='my'; const d=Math.hypot(B.x-A.x,B.y-A.y); fmPass(6,false,{dado:true,x:(B.x-A.x)/d,y:(B.y-A.y)/d}); if(f._par175&&f._par175.a===A) par++; const x0=A.x; for(let t=0;t<46&&f.phase==='play';t++) fmTick(1); m+=(A.x-x0)*s/26.4/20; f.my[9].x=f.ball.x-s*12; f.my[9].y=f.ball.y; if(fmPaseQuien(9,false,{dado:false})===6) dev++; }
    o.par=par; o.dev=dev; o.m=+m.toFixed(1); return o; });
  T('campo libre: avanza hacia el arco',E.solo.metros>10&&E.solo.metros>E.antes.metros,E); T('campo libre: nunca para atrás',E.solo.atras===0,E.solo.atras);
  T('ve al que pica y se la pone adelante',E.hueco>=16,E.hueco); T('al adelantado no se la da',E.adelantado===0,E.adelantado);
  T('jugando vos: el que la pasó sigue corriendo',E.par===20&&E.m>0.8 /* Fase 182: arranca de parado, son 0,8 segundos */,{par:E.par,m:E.m}); T('y el pase vuelve para él',E.dev>=17,E.dev); T('sin errores en las escenas',!er.length,er.slice(0,2));
  await b.close(); console.log(`\n${ok} ✓ · ${mal} ✗`); process.exit(mal?1:0); })();
