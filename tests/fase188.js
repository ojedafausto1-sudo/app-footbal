// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 188: siendo DT te hablan como a un DT
// ═══════════════════════════════════════════════════════════════════════
//   NODE_PATH=/opt/node22/lib/node_modules node tests/fase188.js
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const H = path.resolve(__dirname, '..', 'director-tecnico.html'), F = 'file://' + H;
let ok = 0, fail = 0; const chk = (n, c, d) => { c ? ok++ : fail++; console.log(`  ${c ? '✓' : '✗'} ${n}${d !== undefined && d !== '' ? ' — ' + d : ''}`); };
// «presidente» dicho a vos: después de coma, antes de coma o al principio, y no «el presidente»
const VOC = String.raw`t=>{ t=String(t||'').replace(/<[^>]+>/g,''); return /(^|[^\wáéíóú]\s*)Presidente(?=\s*[,!…])/.test(t.replace(/\b([Ee]l|del|al) [Pp]residente/g,''))||/,\s*(presidente|PRESIDENTE)\b/.test(t)||/\b[Pp]resi\b/.test(t); }`;
const ARR = (modo, club, sem) => `Math.random=(a=>()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; })(${sem || 77});
  const voc=${VOC}; setModo('${modo}'); startGame('${club || 'boca'}'); document.getElementById('teamSelect').style.display='none'; await new Promise(r=>setTimeout(r,650)); try{ preseasonSaltear(); }catch(e){} closeMod(); try{ autoFill(); }catch(e){}
  const drena=()=>{ let d,g=0; while((d=dilemaBloqueante())&&g++<9) dilemaResolver(d.id,0); (G.dilemas||[]).filter(x=>x.resuelto===null).forEach(x=>{ try{ dilemaResolver(x.id,~~(Math.random()*2)); }catch(e){} }); try{ if(prensaPend()) prensaResolver(0); }catch(e){} try{ closeMod(); }catch(e){} };`;
