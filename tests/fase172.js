// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 172: siendo DT no te echan enseguida, el presidente
// administra el club y la charla entiende cómo se habla
// ═══════════════════════════════════════════════════════════════════════
//   NODE_PATH=/opt/node22/lib/node_modules node tests/fase172.js
const path = require('path'), { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0; const chk = (n, c, d) => { c ? ok++ : fail++; console.log(`  ${c ? '✓' : '✗'} ${n}${d !== undefined && d !== '' ? ' — ' + d : ''}`); };
const ARR = (modo, club) => `Math.random=(a=>()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; })(77);
  setModo('${modo}'); startGame('${club || 'boca'}'); document.getElementById('teamSelect').style.display='none'; await new Promise(r=>setTimeout(r,650)); try{ preseasonSaltear(); }catch(e){} closeMod(); autoFill();`;
(async () => {
  const b = await chromium.launch(), errs = [];
  const nueva = async (o) => { const p = await (await b.newContext(o || { viewport: { width: 1100, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) errs.push(m.text()); }); await p.goto(F, { waitUntil: 'load' }); await p.waitForTimeout(300); return p; };
  const ev = (p, modo, f, club) => p.evaluate(`(async()=>{ ${ARR(modo, club)} return await (${f})(); })()`);
  const [A, B, C, D] = await Promise.all([nueva(), nueva(), nueva(), nueva({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true })]);

  console.log('\n═══ LA PACIENCIA DEL PRESIDENTE ═══');
  const r = await ev(A, 'dt', `()=>{ const o={}, P=presIA(); const S0={my:2.4,op:0.7}; G._S=null;
    for(let i=0;i<40;i++){ presRel(-2,'pide'); } o.charla=P.rel; P.chM=null; P.rel=55; for(let i=0;i<30;i++) presRel(-9,'pelea'); o.pelea=P.rel; P.rel=55; P.chM=null;
    const pierde=()=>{ presResultado('L'); presPaciencia(); G.week++; }; for(let i=0;i<8;i++) pierde(); o.ocho=P.rel; o.ult8=!!P.ult; o.fin8=juegoTerminado();
    let n=8; while(!P.ult&&n<60){ pierde(); n++; } o.cuando=n; o.u=P.ult&&JSON.stringify(P.ult); o.msg=/puntos/.test(hbHilo('pres').slice(-1)[0].txt); o.txt=presRelTxt();
    const pts=P.ult.pts; let h=0; while(P.ult&&!juegoTerminado()){ presResultado('W'); presPaciencia(); h++; } o.salvo=!juegoTerminado()&&P.rel>=42; o.con=h+'/'+pts;
    for(let i=0;i<5;i++) pierde(); o.descansa=!juegoTerminado(); let m=0; while(!juegoTerminado()&&m<60){ pierde(); m++; } o.echado=juegoTerminado(); o.fallo=m+5;
    // la partida que quedó cerrada con la regla vieja, sin haber jugado
    P.pj=undefined; G.calendar.forEach(x=>{ if(!x.friendly){ x.played=false; x.result=null; } }); G._destMotivo='presDT'; G._fired=true; P.desde=G.season; saveGame(); G=null; loadGame(); o.vuelve=!juegoTerminado()&&presIA().rel===45&&!document.getElementById('destOv');
    G._fired=true; G.paused=true; G._destMotivo='presDT'; presIA().pj=20; saveGame(); G=null; loadGame(); o.noVuelve=juegoTerminado(); return o; }`);
  chk('pedir y quejarse 40 veces no te echa: queda arriba de 50 en el mes', r.charla >= 50, r.charla);
  chk('ni pelearse todas las semanas: el piso de lo que no es la cancha es 30', r.pelea === 30, r.pelea);
  chk('perder los ocho primeros no te echa ni abre un ultimátum', !r.fin8 && !r.ult8 && r.ocho >= 35, r.ocho);
  chk('perdiendo siempre, el ultimátum llega, avisa y dice cuántos puntos', r.cuando > 10 && r.msg && /Ultim/.test(r.txt), `partido ${r.cuando}, ${r.txt}`);
  chk('si sacás los puntos seguís, con la relación levantada', r.salvo, r.con);
  chk('después hay respiro, y si volvés a fallar, ahí sí te echa', r.descansa && r.echado, `${r.fallo} derrotas más`);
  chk('el que quedó afuera sin haber jugado ocho partidos vuelve al cargar', r.vuelve);
  chk('el que jugó y falló, no', r.noVuelve);

  console.log('\n═══ EL PRESIDENTE ADMINISTRA ═══');
  const a = await ev(B, 'dt', `async()=>{ const o={}, P=presIA(); P.perfil='equilibrado'; const xi=()=>new Set(Object.values(G.slots)); const L=G.squad.slice().sort((x,y)=>y.rat-x.rat), tit=L.find(p=>xi().has(p.id)), sup=L.filter(p=>!xi().has(p.id))[3];
    G.offers=[]; const of=(p,k)=>({player:p,from:'Porto',amount:Math.round(p.val*k*10)/10,type:'compra',week:G.week}); G.offers=[of(tit,3),of(sup,0.2)]; const dia=()=>{ G._dia159=(G._dia159||0)+1; presDia(); };
    const rn=Math.random; dia(); o.pregunta=/¿Usted qué dice\\?/.test(hbHilo('pres').map(m=>m.txt).join(' '))&&hbCx('pres').esp&&hbCx('pres').esp.k==='oferta'; o.noYa=G.offers.length;
    hablar('pres'); const bt=[...document.querySelectorAll('.ch-q')].map(x=>x.textContent); o.bot=bt.slice(0,3).join(' | '); hbDecir('ofno',null,'No'); hbCierra(); o.prot=tit._dtProtege===G.season;
    G.offers[0].amount=Math.round(tit.val*1.8*10)/10; for(let i=0;i<5;i++) dia(); o.queda=G.squad.includes(tit); o.vacia=!G.offers.some(x=>x.player===tit||x.player===sup); o.bajaNo=G.squad.includes(sup)||!!sup.club;
    const z=L.filter(p=>!xi().has(p.id)&&G.squad.includes(p)&&p!==sup).pop(); z.wantsOut=true; P.limp=undefined; P.preg=undefined; const n0=G.squad.length; G.week=2; dia(); o.lista=z.listed==='sale'||G.squad.some(p=>p.listed==='sale'); o.dijo=/Puse en venta/.test(hbHilo('pres').map(m=>m.txt).join(' '));
    const v=G.squad.find(p=>p.listed==='sale'); hbCx('pres').esp={k:'lista',pid:v.id}; hbDecir('no',null,'No'); o.saca=!v.listed; hbCx('pres').esp=null;
    // en pretemporada, sin jugar por los puntos, pasan los días y el club se mueve
    G.offers=[of(z,1.6)]; G.offers[0].d172=undefined; z.listed='sale'; Math.random=()=>0.01; for(let i=0;i<3;i++) dia(); Math.random=rn; o.vende=!G.squad.includes(z);
    // un trimestre de club
    G.budget=80; for(let w=6;w<20;w++){ G.week=w; gesSemana(); for(let i=0;i<7;i++){ G._dia159++; presDia(); spnDia(); } P.pj=5; } const k={}; P.hizo.forEach(x=>k[x.k]=1); o.k=Object.keys(k).join(' '); o.obra=obras().length+G.stadium.upgrades.concat(G.youth.upgrades).filter(u=>u.built).length; o.asu=gesEst().as.length; o.spon=(G.sponsors||[]).length; o.parte=/Le cuento el mes/.test(hbHilo('pres').map(m=>m.txt).join(' '));
    o.fun=(function f(x,d){ return d>5||!x||typeof x!=='object'?0:Object.values(x).reduce((t,y)=>t+(typeof y==='function'?1:f(y,d+1)),0); })(P,0);
    irTab('ges'); o.ges=document.getElementById('gesBox').innerText.includes('Lo que hizo'); presIr('cargo'); rPresTab(); o.desp=document.getElementById('presDespacho').innerText.includes('Lo que hizo');
    G.offers=[of(L.find(p=>G.squad.includes(p)),1.5)]; rOffs(); const h=document.getElementById('offsList').innerText; o.sinAceptar=!/Aceptar|Rechazar/.test(h)&&/Que no lo venda/.test(h); irTab('sec'); o.sec=/Que no lo venda/.test(document.getElementById('secBox').innerText);
    // nadie ofrece dos veces el récord
    const c=JSON.parse(JSON.stringify(L[0])); c.val=220; c.rat=91; c.age=20; o.tope=Math.max(...Array.from({length:80},()=>buildBuyOffer(c,false)).map(x=>x.amount)); return o; }`);
  chk('por un titular te pregunta antes de contestar', a.pregunta && a.noYa === 2, a.bot);
  chk('le decís que no lo venda y no lo vende, aunque ofrezcan bien', a.prot && a.queda);
  chk('las ofertas no quedan sin contestar', a.vacia);
  chk('pone en venta lo que sobra, te avisa, y si se lo pedís lo saca', a.lista && a.dijo && a.saca);
  chk('y vende, también en pretemporada', a.vende);
  chk('obras, áreas, sponsors: se ocupa de todo y queda anotado', /obra/.test(a.k) && /spon/.test(a.k) && /asu|area/.test(a.k) && a.obra > 0 && a.spon > 2 && a.asu <= 1, a.k);
  chk('una vez por mes te cuenta qué hizo', a.parte);
  chk('se ve en Gestión y en Presidencia; nada de funciones guardadas', a.ges && a.desp && a.fun === 0);
  chk('las ofertas no muestran Aceptar / Rechazar: opinás y decide él', a.sinAceptar && a.sec);
  chk('por una figura de 220M nadie ofrece 400', a.tope <= 320, a.tope);

  console.log('\n═══ LA CHARLA ═══');
  const FR = { dt: ['hola presi todo bien?', 'que ofertas hay?', 'a quien pensas vender', 'estas enojado conmigo', 'me vas a echar?', 'quiero renunciar', 'quien es el sponsor', 'subime el sueldo', 'cuando arreglas la cancha', 'que dice la gente', 'que hiciste esta semana', 'por que no me compras a nadie', 'jaja sos un crack', 'juego con linea de 5?', 'cuando cierra el mercado', 'los pibes no cobran', 'como ves a river', 'cual es el objetivo', 'que opinas del partido del domingo', 'y vos?', 'necesito tiempo', 'Presidente, necesito hablar con usted', 'los jugadores estan contentos', 'el equipo no esta rindiendo', 'perdon por el partido de ayer', 'se puede bajar el precio de las entradas?', 'la prensa me esta matando', 'estoy contento con el equipo', 'no quiero vender a nadie', 'me ofrecieron irme a otro club', 'que pensas hacer en el mercado', 'chau nos vemos'],
    pres: ['buenas profe como andas', 'cual es el once del domingo', 'quien es el mejor', 'quien viene peor', 'por que jugamos tan mal', 'quien patea los penales', 'te ves campeon?', 'estas contento aca?', 'a quien tenemos que vender?', 'cambia el esquema', 'jugas muy defensivo', 'hay algun lesionado', 'quien es el capitan', 'como estan fisicamente', 'necesito que ganes el domingo', 'como ves a river', 'sos un desastre', 'jaja', 'la comision esta nerviosa', 'que pasa con los pibes', 'que refuerzo necesitas', 'necesito hablar con vos', 'la gente esta enojada', 'queres que traiga a alguien?', 'el equipo corre poco', 'estas haciendo un buen trabajo', 'te voy a echar', 'cuanto tiempo necesitas', 'te doy 5 partidos', 'nos vemos'] };
  // Tres tandas más, escritas sin mirar las reglas: la primera vez no entendía 3 de cada 10
  FR.dt.push(...['Hola presidente, como esta?', 'quiero que me traigas un delantero que haga goles', 'tenes algun nombre en mente?', 'ese me gusta', 'y cuanto sale?', 'dale, hacelo', 'quedate tranquilo que vamos a ganar', 'estoy preocupado por los resultados', 'podes vender a alguien asi hacemos plata?', 'no me gusta como esta manejando el club', 'por que gastaste en la cancha y no en jugadores', 'quien se va a ir este año', 'me prometiste refuerzos', 'quiero renovar mi contrato', 'que te parecio el ultimo partido', 'necesitamos un arquero urgente', 'prestame a algun pibe', 'quiero que renueves a todos', 'cuanto me queda de contrato', 'gracias presi', 'buen dia presidente', 'quiero un 5 que marque', 'quien seria', 'me sirve', 'cuanto pide', 'necesito que la gente venga a la cancha', 'hay algo nuevo?', 'por que se fue tanta gente del plantel', 'le parece que estoy haciendo las cosas bien?', 'no llegamos con el fisico, hace falta un preparador', 'se puede jugar un amistoso?', 'el arbitro nos robo', 'a los pibes hay que cuidarlos', 'estoy podrido de las lesiones', 'que opina de mi equipo', 'me peleo con paredes', 'quien manda aca?', 'quiero mas dinero para el plantel', 'como quedamos con la deuda', 'descanse, mañana seguimos', 'que lindo dia', 'quiero un wing rapido', 'tiene que ser joven', 'cuanto tarda eso', 'le parece bien si pongo a los pibes?', 'no aguanto mas a la prensa', 'que hacemos con villa', 'el pasto esta horrible', 'hace falta un psicologo para el grupo', 'por que tardan tanto con el refuerzo', 'me banca hasta fin de año?', 'el sueldo de paredes es muy alto', 'quiero que me consulte antes de vender', 'llego alguna oferta por merentiel?', 'cuanto vale el plantel', 'tengo miedo de perder el clasico', 'nos conviene jugar la copa o la liga', 'subame el presupuesto', 'quien compra a mis jugadores', 'bueno dejemoslo ahi']);
  FR.pres.push(...['Hola, todo bien?', 'contame como venimos', 'me gustaria que juegue mas aranda', 'por que no lo pones', 'ponelo de titular', 'tenes que cambiar la forma de jugar', 'juga con dos delanteros', 'quiero que ataquemos mas', 'cuantos goles nos hicieron', 'quien esta para irse', 'no hay plata para traer a nadie', 'te traje a un delantero', 'que hacemos con los que no juegan', 'quien es el mas flojo del equipo', 'te falta caracter', 'me gusta como juega el equipo', 'vamos a pelear el campeonato?', 'descansa a los titulares', 'quien va al arco', 'gracias, suerte el domingo', 'buen dia profe', 'que equipo ponemos', 'quien esta rindiendo mas', 'por que sacaste a villa', 'quiero ver a los juveniles', 'necesitas algo?', 'te noto preocupado', 'como hacemos para ganarle a river', 'el arbitro nos robo', 'hay que mejorar en defensa', 'cuando vuelve el lesionado', 'trabaja mas las pelotas paradas', 'tenemos chances de salir campeones?', 'a merentiel lo quieren de afuera', 'cuanto falta para que empiece el campeonato', 'me hablaron mal de vos', 'estas cansado?', 'el plantel me pidio plata', 'quien es tu preferido', 'manda saludos al grupo', 'que lindo dia', 'como lo ves a aranda', 'le falta mucho para ser titular?', 'y de volante?', 'prefiero que jueguen los de experiencia', 'estan entrenando bien?', 'que opinas de la copa', 'por que no ganamos nunca de visitante', 'sos muy terco', 'dale mas libertad a los delanteros', 'quien hace los goles', 'hay bronca en el grupo?', 'cuanto falta para el clasico', 'te gusta algun jugador de river', 'me gustaria ganar algo este año', 'los de arriba no la meten', 'no confio en montero', 'como te llevas con paredes', 'necesito que vendas la idea a la gente', 'bueno dejemoslo ahi']);
  const ch = (p, modo) => ev(p, modo, `()=>{ const o={no:[],dom:[],rep:0}, q=hbQuien(), F=${JSON.stringify(FR[modo])}; hablar(q); F.forEach(t=>{ _hbNo=false; const c=hbCx(q), p0=c.perd||0; hbDecir('_txt',null,t); const R=hbHilo(q).slice(-3).map(m=>m.txt).join(' '); if(_hbNo||(c.perd||0)>p0) o.no.push(t); if(/Mario Domingo|Jaj/.test(R)) o.dom.push(t); });
    const u=()=>{ const h=hbHilo(q); let i=h.length-1; while(i>=0&&h[i].from!=='me') i--; return h.slice(i+1).map(m=>m.txt).join(' '); }; o.dig=t=>0; delete o.dig; const di=t=>{ hbDecir('_txt',null,t); return u(); };
    if(q==='pres'){ const p=G.squad.slice().sort((a,b)=>b.rat-a.rat)[0], ap=_ape(p); p.listed=null; di('no me vendas a '+ap); o.noVende=p._dtProtege===G.season&&p.listed!=='sale'; di('por que vendiste a '+ap); o.noVende=o.noVende&&p.listed!=='sale'; G.pedidosDT=[]; hbCx(q).esp=null; di('a '+ap+' lo quiero en venta'); o.enVenta=p.listed==='sale'; G.pedidosDT=[]; G.budget=60; const d=di('necesito un 9 y un central'); o.dos=pedidos().filter(x=>['DC','DFC'].includes(x.pos)).length; const v=di('hay plata? y que dice la gente'); o.dosIdeas=/caja/.test(v)&&/socios/.test(v); }
    else { const p=G.squad.find(x=>_enXI().has(x.id)&&x.pos!=='ARQ'); di('hablame de '+_ape(p)); const r=di('y si no rinde?'); o.sigue=r.includes(_ape(p)); o.vendo=/reemplaza|es titular|véndalo/.test(di('me llamaron por '+_ape(p)+', lo vendo?')); di('necesito hablar con vos'); o.sigue=o.sigue&&o.vendo; }
    if(q==='pres') o.trab=[].concat(presHabla('trabajo',null,{t:''})).join(' ').length>15&&!_hbNo; const a=di('hay lio con los sueldos y la plata?'), b2=di('hay lio con los sueldos y la plata?'); o.igual=a===b2; const z=di('blabla xyz qwe'); o.perdido=/\\?/.test(z);
    // lo que se lee: la palabra, no la sigla
    hbDice(q,'¿Le busco un DFI?'); hbPinta(); o.pal=/lateral izquierdo/.test(document.getElementById('hbHilo').innerText)&&!/\\bDFI\\b/.test(document.getElementById('hbHilo').innerText.split('\\n').pop()); return o; }`);
  const [c1, c2] = await Promise.all([ch(A, 'dt'), ch(C, 'pres')]);
  chk('al presidente: 92 frases normales, las entiende todas', c1.no.length === 0, c1.no.join(' / '));
  chk('al técnico: otras 90, las entiende todas', c2.no.length === 0, c2.no.join(' / '));
  chk('«el domingo» no es un jugador y «jaja» tampoco', c1.dom.length + c2.dom.length === 0, c1.dom.concat(c2.dom).join(' / '));
  chk('«no me vendas a…» lo protege (antes lo ponía en venta)', c1.noVende);
  chk('preguntar por qué vendió a uno no lo vende; pedirlo «en venta», sí', c1.noVende && c1.enVenta);
  chk('dos puestos en un mensaje son dos pedidos, y dos preguntas, dos respuestas', c1.dos === 2 && c1.dosIdeas, c1.dos);
  chk('«¿cómo ve mi trabajo?» contesta con palabras', c1.trab);
  chk('sigue el hilo: «¿y si no rinde?» es sobre el que venían hablando', c2.sigue);
  chk('no contesta dos veces lo mismo con las mismas palabras', !c1.igual && !c2.igual);
  chk('cuando no entiende, pregunta', c1.perdido && c2.perdido);
  chk('dice «lateral izquierdo», no «DFI»', c1.pal && c2.pal);
  // En el celular la caja de texto no se vuelve a crear: el teclado no se cierra
  const t = await ev(D, 'dt', `()=>{ const o={}; hablar('pres'); const i=document.getElementById('hbIn'); i.focus(); i.value='hola'; hbEscribe(); o.mismo=document.getElementById('hbIn')===i&&document.activeElement===i&&!i.disabled&&i.value===''; i.value='hay plata'; hbEscribe(); o.dos=document.getElementById('hbIn')===i; hbCierra();
    openPhone(); phTab('dt'); const j=document.getElementById('phIn'); j.focus(); j.value='que ofertas hay'; chatLibre(); o.cel=document.getElementById('phIn')===j&&document.activeElement===j; o.ancho=document.documentElement.scrollWidth<=innerWidth+1; closePhone(); return o; }`);
  chk('escribiendo seguido la caja no se cierra ni se bloquea (en la ventana y en el celular)', t.mismo && t.dos && t.cel && t.ancho, JSON.stringify(t));
  // Contraste de lo nuevo, de día y de noche
  const con = await ev(D, 'dt', `async()=>{ const lum=c=>{ const v=c.map(x=>{ x/=255; return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4); }); return .2126*v[0]+.7152*v[1]+.0722*v[2]; }, rgb=s=>(s.match(/[\\d.]+/g)||[]).map(Number);
    const mal=[]; for(const l of ['dia','noche']){ try{ localStorage.setItem('dt_luz',l); }catch(e){} document.documentElement.dataset.luz=l; P=presIA(); P.ult={pts:5,n:4,j:1,h:1,t:G.season}; presHizo('venta','vendió a X'); presIr('cargo'); rPresTab(); await new Promise(r=>setTimeout(r,60)); document.querySelectorAll('#presDespacho *').forEach(e=>{ if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||!e.offsetParent) return; let b=null,x=e; while(x&&!b){ const g=rgb(getComputedStyle(x).backgroundColor); if(g.length===3||g[3]>0.9) b=g.slice(0,3); x=x.parentElement; } const f=rgb(getComputedStyle(e).color).slice(0,3); if(!b) return; const L1=lum(f), L2=lum(b), k=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05); if(k<4) mal.push(l+':'+e.textContent.slice(0,30)+' '+k.toFixed(1)); }); } P.ult=null; return mal; }`);
  chk('lo nuevo se lee en las dos luces', con.length === 0, con.slice(0, 3).join(' · '));

  // Un guardado sin nada de esto sigue andando
  const g = await ev(B, 'dt', `()=>{ saveGame(); const raw=JSON.parse(leerSave()); ['pj','ult','ultPj','chM','hizo','limp','preg','sem','ent','stf','ges','gesR','refu','dia'].forEach(k=>delete raw.presIA[k]); (raw.offers||[]).forEach(o=>{ delete o.d172; }); localStorage.setItem('dtg_v7',SAVE_LZ+lzwComp(JSON.stringify(raw))); G=null; const l=loadGame(); for(let i=0;i<4;i++) advanceDay(true); return l&&presIA().rel>0&&Array.isArray(presIA().hizo||[]); }`);
  chk('una partida anterior carga y sigue', g);
  const P = await ev(C, 'pres', `()=>{ const n=(G.phoneMsgs||[]).length, h=G.presIA; for(let i=0;i<5;i++) advanceDay(true); G.offers=[buildBuyOffer(G.squad[5],false)]; rOffs(); return !h===!G.presIA&&/Aceptar/.test(document.getElementById('offsList').innerText); }`);
  chk('siendo presidente las ofertas las contestás vos, como siempre', P);
  const src = require('fs').readFileSync(path.resolve(__dirname, '..', 'director-tecnico.html'), 'utf8'), vis = {}; (src.match(/^(async )?function [A-Za-z0-9_$]+/gm) || []).forEach(x => { const k = x.split(' ').pop(); vis[k] = (vis[k] || 0) + 1; });
  const dob = Object.keys(vis).filter(k => vis[k] > 1);
  chk('ninguna función pisa a otra con el mismo nombre', dob.length === 0, dob.join(' '));
  chk('0 errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} en verde, ${fail} en rojo`); process.exit(fail ? 1 : 0);
})();
