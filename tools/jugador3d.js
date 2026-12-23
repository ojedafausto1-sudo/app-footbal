#!/usr/bin/env node
/* ═══ EL JUGADOR 3D DEL JUEGO, ESCULPIDO CON CUENTAS (Fase 140) ═══
 *
 *   node tools/jugador3d.js            → escribe jugador3d.js
 *
 * No hay ningún modelo bajado de internet: el cuerpo es un campo de distancias
 * (SDF) armado a mano —cabeza, brazos, piernas, camiseta, short, medias,
 * botines y peinados—, se lo convierte en malla (surface nets), se lo achica
 * con colapso de aristas (QEM) y se le calculan huesos, pesos, normales y
 * sombra propia (AO). La ropa son capas aparte sobre el cuerpo, con pliegues.
 *
 * Ejes: +y arriba, +z adelante, metros. 1,80 m. Pose de armado: brazos
 * abiertos 0,85 rad y piernas 0,12 (así la malla separa las axilas y los
 * muslos); el juego la lleva a brazos abajo con los huesos.
 */
const fs=require('fs'), path=require('path');
const V=(x,y,z)=>[x,y,z], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len=a=>Math.hypot(a[0],a[1],a[2]);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, ss=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); };
const smin=(a,b,k)=>{ const h=Math.max(k-Math.abs(a-b),0)/k; return Math.min(a,b)-h*h*k*0.25; };
const smax=(a,b,k)=>-smin(-a,-b,k);

// ── el esqueleto en la pose de armado ──────────────────────────────────
const AB=0.85, AP=0.12;                                  // brazos y piernas abiertos
const dA=V(Math.sin(AB),-Math.cos(AB),0), nA=V(-Math.cos(AB),-Math.sin(AB),0);   // eje del brazo y hacia la palma
const dP=V(Math.sin(AP),-Math.cos(AP),0), nP=V(Math.cos(AP),Math.sin(AP),0);
const HOM=V(0.182,1.452,-0.012), CODO=add(HOM,mul(dA,0.285)), MUN=add(CODO,mul(dA,0.255));
const CAD=V(0.095,0.93,0), ROD=add(CAD,mul(dP,0.43)), TOB=add(ROD,mul(dP,0.42));
// índice de hueso: los mismos que arma el juego (e3dEsqueleto)
const H={pelvis:0,cintura:1,pecho:2,cuello:3,cabeza:4, homI:5,codoI:6,manoI:7, homD:8,codoD:9,manoD:10, cadI:11,rodI:12,pieI:13, cadD:14,rodD:15,pieD:16};

// ── primitivas ─────────────────────────────────────────────────────────
const elip=(p,c,r)=>{ const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2], k0=Math.hypot(x,y,z);
  if(k0<1e-6)return -Math.min(...r); const k1=Math.hypot(x/r[0],y/r[1],z/r[2]); return k0*(k0-1)/k1; };
const cono=(p,a,b,ra,rb)=>{ const ba=sub(b,a),pa=sub(p,a),t=clamp(dot(pa,ba)/dot(ba,ba),0,1);
  return len(sub(pa,mul(ba,t)))-(ra+(rb-ra)*t); };
// a coordenadas de brazo: [a lo largo, hacia la palma, adelante]
const loc=(p,o,d,n)=>{ const q=sub(p,o); return [dot(q,d),dot(q,n),q[2]]; };
// ruido suave determinista (para los pliegues y los rulos)
const h3=(x,y,z)=>{ let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177); n=Math.imul(n^(n>>>13),1103515245); return ((n^(n>>>16))>>>0)/4294967295; };
const ruido=(x,y,z)=>{ const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-xi),v=s(y-yi),w=s(z-zi);
  let r=0; for(let i=0;i<8;i++){ const a=i&1,b=(i>>1)&1,c=i>>2; r+=h3(xi+a,yi+b,zi+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w); } return r*2-1; };

