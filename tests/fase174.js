// Fase 174: los precontratos se pueden firmar. Uso: node tests/fase174.js [archivo.html]
const {chromium}=require('playwright'),path=require('path'); let ok=0,mal=0; const T=(n,c,d)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+n+(d!==undefined&&!c?'  → '+JSON.stringify(d):'')); };
(async()=>{
  const b=await chromium.launch(), f=path.resolve(process.argv[2]||path.join(__dirname,'..','director-tecnico.html'));
  const c=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true}), p=await c.newPage(), er=[]; p.on('pageerror',e=>er.push(e.message));
  await p.goto('file://'+f,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(400);
  const arranca=(modo,sem)=>p.evaluate(async([modo,sem])=>{ await new Promise(r=>cargarTemporada(2000,r)); aplicarTemporada(2000); setModo(modo); setLigaSel('Italia'); const id=Object.keys(TEAMS).find(k=>TEAMS[k].name==='Inter'&&TEAMS[k].liga==='Italia'); startGame(id); document.getElementById('teamSelect').style.display='none'; await new Promise(r=>setTimeout(r,650)); try{closeMod()}catch(e){} autoFill(); G.week=sem; G.budget=16; G._persSalt=1; updateUI(); },[modo,sem]);
  await arranca('pres',29);
  // como la captura: poca caja y los sueldos de hoy en el tope
  const r=await p.evaluate(()=>{ G.wageCap=masaSalarial()+5; let k=0; G.squad.slice().sort((a,b)=>b.wage-a.wage).forEach((q,i)=>{ q.contract=i<4?G.season:G.season+3; }); _mkLibres=false; irTab('mkt'); const x=G.market.filter(q=>puedePrecontrato(q)&&q.club==='Real Madrid'&&!pIsForeign(q)).sort((a,b)=>b.rat-a.rat)[0]; window._x=x.id; document.getElementById('mkQ').value=x.name; renderMkt(); return {n:x.name,m:contractMonths(x),hoy:topeDetalle(),k:preCuenta(x)}; });
  T('hoy los sueldos están en el tope y el año que viene no',r.k.masa<r.hoy.masa-50&&r.hoy.tope-r.hoy.masa<30,r);
  T('la fila del mercado tiene el botón Precontrato y mide para el dedo',await p.evaluate(()=>{ const e=document.querySelector('.mkrow .mk-pre'), q=e&&e.getBoundingClientRect(); return !!q&&q.height>=26&&q.right<=innerWidth&&/Precontrato/.test(e.textContent); }));
  await p.tap('.mkrow .mk-pre'); await p.waitForTimeout(200);
  T('se abre la charla del precontrato',await p.evaluate(()=>{ const ch=chPorJug(_x); return !!ch&&ch.pre===1&&/precontrato/i.test(document.getElementById('chBox').innerText); }));
  await p.evaluate(()=>{ const ch=chPorJug(_x); chJugHace(ch,'trato'); chPinta(); });
  T('con lo que pide hay acuerdo y se puede firmar',await p.evaluate(()=>{ const ch=chPorJug(_x), e=[...document.querySelectorAll('#chBox button')].find(x=>/Firmar el precontrato/.test(x.textContent)); return ch.est==='acuerdo'&&!!e&&!e.disabled; }));
  T('la cuenta dice que se paga cuando llegue',await p.evaluate(()=>/Cuando llegue/.test(document.getElementById('chBox').innerText)));
  await p.tap('#chBox button:has-text("Firmar el precontrato")'); await p.waitForTimeout(200);
  T('queda firmado para la temporada que viene, sin gastar hoy',await p.evaluate(()=>{ const q=(G.firmas||[]).find(x=>x.pid===_x); return !!q&&q.llega===G.season+1&&G.budget===16&&q.price===0; }));
  // cada cosa de HOY que antes trababa
  const caso=(prep,ext)=>p.evaluate(([prep,ext])=>{ const g0=JSON.stringify({b:G.budget,w:G.wageCap}); G.charlas=[]; G.firmas=[]; const x=G.market.filter(q=>puedePrecontrato(q)&&q.rat<84&&pIsForeign(q)===!!ext&&jugadorTeAtiende(q).ok).sort((a,b)=>b.rat-a.rat)[0]; (0,eval)(prep); try{closeMod()}catch(e){} negStartPlayer(x.id); const ch=chPorJug(x.id); let r=null; if(ch){ let n=0; while(ch.est==='abierta'&&n++<4) chJugHace(ch,'trato'); chPinta(); r=ch.est==='acuerdo'&&chFirmar(ch.id); } const o=JSON.parse(g0); G.budget=o.b; G.wageCap=o.w; try{closeMod()}catch(e){} return r; },[prep,ext]);
  T('en rojo también (no se paga hoy)',await caso('G.budget=-3;G.wageCap=99999',0)===true);
  T('con el plantel lleno de gente que termina contrato',await caso('G.wageCap=99999;window._sq=G.squad.slice();while(G.squad.length<PLANTEL_MAX)G.squad.push(Object.assign({},G.squad[0],{id:"r"+G.squad.length,contract:G.season,wage:1}))',0)===true); await p.evaluate(()=>{ G.squad=_sq; });
  T('con el cupo de extranjeros lleno hoy',await caso('G.wageCap=99999;G.squad.slice(0,6).forEach(q=>{q._n=q.nat;q._n2=q.nat2;q.nat="BRA";q.nat2=""})',1)===true); await p.evaluate(()=>G.squad.forEach(q=>{ if(q._n){ q.nat=q._n; q.nat2=q._n2; delete q._n; delete q._n2; } }));
  // si de verdad no entra, lo dice antes y ofrece cómo
  const t=await p.evaluate(()=>{ G.charlas=[]; G.firmas=[]; G.squad.forEach(q=>q.contract=G.season+3); G.wageCap=Math.round(masaSalarial()*0.9); G.wageAmp=null; const x=G.market.filter(q=>puedePrecontrato(q)&&q.rat<84&&!pIsForeign(q)&&jugadorTeAtiende(q).ok).sort((a,b)=>b.rat-a.rat)[0]; negStartPlayer(x.id); const ch=chPorJug(x.id); let n=0; while(ch.est==='abierta'&&n++<4) chJugHace(ch,'trato'); chPinta(); const B=document.getElementById('chBox'), f=[...B.querySelectorAll('button')].find(z=>/Firmar el precontrato/.test(z.textContent)); const o={tx:(B.querySelector('.ch-traba')||{}).innerText||'',dis:!!f&&f.disabled}; chBajaSueldo(ch.id); o.re=ch.est; o.firma=chFirmar(ch.id); closeMod(); return o; });
  T('si los sueldos del año que viene no dan, lo explica y ofrece dos salidas',/temporada que viene/.test(t.tx)&&/Comisión/.test(t.tx)&&/hablar el sueldo/.test(t.tx)&&t.dis,t);
  T('volver a hablar el sueldo reabre la charla',t.re==='abierta'&&t.firma===false,t);
  T('si ya se había empezado a negociar con el club, pasa a precontrato',await p.evaluate(()=>{ G.charlas=[]; const x=G.market.filter(q=>puedePrecontrato(q)&&q.rat<84&&!pIsForeign(q)&&jugadorTeAtiende(q).ok)[0]; G.wageCap=99999; openNeg(x.id); const a=chPorJug(x.id), p0=a.pre; closeMod(); negStartPlayer(x.id); const z=a.pre; closeMod(); return !p0&&z===1; }));
  T('en las últimas fechas también se puede',await p.evaluate(()=>{ const w=G.week; G.week=41; const x=G.market.find(q=>!esLibre(q)&&q.contract===G.season&&q.loanFin===undefined); const r=puedePrecontrato(x); G.week=w; return r; }));
  T('uno con contrato largo no',await p.evaluate(()=>!puedePrecontrato(G.market.find(q=>!esLibre(q)&&q.contract>=G.season+2))));
  // llega
  T('la temporada siguiente se suma al plantel',await p.evaluate(()=>{ G.charlas=[]; G.firmas=[]; G.budget=60; const x=G.market.filter(q=>puedePrecontrato(q)&&q.rat<84&&!pIsForeign(q))[0]; firmaProgramar(x,{isPre:true,price:0,wage:20,years:3}); G.season++; for(let i=0;i<8;i++) firmasTick(); const y=G.squad.some(q=>q.id===x.id&&q.contract===G.season+3&&!q.freeAgent); G.season--; return y; }));
  // siendo técnico
  await arranca('dt',34);
  const d=await p.evaluate(()=>{ G.budget=4; G.wageCap=99999; presIA().rel=80; const x=G.market.filter(q=>puedePrecontrato(q)&&q.rat>=78&&q.rat<84&&!pIsForeign(q)&&askingPrice(q)>1.5&&jugadorTeAtiende(q).ok).sort((a,b)=>b.rat-a.rat); let hecho=0,tx='',n=0; for(const q of x.slice(0,12)){ const o={k:'jugador',pid:q.id,nombre:q.name,pos:q.pos,titulo:'t',estado:'abierto',season:G.season,id:'z'+n++}; tx=pedArranca(o); if(o.pre){ if(/precontrato/.test(tx)&&pedSale(o,q,0)) hecho=(G.firmas.find(f=>f.pid===q.id)||{}).llega===G.season+1?1:0; break; } } return {hecho,tx,n:x.length}; });
  T('siendo técnico, el presidente hace el precontrato aunque la ficha no se pueda pagar',d.hecho===1,d);
  T('sin errores',!er.length,er.slice(0,3)); await b.close(); console.log(`\n${ok} ✓ · ${mal} ✗`); process.exit(mal?1:0);
})();