(async () => {
  const b = await chromium.launch(), errs = [];
  const nueva = async o => { const p = await (await b.newContext(o || { viewport: { width: 1100, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && /188|msg|dil/.test(m.text())) errs.push(m.text()); }); await p.goto(F, { waitUntil: 'load' }); return p; };
  const ev = (p, modo, f, club, sem) => p.evaluate(`(async()=>{ ${ARR(modo, club, sem)} return await (${f})(); })()`);
  const P = await Promise.all([nueva(), nueva(), nueva(), nueva({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true })]);

  // Todo lo que llega en una temporada, ya como lo lee el usuario
  const temp = `()=>{ const o={n:0,mal:[],vos:[],mods:[],calla:0}, a=window.addPhoneMsg, s=window.showMod, cp=window.chatPush;
    window.addPhoneMsg=function(){ const x=G.phoneMsgs[0]; a.apply(this,arguments); const m=G.phoneMsgs[0]; if(m===x){ o.calla++; return; } o.n++; if(voc(m.body)) o.mal.push(m.from+': '+m.body.slice(0,120)); if(m.from===G.dt.name) o.vos.push(m.body.slice(0,90)); };
    window.showMod=function(h){ const t=String(h).replace(/<[^>]+>/g,' '); if(voc(t)) o.mods.push(t.replace(/\\s+/g,' ').slice(0,140)); return s.apply(this,arguments); };
    window.chatPush=function(th,q,t){ if(q!=='me'){ o.n++; const x=_tratoTxt(t); if(voc(x)||/hable con el técnico/.test(x)) o.mal.push('chat: '+x.slice(0,120)); } return cp.apply(this,arguments); };
    for(let i=0;i<46;i++){ drena(); const m=G.calendar.filter(x=>!x.played).sort((p,q)=>p.week-q.week)[0]; if(!m||juegoTerminado()) break; for(let k=0;k<8&&!(m.week<=G.week&&G.day>=7);k++){ const d=G.day; advanceDay(); drena(); if(G.day===d) break; } G.budget=Math.max(G.budget,30); simMatch(true); presIA().rel=60; presIA().ult=null; drena(); }
    o.log=G.log.filter(l=>voc(l.msg)).map(l=>l.msg); o.fn=JSON.stringify(G).length>0; o.sem=G.week; return o; }`;
  const [t1, t2, amb, cel] = await Promise.all([
    ev(P[0], 'dt', temp), ev(P[1], 'dt', temp, 'river', 5),
    ev(P[2], 'ambos', `()=>{ const o={}; const ult=()=>G.phoneMsgs[0]; o.ind=txt188('🎤 Presidente, <b>X</b> salió a criticar al técnico en una nota. ¿Qué hacemos?');
      addPhoneMsg('dt',G.dt.name,'😠 Presidente, <b>X</b> me está rompiendo el vestuario porque no es titular. Habla en los entrenamientos.','🧨'); o.de=ult().from; o.tx=ult().body;
      o.presi=/Presidente/.test(o.ind); G.confPend={hito:'goleada',dato:{gf:0,ga:4,rival:'Z'},week:1}; prensaModal(); o.gol=document.getElementById('modBody').innerText; G.confPend={hito:'bomba',dato:{monto:20,nombre:'Q'},week:1}; o.bom=prensaH('bomba')===PRENSA_HITOS.bomba; prensaResolver(0);
      gTab('ct'); o.ct=document.getElementById('curDT').innerText; o.hire=getComputedStyle(document.getElementById('availDTs')).display!=='none'; openPhone(); o.carp=document.getElementById('phCarpT').style.display; return o; }`),
    ev(P[3], 'dt', `()=>{ const o={};
      // la partida de la captura: guardada con los mensajes de antes
      const p=G.squad.find(q=>!q.injured); G._dt188=0; G.reunion={season:G.season,hecha:false}; const id='indz'; G.dilemas=[{id,did:'_indis',pid:p.id,txt:'',resuelto:null,week:G.week,ops:[{i:0,t:'⚖️ Multarlo (€100K)',d:''},{i:1,t:'🛡️ Protegerlo',d:''}]}]; G._dilemaAbierto=id;
      G.phoneMsgs=[{id:'a',type:'board',from:'Jefe de Seguridad',icon:'🎤',body:'🎤 Presidente, <b>'+p.name+'</b> salió a criticar al técnico en una nota. Ya lo tiene la prensa. Su autoridad hoy está en <b>50</b> (discutido). ¿Qué hacemos?',week:G.week,data:{dilema:id}},
        {id:'b',type:'board',from:'Tesorería',icon:'🏦',body:'💰 Balance del mes: <b>ganamos</b> €1M',week:G.week,data:null},{id:'c',type:'player',from:p.name,icon:'',body:'✍️ ¡Listo presidente! Pasé la revisión',week:G.week,data:null}];
      saveGame(); G=null; loadGame(); updateUI(); openPhone(); _phTab='all'; rPhone(); const T=document.getElementById('phScreen').innerText; o.t=T; o.n=G.phoneMsgs.length; o.reu=reunionPendiente();
      const bx=G.budget; const aut=autoridad(); dilemaResolver(id,0); o.aut=autoridad()-aut; o.r=presIA().rel; closePhone();
      o.carp=document.getElementById('phCarpT').style.display; gTab('ct'); o.ct=document.getElementById('curDT').innerText; o.hire=document.getElementById('availDTs').style.display; o.btn=/⬆/.test(document.getElementById('curStaff').innerText);
      gTab('dt'); o.dt=document.getElementById('tab-dt').innerText; irTab('pres'); o.pr=document.getElementById('tab-pres').innerText; irTab('pat'); o.pat=document.getElementById('patN188').innerText; o.sub=['oficina','mercado'].map(x=>sub149(x).map(y=>y.t).join(',')).join(','); irTab('ov'); o.ov=document.getElementById('tab-ov').innerText;
      // lo que decide el presidente te lo cuenta él, una vez y sin preguntarte
      G.phoneMsgs=[]; G.news=[]; const N0=[]; let mod=0; const s=window.showMod; window.showMod=function(){ mod++; return s.apply(this,arguments); };
      const D=DILEMAS.find(d=>d.id==='barra'), A=D.arma(), q='dilz'; G.dilemas=[{id:q,did:'barra',txt:A.txt,ops:A.ops.map((x,i)=>({i,t:x.t,d:x.d})),resuelto:null,week:G.week,bloquea:true}]; G._dilemaAbierto=q; _DIL_FX[q]=A.ops.map(x=>x.fx);
      addPhoneMsg('board',A.de,A.txt,'📣',{dilema:q}); dilemaModal(q); o.frena=dilemaFrena(); o.pres=G.phoneMsgs.map(m=>m.from+'|'+m.body); o.mod=mod; o.nw=G.news.length; o.P=presIA().name; window.showMod=s;
      // la oferta de fin de temporada entra con las demás, sin botones de vender
      const f=G.squad[3]; G.offers=[]; G.endSeasonOffers=[{playerId:f.id,name:f.name,club:'Real Madrid',fee:9}]; o.bt=(irTab('pres'),/Vender/.test(document.getElementById('presConfDetail').innerHTML)); presFinOfertas(); o.of=G.offers.length===1&&G.offers[0].player===f&&!G.endSeasonOffers.length;
      // la conferencia
      G.confPend={hito:'goleada',dato:{gf:0,ga:4,rival:'Z'},week:G.week}; prensaModal(); o.gol=document.getElementById('modBody').innerText; const m0=G.morale; prensaResolver(0); o.nwp=G.news[0].msg; window._pendingPressConf={oppName:'Z',gf:0,ga:1,comp:'Liga'}; const R=Math.random; let mal=0; for(let i=0;i<25;i++){ window._pendingPressConf={oppName:'Z',gf:i%3,ga:1,result:'WDL'[i%3],res:'WDL'[i%3],comp:'Liga'}; pressConf(); const h=document.getElementById('modBody').innerText+' '+JSON.stringify(window._pressConfFollowUp||''); if(/Vos (tiene|está)|mérito es de Vos|confiando en Vos|le da a Vos|· DT/.test(h)) mal++; closeMod(); } o.pc=mal;
      setDtRel(-60); o.rel=G.dtRel; o.sinVos=!G.phoneMsgs.some(m=>/respalda/.test(m.body));
      o.lim=JSON.stringify(G).includes('function')?1:0; return o; }`)]);

  console.log('\n═══ UNA TEMPORADA SIENDO DT ═══');
  for (const [n, t] of [['Boca', t1], ['River', t2]]) {
    chk(`${n}: nadie te dice «presidente» en los mensajes`, t.n > 120 && !t.mal.length, `${t.n} mensajes${t.mal[0] ? ', ' + t.mal[0] : ''}`);
    chk(`${n}: ni en las ventanas ni en lo último que pasó`, !t.mods.length && !t.log.length, t.mods[0] || t.log[0]);
    chk(`${n}: y no te llega ningún mensaje escrito por vos mismo`, !t.vos.length, t.vos[0]);
    chk(`${n}: lo que es del presidente no te llega`, t.calla > 3, t.calla);
  }
  console.log('\n═══ LA PARTIDA DE LA CAPTURA ═══');
  chk('«salió a criticarlo a usted», no «al técnico»', /Profe, .* salió a criticarlo a usted en una nota/.test(cel.t) && !/Presidente,|al técnico/.test(cel.t));
  chk('el balance del mes ya no está y el jugador te dice profe', cel.n === 2 && /Listo profe/.test(cel.t), cel.n);
  chk('se puede seguir contestando', /Multarlo/.test(cel.t) && cel.aut > 0, cel.aut);
  chk('la reunión de pretemporada no te espera a vos', !cel.reu);
  console.log('\n═══ LAS DECISIONES ═══');
  chk('lo que decide el presidente te lo cuenta él, en un solo mensaje', cel.pres.length === 1 && cel.pres[0].startsWith(cel.P + '|') && /barra/.test(cel.pres[0]), cel.pres.join(' / ').slice(0, 160));
  chk('sin ventana, sin frenarte y sin nota en el diario', !cel.frena && !cel.mod && !cel.nw);
  chk('las ofertas de fin de temporada van con las otras y no tenés el botón de vender', !cel.bt && cel.of);
  chk('no hay relación con vos mismo que se rompa', cel.rel >= 70 && cel.sinVos, cel.rel);
  console.log('\n═══ LA PRENSA ═══');
  chk('te preguntan por tu equipo y no te bancás a vos mismo', /su equipo/.test(cel.gol) && !/Bancamos al técnico|DT [+−-]/.test(cel.gol));
  chk('el diario dice que habló el técnico', /El técnico declaró/.test(cel.nwp), cel.nwp);
  chk('las repreguntas de después del partido, también', cel.pc === 0, cel.pc);
  console.log('\n═══ LAS PANTALLAS ═══');
  chk('en el celular no está la Carpeta (la firma él)', cel.carp === 'none');
  chk('no te podés despedir ni contratar a otro técnico, ni subir el cuerpo técnico', !/Despedir|Relación con vos|Sueldo/.test(cel.ct) && cel.hire === 'none' && !cel.btn);
  chk('«Mi DT» habla de vos', /Vos, el técnico/.test(cel.dt) && !/Pedidos del DT|Vos decidís los refuerzos|0 años/.test(cel.dt));
  chk('Presidencia no te muestra tu aprobación ni tus exigencias al técnico', !/Tus exigencias|Aprobación\s/.test(cel.pr) && /El presidente/.test(cel.pr));
  chk('las páginas que son sólo de él no están en el menú', !/Directiva|Tienda oficial|Encargar/.test(cel.sub) && /Patrocinios/.test(cel.sub));
  chk('Patrocinios dice quién se ocupa', /se ocupa/.test(cel.pat), cel.pat.slice(0, 60));
  chk('la portada no te manda a negociar', !/negociá, entrená/.test(cel.ov));
  console.log('\n═══ PRESIDENTE Y DT A LA VEZ ═══');
  chk('te siguen diciendo presidente, pero saben que el técnico sos vos', amb.presi && /criticarlo a usted/.test(amb.ind));
  chk('el lío del vestuario lo cuenta el ayudante, no vos', amb.de === 'Ayudante de campo' && !/me está rompiendo/.test(amb.tx), amb.de);
  chk('por una goleada contesta el técnico; por un fichaje caro, el presidente', /su equipo/.test(amb.gol) && amb.bom);
  chk('no te podés despedir, pero sí contratar a otro y firmar la Carpeta', !/Despedir/.test(amb.ct) && amb.hire && amb.carp === '');

  console.log('\n═══ NINGÚN MENSAJE QUEDA AFUERA ═══');
  const src = fs.readFileSync(H, 'utf8'), L = [...src.matchAll(/[`'"][^`'"\n]{0,60}Presi(?:dente)?[,!][^`\n]{0,160}/g)].map(m => m[0]);
  const st = await P[3].evaluate(`(()=>{ const voc=${VOC}; return ${JSON.stringify(L)}.map(t=>{ const r=txt188(t); return r===null||!voc(r)?null:r; }).filter(Boolean); })()`);
  chk('todas las frases del juego que empiezan con «Presidente» pasan por acá', L.length > 80 && !st.length, `${L.length} frases${st[0] ? ', ' + st[0].slice(0, 100) : ''}`);
  const pr = await P[2].evaluate(`(()=>{ setModo('pres'); startGame('boca'); const t='Presidente, X salió a criticar al técnico en una nota.', a=txt188(t); addPhoneMsg('board','Tesorería','💰 Balance del mes: x','🏦'); return a===t&&/Balance/.test(G.phoneMsgs[0].body); })()`);
  chk('siendo sólo presidente no cambia una coma', pr);
  chk('0 errores', !errs.length, errs[0]);
  await b.close(); console.log(`\n${ok} ✓   ${fail} ✗`); process.exit(fail ? 1 : 0);
})();
