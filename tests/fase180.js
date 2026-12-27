// FASE 180 — la pantalla de carga (con el porcentaje de verdad) y el recorrido
// que explica cada pantalla. NODE_PATH=/opt/node22/lib/node_modules node tests/fase180.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'..'); let ok=0,mal=0; const c=(n,v,x)=>{ v?ok++:mal++; console.log((v?'  ✓ ':'  ✗ ')+n+(x!==undefined?' — '+x:'')); };
(async()=>{
  let lento=0, sinBase=false;
  const srv=http.createServer((q,r)=>{ const f=decodeURIComponent(q.url.split('?')[0]), p=path.join(R,f); if(!fs.existsSync(p)||(sinBase&&f==='/players-db.js')){ r.writeHead(404); return r.end(); }
    r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp'}[path.extname(p)]||'application/octet-stream'});
    setTimeout(()=>fs.createReadStream(p).pipe(r),f==='/players-db.js'?lento:0); });
  await new Promise(k=>srv.listen(0,k)); const U='http://127.0.0.1:'+srv.address().port+'/director-tecnico.html';
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}), err=[];
  const pagina=async(o,ls)=>{ const x=await b.newContext({viewport:{width:1280,height:800},serviceWorkers:'block',...o}); await x.addInitScript(l=>{ for(const k in l) if(localStorage.getItem(k)===null) localStorage.setItem(k,l[k]);
      window.__l=[]; const m=()=>{ const e=document.getElementById('cg'); if(e){ const n=parseInt(e.querySelector('.cg-l b').textContent); if(__l[__l.length-1]!==n) __l.push(n); } }; new MutationObserver(m).observe(document,{childList:true,subtree:true,characterData:true}); },ls||{});
    const p=await x.newPage(); p.on('pageerror',e=>err.push(e.message)); return p; };

  console.log('La pantalla de carga');
  { const p=await pagina(); await p.goto(U); const s=await p.evaluate(()=>{ selectTeam('boca'); return [__l.length,!!document.getElementById('cg'),!!G]; }); c('en las pruebas automáticas va apagada y todo sigue de corrido',s[0]===0&&!s[1]&&s[2]); await p.context().close(); }
  const p=await pagina({},{dt_carga:'1',dt_rec_on:'1'});
  lento=1500; const nav=p.goto(U); await p.waitForFunction(()=>document.getElementById('cg'),null,{timeout:8000}); await p.waitForTimeout(700);
  const a=await p.evaluate(()=>{ const e=document.getElementById('cg'); return {base:!!window.PLAYERS_DB,pinto:performance.getEntriesByType('paint').length,alto:e.offsetHeight,txt:e.innerText}; });
  c('se ve mientras los jugadores todavía están bajando',!a.base&&a.pinto>0&&a.alto>600,a.txt.replace(/\n+/g,' | ').slice(0,130));
  await nav; await p.waitForTimeout(500); const l=await p.evaluate(()=>__l.slice());
  c('el porcentaje sólo sube y llega a 100',l.length>4&&l.every((v,i)=>!i||v>=l[i-1])&&l[l.length-1]===100,l.join(' '));
  c('se va sola cuando el juego está listo',await p.evaluate(()=>!document.getElementById('cg')&&document.querySelectorAll('#tsWizard .ts-opt').length>10));
  const html=fs.readFileSync(R+'/director-tecnico.html','utf8'), tot=+(html.match(/CG\.llega\(50,92,(\d+)\)/)||[])[1], i0=html.indexOf('CG.llega(50,92,'), g=html.indexOf('</script>',html.indexOf('<script>',i0)+8)-html.indexOf('<script>',i0);
  c('lo que se calcula que pesa el juego es lo que pesa (±15%)',Math.abs(g/tot-1)<.15,tot+' / '+g);
  sinBase=true; { const q=await pagina({},{dt_carga:'1'}); await q.goto(U); await q.waitForTimeout(600); c('si falta un archivo no queda tapando',await q.evaluate(()=>!document.getElementById('cg'))); await q.context().close(); } sinBase=false; lento=0;

  await p.evaluate(()=>{ __l.length=0; club170('boca'); document.querySelector('#clubFicha .cl-si').click(); });
  const v=await p.evaluate(()=>[!!document.getElementById('cg'),document.getElementById('cg')&&document.getElementById('cg').innerText,!!G]);
  c('al empezar una carrera se ve con el club elegido',v[0]&&/Boca Juniors/.test(v[1])&&!v[2]);
  await p.waitForFunction(()=>G&&!document.getElementById('cg'),null,{timeout:15000}); c('y después está la partida',await p.evaluate(()=>G.teamName==='Boca Juniors'));

  console.log('El recorrido');
  await p.waitForTimeout(1300); c('con una ventana abierta no aparece',await p.evaluate(()=>getComputedStyle(modOv).display!=='none'&&!_rec.t));
  await p.evaluate(()=>{ try{ autoFill(); preseasonSaltear(); }catch(e){} closeMod(); }); await p.waitForFunction(()=>_rec.t,null,{timeout:5000});
  const mide=()=>{ const C=document.querySelector('.rc-c').getBoundingClientRect(), H=document.querySelector('.rc-h').getBoundingClientRect(), W=innerWidth, A=innerHeight; const x=_rec.L[_rec.i];
    return {t:document.querySelector('#rcT').innerText,sel:x[0],dentro:C.left>=0&&C.top>=0&&C.right<=W+1&&C.bottom<=A+1,pisa:!!x[0]&&!(C.top>=H.bottom-1||C.bottom<=H.top+1),h:H.height,hv:H.top<A&&H.bottom>0}; };
  const recorre=async(q,k,esp)=>{ const L=[]; if(k) await q.evaluate(k=>{ recFin(); irTab(k); recEmpieza(k); },k); for(let n=0;n<9;n++){ if(!await q.evaluate(()=>!!_rec.t)) break; await q.waitForTimeout(esp||290); await q.evaluate(()=>recUbica()); L.push(await q.evaluate('('+mide+')()')); await q.evaluate(()=>recIr(1)); } return L; };
  const G1=await recorre(p); c('el primero tiene siete pasos y empieza por tu rol',G1.length===7&&/presidente de Boca/.test(G1[0].t),G1.map(x=>x.t).join(' · '));
  c('terminado, no vuelve a salir',await p.evaluate(async()=>{ irTab('ov'); await new Promise(k=>setTimeout(k,900)); return !_rec.t&&recVisto().ov===1; }));
  c('la primera vez en una página sale el suyo',await p.evaluate(async()=>{ irTab('mkt'); await new Promise(k=>setTimeout(k,1200)); const r=_rec.t&&_rec.k==='mkt'; recFin(); recMarca('mkt'); return r; }));
  c('el teclado anda: → sigue y Esc saltea',await p.evaluate(()=>{ recEmpieza('ov'); const d=k=>document.querySelector('.rc-c').dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true})); d('ArrowRight'); const i=_rec.i; d('Escape'); return i===1&&!_rec.t; }));
  c('saltear el primero apaga todos',await p.evaluate(async()=>{ irTab('sq'); await new Promise(k=>setTimeout(k,900)); return !_rec.t&&recVisto().no===1; }));
  c('y se vuelven a ver desde Oficina',await p.evaluate(async()=>{ irSec('oficina'); const t=/Cómo se juega/.test(document.getElementById('tab-hub').innerText); recMenu(); const n=document.querySelectorAll('.rc-m button').length; document.querySelector('.rc-m button').click(); await new Promise(k=>setTimeout(k,400)); const r=!!_rec.t; recFin(); return t&&n>=8&&r; }));
  c('una ventana que se abre lo esconde, no lo tapa',await p.evaluate(async()=>{ irTab('ov'); recEmpieza('ov'); showMod('<div>x</div>'); await new Promise(k=>setTimeout(k,400)); const a=_rec.t.style.display==='none'; closeMod(); await new Promise(k=>setTimeout(k,400)); const r=_rec.t.style.display===''; recFin(); return a&&r; }));

  // todas las páginas, los tres roles, compu y celular
  const rev=async(o,n)=>{ const q=await pagina(o,{dt_rec_on:'1',dt_rec:'{"no":1}'}); await q.goto('file://'+R+'/director-tecnico.html'); const M=[]; let tot=0;
    for(const rol of ['pres','dt','ambos']){ await q.evaluate(r=>{ recFin(); try{ setModo(r); }catch(e){} selectTeam('boca'); try{ autoFill(); preseasonSaltear(); }catch(e){} closeMod(); },rol); await q.waitForTimeout(700); await q.evaluate(()=>{ closeMod(); });
      for(const k of await q.evaluate(()=>Object.keys(REC180).filter(k=>recPasos(k).length))){ const esperados=await q.evaluate(k=>recPasos(k).length,k), L=await recorre(q,k,o.lento||240); tot+=L.length;
        if(L.length!==esperados) M.push(rol+' '+k+': faltan pasos ('+L.length+' de '+esperados+')'); L.forEach(x=>{ if(!x.dentro) M.push(rol+' '+x.t+': se sale'); if(x.pisa&&x.h>0) M.push(rol+' '+x.t+': tapa lo que explica'); if(x.sel&&(!x.hv||x.h<14)) M.push(rol+' '+x.t+': no marca nada'); }); } }
    const cont=await q.evaluate(()=>{ const R=[]; const lum=r=>{ const f=r.map(v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }); return .2126*f[0]+.7152*f[1]+.0722*f[2]; }, rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
      for(const luz of ['dia','noche']){ luzPoner(luz); recEmpieza('ov'); const f=lum(rgb(getComputedStyle(document.querySelector('.rc-c')).backgroundColor)); document.querySelectorAll('.rc-c h3,.rc-c p,.rc-b span,.rc-s').forEach(e=>{ const t=lum(rgb(getComputedStyle(e).color)), k=(Math.max(t,f)+.05)/(Math.min(t,f)+.05); if(k<4.5) R.push(luz+' '+e.className+e.tagName+' '+k.toFixed(1)); }); const s=document.querySelector('.rc-n').getBoundingClientRect(); if(s.height<40) R.push('botón de '+s.height); recFin(); } return R; });
    c(n+': cada explicación marca lo suyo, entra en la pantalla y no lo tapa',!M.length&&tot>30,tot+' pasos'+(M.length?' · '+M.slice(0,6).join(' · '):'')); c(n+': se lee de día y de noche',!cont.length,cont.join(' · ')); await q.context().close(); };
  await Promise.all([rev({},'compu'),rev({viewport:{width:360,height:740},isMobile:true,hasTouch:true},'celular')]);

  console.log('Entrar a un partido');
  const f=await p.evaluate(async()=>{ recFin(); closeMod(); G.day=7; __l.length=0; const o={}; startFullMatch(true); o.abre=!!document.getElementById('cg'); o.txt=(document.getElementById('cg')||{}).innerText||''; const m=FM&&FM.m;
    await new Promise(k=>setTimeout(k,400)); o.dos=!!document.querySelector('#cg .cg-t.dos'); o.quieto=FM?FM.ticks:0; const t0=performance.now(); while(CG.abierta()&&performance.now()-t0<60000) await new Promise(k=>setTimeout(k,50)); o.on3=_FM3.on; o.fin=!CG.abierta(); o.l=__l.slice(); const t1=FM.ticks; await new Promise(k=>setTimeout(k,2500)); o.corre=FM.ticks-t1; o.t1=t1; return o; });
  c('se ven los dos equipos y la bufanda es mitad y mitad',f.abre&&f.dos&&/Boca Juniors/.test(f.txt)&&/contra/.test(f.txt));
  c('el partido no arranca atrás de la pantalla',f.quieto===0&&f.t1<=6,f.quieto+' / '+f.t1); c('cuando se va, el 3D está dibujado y el partido corre',f.fin&&f.on3&&f.corre>5,f.l.join(' ')+' · '+f.corre+' pasos');
  c('sin nada guardado de más en la partida',await p.evaluate(()=>!Object.keys(G).some(k=>/rec|cg/i.test(k)&&/180|^_rec|^_cg/.test(k))));
  c('0 errores',!err.length,err.slice(0,3).join(' | '));
  await b.close(); srv.close(); console.log((mal?'❌ ':'✅ ')+ok+' en verde · '+mal+' en rojo'); process.exit(mal?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
