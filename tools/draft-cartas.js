// Arma draft-cartas.js, las cartas del modo Draft (Fase 113), con las cuentas
// del juego: la media de cada temporada sale de _filaAJugador (inflación del año
// y valor estimado incluidos), igual que en una partida de ese año.
//   node tools/draft-cartas.js            → escribe draft-cartas.js en la raíz
// Reglas: media 78 o más (Fase 184: con la escala nueva; antes 80) y con un valor del año (sin la tasación prestada de
// otro año, que trae homónimos); de cada jugador (nombre + año de nacimiento) hasta 3
// versiones, separadas por 3 años o más, las de mejor media primero (a igual
// media, la de más valor: es su pico). Orden estable (año, media, nombre), así el
// índice de cada carta no cambia si se vuelve a correr con los mismos datos: el
// código de un equipo (Fase 115) son índices.
const {chromium}=require('playwright'); const fs=require('fs'); const path=require('path');
const RAIZ=path.resolve(__dirname,'..'), F='file://'+path.join(RAIZ,'director-tecnico.html');
const MIN=78, VERS=3, SEP=3, DESDE=2000, HASTA=2026;
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
 const pg=await (await b.newContext()).newPage();
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('dt_fondo3d','0');}catch(e){}});
 await pg.goto(F,{waitUntil:'load'}); await pg.waitForTimeout(500);
 const todas=[];
 for(let y=DESDE;y<=HASTA;y++){
  if(y!==2026) await pg.evaluate(y=>new Promise(res=>cargarTemporada(y,()=>res())),y);
  const filas=await pg.evaluate(({y,MIN})=>{
   aplicarTemporada(y); const out=[];
   for(const r of window.PLAYERS_DB){
     const p=_filaAJugador(r,r[0],r[5]); if(p.rat<MIN) continue;
     // la tasación de OTRO año u otro club (Fase 74) trae homónimos: "Kaká" del
     // Brasiliense 2008 con los 55M del de Milan, "Ronaldo" del Paysandu con 91
     if(p.valRef) continue;
     out.push({n:p.name,p:p.pos,p2:p.pos2||'',r:p.rat,na:r[4]||'UNK',n2:r[16]||'',c:r[5],l:r[6],e:p.age|0,y,a:r[10]|0,v:p.val||0});
   }
   if(y!==2026) delete window.PLAYERS_DB_HIST[y];
   aplicarTemporada(2026); return out;
  },{y,MIN});
  todas.push(...filas); console.log(y,filas.length);
 }
 await b.close();
 // de cada jugador, hasta VERS versiones separadas. El mismo jugador puede
 // tener el año de nacimiento corrido en uno según la fecha de cada temporada
 // (Messi 2022 figura con 34 en el Inter Miami y 36 en el PSG): se agrupa por
 // nombre con dos años de tolerancia (Messi 2022 figura con 36 y con 34): si no, salían dos Messi en el mismo once.
 const nac={}; for(const f of todas){ (nac[f.n]=nac[f.n]||new Set()).add(f.y-f.e); }
 const ancla={}; for(const n in nac){ const a=[...nac[n]].sort((x,y)=>x-y); let base=null; ancla[n]={}; for(const v of a){ if(base===null||v-base>2) base=v; ancla[n][v]=base; } }
 for(const f of todas) f.k=f.n+'|'+ancla[f.n][f.y-f.e];
 const por={}; for(const f of todas){ (por[f.k]=por[f.k]||[]).push(f); }
 const elegidas=[];
 for(const k in por){
   const v=por[k].sort((a,b)=>b.r-a.r||b.v-a.v||a.y-b.y), ks=[];
   for(const f of v){ if(ks.length>=VERS)break; if(ks.every(q=>Math.abs(q.y-f.y)>=SEP)) ks.push(f); }
   elegidas.push(...ks);
 }
 elegidas.sort((a,b)=>a.y-b.y||b.r-a.r||(a.n<b.n?-1:a.n>b.n?1:0)||a.c.localeCompare(b.c));
 const clubs=[...new Set(elegidas.map(f=>f.c))].sort(), ligas=[...new Set(elegidas.map(f=>f.l))].sort();
 const ci={},li={}; clubs.forEach((c,i)=>ci[c]=i); ligas.forEach((l,i)=>li[l]=i);
 const c=elegidas.map(f=>[f.n,f.p,f.p2,f.r,f.na,f.n2,ci[f.c],li[f.l],f.e,f.y,f.a,+f.k.split('|')[1]]);
 const obj={v:5,min:MIN,cols:['nombre','pos','pos2','media','nac','nac2','club','liga','edad','anio','altura','nacimiento'],clubs,ligas,c};
 const txt='// Cartas del modo Draft (Fase 113). Lo genera tools/draft-cartas.js: no lo edites a mano.\n'+
   '// '+c.length+' cartas de '+DESDE+'-'+HASTA+', media '+MIN+' o más.\nwindow.DRAFT_CARTAS='+JSON.stringify(obj)+';\n';
 fs.writeFileSync(path.join(RAIZ,'draft-cartas.js'),txt);
 console.log('cartas',c.length,'clubes',clubs.length,'ligas',ligas.length,'bytes',txt.length,'errores',errs.slice(0,3));
})();