// ── la piel ────────────────────────────────────────────────────────────
function cabeza(q){                                        // q con x>=0
  let d=elip(q,[0,1.716,-0.012],[0.076,0.088,0.096]);
  d=smin(d,elip(q,[0,1.672,0.026],[0.062,0.082,0.068]),0.03);
  d=smin(d,elip(q,[0,1.612,0.052],[0.036,0.026,0.036]),0.034);          // mentón
  d=smin(d,cono(q,[0.052,1.650,0.004],[0.022,1.612,0.052],0.020,0.018),0.028);   // mandíbula
  d=smin(d,elip(q,[0.044,1.674,0.056],[0.024,0.018,0.024]),0.02);       // pómulo
  d=smin(d,cono(q,[0.010,1.7135,0.084],[0.046,1.712,0.066],0.0095,0.009),0.016);  // ceja
  d=smax(d,-(len(sub(q,[0.0315,1.694,0.103]))-0.0175),0.014);           // cuenca
  d=smin(d,len(sub(q,[0.0305,1.6925,0.0735]))-0.0125,0.004);            // ojo
  d=smin(d,cono(q,[0,1.700,0.092],[0,1.668,0.109],0.0078,0.0115),0.012); // nariz
  d=smin(d,len(sub(q,[0.0105,1.663,0.098]))-0.0085,0.008);
  d=smin(d,cono(q,[0,1.6405,0.0905],[0.018,1.6395,0.082],0.0062,0.0035),0.007);   // labios
  d=smin(d,cono(q,[0,1.6315,0.0895],[0.015,1.6325,0.082],0.0066,0.0035),0.006);
  { const e=sub(q,[0.079,1.688,-0.004]), c=Math.cos(0.25),s=Math.sin(0.25), z=e[2]*c+e[1]*s, y=e[1]*c-e[2]*s;   // oreja
    d=smin(d,elip([e[0]-0.004-z*-0.35,y,z],[0,0,0],[0.0085,0.031,0.019]),0.008); }
  return d;
}
const cuello=q=>smin(cono(q,[0,1.46,-0.020],[0,1.625,-0.010],0.061,0.0505),cono(q,[0.035,1.520,-0.028],[0.13,1.440,-0.018],0.032,0.034),0.04);
function brazo(q){
  const l=loc(q,HOM,dA,nA), L=0.285, F=0.255;
  let d=cono(q,HOM,add(HOM,mul(dA,0.12)),0.045,0.049);
  d=smin(d,cono(q,add(HOM,mul(dA,0.1)),CODO,0.046,0.036),0.03);
  d=smin(d,elip(l,[0.155,0.004,0.016],[0.085,0.036,0.034]),0.02);       // bíceps
  d=smin(d,elip(l,[0.135,-0.004,-0.018],[0.095,0.036,0.032]),0.02);     // tríceps
  d=smin(d,elip(l,[L+0.075,-0.002,0.004],[0.090,0.038,0.043]),0.025);   // antebrazo
  d=smin(d,cono(q,CODO,add(CODO,mul(dA,F)),0.036,0.0245),0.025);
  // la mano: palma, cuatro dedos apenas curvados y el pulgar hacia adelante
  const M=L+F;
  let m=elip(l,[M+0.052,0.004,0.000],[0.056,0.0165,0.041]);
  m=smin(m,elip(l,[M+0.004,0,0],[0.03,0.02,0.027]),0.02);
  const zd=[-0.0285,-0.0095,0.0095,0.0285], ld=[0.050,0.064,0.068,0.060];
  let ded=1e9;
  for(let i=0;i<4;i++){ const a=[M+0.092,0.002,zd[i]],b=[M+0.092+ld[i]*0.52,0.008,zd[i]*1.05],c=[M+0.092+ld[i]*0.95,0.024,zd[i]*1.02];
    ded=Math.min(ded,smin(cono(l,a,b,0.0098,0.0092),cono(l,b,c,0.0092,0.0078),0.004)); }
  m=smin(m,ded,0.010);
  m=smin(m,smin(cono(l,[M+0.026,0.006,0.030],[M+0.062,0.014,0.053],0.0135,0.0112),cono(l,[M+0.062,0.014,0.053],[M+0.092,0.020,0.057],0.0112,0.0088),0.005),0.014);
  return smin(d,m,0.014);
}
function pierna(q){
  const l=loc(q,CAD,dP,nP), K=0.43;
  let d=cono(q,CAD,ROD,0.086,0.052);
  d=smin(d,elip(l,[0.20,0.004,0.024],[0.17,0.062,0.056]),0.03);          // cuádriceps
  d=smin(d,elip(l,[0.345,-0.026,0.020],[0.062,0.032,0.034]),0.02);       // vasto interno
  d=smin(d,elip(l,[0.22,0,-0.026],[0.16,0.052,0.046]),0.03);             // isquios
  d=smin(d,elip(l,[K,0,0.018],[0.046,0.041,0.040]),0.018);               // rodilla
  d=smin(d,pantorrilla(l,0),0.02);
  return d;
}
function pantorrilla(l,inf){ const K=0.43;
  let d=cono(l,[K,0,0],[K+0.40,0,-0.004],0.049+inf,0.031+inf);
  d=smin(d,elip(l,[K+0.125,-0.014,-0.026],[0.115,0.037+inf,0.040+inf]),0.025);
  d=smin(d,elip(l,[K+0.115,0.018,-0.022],[0.105,0.032+inf,0.038+inf]),0.025);
  d=smin(d,elip(l,[K+0.18,0,0.012],[0.15,0.030+inf,0.030+inf]),0.02);     // tibia
  return d; }
const piel=p=>{ const q=[Math.abs(p[0]),p[1],p[2]];
  let d=Math.min(smin(cabeza(q),cuello(q),0.022),brazo(q));
  return Math.min(d,pierna(q)); };

