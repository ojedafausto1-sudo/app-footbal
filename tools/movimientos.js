#!/usr/bin/env node
/* tools/movimientos.js (Fase 162) — los movimientos de personas reales del 3D
 *
 *   node tools/movimientos.js <carpeta data de cmu-mocap> [mov3d.js]
 *
 * Lee las capturas de movimiento de la Carnegie Mellon University (BVH, 120 por
 * segundo), las pasa a nuestro esqueleto y escribe mov3d.js. Son de uso libre,
 * también comercial ("Use this data!  This data is free for use in research and
 * commercial projects worldwide"); piden nombrarlos, y el archivo lo hace.
 * Para bajar sólo lo que hace falta:
 *   git clone --depth 1 --filter=blob:none --no-checkout https://github.com/una-dinosauria/cmu-mocap
 *   y después `git checkout HEAD -- data/009/09_01.bvh …` con los de la lista L.
 */
const fs=require('fs'),path=require('path');
const R=process.argv[2],OUT=process.argv[3]||path.join(__dirname,'..','mov3d.js'); if(!R){ console.log('Falta la carpeta data de cmu-mocap'); process.exit(1); }
const Q={mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
 inv:a=>[-a[0],-a[1],-a[2],a[3]], ej:(x,y,z,t)=>{const s=Math.sin(t/2);return[x*s,y*s,z*s,Math.cos(t/2)];},
 rot:(q,v)=>{const[x,y,z,w]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];}};
function parse(file){const T=fs.readFileSync(file,'utf8'),i=T.indexOf('MOTION'),J=[],st=[];let cur=null,ch=0;
 for(const l of T.slice(0,i).split('\n')){const w=l.trim().split(/\s+/);
  if(w[0]==='ROOT'||w[0]==='JOINT'){cur={n:w[1],par:st.length?st[st.length-1]:-1,off:null,c0:0,nc:0};J.push(cur);st.push(J.length-1);cur.id=J.length-1;}
  else if(w[0]==='End'){st.push(-9);cur=null;}else if(w[0]==='}')st.pop();
  else if(w[0]==='OFFSET'&&cur&&!cur.off)cur.off=w.slice(1).map(Number);else if(w[0]==='CHANNELS'){cur.nc=+w[1];cur.c0=ch;ch+=cur.nc;}}
 const M=T.slice(i).split('\n'),nf=+M[1].split(/\s+/)[1],F=M.slice(3).filter(x=>x.trim()).map(l=>Float64Array.from(l.trim().split(/\s+/),Number));return{J,F,nf};}
const D=Math.PI/180,fk=(B,f)=>{const G=[],P=[];B.J.forEach((j,k)=>{const r=j.nc===6?3:0,c=j.c0+r,q=Q.mul(Q.mul(Q.ej(0,0,1,f[c]*D),Q.ej(0,1,0,f[c+1]*D)),Q.ej(1,0,0,f[c+2]*D));
 if(j.par<0){G[k]=q;P[k]=[f[0],f[1],f[2]];}else{G[k]=Q.mul(G[j.par],q);const o=Q.rot(G[j.par],j.off);P[k]=P[j.par].map((v,m)=>v+o[m]);}});return{G,P};};
// frames a 30 por segundo: {p:[x,y,z] cadera en metros nuestros, g:{hueso:cuaternión global}, pies:[izq,der] en el origen}
const MAPA={pelvis:'Hips',cintura:'Spine',pecho:'Spine1',cuello:'Neck1',cabeza:'Head',cadD:'LeftUpLeg',rodD:'LeftLeg',pieD:'LeftFoot',cadI:'RightUpLeg',rodI:'RightLeg',pieI:'RightFoot',homD:'LeftArm',codoD:'LeftForeArm',homI:'RightArm',codoI:'RightForeArm'};
// ⚠️ en nuestro cuerpo la «D» está en +x, que mirando a +z es la IZQUIERDA
const lee=(file,paso=4)=>{const B=parse(file),id=n=>B.J.findIndex(j=>j.n===n),T=fk(B,B.F[0]);const L=(a,b)=>Math.hypot(...T.P[id(a)].map((v,i)=>v-T.P[id(b)][i]));
 const pier=(L('LeftUpLeg','LeftLeg')+L('LeftLeg','LeftFoot')+L('RightUpLeg','RightLeg')+L('RightLeg','RightFoot'))/2,esc=0.85/pier;
 const ti={},A={homD:Q.ej(0,0,1,Math.PI/2),homI:Q.ej(0,0,1,-Math.PI/2)};A.codoD=A.homD;A.codoI=A.homI;for(const k in MAPA)ti[k]=Q.inv(T.G[id(MAPA[k])]);
 const altT=T.P[id('LeftFoot')][1],out=[];
 for(let f=1;f<B.F.length;f+=paso){const K=fk(B,B.F[f]),g={};for(const k in MAPA){let q=Q.mul(K.G[id(MAPA[k])],ti[k]);if(A[k])q=Q.mul(q,A[k]);g[k]=q;}
  const cc=K.P[id('LeftUpLeg')].map((v,i)=>(v+K.P[id('RightUpLeg')][i])/2*esc),up=Q.rot(g.pelvis,[0,0.02,0]);out.push({p:cc.map((v,i)=>v+up[i]),g,pD:K.P[id('LeftFoot')].map(v=>v*esc),pI:K.P[id('RightFoot')].map(v=>v*esc),tD:K.P[id('LeftToeBase')].map(v=>v*esc),tI:K.P[id('RightToeBase')].map(v=>v*esc)});}
 return{fr:out,esc,n:out.length};};

