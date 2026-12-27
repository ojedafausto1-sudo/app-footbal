// ¿De qué países compra cada liga? (Fase 187) Cuenta los pases reales que llegaron de AFUERA de la liga entre 2010 y 2025, por
// nacionalidad. Lo que imprime es la tabla ORI187 del juego.
//   node --max-old-space-size=4000 tools/traspasos-origen.js     (~20 s)
global.window={};const fs=require('fs'),R=require('path').join(__dirname,'..')+'/';
const load=y=>{window.PLAYERS_DB_HIST={};(0,eval)(fs.readFileSync(R+'players-hist-'+y+'.js','utf8'));return window.PLAYERS_DB_HIST[y];};
const O={};let prev=null;const D2={'Primera Nacional':'Liga ARG'};
for(let y=2010;y<=2025;y++){const D=load(y),m=new Map();D.forEach(r=>{const k=r[1]+'|'+(y-r[3]);if(m.has(k))m.set(k,0);else m.set(k,r)});
 if(prev)D.forEach(r=>{const b=y-r[3];let o=null;for(const d of[0,-1,1]){o=prev.get(r[1]+'|'+(b+d));if(o)break;}if(!o||o[5]===r[5]||(o[4]!==r[4]&&o[4]!==r[16]))return;
  if(!(r[7]>=0.3))return; const lg=D2[r[6]]||r[6],l0=D2[o[6]]||o[6];const x=O[lg]||(O[lg]={n:0,dom:0,af:{},fd:0});x.n++;x.loc=x.loc||{};if(l0===lg){x.dom++;x.loc[r[4]]=(x.loc[r[4]]||0)+1;}else x.af[r[4]]=(x.af[r[4]]||0)+1;});
 prev=m;}
const out=[];for(const lg in O){const x=O[lg];const L=Object.entries(x.af).sort((a,b)=>b[1]-a[1]).filter(e=>e[1]>=4&&e[0]!=='UNK').slice(0,16);out.push(JSON.stringify(lg)+':'+JSON.stringify(L.map(e=>e[0]+e[1]).join(' ')));}
console.log('{'+out.join(',\n  ')+'}');