// ── la ropa ────────────────────────────────────────────────────────────
const interp=(T,y)=>{ if(y<=T[0][0])return T[0]; for(let i=1;i<T.length;i++) if(y<=T[i][0]){ const a=T[i-1],b=T[i],t=(y-a[0])/(b[0]-a[0]),s=t*t*(3-2*t); return a.map((v,j)=>v+(b[j]-v)*(j?s:t)); } return T[T.length-1]; };
const TOR=[[0.80,.204,.146,.000],[0.86,.199,.142,.000],[0.94,.183,.131,.000],[1.02,.163,.116,.001],[1.10,.157,.109,.004],[1.20,.170,.117,.006],
  [1.29,.183,.126,.008],[1.37,.184,.121,.002],[1.425,.172,.104,-.007],[1.468,.140,.087,-.013],[1.50,.103,.077,-.015],[1.53,.078,.071,-.014],[1.58,.070,.066,-.014]];
function tubo(q,T){ const t=interp(T,q[1]), x=q[0]/t[1], z=(q[2]-t[3])/t[2], n=2.35, r=Math.pow(Math.pow(Math.abs(x),n)+Math.pow(Math.abs(z),n),1/n);
  return (r-1)*Math.min(t[1],t[2])*0.92; }
// Pliegues: tiran en diagonal desde la axila y se juntan en la cintura.
function plCam(p){ const x=p[0],y=p[1],z=p[2], ax=Math.abs(x), a=Math.atan2(x,z);
  const cint=ss(1.22,1.02,y), axi=ss(0.24,0.03,Math.hypot(ax-0.17,(y-1.36)*0.8));
  const f1=ruido(a*2.1+y*9,y*7-a*1.6,3.1), f2=ruido(a*4.2-y*15,y*11+a*2,9.7), f3=Math.sin((y*0.75+ax*1.0)*66+ruido(x*9,y*9,z*9)*2.6);
  return (f1*0.0060+f2*0.0034)*(0.45+0.75*cint)+f3*0.0030*axi; }
const LM=0.232, LS=0.345;                                 // largo de manga y de short
function camiseta(p){ const q=[Math.abs(p[0]),p[1],p[2]], l=loc(q,HOM,dA,nA);
  let t=tubo(q,TOR); t=smax(t,-(q[1]-0.846-0.010*Math.cos(Math.atan2(p[2],p[0])*2)),0.008);
  let m=cono(q,add(HOM,mul(dA,-0.03)),add(HOM,mul(dA,LM+0.02)),0.0495,0.0735);
  m=smin(m,elip(l,[0.085,-0.002,0],[0.095,0.058,0.062]),0.03);
  const pm=ruido(l[0]*17,Math.atan2(l[2],l[1])*1.5,5.3)*0.0050+ruido(l[0]*34,Math.atan2(l[2],l[1])*2.4,1.3)*0.0022;
  m=smax(m+pm,l[0]-LM,0.007);
  let d=smin(t+plCam(p),m,0.052);
  // el escote: un corte inclinado (más bajo adelante) y un ribete que lo sigue
  const yc=1.524-0.42*(q[2]+0.014), rr=Math.hypot(q[0]/0.0735,(q[2]+0.014)/0.0705);
  d=smax(d,q[1]-yc,0.006); d=smax(d,-Math.max((rr-0.93)*0.07,1.42-q[1]),0.004);
  d=smin(d,Math.hypot((rr-1)*0.072,(q[1]-yc+0.004)*0.62)-0.0082,0.005);
  return d; }
function short(p){ const q=[Math.abs(p[0]),p[1],p[2]], l=loc(q,CAD,dP,nP), a=Math.atan2(l[2],l[1]);
  let t=tubo(q,[[0.80,.166,.122,-.004],[0.88,.166,.124,-.006],[0.96,.156,.112,-.002],[1.03,.150,.105,.001],[1.06,.148,.104,.001]]);
  t=smax(t,q[1]-1.035,0.01); t=smax(t,0.815-q[1],0.03);
  let m=cono([l[0],l[1],l[2]*0.94],[-0.01,0.000,0],[LS+0.02,0.010,0],0.092,0.112);
  const pl=Math.sin(a*3+ruido(l[0]*6,a,2.2)*2.2)*0.0055*ss(0.08,LS,l[0])+ruido(l[0]*12,a*1.8,7.7)*0.0045;
  m=smax(m+pl,l[0]-LS,0.007); m=smax(m,-0.004-q[0],0.01);
  return smin(t,m,0.03); }