// clip [desde,hasta] en segundos · tag 0 normal, 1 defiende, 2 quieto, 3 patea
// Fase 191 (al final, para no correr a los de antes): 4 un salto (se usa clavado al momento en
// que está más arriba), 5 en guardia (el arquero: bajo, de costado, las manos afuera), 6 parado esperando
const L=`09_01 09_08 127_06 127_07 127_08 78_06 78_12 104_48 104_37 35_20 16_35 104_04 16_46
16_37 16_38 16_39 16_40 16_41 16_42 16_43 16_44 16_48 16_49 16_50 16_51 16_52 16_53 16_54
127_09 127_10 127_11 127_12 127_13 127_14 127_15 127_16 128_02 128_03 78_08 78_09 78_10 78_01 78_35
16_08 16_57 16_55 16_56 104_06 104_08 104_09 104_10 104_53:0.9: 104_54:0.8: 104_56::2.2 104_57::2.2 127_03:1.1: 127_04:1.3: 127_05
127_17 127_18 127_19 127_20 128_05 128_06 128_07
35_01 16_17 16_19 38_03 09_12 69_51 76_11 41_02:0:14 69_42:1:13 38_04:0:16
102_22:0.4::1 102_23:0.3::1 102_24:0::1 102_25:0::1 102_28:0::1
41_10:3:12:2 69_16:0:5 69_18:0:5
10_03:0::3 10_05:0::3 10_06:0::3 11_01:0::3 10_02:0::3
13_39:0.75:2.6:4 13_42:0.9:2.9:4 75_02:0.15:1.5:4 127_21:0.3:1.8:4
78_27:0.7:2.45:5 78_28:0.15:3.65:5 78_29:0.2:1.4:5 78_30:0.2:5.4:5 78_26:1.45:2.6:5
40_10:0:4.3:6 113_21:0.5:8:6 77_02:0.4:7.4:6 40_10:13:18.4:6`.trim().split(/\s+/);
const H=['pelvis','cintura','pecho','cuello','cabeza','homI','codoI','homD','codoD','cadI','rodI','pieI','cadD','rodD','pieD'],PAR={cintura:'pelvis',pecho:'cintura',cuello:'pecho',cabeza:'cuello',homI:'pecho',codoI:'homI',homD:'pecho',codoD:'homD',cadI:'pelvis',rodI:'cadI',pieI:'rodI',cadD:'pelvis',rodD:'cadD',pieD:'rodD'};
const dir=f=>{const s=f.split('_')[0];return`${R}/${s.padStart(3,'0')}/${f}.bvh`;},gau=(v,s)=>{const w=Math.ceil(s*3),k=[];for(let i=-w;i<=w;i++)k.push(Math.exp(-i*i/(2*s*s)));return v.map((_,i)=>{let a=0,b=0;for(let j=-w;j<=w;j++){let m=i+j;let e=v[Math.max(0,Math.min(v.length-1,m))];if(m<0)e=2*v[0]-v[Math.min(v.length-1,-m)];if(m>=v.length)e=2*v[v.length-1]-v[Math.max(0,2*v.length-2-m)];a+=e*k[j+w];b+=k[j+w];}return a/b;});};
const cl=[],q=[],r=[],c=[],pat=[],act=[];
for(const e of L){const[f,a,b,t]=e.split(':'),C=lee(dir(f)),F=C.fr.slice(Math.round((+a||0)*30),b?Math.round(+b*30):undefined),n=F.length,ini=c.length;
 const yaw=[];F.forEach((x,i)=>{const u=Q.rot(x.g.pelvis,[0,0,1]),w=Q.rot(x.g.pecho,[0,0,1]);let y=Math.atan2(u[0]+w[0],u[2]+w[2]);if(i){const d=y-yaw[i-1];y=yaw[i-1]+Math.atan2(Math.sin(d),Math.cos(d));}yaw.push(y);});
 const Y=gau(yaw,4),X=gau(F.map(x=>x.p[0]),5),Z=gau(F.map(x=>x.p[2]),5);
 // el piso de esta persona: el tobillo apoyado va a 0,08 (el nuestro)
 const ys=F.flatMap(x=>[x.pD[1],x.pI[1]]).sort((p,s)=>p-s),dy=0.08-ys[Math.floor(ys.length*0.12)];
 const vel=(k)=>F.map((x,i)=>{const p=F[Math.max(0,i-1)][k],s=F[Math.min(n-1,i+1)][k],h=(Math.min(n-1,i+1)-Math.max(0,i-1))/30;return Math.hypot(s[0]-p[0],s[1]-p[1],s[2]-p[2])/h;});
 const vD=vel('tD'),vI=vel('tI'),wD=vel('pD'),wI=vel('pI');
 for(let i=0;i<n;i++){const x=F[i],iy=Q.ej(0,1,0,-Y[i]),g={};for(const h of H)g[h]=Q.mul(iy,x.g[h]);
  for(const h of H){let l=PAR[h]?Q.mul(Q.inv(g[PAR[h]]),g[h]):g[h];if(l[3]<0)l=l.map(v=>-v);const m=Math.hypot(...l);for(let k=0;k<3;k++)q.push(Math.round(l[k]/m*32767));}
  const o=Q.rot(iy,[x.p[0]-X[i],0,x.p[2]-Z[i]]),j=Math.min(n-2,i),v=Q.rot(iy,[(X[j+1]-X[j])*30,0,(Z[j+1]-Z[j])*30]),yr=(Y[j+1]-Y[j])*30;
  r.push(...[o[0],x.p[1]+dy,o[2]].map(v=>Math.round(v*10000)),...[v[0],v[2],yr].map(v=>Math.round(Math.max(-32,Math.min(32,v))*1000)));
  const ap=(vt,va,p,ti)=>(Math.min(vt,va)<1.2&&p[1]+dy<0.17)?1:0;c.push(ap(vI[i],wI[i],x.pI)|(ap(vD[i],wD[i],x.pD)<<1));}
 if(t==='3'){let m=0,mi=0,l='D';for(const[k,s]of[[wD,'D'],[wI,'I']])k.forEach((v,i)=>{if(v>m){m=v;mi=i;l=s;}});pat.push([ini+mi,l,+m.toFixed(1)]);console.log(f,'patada en',mi,'con',l==='D'?'izquierda':'derecha',m.toFixed(1),'m/s de',n);}
 if(t==='4'){let m=0;for(let i=1;i<n;i++)if(r[(ini+i)*6+1]>r[(ini+m)*6+1])m=i;let a=m,b=m;while(a>0&&!c[ini+a-1])a--;while(b<n-1&&!c[ini+b+1])b++;act.push([ini+m,ini+a,ini+b]);console.log(f,'salto: despega',a,'arriba',m,'cae',b,'de',n,'·',(r[(ini+m)*6+1]/10000).toFixed(2),'m');}
 cl.push([f,ini,c.length,+t||0]);}
const b64=A=>Buffer.from(A.buffer,A.byteOffset,A.byteLength).toString('base64');
const s=`// GENERADO por tools/movimientos.js: movimientos de personas reales (Carnegie Mellon University, mocap.cs.cmu.edu).\n// "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."\nwindow.MOV3D=${JSON.stringify({v:1,fps:30,n:c.length,h:H,cl,pat,act})};\nwindow.MOV3D.q="${b64(Int16Array.from(q))}";\nwindow.MOV3D.r="${b64(Int16Array.from(r))}";\nwindow.MOV3D.c="${b64(Uint8Array.from(c))}";\n`;
fs.writeFileSync(OUT,s);console.log('cuadros',c.length,(c.length/30).toFixed(0)+'s',(s.length/1024|0)+' KB');
