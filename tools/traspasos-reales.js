// ¿Cómo son los pases de verdad? (Fase 187) Cruza cada temporada de la carpeta con la siguiente y mira a los que cambiaron de club:
// cuánto subió o bajó el nivel del club (la misma escala de `clubRank`), según qué era en el que dejó (por valor) y su edad.
//   node --max-old-space-size=7000 tools/traspasos-reales.js 2005 2024 [--json=archivo]
const fs=require('fs'),R=require('path').join(__dirname,'..')+'/';const H=fs.readFileSync(R+'director-tecnico.html','utf8');
const infl=eval('('+H.match(/const INFL_TABLA=(\{[\s\S]*?\});/)[1]+')');const [,,a0=2008,a1=2024]=process.argv;
const N=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const T5=['Premier','España','Italia','Alemania','Francia'],SA=['Liga ARG','Primera Nacional','Brasil','Uruguay','Chile','Colombia','Paraguay','Perú','Ecuador','Bolivia','Venezuela'];
function carga(y){global.window={};eval(fs.readFileSync(R+`players-hist-${y}.js`,'utf8'));const D=window.PLAYERS_DB_HIST[y]||window.PLAYERS_DB_HIST[String(y)];const C={};D.forEach(r=>{const k=r[6]+'|'+r[5];(C[k]=C[k]||[]).push(r);});const niv={},rk=new Map();for(const k in C){const L=C[k].sort((a,b)=>b[7]-a[7]);niv[k]=52+Math.log10(Math.max(1,L.slice(0,15).reduce((a,r)=>a+r[7],0)*(infl[y]||1))/ 5)*17;L.forEach((r,i)=>rk.set(r,i));}
 const lg={};for(const k in niv){const l=k.split('|')[0];(lg[l]=lg[l]||[]).push(niv[k]);}for(const l in lg)lg[l]=lg[l].sort((a,b)=>b-a).slice(0,10).reduce((a,x,i,A)=>a+x/A.length,0);
 return{D,niv,rk,lg};}
const M=[];let prev=carga(+a0);
for(let y=+a0;y<+a1;y++){const nx=carga(y+1);const I=new Map();nx.D.forEach(r=>{const k=N(r[1])+'|'+r[4];(I.get(k)||I.set(k,[]).get(k)).push(r);});
 const cl=new Set(nx.D.map(r=>r[6]+'|'+r[5]));const dup={};prev.D.forEach(r=>{const k=N(r[1])+'|'+r[4];dup[k]=(dup[k]||0)+1;});
 for(const r of prev.D){const k=N(r[1])+'|'+r[4];if(dup[k]>1)continue;const L=(I.get(k)||[]).filter(x=>Math.abs(x[3]-r[3]-1)<=1);if(L.length!==1)continue;const x=L[0];if(x[5]===r[5]||N(x[5])===N(r[5]))continue;if(!cl.has(r[6]+'|'+r[5]))continue;
  const a=prev.niv[r[6]+'|'+r[5]],b=nx.niv[x[6]+'|'+x[5]];M.push({y,n:r[1],e:r[3],nat:r[4],v:r[7],a:r[5],b:x[5],la:r[6],lb:x[6],na:a,nb:b,rk:prev.rk.get(r),La:prev.lg[r[6]],Lb:nx.lg[x[6]],s:prev.D.length});}
 prev=nx;}
const _j=process.argv.find(a=>a.startsWith('--json=')); if(_j) fs.writeFileSync(_j.slice(7),JSON.stringify(M));
const q=(A,p)=>{A=A.slice().sort((x,y)=>x-y);return A.length?A[Math.floor(A.length*p)].toFixed(1):'-'};const li=(t,f)=>{const A=M.filter(f),d=A.map(m=>m.nb-m.na);console.log(t.padEnd(46),String(A.length).padStart(6),'p5',q(d,.05),'p25',q(d,.25),'med',q(d,.5),'p75',q(d,.75),'p95',q(d,.95));};
console.log('pases',M.length,'misma liga',(M.filter(m=>m.la===m.lb).length/M.length*100).toFixed(0)+'%');
for(const [t,f] of [['figura (top3)',m=>m.rk<3],['titular (4-11)',m=>m.rk>=3&&m.rk<11],['recambio (12-20)',m=>m.rk>=11&&m.rk<20],['suplente 21+',m=>m.rk>=20]]) for(const [u,g] of [['<=22',m=>m.e<=22],['23-27',m=>m.e>=23&&m.e<=27],['28-30',m=>m.e>=28&&m.e<=30],['31-32',m=>m.e>=31&&m.e<=32],['33+',m=>m.e>=33]]) li(t+' '+u,m=>f(m)&&g(m)&&m.na>=70);
const T=M.filter(m=>T5.includes(m.la)&&SA.includes(m.lb)&&m.na>=72);console.log('\nde las 5 grandes a Sudamérica',T.length);const E={};T.forEach(m=>{E[m.nat]=(E[m.nat]||0)+1});console.log(Object.entries(E).sort((a,b)=>b[1]-a[1]).slice(0,14).join(' '));
T.filter(m=>m.rk<6&&m.v>=3&&m.na>78).sort((a,b)=>b.v-a.v).slice(0,25).forEach(m=>console.log(m.y,m.n,m.e,m.nat,m.a,m.na.toFixed(0),'→',m.b,m.nb.toFixed(0),'€'+m.v,'#'+(m.rk+1)));