function media(p){ const q=[Math.abs(p[0]),p[1],p[2]], l=loc(q,CAD,dP,nP), K=0.43;
  let d=pantorrilla(l,0.0055); d=smin(d,elip(l,[K+0.185,0,0.022],[0.125,0.030,0.024]),0.02);   // canillera
  d+=Math.sin(l[0]*150)*0.0008*ss(K+0.30,K+0.38,l[0]);
  d=smax(d,(K+0.075)-l[0],0.006); d=smax(d,l[0]-(K+0.41),0.01);
  { const r=Math.hypot(l[1],l[2]+0.008); d=smin(d,Math.hypot(r-0.0525,(l[0]-(K+0.083))*0.45)-0.0055,0.006); }     // el elástico
  return d; }
function botin(p){ const q=[Math.abs(p[0]),p[1],p[2]], g=0.10, x=q[0]-TOB[0], z0=q[2], c=Math.cos(g), s=Math.sin(g), u=[(x*c-z0*s)*1.12,q[1],z0*c+x*s];
  let d=cono(u,[0,0.050,-0.040],[0,0.046,0.045],0.0375,0.040);
  d=smin(d,elip(u,[0.002,0.032,0.112],[0.047,0.030,0.068]),0.03);
  d=smin(d,elip(u,[-0.004,0.028,0.158],[0.036,0.022,0.036]),0.02);
  d=smin(d,cono(u,[0,0.102,-0.012],[0,0.062,0.004],0.0405,0.040),0.03);
  d=smax(d,0.012-u[1],0.006); d=smax(d,u[1]-0.118+0.25*Math.max(0,u[2]),0.006);
  // la suela
  d=smin(d,smax(elip(u,[0.001,0.014,0.052],[0.047,0.013,0.140]),0.006-u[1],0.004),0.004);
  return d; }

// ── los peinados ───────────────────────────────────────────────────────
// La línea del pelo: alta adelante, baja a los costados (atrás de la oreja) y en la nuca.
const linea=(q,sub0)=>{ const z=q[2], x=Math.abs(q[0]); const f=ss(0.035,0.085,z), y0=1.665+(1.752-1.665)*ss(-0.02,0.055,z)+0.014*f-0.018*ss(0.05,0.075,x)*f; return (y0-(sub0||0))-q[1]; };
const craneo=(q,i,ty)=>elip(q,[0,1.716+(ty||0)*0.5,-0.012],[0.076+i,0.088+i+(ty||0)*0.5,0.096+i]);
const PELOS={
  corto:p=>smax(craneo(p,0.0085+ruido(p[0]*60,p[1]*60,p[2]*60)*0.0025,0.004),linea(p),0.006),
  jopo:p=>{ let d=smax(craneo(p,0.0065,0.002),linea(p),0.006);
    const t=elip([p[0],p[1]-0.18*(p[2]-0.02),p[2]],[0.004,1.772,0.018],[0.062,0.040,0.080]); const r=ruido(p[0]*70,p[1]*26,p[2]*22)*0.005;
    return smin(d,smax(t+r,linea(p,-0.004),0.006),0.014); },
  rulos:p=>{ const r=ruido(p[0]*42,p[1]*42,p[2]*42)*0.0085+ruido(p[0]*84,p[1]*84,p[2]*84)*0.003;
    return smax(craneo(p,0.026,0.018)+r,linea(p,0.006),0.012); },
  largo:p=>{ let d=smax(craneo(p,0.011,0.004),linea(p,0.0),0.006);
    const n=elip(p,[0,1.640,-0.062],[0.074,0.088,0.040]); d=smin(d,smax(n+ruido(p[0]*55,p[1]*12,p[2]*30)*0.005,p[2]+0.012,0.012),0.02);
    return smax(d,-(cabeza([Math.abs(p[0]),p[1],p[2]])+0.004),0.002); },
  rodete:p=>{ let d=smax(craneo(p,0.0062,0.001)+Math.sin(p[0]*210)*0.0012,linea(p),0.006);
    return smin(d,len(sub(p,[0,1.782,-0.082]))-0.030+ruido(p[0]*70,p[1]*70,p[2]*70)*0.003,0.010); },
  trenzas:p=>{ const s=Math.sin(p[0]*185); let d=smax(craneo(p,0.0085,0.002)-Math.max(0,s)*0.0045-Math.sin(p[2]*160+(s>0?0:3))*0.0010,linea(p),0.005);
    for(let i=-2;i<=2;i++) d=smin(d,cono(p,[i*0.022,1.672,-0.098],[i*0.026,1.592,-0.094],0.0085,0.0060)+Math.sin(p[1]*260)*0.0011,0.007); return d; },
};

