// Saca los jugadores de cada temporada con las cuentas del juego (Fase 112).
// node tools/excel-dls.js <carpeta> 2000 2001 ... 2026  →  <carpeta>/<año>.json
// Después: python3 tools/excel-dls.py <carpeta>/<año>.json "DT DLS <año>.xlsx"
const {chromium}=require('playwright'); const fs=require('fs');
const path=require('path');
const F='file://'+path.resolve(__dirname,'..','director-tecnico.html');
const OUT=process.argv[2], YEARS=process.argv.slice(3).map(Number);
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
 const pg=await (await b.newContext()).newPage();
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('dt_fondo3d','0');}catch(e){}});
 await pg.goto(F,{waitUntil:'load'}); await pg.waitForTimeout(500);
 await pg.evaluate(()=>new Promise(res=>cargarTemporada(DLS_ANIO,()=>res())));
 for(const y of YEARS){
  if(y!==2026) await pg.evaluate(y=>new Promise(res=>cargarTemporada(y,()=>res())),y);
  const out=await pg.evaluate((y)=>{
   const seas=aplicarTemporada(y);
   const D=window.PLAYERS_DB, rows=[];
   const prim={}; const tags=[...new Set(D.map(r=>r[6]))];
   for(const lg of tags){ try{ (clubesDeCategoria(lg)||[]).forEach(c=>prim[lg+'|'+c]=1); }catch(e){} }
   const nacSet={}; try{ (clubesDeCategoria('Primera Nacional')||[]).forEach(c=>nacSet[c]=1);}catch(e){}
   const base=(pos,r)=>{const prof=ATTR_PROFILES[pos]||ATTR_PROFILES.MC,o={};for(const[k,m]of Object.entries(prof))o[k]=Math.max(35,Math.min(99,Math.round(r+m)));return o;};
   const H18=window.PLAYERS_DB_HIST[DLS_ANIO], idx=_dlsIdx(H18);
   const estima=(name,nac)=>{
     const edad=DLS_ANIO-nac;
     if(edad<16) return {k:'crear',por:'joven',edad:Math.max(0,edad)};
     const m=(idx.get(_tsNorm(name).trim())||[]).filter(r=>Math.abs((r[3]|0)-edad)<=1);
     if(!m.length) return {k:'crear',por:'no'};
     const eu=m.find(r=>DLS_EUROPA.includes(r[6]));
     if(eu) return {k:'buscar',club:eu[5],lg:eu[6]};
     return {k:'quizas',club:m[0][5],lg:m[0][6]};
   };
   for(const r of D){
     const p=_filaAJugador(r,r[0],r[5]);
     p.attrs=base(p.pos,p.rat); perfilar182(p);   // Fase 182: cada uno con su perfil
     const nm=dlsNombre(p.name), nac=y-(p.age||0), e=estima(p.name,nac), st=dlsStats(p);
     const lp=LIGA_PAIS[r[6]]||{};
     rows.push({nombre:nm.n, apellido:nm.a, completo:p.name,
       pos:p.pos, dlsPos:DLS_POS[p.pos]||p.pos, dlsPos2:p.pos2?(DLS_POS[p.pos2]||p.pos2):'',
       num:r[0]||'', pie:DLS_PIE[r[8]]||'', nat:dlsPais(r[4]), nat2:r[16]?dlsPais(r[16]):'',
       edad:p.age, nac, alt:r[10]||'', club:r[5], liga:LIGA_NOMBRE[r[6]]||r[6], ligaTag:r[6], pais:lp.p||'',
       val:Math.round((p.val||0)*100)/100, estimado:(p.valRef||p.valRec)?1:0, rat:p.rat, pot:p.pot,
       a:p.attrs, st:st?Object.fromEntries(st):null,
       cat:prim[r[6]+'|'+r[5]]?'Primera':(r[6]==='Liga ARG'?(nacSet[r[5]]?'Primera Nacional':'Ascenso / otra'):'2ª división'),
       est:e.k, estClub:e.club||'', estLg:e.lg?(LIGA_NOMBRE[e.lg]||e.lg):'', estEdad:e.edad});
   }
   if(y!==DLS_ANIO && y!==2026) delete window.PLAYERS_DB_HIST[y];
   aplicarTemporada(2026);
   return {year:y, seas, n:D.length, rows};
  },y);
  fs.writeFileSync(`${OUT}/${y}.json`,JSON.stringify(out));
  console.log(y,'base',out.seas,'filas',out.n);
 }
 console.log('errores',errs.slice(0,3));
 await b.close();
})();