// ── malla: surface nets + proyección a la superficie ───────────────────
function mallar(f,bb,h){
  const [x0,y0,z0,x1,y1,z1]=bb, nx=Math.ceil((x1-x0)/h)+1, ny=Math.ceil((y1-y0)/h)+1, nz=Math.ceil((z1-z0)/h)+1;
  const F=new Float32Array(nx*ny*nz), id=(i,j,k)=>i+nx*(j+ny*k);
  const Q=6, lim=Q*h*0.5*Math.sqrt(3)*1.35+0.012;           // bloques lejos de la superficie: un solo valor
  for(let k=0;k<nz;k+=Q)for(let j=0;j<ny;j+=Q)for(let i=0;i<nx;i+=Q){ const c=f([x0+(i+Q/2)*h,y0+(j+Q/2)*h,z0+(k+Q/2)*h]), lejos=Math.abs(c)>lim;
    for(let kk=k;kk<Math.min(nz,k+Q);kk++)for(let jj=j;jj<Math.min(ny,j+Q);jj++)for(let ii=i;ii<Math.min(nx,i+Q);ii++) F[id(ii,jj,kk)]=lejos?c:f([x0+ii*h,y0+jj*h,z0+kk*h]); }
  const vid=new Int32Array(nx*ny*nz).fill(-1), P=[], T=[];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let m=0; const v=[]; for(let c=0;c<8;c++){ const d=F[id(i+(c&1),j+((c>>1)&1),k+(c>>2))]; v.push(d); if(d<0)m|=1<<c; }
    if(m===0||m===255)continue;
    let sx=0,sy=0,sz=0,n=0;
    for(let a=0;a<8;a++)for(const b of [a|1,a|2,a|4]){ if(b===a)continue; if((v[a]<0)===(v[b]<0))continue; const t=v[a]/(v[a]-v[b]);
      sx+=(a&1)+((b&1)-(a&1))*t; sy+=((a>>1)&1)+(((b>>1)&1)-((a>>1)&1))*t; sz+=(a>>2)+((b>>2)-(a>>2))*t; n++; }
    vid[id(i,j,k)]=P.length; P.push([x0+(i+sx/n)*h,y0+(j+sy/n)*h,z0+(k+sz/n)*h]);
  }
  const quad=(a,b,c,d,inv)=>{ if(a<0||b<0||c<0||d<0)return; if(inv)T.push([a,c,b],[a,d,c]); else T.push([a,b,c],[a,c,d]); };
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){ const s=F[id(i,j,k)]<0;
    if(s!==(F[id(i+1,j,k)]<0)) quad(vid[id(i,j-1,k-1)],vid[id(i,j,k-1)],vid[id(i,j,k)],vid[id(i,j-1,k)],!s);
    if(s!==(F[id(i,j+1,k)]<0)) quad(vid[id(i-1,j,k-1)],vid[id(i-1,j,k)],vid[id(i,j,k)],vid[id(i,j,k-1)],!s);
    if(s!==(F[id(i,j,k+1)]<0)) quad(vid[id(i-1,j-1,k)],vid[id(i,j-1,k)],vid[id(i,j,k)],vid[id(i-1,j,k)],!s); }
  P.forEach((p,i)=>P[i]=proy(f,p,2));
  return {P,T};
}
const grad=(f,p,e)=>{ e=e||0.0015; const g=[f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])]; const l=len(g)||1; return mul(g,1/l); };
const proy=(f,p,n)=>{ for(let i=0;i<n;i++){ const d=f(p); if(Math.abs(d)>0.02)break; p=sub(p,mul(grad(f,p),d*0.8)); } return p; };

// ── achicar: colapso de aristas con error cuadrático (Garland-Heckbert) ─
function achicar(M,f,objetivo,peso){
  const P=M.P.map(p=>p.slice()), T=M.T.map(t=>t.slice()), viva=T.map(()=>true), Q=P.map(()=>new Float64Array(10)), VT=P.map(()=>new Set());
  const nor=(a,b,c)=>{ const u=sub(b,a),v=sub(c,a); return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]; };
  T.forEach((t,i)=>{ const n=nor(P[t[0]],P[t[1]],P[t[2]]), A=len(n); if(A<1e-14){ } const N=mul(n,1/(A||1)), d=-dot(N,P[t[0]]), w=A*(peso?peso(P[t[0]]):1), v=[N[0],N[1],N[2],d];
    t.forEach(k=>{ VT[k].add(i); let z=0; for(let a=0;a<4;a++)for(let b=a;b<4;b++) Q[k][z++]+=v[a]*v[b]*w; }); });
  // los bordes abiertos (donde la ropa tapa la piel) no se comen: cada uno pone
  // un plano perpendicular muy pesado
  const ar=new Map(); T.forEach((t,i)=>{ for(let k=0;k<3;k++){ const a=t[k],b=t[(k+1)%3],c=a<b?a+','+b:b+','+a; ar.set(c,ar.has(c)?-1:i); } });
  ar.forEach((i,c)=>{ if(i<0)return; const [a,b]=c.split(',').map(Number), t=T[i], n=nor(P[t[0]],P[t[1]],P[t[2]]), e=sub(P[b],P[a]), L=len(e);
    let N=[e[1]*n[2]-e[2]*n[1],e[2]*n[0]-e[0]*n[2],e[0]*n[1]-e[1]*n[0]]; N=mul(N,1/(len(N)||1)); const v=[N[0],N[1],N[2],-dot(N,P[a])], w=L*L*60;
    [a,b].forEach(k=>{ let z=0; for(let x=0;x<4;x++)for(let y=x;y<4;y++) Q[k][z++]+=v[x]*v[y]*w; }); });
  const err=(q,p)=>{ const [x,y,z]=p; return q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9]; };
  const ver=new Int32Array(P.length), muerto=new Uint8Array(P.length), heap=[];
  const push=e=>{ heap.push(e); let i=heap.length-1; while(i){ const j=(i-1)>>1; if(heap[j].c<=heap[i].c)break; [heap[i],heap[j]]=[heap[j],heap[i]]; i=j; } };
  const pop=()=>{ const r=heap[0],l=heap.pop(); if(heap.length){ heap[0]=l; let i=0; for(;;){ let m=i; const a=2*i+1,b=a+1; if(a<heap.length&&heap[a].c<heap[m].c)m=a; if(b<heap.length&&heap[b].c<heap[m].c)m=b; if(m===i)break; [heap[i],heap[m]]=[heap[m],heap[i]]; i=m; } } return r; };
  const arista=(a,b)=>{ const q=Q[a].map((v,i)=>v+Q[b][i]); let mejor=null; const med=mul(add(P[a],P[b]),0.5);
    for(const p of [med,P[a],P[b]]){ const c=err(q,p); if(!mejor||c<mejor.c)mejor={c,p}; }
    push({c:mejor.c+len(sub(P[a],P[b]))**2*2e-7,p:mejor.p,a,b,va:ver[a],vb:ver[b]}); };
  const vec=k=>{ const s=new Set(); VT[k].forEach(t=>T[t].forEach(v=>v!==k&&s.add(v))); return s; };
  P.forEach((_,k)=>vec(k).forEach(v=>v>k&&arista(k,v)));
  let n=T.length;
  while(n>objetivo&&heap.length){ const e=pop(); if(muerto[e.a]||muerto[e.b]||ver[e.a]!==e.va||ver[e.b]!==e.vb)continue;
    const na=vec(e.a), nb=vec(e.b); let com=0; na.forEach(v=>nb.has(v)&&com++); if(com!==2)continue;        // que siga siendo una superficie
    let mal=false; for(const k of [e.a,e.b]) for(const t of VT[k]){ const tt=T[t]; if(tt.includes(e.a)&&tt.includes(e.b))continue;
      const n0=nor(P[tt[0]],P[tt[1]],P[tt[2]]), q=tt.map(v=>v===k?e.p:P[v]), n1=nor(...q); if(dot(n0,n1)<0.25*len(n0)*len(n1)){ mal=true; break; } } if(mal)continue;
    P[e.a]=e.p; for(let i=0;i<10;i++)Q[e.a][i]+=Q[e.b][i]; muerto[e.b]=1; ver[e.a]++;
    VT[e.b].forEach(t=>{ const tt=T[t]; if(tt.includes(e.a)){ if(viva[t]){ viva[t]=false; n--; tt.forEach(v=>VT[v].delete(t)); } } else { tt[tt.indexOf(e.b)]=e.a; VT[e.a].add(t); } });
    vec(e.a).forEach(v=>arista(e.a,v)); }
  const mapa=new Map(), P2=[], T2=[]; T.forEach((t,i)=>{ if(viva[i]) T2.push(t.map(v=>{ if(!mapa.has(v)){ mapa.set(v,P2.length); P2.push(P[v]); } return mapa.get(v); })); });
  return {P:P2,T:T2};
}

// ── los pesos de los huesos ────────────────────────────────────────────
function pesos(p,parte){
  const L=p[0]>=0?1:-1, q=[Math.abs(p[0]),p[1],p[2]], W={}, sum=(h,w)=>{ if(w>0.002)W[h]=(W[h]||0)+w; };
  const lado=L>0?'D':'I';
  // ⚠️ derecha del jugador = −x mirando a +z... en este juego `pd`/`bd` están en +x (Fase 72)
  const torso=(w)=>{ const y=q[1], a=ss(0.96,1.08,y), b=ss(1.10,1.28,y), c=ss(1.500,1.545,y)*(parte==='camiseta'?0.35:1), d=ss(1.560,1.612,y);
    sum(H.pelvis,w*(1-a)); sum(H.cintura,w*a*(1-b)); sum(H.pecho,w*b*(1-c)); sum(H.cuello,w*c*(1-d)); sum(H.cabeza,w*c*d); };
  const pie=()=>sum(H['pie'+lado],1);
  if(parte==='pelo'){ sum(H.cabeza,1); return W; }
  if(parte==='botin'){ const l=q[1]; const a=ss(0.125,0.085,l); sum(H['pie'+lado],a); sum(H['rod'+lado],1-a); return W; }
  const lb=loc(q,HOM,dA,nA), lp=loc(q,CAD,dP,nP);
  const enBrazo=(parte==='piel'&&brazo(q)<0.004&&lb[0]>-0.05)||(parte==='camiseta');
  if(enBrazo){ // qué tanto es brazo: cruza el plano del hombro
    // ⚠️ en la camiseta hay que mirar también cuánto se aleja del EJE del brazo:
    // el faldón está "a lo largo" del brazo abierto y se iba con el hombro.
    const lejos=parte==='camiseta'?ss(-0.055,0.085,lb[0])*ss(0.165,0.078,Math.hypot(Math.max(0,lb[1]),lb[2]*0.6)):ss(-0.045,0.055,lb[0]);
    const fal=parte==='camiseta'?0.42*ss(0.955,0.845,q[1])*ss(0.02,0.10,q[0]):0; if(fal>0){ sum(H['cad'+lado],fal); torso(1-fal); return W; }
    const w=lejos; torso(1-w); const c=ss(0.285-0.045,0.285+0.045,lb[0]), m=ss(0.54-0.022,0.54+0.022,lb[0]);
    sum(H['hom'+lado],w*(1-c)); sum(H['codo'+lado],w*c*(1-m)); sum(H['mano'+lado],w*c*m); return W; }
  if(parte==='short'){ const w=ss(-0.055,0.115,lp[0]+Math.abs(q[2])*0.10)*ss(-0.01,0.045,q[0]+Math.max(0,lp[0]-0.02)*0.6); torso(1-w); sum(H['cad'+lado],w); return W; }
  if(parte==='media'||(parte==='piel'&&q[1]<1.05)){ const c=ss(0.43-0.055,0.43+0.055,lp[0]), t=ss(0.85-0.035,0.85+0.02,lp[0]), w=ss(-0.06,0.06,lp[0]);
    sum(H.pelvis,1-w); sum(H['cad'+lado],w*(1-c)); sum(H['rod'+lado],w*c*(1-t)); sum(H['pie'+lado],w*c*t); return W; }
  torso(1); return W;
}

// ── todo junto ─────────────────────────────────────────────────────────
const PARTES={piel:0,camiseta:1,short:2,media:3,botin:4,pelo:5};
const vestido=p=>Math.min(piel(p),camiseta(p),short(p),media(p),botin(p));
// lo que la ropa tapa del todo no se dibuja
const tapada=p=>{ const c=camiseta(p), s=short(p), q=[Math.abs(p[0]),p[1],p[2]], m=media(p), b=botin(p), lb=loc(q,HOM,dA,nA), lp=loc(q,CAD,dP,nP);
  return (c<-0.005&&lb[0]<LM-0.085&&p[1]<1.455)||(p[1]<1.05&&q[0]<0.30&&lp[0]<LS-0.13)||(m<0.001&&lp[0]>0.43+0.135)||(b<0.004&&p[1]<0.10); };
function armar(nombre,f,bb,h,tris,peso){
  const t0=Date.now(), M=mallar(f,bb,h); let m=M;
  if(nombre==='piel'){ const T=M.T.filter(t=>!t.every(v=>tapada(M.P[v]))); const mp=new Map(),P=[]; const T2=T.map(t=>t.map(v=>{ if(!mp.has(v)){ mp.set(v,P.length); P.push(M.P[v]); } return mp.get(v); })); m={P,T:T2}; }
  const LOD=[]; tris.forEach((n,i)=>LOD.push(achicar(i?LOD[i-1]:m,f,n,peso)));
  console.log(nombre.padEnd(9),'malla',M.T.length,'→',LOD.map(l=>l.T.length+'t/'+l.P.length+'v').join(' · '),((Date.now()-t0)/1000).toFixed(1)+'s');
  return LOD.map((l,i)=>({parte:nombre.startsWith('pelo')?'pelo':nombre,P:l.P.map(p=>proy(f,p,1)),T:l.T,f,suave:i?0.007:0.0025}));
}
function vertices(L,solo){                                 // junta partes en un solo buffer
  const n=L.reduce((a,l)=>a+l.P.length,0), nt=L.reduce((a,l)=>a+l.T.length,0), B=Buffer.alloc(n*16), I=Buffer.alloc(nt*6); let o=0,io=0,base=0;
  L.forEach(l=>{ l.P.forEach(p=>{ const N=grad(l.f,p,l.suave);
      let ao=0; for(const s of [0.012,0.03,0.06,0.11]) { const d=(solo?Math.min(l.f(add(p,mul(N,s))),vestido(add(p,mul(N,s)))):vestido(add(p,mul(N,s)))); ao+=Math.max(0,s-d)/s*0.25; }
      const W=Object.entries(pesos(p,l.parte)).sort((a,b)=>b[1]-a[1]).slice(0,3), s=W.reduce((a,w)=>a+w[1],0);
      p.forEach((v,k)=>B.writeInt16LE(Math.round(v*16000),o+k*2));
      N.forEach((v,k)=>B.writeInt8(Math.round(v*127),o+6+k));
      for(let k=0;k<3;k++) B.writeUInt8(W[k]?+W[k][0]:0,o+9+k);
      const w0=Math.round((W[0]?W[0][1]/s:1)*255), w1=W[1]?Math.min(255-w0,Math.round(W[1][1]/s*255)):0;
      B.writeUInt8(w0,o+12); B.writeUInt8(w1,o+13);        // el tercero es lo que falta para 255
      B.writeUInt8(PARTES[l.parte],o+14); B.writeUInt8(Math.round(clamp(1-ao*(l.parte==='piel'&&p[1]>1.56?0.55:0.95),0,1)*255),o+15); o+=16; });
    l.T.forEach(t=>t.forEach(v=>{ I.writeUInt16LE(v+base,io); io+=2; })); base+=l.P.length; });
  return {n,t:nt,v:B.toString('base64'),i:I.toString('base64')};
}
async function principal(){
  const rap=process.argv.includes('--rapido'), h=rap?0.012:0.0078, hC=rap?0.010:0.0052;
  const cab=p=>p[1]>1.56?14:(Math.abs(p[0])>0.45?2.2:1);
  const TR=[['piel',piel,[-0.72,0.08,-0.17,0.72,1.84,0.17],rap?0.010:0.0060,[5400,1560,420],cab],
    ['camiseta',camiseta,[-0.44,0.79,-0.18,0.44,1.57,0.18],h,[3200,860,200],p=>p[1]>1.47?7:(p[1]<0.87?2:1)],
    ['short',short,[-0.32,0.54,-0.18,0.32,1.07,0.18],h,[1300,360,110]],
    ['media',media,[-0.28,0.04,-0.13,0.28,0.48,0.13],h,[800,240,90]],
    ['botin',botin,[-0.28,-0.02,-0.12,0.28,0.15,0.23],hC,[900,260,90]]]
    .concat(Object.keys(PELOS).map(k=>['pelo '+k,PELOS[k],[-0.13,1.55,-0.16,0.13,1.90,0.14],hC,[k==='trenzas'?1500:900,k==='trenzas'?340:260]]));
  const W=require('worker_threads');
  if(!W.isMainThread){ W.parentPort.on('message',i=>W.parentPort.postMessage([i,armar(...TR[i]).map(l=>vertices([l],l.parte==='pelo'))])); return; }
  const res=[]; let sig=0; const n=Math.min(4,require('os').cpus().length);
  await Promise.all(Array.from({length:n},()=>new Promise(ok=>{ const w=new W.Worker(__filename,{argv:process.argv.slice(2)}); const dale=()=>{ if(sig<TR.length) w.postMessage(sig++); else { w.terminate(); ok(); } }; w.on('message',([i,r])=>{ res[i]=r; dale(); }); w.on('error',e=>{ throw e; }); dale(); })));
  const une=L=>{ let base=0; const v=[],ix=[]; L.forEach(l=>{ v.push(Buffer.from(l.v,'base64')); const b=Buffer.from(l.i,'base64'); for(let k=0;k<b.length;k+=2) b.writeUInt16LE(b.readUInt16LE(k)+base,k); ix.push(b); base+=l.n; });
    return {n:base,t:L.reduce((a,l)=>a+l.t,0),v:Buffer.concat(v).toString('base64'),i:Buffer.concat(ix).toString('base64')}; };
  const pel={}; Object.keys(PELOS).forEach((k,i)=>pel[k]=res[5+i]);
  const O={v:1,esc:16000,huesos:H,
    pose:{hom:HOM,codo:CODO,mun:MUN,cad:CAD,rod:ROD,tob:TOB,ab:AB,ap:AP,cintura:[0,1.02,0],pecho:[0,1.20,0],cuello:[0,1.515,-0.018],cabeza:[0,1.585,-0.008],pelvis:[0,0.95,0]},
    cuerpo:[0,1,2].map(i=>une(res.slice(0,5).map(l=>l[i]))),pelo:pel};
  const txt='// GENERADO por tools/jugador3d.js — no editar a mano. El jugador 3D del juego (Fase 140).\nwindow.JUGADOR3D='+JSON.stringify(O)+';\n';
  const out=process.argv.find(a=>a.endsWith('.js')&&a!==process.argv[1])||path.join(__dirname,'..','jugador3d.js');
  fs.writeFileSync(out,txt); console.log(out,(txt.length/1024).toFixed(0)+' KB · cuerpo',O.cuerpo.map(c=>c.t+' triángulos').join(' / ')+' (el último es el de la sombra)');
}
if(require.main===module||!require('worker_threads').isMainThread) principal();
module.exports={piel,camiseta,short,media,botin,PELOS,pesos,vestido,H};
