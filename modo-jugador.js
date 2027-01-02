// ═══════════════════════════════════════════════════════════════════════
// SER JUGADOR (Fase 195, rehecho en la 205): UN ROL DE LA CARRERA
// ═══════════════════════════════════════════════════════════════════════
// No es un juego aparte: es la misma partida (`G`), con su calendario, sus copas y
// sus pantallas, y vos sos UNO del plantel (`p.yo`). El club lo manejan la IA: el
// técnico arma el once (`autoFill`) y el presidente compra y vende (`G.modo='dt'`).
// Lo tuyo vive en `G.jug`, plano. Se guarda en su propio lugar (`dt_jug2`): no pisa
// la partida de presidente o de técnico.
// El partido se juega de verdad: entero, en el 11v11 manejándote sólo a vos
// (`f._yo205`, en el html), o las jugadas que te tocan (`clv*`).
// Lo demás se engancha ENVOLVIENDO funciones del juego (`jugEnv`): sin `G.jug`,
// cada una hace exactamente lo de siempre.
const JUG={x:null,cam:null,salta:0,msg:0,mud:0,real:null,fal:null,listo:0,resv:null};   // de la pantalla, no de la partida
const _J=()=>G&&G.jug||null, esJug=()=>!!(G&&G.jug);
const _jp=()=>G&&G.squad&&G.squad.find(p=>p.yo)||null;
const jcl=(x,a,b)=>Math.max(a,Math.min(b,x)), jn1=x=>Math.round(x*10)/10, jn2=x=>Math.round(x*100)/100, jel=L=>L[~~(Math.random()*L.length)], jco=x=>String(x).replace('.',',');
const jPl=v=>v>=1000?'€'+jco((v/1000).toFixed(v>=10000?0:1))+' M':'€'+Math.round(v)+'k';
const jPn=k=>(JUG_PU.find(x=>x[0]===k)||[k,k])[1];
// los atributos de cada puesto y cuánto pesa cada uno en tu media
const MJ_AT={ARQ:{REF:'Reflejos',ATA:'Manos',POS:'Ubicación',SAQ:'Saque',VEL:'Salida',FIS:'Físico'},X:{VEL:'Velocidad',TIR:'Remate',PAS:'Pase',REG:'Gambeta',DEF:'Defensa',FIS:'Físico'}};
const MJ_W={ARQ:{REF:.26,ATA:.26,POS:.22,SAQ:.1,VEL:.08,FIS:.08},DEF:{DEF:.38,FIS:.2,VEL:.16,PAS:.14,REG:.07,TIR:.05},MED:{PAS:.3,REG:.2,FIS:.15,DEF:.15,TIR:.1,VEL:.1},DEL:{TIR:.3,VEL:.2,REG:.2,FIS:.15,PAS:.1,DEF:.05}};
// ═══ LA VIDA ═══ [id, quién, texto, [[botón, efecto, respuesta], …], condición]. Efecto: {mo ánimo, dt técnico, pl miles, fa fama, fi piernas}
const MJ_E=[
  ['vieja','Tu vieja','«Nene, no quiero molestar. El techo de la cocina otra vez. Vos tranquilo, comé bien.»',[['Arreglarle el techo',{pl:-8,mo:8},'Te mandó una foto con el techo y un tupper. El tupper llegó al otro día.'],['Comprarle una casa',{pl:-90,mo:16,fa:3},'Lloró una semana. Vos también, pero no se lo contaste a nadie.'],['«El mes que viene, vieja»',{mo:-6},'«Sí, mi amor, no hay apuro.» Duele más que un pisotón.']]],
  ['bar','Tu cuñado','«Escuchame: un bar. Temático. De vos. Ponés la plata y yo pongo el trabajo.»',[['Poner la plata',{pl:-40,az:[.3,{pl:130},'El bar explota. Tu cuñado, por primera vez en la vida, tenía razón.',{mo:-7},'El bar duró siete semanas. El cuñado dice que «faltó marketing».']},''],['Decirle que no',{mo:2},'Ahora en los asados te sirve el último.'],['Ofrecerle trabajo de chofer',{pl:-6,mo:4},'Maneja pésimo, pero por lo menos no abre un bar.']]],
  ['boliche','Un compañero','«Esta noche salimos todos. Jugamos en tres días, no pasa nada. Hay un lugar que no entra nadie con celular.»',[['Ir',{mo:9,fi:-14,az:[.45,{fa:2},'Nadie se enteró de nada. Creo.',{dt:-12,fa:5},'Todo el mundo con celular. Sos tendencia bailando arriba de un parlante.']},''],['Ir y volver a la una',{mo:5,fi:-5},'A la una estabas en tu casa. Bueno, a la una y media.'],['Quedarte durmiendo',{mo:-3,dt:4,fi:3},'El técnico se enteró de quiénes fueron. Y de quién no.']]],
  ['periodista','Un panelista de la tele','Dijo al aire que sos «un jugador de videos de quince segundos».',[['Contestarle en la cancha',{mo:5,pr:1},'No dijiste nada. Recortaste la nota y la pegaste en el vestuario.'],['Llamar al programa',{fa:7,dt:-4},'Cuarenta minutos al aire a los gritos. Récord de audiencia.'],['Invitarlo a un asado',{pl:-1,mo:3},'Comió por tres. La semana siguiente fuiste «una promesa interesante».']]],
  ['botines','Tu representante','«Dos marcas de botines. Una paga más y los hace con cartón. La otra paga la mitad y son una seda.»',[['La que paga más',{pl:60,fi:-6},'Entró la plata. Y una ampolla del tamaño de una moneda.'],['Los cómodos',{pl:28,mo:4},'Parece que jugás descalzo, pero en el buen sentido.'],['Jugar con los de siempre, pintados',{fa:6,mo:3},'Alguien se dio cuenta y te hizo famoso. «El pibe de los botines pintados.»']]],
  ['barrio','Los pibes del barrio','Quieren que vayas a jugar el picado del sábado, en la canchita de tierra. Como antes.',[['Ir y jugar',{mo:14,fi:-4,az:[.9,{fa:3},'Te hicieron dos caños. Hacía años que no te reías así.',{les:2},'Pisaste un pozo. Dos semanas. Al técnico le dijiste que fue en la escalera.']},''],['Ir a mirar y llevar gaseosa',{mo:8,pl:-1},'Te pidieron que entres igual. Aguantaste.'],['Arreglarles la canchita',{pl:-35,mo:12,fa:8},'Le pusieron tu nombre. Mal escrito, pero tu nombre.']]],
  ['vestuario','Un referente','«Pibe, acá el que llega último ceba. Y canta.» Te están midiendo.',[['Cantar una cumbia',{mo:6,dt:2},'Cantaste horrible con una convicción tremenda. Ya sos uno de ellos.'],['Cebar callado',{dt:3},'Te salieron bien los mates. Eso acá vale más que un gol.'],['«Yo vengo a jugar, no a cebar»',{mo:-9,fa:2},'Se hizo un silencio. Dos semanas sin que nadie te pase la pelota en los reducidos.']],()=>_J().nuevo===1],
  ['video','El técnico','«Armé un video tuyo. Dura once minutos y son todos errores. ¿Lo vemos?»',[['Verlo entero',{dt:8,mo:-3,xp:1},'Dolió, pero aprendiste. Al final te puso una buena.'],['Pedirle los aciertos también',{dt:3,mo:3},'Duraba cuarenta segundos.'],['Inventar un turno médico',{dt:-7},'Te vio en la cafetería.']]],
  ['banca','El técnico','«Vas a ir al banco. No es un castigo. Bueno, un poco sí.»',[['Aceptarlo y entrenar el doble',{dt:10,fi:-4,xp:1},'Te vio solo en la cancha, a la noche, pateando. No dijo nada.'],['Pedirle explicaciones',{dt:-3,mo:2},'Te las dio. Con pizarrón.'],['Quejarte con el representante',{dt:-10,fa:4},'Al otro día salió en todos lados. Él también lee.']],()=>_J().dt<48],
  ['rival','Un mensaje privado','Te escriben del clásico rival. «Acá te cuidamos. Pensalo.»',[['Mostrárselo a tu presidente',{dt:5,pl:20,mo:2},'Te mejoraron el contrato ese mismo día, por las dudas.'],['Responder con un emoji que piensa',{fa:9,mo:-3},'Lo filtraron. En tu tribuna hay una bandera que no te gusta.'],['Borrarlo',{mo:3},'Algunas cosas no se contestan.']]],
  ['cadena','La tía Chela','Tu tía te pide un video saludando a la prima por los quince. Y a la otra prima. Y al kiosquero.',[['Grabar los catorce videos',{mo:5,fa:1},'El del kiosquero salió tan bien que te fía de por vida.'],['Mandar uno para todos',{mo:1},'La tía dice que se notó.'],['Clavarle el visto',{mo:-5},'Navidad va a ser larga.']]],
  ['inversion','Un ex compañero','«Cripto, hermano. Se duplica en un mes. Yo ya metí la casa.»',[['Meter unos pesos',{pl:-25,az:[.28,{pl:75},'Se triplicó y saliste a tiempo. Ni vos sabés cómo.',{mo:-5},'La moneda se llamaba CABRA. Ya no existe. Tu ex compañero tampoco contesta.']},''],['Plazo fijo',{pl:4},'Aburrido, seguro y te invitaste una cena.'],['Preguntarle dónde vive ahora',{mo:3},'«En lo de mi vieja», dijo. Te quedaste con esa.']]],
  ['streaming','Pepo Stream','«Vení a jugar un rato en vivo, tranqui.» Hay dos millones esperando.',[['Ir',{fa:14,mo:4,fi:-5},'Perdiste todas y te amaron. Cuatro horas de risa.'],['Ir y hablar del plantel',{fa:20,dt:-14},'Contaste un apodo que no tenías que contar. Ya es bandera.'],['No, hay partido',{dt:5},'El técnico te puso de ejemplo. Los otros te miraron feo.']]],
  ['hincha','Un pibe en el hospital','Es hincha tuyo, tiene tu camiseta y te pidió. No hay cámaras.',[['Ir esa misma tarde',{mo:16},'Te ganó tres partidos a la play. No se lo contaste a nadie y se supo igual.'],['Ir y dedicarle un gol',{mo:10,fa:6,pr:1},'Le prometiste un gol. Ahora hay que hacerlo.'],['Mandarle un video',{mo:3},'Lo vio cien veces. Igual, hubieras ido.']]],
  ['kine','El kinesiólogo','«Te cargaste el isquio. Con una semana parado, cero kilómetro. Si jugás, vemos.»',[['Parar una semana',{les:1,fi:22},'Volviste volando.'],['Infiltrarte y jugar',{dt:6,fi:-8,az:[.6,{mo:3},'Aguantó. No se hace, pero aguantó.',{les:5},'Se cortó en el calentamiento. Cinco semanas.']},''],['Jugar a media máquina',{fi:6,dt:-3},'Te cuidaste tanto que se notó.']],()=>(_jp().fit===undefined?100:_jp().fit)<68],
  ['dtnuevo','El vestuario','Echaron al técnico. El nuevo llega con un silbato y una planilla.',[['Presentarte primero',{dt:0,dn:58},'Te anotó en la planilla. Arriba.'],['Esperar a que te vea jugar',{dn:48},'Arrancás de cero, como todos.'],['Defender al que se fue',{dn:36,mo:6},'Quedaste bien con uno que ya no está.']],()=>(myLeaguePos()||1)>((G.league&&G.league.clubs.length)||20)*.6&&Math.random()<.5],
];
// lo que escriben los periodistas sobre vos (las frases las inventa el juego, y la pantalla lo dice)
const MJ_N={si:{beto:[n=>`Le puse ${n}. Me tembló la mano, pero se lo puse.`],susy:[n=>`Un ${n} y me quedo corta. Qué lindo verlo jugar.`],tano:[n=>`Éste sí. ${n}. Con ése al lado yo jugaba tranquilo.`],gordo:[n=>`¡Un ${n}! ¡Qué jugador, mi Dios!`],lucre:[n=>`${n}. Participó en todo lo que salió bien.`],nacho:[n=>`${n}, y ya hay clubes preguntando por él.`],liber:[n=>`${n}. Lo digo yo, que no regalo nada.`],varsky:[n=>`${n}. Entendió el partido antes que el resto.`],gambe:[n=>`${n}. Juega como si se divirtiera, y se divierte.`],closs:[n=>`${n}. Yo también lo miré dos veces.`],fanti:[n=>`${n}. ¿Sabés lo que es un ${n}? Pensalo.`],lere:[n=>`${n}. Siempre eligió bien cuándo moverse.`]},no:{beto:[n=>`${n}. Entró a la cancha, eso es seguro.`],susy:[n=>`${n}. ${n}o fue su día. Ya va a venir otro.`],tano:[n=>`${n}. A ése en mi época lo despertábamos a los gritos.`],gordo:[n=>`${n}. Hoy no apareció, y cómo se lo extrañó.`],lucre:[n=>`${n}. Tocó pocas y perdió la mitad.`],nacho:[n=>`${n}. Los que vinieron a verlo se fueron antes.`],liber:[n=>`${n}. Y estoy siendo generoso.`],varsky:[n=>`${n}. Estuvo lejos de donde pasaban las cosas.`],gambe:[n=>`${n}. La pelota le quemaba.`],closs:[n=>`${n}. Jugó. Hay fotos.`],fanti:[n=>`${n}. ¿Dónde estaba? ${n}o te pregunto la cancha, te pregunto él.`],lere:[n=>`${n}. Llegó tarde a casi todo.`]},eh:{beto:[n=>`${n}. ${n}i para criticarlo me alcanzó.`],susy:[n=>`${n}. Prolijo y ordenado.`],tano:[n=>`${n}. Cumplió. En mi época cumplir era lo mínimo.`],gordo:[n=>`${n}. Ahí, ahí. Le faltó un poquito así.`],lucre:[n=>`${n}. Exactamente el promedio.`],nacho:[n=>`${n}. Sin novedades.`],liber:[n=>`${n}. Y que no me digan que alcanza.`],varsky:[n=>`${n}. Partido correcto, sin riesgos.`],gambe:[n=>`${n}. Le faltó animarse a una más.`],closs:[n=>`${n}. Estuvo. ${n}o hay más preguntas.`],fanti:[n=>`${n}. ¿Bien o mal? Pará. Más o menos.`],lere:[n=>`${n}. Hizo lo que le pidieron.`]}};
const MJ_B=[['auto','Un auto usado que arranca',12,{mo:5},'Arranca. A la segunda, pero arranca.'],['depto','Un departamento',110,{mo:8},'Dos ambientes y un balcón donde entra una reposera.'],['casa','Una casa para tu vieja',160,{mo:16,fa:3},'Te hizo elegir las cortinas a vos.'],['prepa','Un preparador físico propio',45,{},'Cada semana recuperás más. Te odia y te quiere.'],['cancha','Una cancha para el barrio',220,{mo:14,fa:12},'Con luces. Juegan hasta las dos de la mañana.'],['autazo','Un auto ridículo',380,{fa:10,mo:4},'No entra en la cochera. No entra en ninguna cochera.'],['campo','Un campo con dos caballos',900,{mo:12},'Uno se llama Offside. El otro no responde.'],['club','El club de tu barrio',2500,{fa:20,mo:20},'Sos el dueño. Lo primero que hiciste fue poner agua caliente en el vestuario.']];
const jGr=()=>pgr(_J().pos), jNa=k=>(MJ_AT[jGr()]||MJ_AT.X)[k]||k;
const jRat=at=>{ const W=MJ_W[jGr()], a=at||_J().at; return Object.keys(W).reduce((s,k)=>s+W[k]*a[k],0); };
function jugEnv(n,f){ const o=window[n]; if(typeof o!=='function'){ console.error('jugador: no existe',n); return; } window[n]=function(...a){ return esJug()?f(o.bind(this),a):o.apply(this,a); }; }

// ═══ NACER ═══
function jugNuevo(o){ // lo tuyo, sin club todavía
  const gr=pgr(o.pos), W=MJ_W[gr], T=JUG_TAL[o.tal]||JUG_TAL[1], r0=T[2], pot=Math.round(T[3]+Math.random()*(T[4]-T[3])), at={};
  Object.keys(W).forEach(k=>at[k]=jcl(r0-4+W[k]*22+(Math.random()-.5)*7,38,80)); const d=r0-Object.keys(W).reduce((s,k)=>s+W[k]*at[k],0); Object.keys(at).forEach(k=>at[k]=jn2(jcl(at[k]+d,35,84)));
  return {v:2,id:'yo205',n:o.n,pos:o.pos,pie:o.pie,nat:o.nat,alt:o.alt||178,edad:17,pot,at,t:1,dt:44,fa:2,pl:3,su:jugSueldo(r0,_LIGA_ELEGIDA),hasta:tempActual()+3,seg:900,foco:Object.keys(W)[0],
    bi:[],hi:[],lo:[],of:[],eu:{},pat:{},rol:-1,ev:null,re:'',pr:0,nuevo:1,sem:0,tr:0,ca:{pj:0,g:0,a:0,v:0,ti:[],se:0,sg:0},s:jugS0(),ult:null,fin:null,sl:null};
}
const jugS0=()=>({pj:0,ti:0,g:0,a:0,v:0,am:0,ro:0,no:[]});
function jugEntra(id,o){ // «Firmar con…»: la partida nace como cualquiera y vos entrás al plantel
  JUG.x=JUG.cam=null; saveCasa(JUG_K); const J=jugNuevo(o); jugClub(id,J); const t=G.teamName;
  jugLog(`Firmaste tu primer contrato con ${t}. Tenés 17 años y los botines prestados.`);
  jugMsg(G.dt.name,`Bienvenido, pibe. ${['Arrancás en la Reserva. Ahí se mira todo: entrená y te subo.','Te quiero en el banco. Estate listo, que en el segundo tiempo te llamo.','Jugás vos. No me hagas quedar mal.'][jcl(J.rol,0,2)]}`,'🧢');
  jugMsg('Tu vieja','Nene, ¿comiste? Acá ya le contamos a toda la cuadra. Suerte.','💬'); jugAbre(); return true;
}
function jugClub(id,J,fn){ // arma la partida en ese club y la deja en modo jugador. `fn` corre antes de armar el once
  const m0=_modoSel; _modoSel='pres'; window._jugNace=1; try{ selectTeam(id); }finally{ _modoSel=m0; window._jugNace=0; }
  G.modo='dt'; G.presIA=presIANuevo(); G.yo=null; G.phoneMsgs=[]; G.log=[]; G.offers=[]; G.pedidosDT=[]; G.dtRequests=[]; G.boardApprovals=[]; G.dilemas=[]; G._dilemaAbierto=null; G.confPend=null; G.reunion=null; G.chats=null;
  G.jug=J; if(fn) fn(); J.tr=(G.trophies||[]).length; J.sem=G.season*100+G.week; jugSella(); autoFill(); jugSella();
}
// El jugador del plantel sos vos: lo que manda es lo de `G.jug`. Corre después de
// cada cosa que toca al plantel; si alguna te vendió o te retiró, volvés a estar.
function jugSella(){
  const J=_J(); if(!J||JUG.mud||G._falsa) return; let p=_jp();
  if(!p){ G.loaned=(G.loaned||[]).filter(l=>!(l&&l.player&&l.player.yo)); G.market=(G.market||[]).filter(q=>!q.yo); G.firmas=(G.firmas||[]).filter(x=>!(x&&x.jug&&x.jug.yo));
    p=P(J.pos==='ARQ'?1:27,J.n,J.pos,J.edad,J.nat,G.teamName,ligaDB(ligaMia()),1,Math.round(jRat()),1,0,J.hasta,J.alt,'',0,0,0,0,'');
    Object.assign(p,{id:J.id,yo:1,foot:J.pie,canterano:true,debuto:true,num:jugNum(J.num),fit:100,morale:72,goals:J.s.g,apps:J.s.pj,assists:J.s.a,seasonsAtClub:1}); J.num=p.num; G.squad.push(p); }
  const A={}; Object.keys(J.at).forEach(k=>A[k]=Math.round(J.at[k])); p.attrs=A; p.rat=Math.round(jRat()); p.pot=Math.max(J.pot,p.rat); p.pos=J.pos; p.pos2=J.pos2||''; p.age=J.edad; p.contract=Math.max(J.hasta,G.season); p.wage=Math.max(1,Math.round(J.su)); p.club=G.teamName; p.name=J.n; p.height=J.alt; p.foot=J.pie; p.nat=J.nat;
  p.wantsOut=false; p.onLoanIn=false; p.loanFin=undefined; p.colgado=false; p.selUp=0; p.filial=false; p._foco=null; p.freeAgent=false; try{ p.val=calcVal(p); }catch(e){}
  G.offers=(G.offers||[]).filter(o=>!(o&&o.player&&o.player.yo));
}
function jugNum(n){ const U=new Set(G.squad.filter(q=>!q.yo).map(q=>+q.num)), L=[n,...(_J().pos==='ARQ'?[12,25]:{DEF:[16,24],MED:[20,28],DEL:[19,29]}[jGr()]),27,33,35,38,40,44,47].filter(Boolean); return L.find(x=>!U.has(+x))||60; }

// ═══ ENTRAR, SEGUIR Y SALIR ═══
function jugSigue(){ saveCasa(JUG_K); if(!loadGame()||!G.jug){ G=null; saveCasa(''); jugAv('No se pudo abrir la carrera guardada','loss'); ini170('inicio'); return false; } jugAbre(); return true; }
function jugAbre(){ jugViste(1); jugSella(); updateUI(); irTab('ov'); const J=_J(); if(J.ret) setTimeout(jugRetHTML,60); }
function jugSale(){ // al menú, sin perder nada
  try{ saveFlush(); saveGame(); }catch(e){} G=null; saveCasa(''); jugViste(0); _LIGA_ELEGIDA='Liga ARG'; try{ buildAllTeams(_LIGA_ELEGIDA); }catch(e){} closeMod(); document.getElementById('game').classList.remove('on'); document.getElementById('teamSelect').style.display='flex'; document.title='Mandamás';
  try{ tema149(''); setModo(_modoSel); ini170('inicio'); }catch(e){ console.error(e); }
}
// Una carrera de antes de la Fase 205 (texto): el mismo tipo, en el mismo club
function jugConvierte(v){
  _LIGA_ELEGIDA=v.lg; buildAllTeams(v.lg); const id=Object.keys(TEAMS).find(k=>TEAMS[k].name===v.club&&(TEAMS[k].liga||'Liga ARG')===v.lg); if(!id){ jugAv(`${v.club} ya no está en la base`,'loss'); return; }
  saveCasa(JUG_K); const J=jugNuevo({n:v.n,pos:v.pos,pie:v.pie,nat:v.nat,tal:1,alt:v.alt}), d=Math.max(0,(v.anio||0)-tempActual()), W=MJ_W[pgr(v.pos)];
  Object.keys(W).forEach(k=>{ if(v.at&&v.at[k]) J.at[k]=v.at[k]; }); Object.assign(J,{edad:v.edad,pot:v.pot,t:v.t||1,dt:v.dt,fa:v.fa,pl:v.pl,su:v.su,hasta:(v.anio||tempActual())+Math.max(1,v.ct||1),seg:v.seg,bi:v.bi||[],nuevo:0,lo:(v.lo||[]).map(l=>[l[0],0,l[2]]).slice(0,30)});
  J.ca={pj:v.ca.pj+(v.fin?0:v.s.pj),g:v.ca.g+(v.fin?0:v.s.g),a:v.ca.a+(v.fin?0:v.s.a),v:v.ca.v||0,ti:v.ca.ti||[],se:v.se&&v.se.pj||0,sg:v.se&&v.se.g||0}; J.hi=(v.hi||[]).map(h=>({a:h.a,c:h.c,lg:h.lg,pj:h.pj,g:h.g,as:h.as,no:h.no,r:h.r,p:h.p}));
  jugClub(id,J,()=>{ if(d) jugCorre(d); }); jugLog('Tu carrera sigue en la cancha: ahora los partidos los jugás vos.'); try{ localStorage.setItem('dt_jugador_antes',localStorage.getItem('dt_jugador')); localStorage.removeItem('dt_jugador'); }catch(e){} jugAbre();
}
function jugCorre(d){ G.season+=d; G.squad.concat(G.market).forEach(p=>{ if(p.contract) p.contract+=d; if(p.loanFin!==undefined) p.loanFin+=d; }); jugFixture(); }
function jugFixture(){ G.week=1; G.day=1; G.calendar=buildCal(G.teamName); arAttachLeague(); G.tourney=buildTourney(); G.league=null; ensureLeague(); try{ uclAsegurarFormato(); }catch(e){} setBoardTarget(); }

// ═══ EL CLUB LO MANEJAN OTROS ═══
// Lo que es del presidente o del técnico no te llega, y nada te frena
function jugMsg(de,tx,ic,data){ JUG.msg=1; try{ addPhoneMsg(data&&data.gotoTab?'player':'player',de,tx,ic||'💬',data); }finally{ JUG.msg=0; } }
const jugLog=t=>{ const J=_J(); J.lo.unshift([G.season,G.week,t]); if(J.lo.length>60) J.lo.length=60; };
jugEnv('addPhoneMsg',(o,a)=>{ if(JUG.msg&&!JUG.mud) return o(...a); });
jugEnv('lg',()=>{});
// los avisos del club (ofertas, plata, obras) no son para vos
jugEnv('flash',(o,a)=>{ if(!JUG.mud&&(JUG.av||/d[ií]a|partid|No se pudo|[Ss]in partido/.test(a[0])&&!/[Oo]ferta/.test(a[0]))) return o(...a); });
const jugAv=(t,k)=>{ JUG.av=1; try{ flash(t,k); }finally{ JUG.av=0; } };
jugEnv('dilemaBloqueante',()=>null); jugEnv('dilemaFrena',()=>false); jugEnv('prensaPend',()=>null); jugEnv('prensaFrena',()=>false); jugEnv('vivoFrena',()=>false); jugEnv('finFrena',()=>false);
jugEnv('presRel',()=>{}); jugEnv('destituir',()=>{}); jugEnv('checkFired',()=>false); jugEnv('correrEleccion',()=>false); jugEnv('soloDT',()=>true);
jugEnv('cieDia',()=>{}); jugEnv('cieAbre',()=>{}); jugEnv('askTeamTalk',(o,a)=>{ a[0]&&a[0](); }); jugEnv('offerPreseason',()=>preseasonSaltear()); jugEnv('preseasonSaltear',()=>{ if(G._preseasonDone!==G.season){ try{ bookFriendlies('local',2); }catch(e){} G._preseasonDone=G.season; } updateUI(); });
jugEnv('modoBloqueo',()=>jugAv('Eso lo decide el club','draw')); jugEnv('hablar',()=>irTab('jugt'));
jugEnv('seRetira',(o,a)=>a[0]&&a[0].yo?false:o(...a)); jugEnv('retiroAzar',(o,a)=>a[0]&&a[0].yo?false:o(...a)); jugEnv('sacarDelPlantel',(o,a)=>a[0]&&a[0].yo?false:o(...a)); jugEnv('notaAplicar',(o,a)=>a[0]&&a[0].yo?undefined:o(...a));
jugEnv('saveGame',(o,a)=>{ if(G._falsa||JUG.mud) return; return o(...a); });
jugEnv('newGame',()=>jugSale());
jugEnv('openP',(o,a)=>{ const r=o(...a); const b=document.getElementById('modBody'); if(b) b.querySelectorAll('button:not(.mclose),select,input').forEach(x=>x.remove()); return r; });
function jugLimpia(){ G.dilemas=[]; G._dilemaAbierto=null; G.confPend=null; G.boardApprovals=[]; G._fired=false; G.paused=false; G.his=null; G._aprobCrisis=0; }

// ═══ EL ONCE: ¿JUGÁS? ═══
// El técnico elige con la cuenta de siempre; lo que le rendiste te suma o te resta.
jugEnv('autoFill',(o)=>{
  const p=_jp(), J=_J(); if(!p||JUG.mud) return o(); if(G._falsa){ const r=p.rat; p.rat=99; try{ o(); }finally{ p.rat=r; } return; }
  const r=p.rat, r2=Math.round(r+jcl((J.dt-50)*.11,-5,5)+(J.nuevo===2?2:0)); p.rat=r2; try{ o(); }finally{ p.rat=r; }
  const ti=Object.values(G.slots).includes(p.id), n=getForm().filter(s=>s&&posPenaltyFor(p,s.pos)<=2).length||1, C=G.squad.filter(q=>q!==p&&posPenaltyFor(q,J.pos)<=2&&!q.filial).sort((a,b)=>b.rat-a.rat), t=C[Math.min(n,C.length)-1];
  if(!jugTraba()||ti) J.rol=ti?2:!t||r2>=t.rat-12?1:0;
  if(JUG.cam&&!ti&&(J.rol===1||JUG.cam.am)){ const k=Object.keys(G.slots).map(Number).filter(i=>getForm()[i]&&(getForm()[i].pos==='ARQ')===(J.pos==='ARQ')).sort((a,b)=>posPenaltyFor(p,getForm()[a].pos)-posPenaltyFor(p,getForm()[b].pos))[0]; if(k!==undefined){ JUG.cam.k=k; JUG.cam.id=G.slots[k]; G.slots[k]=p.id; } }
});
function autoFill0(am){ const J=_J(), r=J.rol; if(am) JUG.cam.am=1; autoFill(); if(am) J.rol=r; if(JUG.cam&&JUG.cam.k===undefined) JUG.cam=null; }   // rearma el once con vos adentro
function jugTraba(){ const p=_jp(); return !p?'':p.injured?'les':p.susp>0?'sus':''; }
function jugRolTx(){ const J=_J(), p=_jp(), t=jugTraba(); return t==='les'?`Estás lesionado: ${p.injuredWeeks||1} ${(p.injuredWeeks||1)===1?'semana':'semanas'} afuera`:t==='sus'?'Estás suspendido':['Jugás con la Reserva','Vas al banco','Sos titular'][jcl(J.rol,0,2)]; }
// ¿a qué minuto entrás? Fijo por partido: recargar no lo cambia
function jugEntra2(m){ const J=_J(); return Math.round(jcl(74-(J.dt-40)*.28-_h99([G.season,m.week,m.home,m.away,'entra'].join('|'))*16,46,80)); }
const jugProx=()=>(G.calendar||[]).find(x=>!x.played)||null;
const jPoi=l=>{ let L=Math.exp(-l),k=0,p=1; do{ k++; p*=Math.random(); }while(p>L); return k-1; };

// ═══ JUGAR ═══
// 'todo' el partido entero · 'clave' las jugadas que te tocan · 'sim' sin jugarlo
const jugKey=m=>[G.season,m.week,m.home,m.away,m.comp].join('|');   // (con la Reserva se juega una vez por fecha)
function jugJuega(modo){
  const m=jugProx(), J=_J(); if(!m) return showSeasonSummary(); if(J.sl) return jugSele(modo); if(!esDiaDePartido()) return avanzarHastaPartido(); closeMod(); dtPicksXI(); const t=jugTraba();
  if(t||modo==='sim'&&J.rol>0||J.resm===jugKey(m)) return simMatch(false); if(J.rol===0&&!m.friendly) return jugReserva(m,modo); if(modo==='sim') return simMatch(false);
  JUG.cam=J.rol===2||m.friendly&&Object.values(G.slots).includes(_jp().id)?null:{ent:m.friendly?46:jugEntra2(m)}; JUG.modo=modo; if(JUG.cam) autoFill0(m.friendly);
  if(modo==='clave') jugDestacadas(m); else startFullMatch(false);
}
// la llama el partido apenas existe (también el de las jugadas destacadas)
function jugCancha(f){
  if(!esJug()||f.watch&&!LM) return; const p=_jp(), J=_J(); if(!p||!yoFija205(f,p.id)) return; f._yo205._pat205=J.pat||{};
  const c=JUG.cam; if(!c||!c.ent||LM) return;       // entrás desde el banco: lo de antes ya se jugó
  const xg=xgDeS(G._S||matchStrengths(f.pending&&f.pending.m||jugProx())), k=c.ent/90; f.myG=Math.min(4,jPoi(xg.my*k)); f.oppG=Math.min(4,jPoi(xg.op*k)); f.minute=c.ent; f._minT=0; if(f.sc) f.sc=[f.myG,f.oppG];
  if(c.ent>45){ f.half=2; fmFlip(); } f.my.concat(f.opp).forEach(q=>{ if(q!==f._yo205&&q.stam!==undefined) q.stam=Math.max(55,q.stam-c.ent*.34); }); try{ fmHUD(); }catch(e){} fmRelato(`Entrás a los ${c.ent}. Van ${f.myG} a ${f.oppG}.`);
}
function jugSuelta(){ const c=JUG.cam; if(c&&c.k!==undefined&&G&&G.slots) G.slots[c.k]=c.id; JUG.cam=null; }
jugEnv('fmQuit',(o,a)=>{ const clv=FM&&FM._clv; const r=o(...a); if(!clv&&!FM){ jugSuelta(); if(G._falsa) jugVuelve(); updateUI(); } return r; });

// ── LAS DESTACADAS ── las jugadas del partido en las que estás vos
const JUG_EV={DEL:[['attack',3],['sin',2.2],['mano',1.5],['contra',1.7],['corner',1.2],['freekick',.3],['penalty',.3]],MED:[['attack',2.2],['sin',1.7],['freekick',.8],['contra',1.6],['corner',1.1],['defense',1.5]],DEF:[['defense',3.2],['cornerdef',1.7],['corner',1.2],['attack',.6]],ARQ:[['r_mano',1.5],['r_attack',1.8],['r_freekick',1],['cornerdef',1],['opp_penalty',.55]]};
function jugEvento(k,min){ const J=_J(), E={min,side:'my'};
  if(k==='sin') return Object.assign(E,{type:'attack',sin:1}); if(k==='opp_penalty') return {min,type:'penalty',side:'opp_penalty'}; if(k==='r_attack') return Object.assign(E,{type:'defense'}); if(k.startsWith('r_')) return Object.assign(E,{type:k.slice(2),eq:'opp'});
  E.type=k; if(k==='penalty'||k==='freekick') E.pat=1; if(k==='corner'&&J.pat.corner) E.pat=1; return E; }
function jugSortea(L){ let t=L.reduce((a,x)=>a+x[1],0)*Math.random(); for(const x of L){ t-=x[1]; if(t<=0) return x[0]; } return L[0][0]; }
function jugDestacadas(m){
  _M170.arma=performance.now(); dilFitTick(); dtPicksXI(); initPads(); const S=matchStrengths(m), xg=xgDeS(S), gr=jGr(), E0=JUG.cam?JUG.cam.ent:3, n=JUG.cam?3:5+(Math.random()<.4?1:0), U=new Set(), min=(a,b)=>{ let x,k=0; do x=a+~~(Math.random()*(b-a)); while(U.has(x)&&k++<40); U.add(x); return x; }, ev=[], x3=clvPref();
  for(let i=0;i<n;i++){ let k=jugSortea(JUG_EV[gr]); if(!x3&&/^(r_|corner)/.test(k)) k=gr==='ARQ'?'opp_penalty':gr==='DEF'?'defense':'attack'; ev.push(jugEvento(k,min(E0+1,89))); }
  const a=jPoi(xg.my*({DEL:.5,MED:.6,DEF:.85,ARQ:.95})[gr]), b=jPoi(xg.op*({DEL:.9,MED:.8,DEF:.45,ARQ:.2})[gr]); for(let i=0;i<Math.min(4,a);i++) ev.push({min:min(3,89),auto:'my'}); for(let i=0;i<Math.min(4,b);i++) ev.push({min:min(3,89),auto:'opp'});
  if(JUG.cam&&gr==='ARQ') for(let i=jPoi(xg.op*.4*E0/90);i>0;i--) ev.push({min:min(3,E0),auto:'opp'});
  ev.sort((p,q)=>p.min-q.min); const my=G.teamName;
  LM={m,S,min:0,gf:0,ga:0,events:ev,evIdx:0,scorers:[],pOppGoal:.25,done:false,timer:null,myName:my,rival:m.home===my?m.away:m.home,xi:S.xi,jug:{no:6.1,g:0,a:0,ok:0,mal:0,ent:JUG.cam?JUG.cam.ent:0}};
  document.getElementById('lmFeed').innerHTML=''; document.getElementById('lmGame').style.display='none'; document.getElementById('lmFeed').style.display='block'; document.getElementById('lmOv').style.display='flex'; weatherPick(m.home+'|'+m.away+'|'+(m.round||m.fecha||0));
  lmFeedMsg('⚽',`<strong>${_esc(m.home)} contra ${_esc(m.away)}</strong>, ${_esc(JUG.tit||m.comp)}. ${JUG.cam?`Estás en el banco. El técnico te va a llamar.`:'Salís de titular. Cada vez que la jugada sea tuya, jugás vos.'}`); lmRenderHead(); fmSndInit(); fmSndWhistle(1); lmRun();
}
jugEnv('startSituation',(o,a)=>{ const e=a[0]; if(!LM||!LM.jug||!e) return o(...a);
  if(e.auto){ const min=LM.min; if(e.auto==='my'){ const L=LM.xi.filter(p=>!p.yo&&p.pos!=='ARQ'), W=L.map(p=>Math.pow((p.attrs.TIR||60)/80,3)*({DEL:3,MED:1.3,DEF:.45}[pgr(p.pos)]||1)); let t=W.reduce((x,y)=>x+y,0)*Math.random(), k=0; while(k<L.length-1&&(t-=W[k])>0) k++; const s=L[k]; LM.gf++; if(s) LM.scorers.push({id:s.id,name:s.name,min}); lmFeedMsg('⚽',`<strong>Gol de ${_esc(LM.myName)}</strong>, ${s?_esc(s.name):''}. ${LM.gf}-${LM.ga}`,'goal'); }
    else { LM.ga++; (LM.gaMin=LM.gaMin||[]).push(min); lmFeedMsg('🥅',`<strong>Gol de ${_esc(LM.rival)}</strong>. ${LM.gf}-${LM.ga}`,'danger'); } lmRenderHead(); return setTimeout(()=>{ if(LM&&!LM.done) lmRun(); },700); }
  if(LM.jug.ent&&!LM.jug.av){ LM.jug.av=1; lmFeedMsg('🔄',`Entrás vos. ${LM.gf}-${LM.ga}.`); }
  LM._evJ=e; if(clvPref()) return o(...a); const X=LM.xi, y=_jp(), g=X.find(p=>p.pos==='ARQ'); LM.xi=g&&g!==y?[y,g]:[y]; try{ return o(...a); }finally{ LM.xi=X; } });
jugEnv('lmResultado',(o,a)=>{ const [q,ty,side,sc]=a, L=LM; if(L&&!L.done&&L.jug){ const N=L.jug, y=_jp(), e=L._evJ||{}, def=ty==='defense'||ty==='cornerdef'||side==='opp_penalty'||e.eq==='opp'; if(e.eq==='opp'){ if(q==='goal'||q==='def_goal') a[0]='def_goal'; a[1]='defense'; }
    const asi=L._asi205===y.id; if(q==='goal'&&!def){ if(sc&&sc.id===y.id){ N.g++; N.no+=1.15; } else if(asi){ N.a++; N.no+=.85; } else N.no+=.3; }
    else N.no+=def?(a[0]==='def_goal'?(y.pos==='ARQ'?-.38:-.5):q==='tackle_foul'?-.5:y.pos==='ARQ'?.55:.5):q==='save'||q==='gk_save'?.12:q==='miss'?-.12:-.16; }
  return o(...a); });
jugEnv('lmAutoFinish',(o,a)=>{ if(!LM||!LM.jug) return o(...a); if(LM.done) return; if(SIT){ const s=SIT; s.ended=true; cancelAnimationFrame(s.raf); try{ window.removeEventListener('keydown',s.kd); window.removeEventListener('keyup',s.ku); }catch(e){} SIT=null; document.getElementById('lmGame').style.display='none'; document.getElementById('lmFeed').style.display='block'; }
  clearInterval(LM.timer); const y=_jp(), N=LM.jug; for(const e of LM.events.slice(LM.evIdx)){ const def=e.type==='defense'||e.type==='cornerdef'||e.side==='opp_penalty'||e.eq==='opp';
    if(e.auto==='my'){ LM.gf++; const s=jel(LM.xi.filter(p=>!p.yo&&pgr(p.pos)!=='DEF'&&p.pos!=='ARQ')); if(s) LM.scorers.push({id:s.id,name:s.name,min:e.min}); } else if(e.auto==='opp'||def&&Math.random()<.27){ LM.ga++; (LM.gaMin=LM.gaMin||[]).push(e.min); if(!e.auto) N.no-=.35; } else if(def) N.no+=.25; else if(Math.random()<.13+((y.attrs.TIR||50)-60)*.003){ LM.gf++; N.g++; N.no+=1; LM.scorers.push({id:y.id,name:y.name,min:e.min,asi:null}); } }
  LM.evIdx=LM.events.length; LM.min=90; lmFinish(); });

// ═══ LO QUE DEJÓ EL PARTIDO ═══
jugEnv('applyMatchResult',(o,a)=>{
  let [m,gf,ga,sc]=a; const J=_J(), p=_jp(), U=window._ult205, N=LM&&LM.jug&&LM.m===m?LM.jug:null; window._ult205=null; if(!p||JUG.mud){ const r=o(...a); jugLimpia(); return r; }
  const c=JUG.cam, X=U?{no:U.nota,ent:c?c.ent:0,u:U}:N?{no:jn1(jcl(N.no+(gf>ga?.35:gf<ga?-.3:0)+(['ARQ','DEF'].includes(jGr())?(ga===0?.5:ga>2?-.3:0):0),2,10)),ent:N.ent,cl:1}:null; jugSuelta();
  if(G._falsa) return jugFalsaFin(m,gf,ga,sc,X);
  const tit=Object.values(G.slots).includes(p.id), libre=!jugTraba(); let ent=X?X.ent:0, jugo=!!X; if(!X&&libre){ if(tit) jugo=true; else if(J.rol===1){ ent=jugEntra2(m); jugo=true; } }
  const les0=!!p.injured, T=p.attrs.TIR, V=p.attrs.VEL, k=ent?Math.pow((92-ent)/92,1/2.2):1; if(jugo&&!tit) G._partic={ids:Object.values(G.slots).filter(Boolean).concat([p.id]),en:{[p.id]:Math.max(20,(p.fit===undefined?100:p.fit)-Math.round((92-ent)/92*19))}};
  if(X){ p.attrs.TIR=1; p.attrs.VEL=1; } else if(ent&&T){ p.attrs.TIR=T*k; p.attrs.VEL=V*k; } JUG.x={no:X?X.no:null,ent,id:p.id};
  let R; try{ R=o(...a); }finally{ if(T!==undefined) p.attrs.TIR=T; p.attrs.VEL=V; JUG.x=null; }
  jugLimpia(); jugTras(m,gf,ga,R,{jugo,tit,ent,X,les:!les0&&p.injured}); jugSella(); return R;
});
jugEnv('calcNotas',(o,a)=>{ const N=o(...a), x=JUG.x; if(N&&x&&N[x.id]!==undefined){ if(x.no!==null) N[x.id]=x.no; else if(x.ent) N[x.id]=jn1(6.1+(N[x.id]-6.1)*.72); } return N; });
function jugTras(m,gf,ga,R,o){
  const J=_J(), p=_jp(), res=gf>ga?1:gf===ga?0:-1, S=(R&&R.scorersList)||[], g=o.jugo?S.filter(s=>s.name===p.name).length:0, as=o.jugo?S.filter(s=>s.assist===p.name).length:0, n=o.jugo?(G._notas&&G._notas[p.id])||6:0, gr=jGr(), riv=m.home===G.teamName?m.away:m.home, W=Object.keys(MJ_W[gr]);
  const u={m:[m.home,m.away,m.score,m.comp],riv,gf,ga,jugo:o.jugo,ti:o.tit,ent:o.ent,n,g,a:as,u:o.X&&o.X.u||null,nt:[],rol:J.rol,s:G.season,w:m.week};
  if(o.jugo){ const k=o.ent?.6:1, s=J.s; s.pj++; if(o.tit) s.ti++; s.g+=g; s.a+=as; s.no.push(n); if(ga===0&&(gr==='ARQ'||gr==='DEF')) s.v++; if(p._yelMatch) s.am++; if(p._redMatch) s.ro++; const C=J.ca; C.pj++; C.g+=g; C.a+=as; if(ga===0&&(gr==='ARQ'||gr==='DEF')) C.v++;
    { const L=Object.values(G._notas||{}), eq=L.length?L.reduce((x,y)=>x+y,0)/L.length:6.2; J.dt=jn2(jcl(J.dt+(n-jcl(3.1+eq*.5,5.5,6.5))*3*k-(p._redMatch?6:p._yelMatch?.8:0),0,100)); } p.morale=Math.round(jcl((p.morale===undefined?65:p.morale)+(n-6)*2.4+res*2,5,100)); J.fa=jn2(jcl(J.fa+Math.max(-.25,(n-6.4)*.34)+g*.25,0,100)); J.seg=Math.round(J.seg*(1+Math.max(0,n-5.5)*.02)+J.fa*40+g*300);
    jugCrece(jel(W.slice(0,4)),(.10+Math.max(0,n-6)*.09)*(o.ent?.7:1)*(o.X?1.12:1));
    if(J.pr&&g){ J.pr=0; p.morale=Math.min(100,p.morale+8); jugLog('Cumpliste: el gol era para el pibe del hospital.'); }
    const q=n>=7.2?'si':n<=5.2?'no':'eh', K=Object.keys(MJ_N[q]).sort(()=>Math.random()-.5).slice(0,2); u.nt=K.map(x=>[x,jel(MJ_N[q][x])(jco(n))]);
    if(J.ca.pj===1) jugLog(`Debutaste en Primera contra ${riv}. Saliste con un ${jco(n)}.`); else if([50,100,200,300,400,500].includes(J.ca.pj)) jugLog(`Jugaste tu partido número ${J.ca.pj}.`);
    if(g&&J.ca.g===g) jugLog(`Tu primer gol en Primera, contra ${riv}. La pelota está en la casa de tu vieja.`); else if(g>=3) jugLog(`${g} goles a ${riv}. Te llevaste la pelota.`); if(p._redMatch) jugLog(`Roja contra ${riv}.`); }
  else if(!jugTraba()){ if(J.dt<45) J.dt=jn2(J.dt+.5); }
  if(o.les){ jugLog(`Te lesionaste contra ${riv}: ${p.injuredWeeks} ${p.injuredWeeks===1?'semana':'semanas'}.`); jugMsg('El médico del club',`${p.injType||'Lesión'}. Son ${p.injuredWeeks} ${p.injuredWeeks===1?'semana':'semanas'}. Quedate tranquilo y hacé caso.`,'🩺'); }
  J.ult=u; jugTitulos();
}
function jugTitulos(){ const J=_J(), T=G.trophies||[]; for(let i=J.tr;i<T.length;i++) jugTitulo(T[i].name); J.tr=T.length; }
function jugTitulo(n,c){ const J=_J(), p=_jp(); J.ca.ti.push([G.season,n,c||G.teamName]); if(p) p.morale=100; J.fa=jcl(J.fa+6,0,100); J.pl=jn1(J.pl+J.su*6); jugLog(`¡Campeón! ${n}.`); }
function jugCrece(k,q){ const J=_J(); if(!J||J.at[k]===undefined) return; const r=jRat(), e=J.edad, E=e<20?1.3:e<23?1.05:e<26?.7:e<29?.4:e<31?.18:.08; if(q>0) q*=E*jcl((J.pot+2-r)/11,.06,1.35)*jcl((r+13-J.at[k])/13,.08,1.2); J.at[k]=jn2(jcl(J.at[k]+q,35,98)); }

// ═══ LA SEMANA ═══ cobrar, entrenar, la vida. Corre una vez por semana del reloj
function jugTick(){
  const J=_J(); if(!J||JUG.mud||G._falsa||J.ret) return; const k=G.season*100+G.week; if(!J.sem||J.sem>k||~~(J.sem/100)!==G.season){ J.sem=k; return; }
  let n=0; while(J.sem<k&&n++<60){ J.sem++; const p=_jp(), w=J.sem%100; if(!p) break; J.pl=jn1(J.pl+J.su); J.fa=jn2(J.fa*.997);
    if(J.foco==='desc') p.fit=Math.min(100,(p.fit===undefined?100:p.fit)+9); else if(!p.injured) jugCrece(J.foco,.44); if(J.bi.includes('prepa')) p.fit=Math.min(100,(p.fit===undefined?100:p.fit)+5);
    if(J.rol===0&&!p.injured) jugCrece(jel(Object.keys(MJ_W[jGr()])),.1); if(J.edad>=31) ['VEL','FIS'].forEach(x=>jugCrece(x,-.03*(J.edad-29)));
    p.morale=Math.round(jcl(p.morale+(64-p.morale)*.06-(J.rol===0?.8:0),0,100));
    if(J.ev&&J.sem-(J.evs||0)>3){ J.ev=null; } if(!J.ev&&w>3&&Math.random()<.17) jugVida(); if(J.ofs&&J.sem>=J.ofs){ J.of=[]; J.ofs=0; }
    try{ const V=ventanasPases(), v=(Array.isArray(V)?V:[]).find(x=>(x.ini||x[0])>8); if(v&&w===(v.ini||v[0])&&J.t+J.hi.length>1) jugOfertas(0); }catch(e){} }
  jugSella();
}
jugEnv('weeklyTraining',(o,a)=>{ const r=o(...a); jugSella(); return r; });
function jugVida(k){ const J=_J(), L=MJ_E.filter(e=>k?e[0]===k:(J.eu[e[0]]||-99)<J.t*60+G.week-26&&(!e[4]||e[4]())); if(!L.length) return false; const e=jel(L); J.eu[e[0]]=J.t*60+G.week; J.ev=e[0]; J.evs=J.sem; J.re=''; jugMsg(e[1],e[2],'💬',{gotoTab:'jugv'}); return true; }
function jugVidaElige(i){
  const J=_J(), p=_jp(), E=MJ_E.find(e=>e[0]===J.ev); if(!E) return; const o=E[3][i]; if(!o) return; if((o[1].pl||0)<0&&-o[1].pl>J.pl) return jugAv('No te alcanza la plata','loss'); let tx=o[2];
  const ap=f=>{ if(f.mo) p.morale=Math.round(jcl((p.morale===undefined?65:p.morale)+f.mo,0,100)); if(f.dt) J.dt=jcl(J.dt+f.dt,0,100); if(f.dn){ J.dt=f.dn; jugDtNuevo(); } if(f.pl) J.pl=jn1(J.pl+f.pl); if(f.fa) J.fa=jcl(J.fa+f.fa,0,100); if(f.fi) p.fit=jcl((p.fit===undefined?100:p.fit)+f.fi,10,100); if(f.les){ p.injured=true; p.injuredWeeks=Math.max(p.injuredWeeks||0,f.les); p.injType=p.injType||'Molestia muscular'; } if(f.pr) J.pr=1; if(f.xp) jugCrece(J.foco==='desc'?Object.keys(J.at)[0]:J.foco,.8); };
  ap(o[1]); if(o[1].az){ const [q,a,ta,b,tb]=o[1].az, ok=Math.random()<q; ap(ok?a:b); tx=ok?ta:tb; } J.ev=null; if(J.nuevo===1) J.nuevo=0; jugLog(tx); J.re=tx; jugSella(); updateUI(); irTab('jugv');
}
function jugDtNuevo(){ try{ ensureDtPool(); const r=G.dt.rat||70, L=(G.dtPool||[]).filter(d=>!d.club&&d.name!==G.dt.name&&Math.abs((d.rat||70)-r)<8), d=jel(L.length?L:G.dtPool.filter(x=>!x.club)); if(d){ G.dt=JSON.parse(JSON.stringify(d)); G.dt.club=undefined; if(FORMS[G.dt.style]) G.formation=G.dt.style; autoFill(); } }catch(e){ console.error('técnico nuevo',e); } }
function jugCompra(k){ const J=_J(), b=MJ_B.find(x=>x[0]===k), p=_jp(); if(!b||J.bi.includes(k)) return; if(b[2]>J.pl) return jugAv('No te alcanza','loss'); J.pl=jn1(J.pl-b[2]); J.bi.push(k); p.morale=jcl((p.morale||60)+(b[3].mo||0),0,100); J.fa=jcl(J.fa+(b[3].fa||0),0,100); jugLog(b[4]); updateUI(); jugAv(b[4],'win'); }

// ── CON EL TÉCNICO ──
function jugPide(k){
  const J=_J(), key=G.season*100+G.week; if(J.ped&&key-J.ped<3) return jugAv('Lo fuiste a ver hace poco. Dejalo respirar.','draw'); J.ped=key; const M=J.s.no.slice(-5), pr=M.length?M.reduce((a,b)=>a+b,0)/M.length:0; let t='';
  if(k==='min'){ if(pr>=6.7){ J.dt=jcl(J.dt+5,0,100); t=`«Tenés razón, venís bien. El domingo te tengo en cuenta.»`; } else if(M.length&&pr<5.8){ J.dt=jcl(J.dt-5,0,100); t=`«¿Más minutos? Con un ${jco(jn1(pr))} de promedio, pibe, te estoy cuidando.»`; } else { J.dt=jcl(J.dt-1,0,100); t='«Paciencia. Entrená callado y el lugar llega.»'; } }
  if(k==='mej'){ const W=MJ_W[jGr()], f=Object.keys(W).sort((a,b)=>W[b]*(99-J.at[b])-W[a]*(99-J.at[a]))[0]; J.foco=f; J.dt=jcl(J.dt+2,0,100); t=`«${jNa(f)}. Ahí está lo que te falta. Quedate después del entrenamiento.» Lo pusiste como prioridad.`; }
  if(k==='pen'||k==='tl'||k==='cor'){ const at=k==='cor'?'PAS':'TIR', L=G.squad.filter(q=>q.pos!=='ARQ'&&!q.yo).map(q=>(q.attrs&&q.attrs[at])||0).sort((a,b)=>b-a), yo=J.at[at]||0, ok=J.dt>=52&&yo>=(L[2]||70)-(J.dt-52)*.25, c=k==='pen'?'penalty':k==='tl'?'freekick':'corner', n=k==='pen'?'los penales':k==='tl'?'los tiros libres':'los córners'; if(ok){ J.pat[c]=1; t=`«Dale. Desde ahora ${n} son tuyos.»`; } else { J.dt=jcl(J.dt-1,0,100); t=J.dt<52?'«Primero ganate el puesto. Después hablamos de eso.»':`«Hay tres que le pegan mejor que vos. Practicá.»`; } }
  J.dtx=t; jugSella(); autoFill(); updateUI(); jugAv(t.replace(/«|»/g,''),'draw');
}

// ═══ CONTRATO Y PASES ═══
const jugSueldo=(r,l)=>{ const b=(typeof LIGA_DIV==='object'&&LIGA_DIV[l]&&(LIGA_DIV[l][0]||LIGA_DIV[l].de))||l, k=(typeof TV_LIGA==='object'&&TV_LIGA[b])||1; return jn1(Math.max(.4,.5*Math.pow(r/60,10.5)*k)); };
let _jfz=null;
function jugFz(){ // la fuerza de cada club y de cada selección, con los planteles de HOY en la partida
  const k=G.season+'|'+G.market.length; if(_jfz&&_jfz.k===k&&_jfz.m===G.market) return _jfz; const C={}, S={}; G.market.concat(G.squad.map(p=>p.yo?null:Object.assign({},p,{club:G.teamName,lg:ligaDB(ligaMia())})).filter(Boolean)).forEach(p=>{ if(!p.club||p.freeAgent||p.club==='Libre') return; (C[p.lg+'|'+p.club]=C[p.lg+'|'+p.club]||[]).push(p.rat); if(p.nat&&p.nat!=='UNK') (S[p.nat]=S[p.nat]||[]).push(p.rat); });
  const pw={}, se={}; for(const c in C){ const L=C[c].sort((a,b)=>b-a); if(L.length>=15) pw[c]=jn1(L.slice(0,13).reduce((s,x)=>s+x,0)/13); } for(const n in S){ const L=S[n].sort((a,b)=>b-a); if(L.length>=24) se[n]=[jn1(L.slice(0,14).reduce((s,x)=>s+x,0)/14),L[22]]; } return _jfz={k,m:G.market,pw,se}; }
const jugPw=()=>jugFz().pw[ligaDB(ligaMia())+'|'+G.teamName]||70;
function jugOfertas(fin){
  const J=_J(), r=jRat(), s=J.s, pr=s.no.length?s.no.reduce((a,b)=>a+b,0)/s.no.length:6, x=r+(pr-6.5)*2.2+J.fa*.03-(s.pj<8?2.5:0), F=jugFz(), L=[], aca=(LIGA_PAIS[ligaMia()]||{}).p; ligasJugables().filter(l=>l!==EVENTO_LIGA).forEach(l=>{ const tag=ligaDB(l); clubesDeCategoria(l).forEach(c=>{ if(c===G.teamName) return; const p=F.pw[tag+'|'+c]; if(!p) return; const d=p-x; if(d<-6||d>2.5) return; L.push([c,l,p,((LIGA_PAIS[l]||{}).p===aca?6:1)*Math.exp(-Math.abs(d+1)*.45)]); }); });
  const n=fin?1+~~(Math.random()*3):J.rol===0?2:Math.random()<.35+Math.max(0,pr-6.6)*.5?1+~~(Math.random()*2):0; J.of=[]; for(let i=0;i<n&&L.length;i++){ let t=Math.random()*L.reduce((a,z)=>a+z[3],0), k=0; while(k<L.length-1&&(t-=L[k][3])>0) k++; const [c,l,p]=L.splice(k,1)[0]; J.of.push({c,lg:l,su:jn1(Math.max(J.edad<20?J.su:0,jugSueldo(r,l)*(.9+Math.random()*.5))),a:2+~~(Math.random()*3),rol:r>p-1?2:r>p-8?1:0,pid:0}); }
  if(!fin&&J.of.length){ J.ofs=J.sem+4; jugMsg('Tu representante',`Se abrió el mercado y ${J.of.length===1?`te quiere ${J.of[0].c}`:`te quieren ${J.of.map(o=>o.c).join(' y ')}`}. Te dejé los números en Contrato.`,'🤝',{gotoTab:'jugc'}); }
}
function jugOferta(i,a){
  const J=_J(), o=J.of[i]; if(!o) return; const ve=()=>{ updateUI(); J.fin&&document.getElementById('jfFin')?jugFin():pintarTab(tabActiva()); }; if(a==='no'){ J.of.splice(i,1); return ve(); }
  if(a==='mas'){ if(o.pid) return; o.pid=1; if(Math.random()<.58){ o.su=jn1(o.su*1.22); jugAv(`${o.c} subió a ${jPl(o.su)} por semana`,'win'); } else if(Math.random()<.5){ J.of.splice(i,1); jugAv(`${o.c} se levantó de la mesa`,'loss'); } else jugAv('No suben ni un peso','draw'); return ve(); }
  if(!J.fin&&!confirm(`¿Te vas a ${o.c} ahora, en mitad de la temporada?`)) return; if(J.fin){ J.va=o; J.fin.rs=3; return jugFin(); }
  closeMod(); jugCarga205(o.c,'Tu club nuevo',()=>jugMudar(o,G.week));
}
// Te vas a otro club: el mundo sigue igual, cambia dónde estás vos
function jugMudar(o,sem){
  const W=G, J=W.jug, p=_jp(), v=W.teamName, lv=ligaDB(ligaMia()); J.hi.unshift(jugFila(sem>1)); jugLog(`Te vas de ${v} a ${o.c}.`); const fit=p.fit, mor=p.morale;
  const viejos=W.squad.filter(q=>!q.yo); viejos.forEach(q=>{ q.club=v; q.lg=lv; q._forced=0; q.filial=false; }); let M=W.market.filter(q=>!q.yo).concat(viejos); const tag=ligaDB(o.lg), S=M.filter(q=>q.club===o.c&&q.lg===tag); M=M.filter(q=>!S.includes(q));
  J.s=jugS0(); J.su=o.su; J.hasta=W.season+o.a; J.dt=[38,47,58][o.rol]; J.pat={}; J.of=[]; J.ofs=0; J.nuevo=1; J.num=0; J.ult=null; J.fin=null; J.va=null; J.rol=o.rol; J.dtx='';
  _LIGA_ELEGIDA=o.lg; buildAllTeams(o.lg); const id=Object.keys(TEAMS).find(k=>TEAMS[k].name===o.c&&(TEAMS[k].liga||'Liga ARG')===o.lg); if(!id){ jugAv('Ese club ya no está','loss'); return; }
  JUG.mud=1; try{ jugClub(id,J,()=>{ G.season=W.season; G.seasonIni=W.seasonIni; G.market=M; if(S.length>=16) G.squad=S; else { const N=new Set(G.squad.map(q=>q.name)); G.market=M.filter(q=>!N.has(q.name)||q.club!==o.c); }
      ['arClubs','catClubs','dtPool','_dtPoolV','campeones','premHist','nivV','diff','dbSeason','evento','_dtAnio'].forEach(k=>{ if(W[k]!==undefined) G[k]=W[k]; }); const d=(G.dtPool||[]).find(x=>x.club===o.c); if(d&&d.name){ G.dt=JSON.parse(JSON.stringify(d)); if(FORMS[G.dt.style]) G.formation=G.dt.style; }
      try{ _aiLigaMap=null; _aiLigaSeason=null; _rankCache=null; _rankSeason=null; _nivMap=null; _nivMapSeason=null; _aiClubsCache=null; _aiClubsSeason=null; }catch(e){} _mktClub=null; jugFixture(); });
    if(sem>1){ preseasonSaltear0(); autoFill(); let k=0; while(G.week<sem&&k++<110){ const m=jugProx(); if(!m||m.week>=sem) break; G.day=7; _mktClub=null; simMatch(true); closeMod(); } if(G.week<sem&&jugProx()) G.week=Math.min(sem,jugProx().week); G.day=1; }
  }finally{ JUG.mud=0; }
  jugSella(); const y=_jp(); y.fit=fit; y.morale=Math.min(100,(mor===undefined?65:mor)+6); J.tr=(G.trophies||[]).length; J.sem=G.season*100+G.week; G.phoneMsgs=[]; G.log=[]; jugLimpia(); autoFill(); jugSella(); jugLog(`Firmaste con ${o.c} hasta ${J.hasta}.`);
  jugMsg(G.dt.name,['Sé lo que hiciste allá. Acá arrancás de abajo.','Bienvenido. Hay uno en tu puesto: sacáselo.','Te pedí yo. El puesto es tuyo, no lo regales.'][jcl(J.rol,0,2)],'🧢'); jugViste(1); updateUI(); irTab('ov');
}
const preseasonSaltear0=()=>{ if(G._preseasonDone!==G.season){ try{ bookFriendlies('local',2); }catch(e){} G._preseasonDone=G.season; } };
const jugProm=()=>{ const L=_J().s.no; return L.length?jn1(L.reduce((a,b)=>a+b,0)/L.length):0; };
function jugFila(mitad){ const J=_J(), s=J.s; let p=0; try{ p=myLeaguePos()||0; }catch(e){} return {a:G.season,c:G.teamName,lg:ligaMia(),pj:s.pj,g:s.g,as:s.a,no:jugProm(),r:Math.round(jRat()),p,v:s.v,m:mitad?1:0}; }

// ═══ FIN DE TEMPORADA ═══
jugEnv('showSeasonSummary',()=>jugFin());
function jugFinArma(){
  const J=_J(), s=J.s, p=_jp(); try{ fase167Cierre(); premAnio7(); }catch(e){ console.error('premios',e); } jugTitulos(); const pos=myLeaguePos()||0, T=leagueSorted(); if(pos===1&&tablaDaTitulo()) jugTitulo(ligaComp());
  const pm=(p.prem||[]).filter(x=>x[0]===G.season&&!['mes','pibe'].includes(x[1])).map(x=>PREM7[x[1]]||x[1]); pm.forEach(x=>J.ca.ti.push([G.season,x,G.teamName]));
  const F=J.fin={s:G.season,p:pos,pr:jugProm(),pm,camp:T[0]&&T[0].club,re:0,rs:0}; jugOfertas(1); const q=jRat(), d=q-jugPw(); if(J.hasta<=G.season) F.re=d>-9?jn1(Math.max(J.su*.95,jugSueldo(q,ligaMia())*(.85+J.dt*.004))):-1; else if(J.su<jugSueldo(q,ligaMia())*.72&&d>-4) F.re=jn1(jugSueldo(q,ligaMia())*.95);
  const S=jugFz().se[J.nat]; if(S&&G.season%2===0&&!p.injured&&(q>=S[1]-1||(q>=S[1]-3&&J.fa>45))) F.sel=1; if(J.edad>=39||(J.edad>=34&&q<62)) F.chau=1;
}
const _jdl=L=>`<dl class="jg-dl">${L.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const jugOfHTML=()=>_J().of.map((o,i)=>`<div class="jg-of">${clubCrest(o.c,40)}<div><b>${_esc(o.c)}</b><span>${_esc(LIGA_NOMBRE[o.lg]||o.lg)}. ${jPl(o.su)} por semana, ${o.a} años. ${['Te ven para más adelante.','Tenés que pelear el puesto.','Te quieren de titular.'][o.rol]}</span><div class="lo-fila"><button class="lo-b pri" onclick="jugOferta(${i})">Firmar</button>${o.pid?'':`<button class="lo-b" onclick="jugOferta(${i},'mas')">Pedir más</button>`}<button class="lo-b" onclick="jugOferta(${i},'no')">No</button></div></div></div>`).join('');
function jugFin(){
  const J=_J(), s=J.s; if(J.ret) return jugRetHTML(); if(!J.fin||J.fin.s!==G.season) jugFinArma(); const F=J.fin, gr=jGr(), ren=F.re>0&&!F.rs, ven=J.hasta<=G.season&&F.rs!==1, va=J.va, mu=G.season%4===2;
  showMod(`<button class="mclose" onclick="closeMod()" aria-label="Cerrar">✕</button><div id="jfFin"><div class="mtitle">Terminó la temporada ${G.season}</div>
    <p class="jg-si">${F.p===1?`¡Campeones! ${_esc(G.teamName)} salió primero.`:F.p?`${_esc(G.teamName)} terminó ${F.p}º. Primero salió ${_esc(F.camp||'')}.`:''}</p>${_jdl([['Partidos',s.pj],['De titular',s.ti],['Goles',s.g],['Pases gol',s.a],...(['ARQ','DEF'].includes(gr)?[['Valla invicta',s.v]]:[]),['Promedio',jco(F.pr)],['Media',Math.round(jRat())]])}
    ${F.pm.map(x=>`<p class="jg-pr">${_esc(x)}</p>`).join('')}${F.sg?'<p class="jg-pr">Campeón con la Selección</p>':F.sv?`<p class="jg-l">Con la Selección llegaron hasta ${F.sv}.</p>`:''}
    ${F.sel&&!F.so?`<div class="ctitle">Te llama la Selección</div><p class="jg-si">${mu?'Es el Mundial. No hay mucho más para decir.':'Hay copa este año y estás en la lista.'}</p><div class="lo-fila"><button class="lo-b pri" onclick="jugSeleSi(1)">Ponerte la camiseta</button><button class="lo-b" onclick="jugSeleSi(0)">Decir que no</button></div>`:''}
    ${va?`<div class="ctitle">Tu próximo club</div><p class="jg-si">Firmaste con ${_esc(va.c)}. Te esperan para la pretemporada.</p>`:`${F.re<0?`<div class="ctitle">Tu contrato</div><p class="jg-si">${_esc(G.teamName)} no te renueva. Gracias por todo y dejá la llave del vestuario.</p>`:ren?`<div class="ctitle">Tu contrato</div><p class="jg-si">${J.hasta<=G.season?'Se te venció.':`Termina en ${J.hasta}, pero te quieren mejorar.`} Ofrecen ${jPl(F.re)} por semana. Hoy cobrás ${jPl(J.su)}.</p><div class="lo-fila"><button class="lo-b pri" onclick="jugRenueva(1)">Firmar</button><button class="lo-b" onclick="jugRenueva(0)">No, gracias</button></div>`:''}${J.of.length?`<div class="ctitle">Te quieren</div>${jugOfHTML()}`:''}`}
    <div class="lo-fila" style="margin-top:20px">${F.chau?'<p class="jg-si">Las piernas dijeron basta.</p>':`<button class="lo-b pri" ${ven&&!va?'disabled':''} onclick="jugOtra()">${va?`Empezar en ${_esc(va.c)}`:ven?'Elegí dónde seguir':`Otra temporada en ${_esc(G.teamName)}`}</button>`}<button class="lo-b" onclick="closeMod();gala7()">Ver los premios del año</button>${J.edad>=30||F.chau?'<button class="lo-b" onclick="jugRetiro()">Colgar los botines</button>':''}</div></div>`);
  if(ven&&!va&&!J.of.length&&!ren) { jugOfertas(1); if(!J.of.length){ const l=ligaMia(), c=jel(clubesDeCategoria(l).filter(x=>x!==G.teamName)); J.of=[{c,lg:l,su:jn1(Math.max(.4,J.su*.6)),a:1,rol:1,pid:1}]; } return jugFin(); }
}
function jugRenueva(si){ const J=_J(), F=J.fin; if(!F||!F.re) return; if(si&&F.re>0){ J.su=F.re; J.hasta=Math.max(J.hasta,G.season)+2+(J.edad<30?1:0); jugLog(`Renovaste con ${G.teamName} hasta ${J.hasta}.`); } F.rs=si?1:2; jugSella(); jugFin(); }
function jugOtra(){ const J=_J(), F=J.fin; if(!F) return; if(F.sel&&!F.so) return jugAv('Te espera la Selección','draw'); if(J.hasta<=G.season&&F.rs!==1&&!J.va) return jugAv('Se te venció el contrato: elegí adónde vas','draw');
  closeMod(); jugCarga205(J.va?J.va.c:G.teamName,'Una temporada más',()=>nextSeason()); }
jugEnv('nextSeason',(o)=>{
  const J=_J(), va=J.va, y=G.season; if(!J.fin) jugFinArma(); J.hi.unshift(jugFila()); J.hasta=Math.max(J.hasta,y); const p=_jp(); p.contract=y+3; o(); if(G.season===y) return;
  J.edad++; J.t++; J.va=null; if(!va){ J.s=jugS0(); J.fin=null; J.ult=null; J.of=[]; J.nuevo=0; } J.tr=(G.trophies||[]).length; J.sem=G.season*100+G.week; jugLimpia(); const q=_jp(); if(q){ q.fit=100; q.susp=0; }
  if(va){ J.s=jugS0(); jugMudar(va,0); J.hi=J.hi.filter((h,i)=>!(i===0&&h.pj===0&&h.a===G.season)); } else { jugSella(); autoFill(); jugSella(); updateUI(); }
});
// ── COLGAR LOS BOTINES ──
function jugRetiro(ya){ const J=_J(); if(!ya&&!confirm('¿Colgás los botines?')) return; if(!J.hi.some(h=>h.a===G.season&&h.c===G.teamName)) J.hi.unshift(jugFila()); J.ret=1; try{ const v=JSON.parse(localStorage.getItem('dt_jugador_vit')||'[]'); v.unshift({n:J.n,pos:J.pos,pj:J.ca.pj,g:J.ca.g,t:J.ca.ti.length,c:G.teamName,a:G.season,r:Math.max(...J.hi.map(h=>h.r||0))}); localStorage.setItem('dt_jugador_vit',JSON.stringify(v.slice(0,20))); }catch(e){} updateUI(); jugRetHTML(); }
function jugRetHTML(){ const J=_J(), C=J.ca; showMod(`<button class="mclose" onclick="closeMod()" aria-label="Cerrar">✕</button><div class="mtitle">${_esc(J.n)} colgó los botines</div><p class="jg-si">${C.ti.length>7?'Hay una estatua tuya y las palomas la respetan.':C.ti.length>2?'En el barrio todavía paran a los pibes para contarles que te vieron jugar.':C.pj>250?'Nunca fuiste tapa, pero ningún técnico te quería sacar.':'Fuiste jugador de fútbol. Casi nadie puede decir eso.'}</p>${_jdl([['Partidos',C.pj],['Goles',C.g],['Pases gol',C.a],['Selección',C.se],['Títulos y premios',C.ti.length],['Mejor media',Math.max(...J.hi.map(h=>h.r||0))]])}${jugHiHTML()}<div class="lo-fila"><button class="lo-b pri" onclick="jugADT()">Ser técnico</button><button class="lo-b" onclick="jugSale()">Volver al menú</button></div>`); }
function jugADT(){ const n=_J().n; jugBorra(); yoEscribe(n); ini170('carrera'); const b=document.querySelector('.modo-btn[data-m="dt"]'); if(b) setModo('dt',b); const y=document.getElementById('tsYo'); if(y) y.value=n; }
function jugBorra(){ borrarSave(); const g=G; G=null; saveCasa(''); G=g; jugSale0(); }
function jugSale0(){ G=null; saveCasa(''); jugViste(0); closeMod(); document.getElementById('game').classList.remove('on'); document.getElementById('teamSelect').style.display='flex'; _LIGA_ELEGIDA='Liga ARG'; try{ buildAllTeams(_LIGA_ELEGIDA); tema149(''); ini170('inicio'); }catch(e){ console.error(e); } }

// ═══ CON OTRA CAMISETA: LA RESERVA Y LA SELECCIÓN ═══
// Se juega con el mismo partido. Mientras dura, `G` es una partida prestada
// (`_falsa`): no se guarda ni se dibuja, y al final vuelve la de verdad.
function jugPresta(o){ // {yo:club, rival, mios, suyos, comp, neutral, fin}
  const R=G, J=R.jug, L=ligaDB(ligaMia()), cl=(q,c)=>{ const p=Object.assign({},q,{club:c,lg:L,attrs:Object.assign({},q.attrs),injured:false,susp:0,fit:q.yo?Math.max(60,q.fit||90):92,filial:false,selUp:0,colgado:false,loanFin:undefined,onLoanIn:false,_forced:0,_banco:0,freeAgent:false}); return p; };
  const m={home:o.local===false?o.rival:o.yo,away:o.local===false?o.yo:o.rival,comp:o.comp,week:R.week,neutral:!!o.neutral,played:false}; JUG.real=R; JUG.fal=o; JUG.tit=o.comp;
  G=Object.assign({},R,{_falsa:1,jug:J,teamName:o.yo,squad:o.mios.map(p=>cl(p,o.yo)),market:o.suyos.map(p=>cl(p,o.rival)),calendar:[m],slots:{},bench:[],news:[],log:[],phoneMsgs:[],day:7,roles:{},suplencias:[],vivo:null,planes:[],arPhases:null,offers:[],trophies:[],dilemas:[],confPend:null,dt:Object.assign({},R.dt,o.dt||{}),chem:60,loaned:[],firmas:[],charlas:[]});
  _mktClub=null; autoFill(); return m;
}
function jugVuelve(){ if(JUG.real){ G=JUG.real; JUG.real=null; _mktClub=null; } JUG.tit=''; }
jugEnv('matchStrengths',(o,a)=>{ const m=a[0]; if(!G._falsa||!m) return o(...a); const c=m.comp; m.comp=ligaComp(); _mktClub=null; try{ return o(...a); }finally{ m.comp=c; } });
jugEnv('dlsRivalPlantel',(o,a)=>{ if(!G._falsa) return o(...a); const m=a[0]; return {riv:m.home===G.teamName?m.away:m.home,pl:G.market}; });
function jugFalsaJuega(modo){ const m=G.calendar[0]; JUG.cam=null; if(modo==='sim'){ const xg=xgDeS(matchStrengths(m)), gf=Math.min(6,jPoi(xg.my)), ga=Math.min(6,jPoi(xg.op)), y=_jp(), S=[]; for(let i=0;i<gf;i++){ const mio=Math.random()<({DEL:.3,MED:.14,DEF:.05,ARQ:0})[jGr()], s=mio?y:jel(G.squad.filter(p=>!p.yo&&p.pos!=='ARQ')); S.push({id:s.id,name:s.name,min:3+~~(Math.random()*87),asi:!mio&&Math.random()<.16?y.id:null}); }
    const n=jn1(jcl(6.2+(gf-ga)*.28+S.filter(s=>s.id===y.id).length*1.1+S.filter(s=>s.asi===y.id).length*.7+(Math.random()-.5)*1.4,3.5,10)); jugFalsaFin(m,gf,ga,S,{no:n,ent:0}); JUG.salta=0; return jugFalsaRes(); }
  if(modo==='clave') return jugDestacadas(m); startFullMatch(false); }
function jugFalsaFin(m,gf,ga,sc,X){
  const S=(sc||[]).slice(), y=_jp(), L=G.squad.filter(p=>!p.yo&&p.pos!=='ARQ'); while(S.filter(s=>!s.opp).length<gf) S.push({id:'',name:jel(L).name,min:5+~~(Math.random()*84)}); const g=S.filter(s=>s.id===y.id).length, as=S.filter(s=>s.asi===y.id).length, n=X?X.no:6, o=JUG.fal;
  m.played=true; m.score=m.home===G.teamName?`${gf}-${ga}`:`${ga}-${gf}`; const u={m:[m.home,m.away,m.score,o.comp],riv:o.rival,gf,ga,jugo:true,ti:1,ent:0,n,g,a:as,u:X&&X.u||null,nt:[],fal:o.tipo,sc:S.map(s=>[s.name,s.min]).sort((a,b)=>a[1]-b[1])}; jugVuelve(); JUG.salta=1; JUG.res=u; try{ o.fin(u); }catch(e){ console.error('reserva',e); }
  return {res:gf>ga?'W':gf===ga?'D':'L',scorersList:[],stats:{},isLastMatch:false};
}
function jugFalsaRes(){ const u=JUG.res; showMod(`<button class="mclose" onclick="closeMod()" aria-label="Cerrar">✕</button><div class="rs-cab"><div class="jg-l">${_esc(u.m[3])}</div><div class="rs-m"><div style="${kitVars(u.m[0])}">${clubCrest(u.m[0],46)}</div><strong style="color:${u.gf>u.ga?'var(--green)':u.gf<u.ga?'var(--red)':'var(--amb)'}">${u.m[2]}</strong><div class="d" style="${kitVars(u.m[1])}">${clubCrest(u.m[1],46)}</div></div><div class="jg-l">${_esc(u.m[0])} contra ${_esc(u.m[1])}${u.pen?`. ${u.pen}`:''}</div></div>${jugBloque(u)}${u.sc.length?`<div class="ctitle">Goles</div>${u.sc.map(s=>`<p class="jg-l"><b>${_esc(s[0])}</b> ${s[1]}'</p>`).join('')}`:''}<div class="lo-fila"><button class="lo-b pri" onclick="closeMod();${u.sig||''}">${u.sigT||'Seguir'}</button></div>`); }
// ── la Reserva: el mismo rival, los que no juegan en Primera ──
function jugLinea(L,g,n){ return L.filter(p=>pgr(p.pos)===g).slice(0,n); }
function jugReserva(m,modo){
  const J=_J(), riv=m.home===G.teamName?m.away:m.home, sl=new Set(Object.values(G.slots)), mios=G.squad.filter(p=>!p.yo&&!sl.has(p.id)&&!p.injured).sort((a,b)=>a.rat-b.rat), you=(G.youth&&G.youth.players||[]).filter(p=>p.pos&&p.rat).map(p=>{ const q=Object.assign({foot:'der',height:178},p); try{ ensureAttrs(q); }catch(e){} return q; }).sort((a,b)=>b.rat-a.rat), A=you.concat(mios), su=dlsRivalPlantel(m).pl.filter(p=>p.attrs).sort((a,b)=>a.rat-b.rat), eq=L=>[...jugLinea(L,'ARQ',2),...jugLinea(L,'DEF',6),...jugLinea(L,'MED',6),...jugLinea(L,'DEL',5)], X=eq(A), Y=eq(su);
  if(X.length<14||Y.length<13||!X.some(p=>p.pos==='ARQ')&&J.pos!=='ARQ'){ jugAv('Esta semana la Reserva no juega','draw'); return simMatch(false); }
  X.push(_jp()); jugPresta({tipo:'res',yo:G.teamName,rival:riv,mios:X,suyos:Y,comp:'Torneo de Reserva',local:m.home===G.teamName,fin:u=>{ const p=_jp(), n=u.n; J.resm=jugKey(m); J.dt=jn2(jcl(J.dt+(n-6.1)*3.4,0,100)); p.morale=Math.round(jcl((p.morale||60)+(n-6)*2,5,100)); p.fit=Math.max(30,(p.fit===undefined?100:p.fit)-14); jugCrece(jel(Object.keys(MJ_W[jGr()]).slice(0,4)),.14+Math.max(0,n-6)*.09); J.resu=[u.m,u.n,u.g,u.a]; u.sig='simMatch(false)'; u.sigT='Ver qué hizo la Primera'; if(n>=7.5) jugLog(`Un ${jco(n)} con la Reserva contra ${u.riv}. El técnico miraba.`); jugSella(); }}); jugFalsaJuega(modo);
}
// ── la Selección ──
function jugSeleSi(si){
  const J=_J(), F=J.fin; if(!F||!F.sel||F.so) return; F.so=1; if(!si){ J.fa=jcl(J.fa-10,0,100); jugLog('Le dijiste que no a la Selección. Se habló meses.'); return jugFin(); }
  const mu=G.season%4===2, S=jugFz().se, co=MD_CONF[J.nat], L=Object.keys(S).filter(k=>k!==J.nat&&DLS_PAIS[k]&&(mu||MD_CONF[k]===co)).sort((a,b)=>S[b][0]-S[a][0]).slice(0,mu?28:14), ri=[]; [14,8,4].forEach(x=>{ const c=L.splice(~~(Math.random()*Math.min(x,L.length)),1)[0]; if(c) ri.push(c); }); const K=L.slice(0,10).sort(()=>Math.random()-.5).slice(0,4); while(ri.length<3&&K.length) ri.push(K.pop());
  const fa=['octavos','cuartos','semifinal','final'].slice(-K.length||4); J.sl={n:mu?'Mundial':/conmebol/i.test(co)?'Copa América':/uefa/i.test(co)?'Eurocopa':'Copa continental',ri:ri.concat(K),r:ri.map(()=>'grupo').concat(K.length?fa:[]),i:0,pt:0,g:ri.length}; jugLog(`Convocado a la Selección: ${J.sl.n}.`); jugSeleHTML();
}
function jugSeleHTML(){ const J=_J(), S=J.sl; if(!S) return jugFin(); const a=DLS_PAIS[J.nat], b=DLS_PAIS[S.ri[S.i]]; showMod(`<button class="mclose" onclick="closeMod()" aria-label="Cerrar">✕</button><div class="mtitle">${S.n}</div><div class="rs-cab"><div class="rs-m"><div>${drEscudoNat(J.nat)}</div><strong>${S.r[S.i]==='grupo'?`Fecha ${S.i+1}`:S.r[S.i].replace(/^./,x=>x.toUpperCase())}</strong><div class="d">${drEscudoNat(S.ri[S.i])}</div></div><div class="jg-l">${_esc(a)} contra ${_esc(b)}</div></div><p class="jg-l">${S.r[S.i]==='grupo'?`Llevan ${S.pt} ${S.pt===1?'punto':'puntos'}. Con cuatro se pasa de ronda.`:'El que pierde se va a su casa.'}</p><div class="lo-fila"><button class="lo-b pri" onclick="jugSele('todo')">Jugar el partido</button><button class="lo-b" onclick="jugSele('clave')">Jugadas destacadas</button><button class="lo-b" onclick="jugSele('sim')">Simularlo</button></div>`); }
const drEscudoNat=n=>clubCrest(DLS_PAIS[n]||n,54,{col:MD_COL[n],ini:n});
function jugSele(modo){
  const J=_J(), S=J.sl; if(!S) return; const a=J.nat, b=S.ri[S.i], A=DLS_PAIS[a], B=DLS_PAIS[b], eq=n=>{ const L=G.market.concat(G.squad).filter(p=>p.nat===n&&!p.yo&&!p.injured&&p.attrs).sort((x,y)=>y.rat-x.rat); return [...jugLinea(L,'ARQ',2),...jugLinea(L,'DEF',7),...jugLinea(L,'MED',7),...jugLinea(L,'DEL',6)]; }; [[a,A],[b,B]].forEach(([k,n])=>{ if(!KITS_MUNDO[n]){ const c=MD_COL[k]||['#1f5c3f','#f4f4f4']; KITS_MUNDO[n]={c1:c[0],c2:c[1]}; } }); closeMod();
  const X=eq(a), Y=eq(b); X.push(_jp()); jugPresta({tipo:'sel',yo:A,rival:B,mios:X,suyos:Y,comp:`${S.n}, ${S.r[S.i]==='grupo'?'fase de grupos':S.r[S.i]}`,neutral:true,dt:{name:'El seleccionador'},fin:u=>{ const ko=S.r[S.i]!=='grupo', res=u.gf>u.ga?1:u.gf<u.ga?-1:0; let w=res; if(ko&&!res){ w=Math.random()<.5?1:-1; u.pen=w>0?'Pasaron por penales':'Afuera por penales'; } J.ca.se++; J.ca.sg+=u.g; J.fa=jn2(jcl(J.fa+Math.max(-.3,(u.n-6.3)*.8)+u.g*.6,0,100)); S.pt+=res>0?3:res===0?1:0; S.i++; const fuera=S.i===S.g&&S.pt<4||S.i>S.g&&w<0, gana=S.i>=S.ri.length&&w>0; if(gana){ jugTitulo(S.n,A); J.fa=jcl(J.fa+19,0,100); J.fin.sg=1; }
    if(fuera||gana||S.i>=S.ri.length){ if(!gana){ J.fin.sv=S.r[S.i-1]; jugLog(`La Selección se volvió en ${S.r[S.i-1]}.`); } J.sl=null; u.sig='jugFin()'; } else u.sig='jugSeleHTML()'; }}); jugFalsaJuega(modo);
}

// ═══ LAS PANTALLAS ═══ las de la carrera, con lo tuyo adentro
const _jc=(t,h,c)=>`<div class="card${c?' '+c:''}">${t?`<div class="ctitle">${t}</div>`:''}${h}</div>`;
const _jm=(t,v,c)=>`<div class="jg-me"><span>${t}</span><i><u style="width:${jcl(v,2,100)}%${c?`;background:${c}`:''}"></u></i><b>${Math.round(v)}</b></div>`;
const jugEst=()=>{ const J=_J(), p=_jp(); return _jm('Piernas',p.fit===undefined?100:p.fit)+_jm('Cabeza',p.morale===undefined?65:p.morale)+_jm('El técnico',J.dt)+_jm('Fama',J.fa); };
const jugCara=(px,t)=>{ try{ return carasPref()?cara144(Object.assign({},_jp(),{_club:G.teamName}),px,t):''; }catch(e){ return ''; } };
function jugHiHTML(){ const H=_J().hi; return H.length?`<div class="jg-sc"><table class="jg-t"><tr><th>Año</th><th>Club</th><th>PJ</th><th>G</th><th>Pases</th><th>Nota</th><th>Media</th></tr>${H.map(h=>`<tr><td>${h.a}</td><td>${clubCrest(h.c,18)}<span>${_esc(h.c)}</span></td><td>${h.pj}</td><td>${h.g}</td><td>${h.as||0}</td><td>${h.no?jco(h.no):''}</td><td><b>${h.r}</b></td></tr>`).join('')}</table></div>`:'<p class="jg-l">Es tu primera temporada.</p>'; }
// lo tuyo del partido, arriba del resumen de siempre
function jugBloque(u){
  if(!u) return ''; if(!u.jugo){ const r=_J().resu; return `<div class="jg-blo"><p class="jg-si">${jugTraba()==='les'?'Lo miraste desde la platea, con hielo.':jugTraba()==='sus'?'Suspendido: lo viste por la tele.':u.rol===0?'No estabas en la lista. Jugaste con la Reserva.':'No entraste.'}</p>${r&&u.rol===0?`<p class="jg-l">Con la Reserva sacaste un <b>${jco(r[1])}</b>.</p>`:''}</div>`; }
  const x=u.u, q=(a,b)=>`${a} de ${b}`, D=[['Tu nota',`<em style="color:${notaColor(u.n)}">${jco(u.n)}</em>`],['Goles',u.g],['Pases gol',u.a]]; if(x){ if(x.at) D.push(['Atajadas',x.at]); D.push(['Pases',q(x.pa[0]||0,x.pa[1]||0)]); if(x.ti[1]) D.push(['Remates',x.ti[1]]); if(x.rg[1]) D.push(['Gambetas',q(x.rg[0]||0,x.rg[1])]); if(x.df[1]) D.push(['Duelos ganados',q(x.df[0]||0,x.df[1])]); D.push(['Corriste',jco(x.km)+' km']); }
  return `<div class="jg-blo">${_jdl(D)}${u.ent?`<p class="jg-l">Entraste a los ${u.ent}.</p>`:''}${(u.nt||[]).map(([k,t])=>PER193[k]?`<article class="co193">${_av193(PER193[k].n)}<div><header><b>${PER193[k].n}</b><span>${PER193[k].m}</span></header><p>${_esc(t)}</p></div></article>`:'').join('')}${(u.nt||[]).length?`<small class="fx-n">${PER_AV193}</small>`:''}</div>`;
}
function jugPonBloque(){ const b=document.getElementById('modBody'), u=_J().ult; if(!b||!u) return; const c=b.querySelector('.rs-cab')||b.children[1]; if(c) c.insertAdjacentHTML('afterend',jugBloque(u)); b.querySelectorAll('[onclick*="pressConf"]').forEach(x=>x.parentElement.remove()); }
['showMatchSummary','showSimStats'].forEach(n=>jugEnv(n,(o,a)=>{ if(JUG.salta){ JUG.salta=0; return jugFalsaRes(); } const r=o(...a); try{ jugPonBloque(); }catch(e){ console.error('resumen',e); } return r; }));
// ── Vos ──
function jugPgFicha(){ if(!esJug()||!_jp()) return; const J=_J(), p=_jp(), W=MJ_W[jGr()], r=jRat(), el=document.getElementById('jugfBox'); if(!el) return;
  el.innerHTML=`<div class="lo-g2">${_jc('',`<div class="jg-yo" style="${kitVars(G.teamName)}">${jugCara(150,'g')}<div><h2>${_esc(J.n)}</h2><p>${jPn(J.pos)}, ${J.edad} años, ${J.pie==='izq'?'zurdo':J.pie==='amb'?'le pega con las dos':'diestro'}. ${_esc(DLS_PAIS[J.nat]||J.nat)}, ${J.alt} cm.</p><strong>${Math.round(r)}</strong></div></div><p class="jg-l">${jugRolTx()}. Camiseta ${p.num}.</p>`)}
  ${_jc('Cómo estás',jugEst())}${_jc('Tus números',Object.keys(W).map(k=>_jm(jNa(k),J.at[k])).join('')+`<p class="jg-l">${J.edad<24?J.pot-r>14?'Los que saben dicen que tenés un techo altísimo.':J.pot-r>6?'Todavía te falta bastante para tu techo.':'Ya estás cerca de lo mejor que podés dar.':J.edad>30?'La cabeza juega mejor que nunca. Las piernas, no tanto.':'Estás en tus mejores años.'}</p>`)}
  ${_jc(`Temporada ${G.season}`,_jdl([['Partidos',J.s.pj],['De titular',J.s.ti],['Goles',J.s.g],['Pases gol',J.s.a],...(['ARQ','DEF'].includes(jGr())?[['Valla invicta',J.s.v]]:[]),['Promedio',J.s.no.length?jco(jugProm()):'—']]))}</div>`; try{ caraPide(); }catch(e){} }
function jugPgEntrena(){ if(!esJug()||!_jp()) return; const J=_J(), el=document.getElementById('jugeBox'); if(!el) return; const W=MJ_W[jGr()];
  el.innerHTML=`<div class="lo-g2">${_jc('Qué entrenás',`<p class="jg-l">Una cosa por vez. Lo que más pesa en tu puesto es ${jNa(Object.keys(W).sort((a,b)=>W[b]-W[a])[0]).toLowerCase()}.</p><div class="jg-ch">${Object.keys(J.at).map(k=>`<button class="${J.foco===k?'on':''}" aria-pressed="${J.foco===k}" onclick="G.jug.foco='${k}';updateUI()">${jNa(k)} <b>${Math.round(J.at[k])}</b></button>`).join('')}<button class="${J.foco==='desc'?'on':''}" aria-pressed="${J.foco==='desc'}" onclick="G.jug.foco='desc';updateUI()">Descansar</button></div><p class="jg-l">Descansar recupera piernas, pero no mejorás. También se crece jugando: cuanto mejor la nota, más.</p>`)}
  ${_jc('Cómo venís',jugEst()+(J.s.no.length?`<div class="jg-ba2" role="img" aria-label="Tus últimas notas: ${J.s.no.slice(-12).map(jco).join(', ')}">${J.s.no.slice(-12).map(n=>`<i style="height:${jcl((n-3)*14,6,98)}%;background:${notaColor(n)}"><b>${jco(n)}</b></i>`).join('')}</div>`:''))}</div>`; }
function jugPgTecnico(){ if(!esJug()||!_jp()) return; const J=_J(), el=document.getElementById('jugtBox'); if(!el) return; const C=G.squad.filter(q=>posPenaltyFor(q,J.pos)<=2).sort((a,b)=>b.rat-a.rat).slice(0,7), X=new Set(Object.values(G.slots));
  el.innerHTML=`<div class="lo-g2">${_jc(_esc(G.dt.name),`<p class="jg-si">${jugRolTx()}.</p>${_jm('Te banca',J.dt)}<p class="jg-l">Juega ${_esc(G.formation)}. ${J.dt>=70?'Te pone siempre que puede.':J.dt>=50?'Confía, pero mira a los otros.':J.dt>=35?'Todavía no lo convenciste.':'No te quiere ni ver.'}</p>${J.dtx?`<p class="jg-si">${_esc(J.dtx)}</p>`:''}<div class="lo-fila"><button class="lo-b" onclick="jugPide('min')">Pedirle más minutos</button><button class="lo-b" onclick="jugPide('mej')">¿Qué me falta?</button>${J.pos==='ARQ'?'':[['pen','penalty','Patear los penales'],['tl','freekick','Patear los tiros libres'],['cor','corner','Patear los córners']].filter(x=>!J.pat[x[1]]).map(x=>`<button class="lo-b" onclick="jugPide('${x[0]}')">${x[2]}</button>`).join('')}</div>${Object.keys(J.pat).length?`<p class="jg-l">Son tuyos: ${Object.keys(J.pat).map(k=>({penalty:'los penales',freekick:'los tiros libres',corner:'los córners'})[k]).join(', ')}.</p>`:''}`)}
  ${_jc('Los de tu puesto',`<table class="jg-t"><tr><th></th><th>Jugador</th><th>Edad</th><th>Media</th></tr>${C.map(q=>`<tr class="${q.yo?'yo':''}"><td>${X.has(q.id)?'●':''}</td><td>${_esc(q.name)}</td><td>${q.age}</td><td><b>${q.rat}</b></td></tr>`).join('')}</table><p class="jg-l">El punto marca al que juega hoy.</p>`)}</div>`; }
// ── Vida ──
function jugPgVida(){ if(!esJug()||!_jp()) return; const J=_J(), el=document.getElementById('jugvBox'); if(!el) return; const E=MJ_E.find(e=>e[0]===J.ev), re=J.re;
  el.innerHTML=`${E?_jc(E[1],`<p class="jg-si">${_esc(E[2])}</p><div class="jg-op">${E[3].map((o,i)=>{ const f=o[1].pl||0; return `<button ${f<0&&-f>J.pl?'disabled':''} onclick="jugVidaElige(${i})"><b>${_esc(o[0])}</b>${f<0?`<span>${jPl(-f)}</span>`:''}</button>`; }).join('')}</div>`):_jc('',`<p class="jg-si">${re?_esc(re):'Por ahora nadie te pide nada. Disfrutalo.'}</p>`)}<div class="lo-g2" style="margin-top:12px">${_jc('Lo que fue pasando',J.lo.slice(0,30).map(l=>`<p class="jg-l"><b>${l[0]}</b> ${_esc(l[2])}</p>`).join(''))}${_jc('Tu gente',jugEst()+`<p class="jg-l">${_num193(J.seg)} seguidores.</p>`)}</div>`; }
function jugPgContrato(){ if(!esJug()||!_jp()) return; const J=_J(), el=document.getElementById('jugcBox'); if(!el) return; el.innerHTML=`${J.of.length?_jc('Te quieren',jugOfHTML())+'<br>':''}<div class="lo-g2">${_jc('Tu contrato',_jdl([['Club',_esc(G.teamName)],['Por semana',jPl(J.su)],['Hasta',J.hasta],['En el banco',jPl(J.pl)]])+(J.of.length?'':'<p class="jg-l">No hay ofertas. Llegan cuando abre el mercado a mitad de temporada y al final, si jugás bien.</p>'))}
  ${_jc('En qué gastarla',MJ_B.map(b=>`<div class="jg-bu"><div><b>${b[1]}</b><span>${J.bi.includes(b[0])?b[4]:jPl(b[2])}</span></div>${J.bi.includes(b[0])?'<em>Tuyo</em>':`<button class="lo-b" ${b[2]>J.pl?'disabled':''} onclick="jugCompra('${b[0]}')">Comprar</button>`}</div>`).join(''))}</div>`; }
function jugPgHistoria(){ if(!esJug()||!_jp()) return; const J=_J(), C=J.ca, el=document.getElementById('jughBox'); if(!el) return; el.innerHTML=`${_jc('Tu carrera',_jdl([['Partidos',C.pj],['Goles',C.g],['Pases gol',C.a],['Selección',C.se],['Títulos y premios',C.ti.length]])+C.ti.slice().reverse().map(t=>`<p class="jg-pr">${_esc(t[1])} <small>${t[0]}, ${_esc(t[2])}</small></p>`).join(''))}<br>${_jc('Año por año',jugHiHTML())}`; }

// ── la portada y la barra ──
const JUG_SEC={central:['Central',[['Inicio','ov'],['Noticias','news'],['Redes','social']]],plantel:['Vos',[['Tu ficha','jugf'],['Entrenamiento','juge'],['El técnico','jugt']]],mercado:['Club',[['Plantel','sq'],['Táctica','tac']]],oficina:['Vida',[['Lo que pasa','jugv'],['Contrato y plata','jugc']]],temporada:['Temporada',[['Competencias','cal'],['Estadísticas','stats'],['Tu historia','jugh']]]};
const JUG_PG={jugf:['Tu ficha','jugPgFicha'],juge:['Entrenamiento','jugPgEntrena'],jugt:['El técnico','jugPgTecnico'],jugv:['Lo que pasa','jugPgVida'],jugc:['Contrato y plata','jugPgContrato'],jugh:['Tu historia','jugPgHistoria']};
function jugViste(on){ // pone y saca los nombres de las secciones
  document.body.classList.toggle('modo-jug',!!on); if(!JUG.listo){ JUG.listo=1; JUG.sec0=Object.assign({},TAB_SEC); const M=document.querySelector('#game .main'); Object.keys(JUG_PG).forEach(k=>{ const d=document.createElement('div'); d.id='tab-'+k; d.className='tc'; d.innerHTML=`<div class="stitle">${JUG_PG[k][0]}</div><div id="${k}Box"></div>`; M.appendChild(d); _TAB_R[k]=[JUG_PG[k][1]]; TAB_NOM[k]=JUG_PG[k][0]; });
    const h=document.querySelector('.fh-datos'), c=document.createElement('div'); c.id='fhJug'; c.className='fh-datos'; h.after(c); const b=document.createElement('div'); b.id='hmJug'; document.getElementById('btnPlay').before(b); }
  Object.keys(TAB_SEC).forEach(k=>delete TAB_SEC[k]); Object.assign(TAB_SEC,JUG.sec0); if(on) Object.entries(JUG_SEC).forEach(([s,x])=>x[1].forEach(p=>TAB_SEC[p[1]]=s));
  const T0={central:'Central',plantel:'Plantel',mercado:'Mercado',oficina:'Oficina',temporada:'Temporada'}; document.querySelectorAll('#fnav .fs').forEach(b=>{ const s=b.dataset.sec; if(b.firstChild&&b.firstChild.nodeType===3) b.firstChild.nodeValue=on?JUG_SEC[s][0]:T0[s]; }); FSEC.forEach(x=>x.t=on?JUG_SEC[x.id][0]:T0[x.id]);
}
jugEnv('sub149',(o,a)=>(JUG_SEC[a[0]]||['',[]])[1].map(x=>({t:x[0],tab:x[1]}))); jugEnv('irSec',(o,a)=>irTab(((JUG_SEC[a[0]]||JUG_SEC.central)[1][0])[1]));
jugEnv('fPendientes',()=>{ const J=_J(); return {central:(G.phoneMsgs||[]).filter(m=>!m.read).length,oficina:(J.ev?1:0)+J.of.length,plantel:0,mercado:0}; });
jugEnv('rNews',()=>{ const el=document.getElementById('newsLog'); if(el) el.innerHTML=_J().lo.slice(0,8).map(l=>`<div class="li"><span class="ld">${l[1]?'S'+l[1]:l[0]}</span><span style="flex:1">${_esc(l[2])}</span></div>`).join(''); });
jugEnv('recPasos',(o,a)=>JUG_REC[a[0]]||[]);
const JUG_REC={ov:[['',()=>'Sos jugador de '+G.teamName,()=>'El equipo lo arma el técnico y el club lo maneja el presidente. Vos te ganás el puesto en la cancha.'],['#fhJug','Cómo venís',()=>'La fecha, tu plata, tu media y cuánto te banca el técnico.'],['#fnav','Las cinco secciones',()=>'En Vos está tu ficha y lo que entrenás. En Vida, lo que te pasa y tu contrato. Club es tu plantel.'],['#ovGrid .hero-match','El próximo partido',()=>'El día del partido elegís: jugarlo entero, jugar sólo las jugadas que te tocan, o simularlo.'],['#fCont','Continuar',()=>'Hace pasar los días hasta el partido.']],
  juge:[['#jugeBox .jg-ch','Qué entrenás',()=>'Elegí una sola cosa. Cambiala cuando quieras.']],jugt:[['#jugtBox','El técnico',()=>'Si confía en vos, jugás. Se gana con buenas notas. Le podés pedir minutos, o patear los penales.']]};
Object.keys(JUG_REC).forEach(k=>{ if(!REC180[k]) REC180[k]={n:JUG_PG[k][0],p:[['','','','jug']]}; });
function jugQue(){ const J=_J(), m=jugProx(); if(!m) return ''; const t=jugTraba(); if(t) return `<p class="jg-rol">${jugRolTx()}.</p><div class="lo-fila c"><button class="lo-b pri" onclick="jugJuega('sim')">Ver cómo les va</button></div>`;
  if(J.resm===jugKey(m)) return `<p class="jg-rol">Ya jugaste con la Reserva. Falta la Primera.</p><div class="lo-fila c"><button class="lo-b pri" onclick="jugJuega('sim')">Ver qué hizo la Primera</button></div>`;
  const r=m.friendly?'Es un amistoso: jugás un rato seguro.':J.rol===1?'Vas al banco. Entrás en el segundo tiempo.':J.rol===0?'No estás en la lista. Jugás con la Reserva.':'Sos titular.'; return `<p class="jg-rol">${r}</p><div class="lo-fila c"><button class="lo-b pri" onclick="jugJuega('todo')">${J.rol===0&&!m.friendly?'Jugar con la Reserva':J.rol===1?'Jugar desde que entrás':'Jugar el partido'}</button><button class="lo-b" onclick="jugJuega('clave')">Jugadas destacadas</button><button class="lo-b" onclick="jugJuega('sim')">Simularlo</button><button class="lo-b" onclick="showPreMatch(jugProx())">Previa</button></div>`; }
jugEnv('rBotonesPartido',(o)=>{ o(); const d=esDiaDePartido(), J=_J(), b=document.getElementById('hmJug'); ['btnPlay','hmAlts','hmMent'].forEach(i=>{ const e=document.getElementById(i); if(e) e.style.display='none'; }); if(b){ b.style.display=d&&!J.ret?'':'none'; b.innerHTML=d?jugQue():''; } const t=document.getElementById('hmEsperaTxt'); if(t&&!d){ const q=7-curDay(); t.textContent=`Se juega el domingo: ${q===1?'falta un día':'faltan '+q+' días'}. ${jugRolTx()}.`; } });
jugEnv('cracksDe',(o,a)=>{ const m=a[0], r=o(...a); if(!m) return r; return m.home===G.teamName?[_jp(),r[1]]:[r[0],_jp()]; });
jugEnv('rOvTiles',()=>{ const el=document.getElementById('ovTiles'), J=_J(), p=_jp(); if(!el||!p) return; try{ rCracks(); }catch(e){} const pa=(c,on,t,i,b)=>`<div class="ht dash ${c}" onclick="${on}" tabindex="0"><div class="ht-t">${t}</div><div class="ht-i">${i}</div>${b}</div>`, M=(G.phoneMsgs||[]).slice(0,3), tx=h=>String(h||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim(), nl=(G.phoneMsgs||[]).filter(m=>!m.read).length, C=G.squad.filter(q=>q!==p&&posPenaltyFor(q,J.pos)<=2).sort((a,b)=>b.rat-a.rat)[0];
  el.innerHTML=pa('d-bandeja','openPhone()','Bandeja','📲',`<div class="ht-s">${nl?`${nl} sin leer`:'Al día'}</div><div class="dsh-list">${M.length?M.map(m=>`<div class="dsh-row"><span>${m.icon||'💬'}</span><span><b>${_esc(tx(m.from))}</b> ${_esc(tx(m.body).slice(0,90))}</span></div>`).join(''):'<div class="dsh-row"><span></span><span>Sin mensajes</span></div>'}</div>`)
    +pa('d-equipo',"irTab('jugf')",'Cómo estás','💪',jugEst())
    +pa('d-figura',"irTab('jugt')",'Tu lugar','👕',`<div class="dsh-big"><span class="cara-m">${jugCara(72,'c')}${rb(p.rat)}</span><div style="min-width:0"><div class="jg-tl">${jugRolTx()}</div><div class="ht-s">${C?`En tu puesto también está ${_esc(C.name)}, ${C.rat}.`:'No tenés competencia en tu puesto.'}</div></div></div>`)
    +pa('d-mercado',J.ev?"irTab('jugv')":J.of.length?"irTab('jugc')":"irTab('jugh')",J.ev?'Te están esperando':J.of.length?'Te quieren':'Tu temporada','⭐',J.ev?`<div class="ht-s">${_esc((MJ_E.find(e=>e[0]===J.ev)||[])[1]||'')} te escribió. Contestale en Vida.</div>`:J.of.length?`<div class="ht-s">${J.of.map(o=>_esc(o.c)).join(' y ')}. Los números están en Contrato.</div>`:_jdl([['PJ',J.s.pj],['Goles',J.s.g],['Pases gol',J.s.a],['Nota',J.s.no.length?jco(jugProm()):'—']])); _tilt(document.getElementById('ovGrid')||el); });
jugEnv('showPreMatch',(o,a)=>{ const r=o(...a), b=document.querySelector('#modBody .pv7-b'); if(b) b.innerHTML=esDiaDePartido()?`<span>${jugTraba()||_J().rol<2?jugRolTx()+'.':'Salís de titular.'}</span>${jugTraba()||_J().resm===jugKey(jugProx())?`<button class="pv7-si" onclick="jugJuega('sim')">Ver cómo les va</button>`:`<button class="pv7-si" onclick="jugJuega('todo')">${_J().rol===0&&!jugProx().friendly?'Jugar con la Reserva':'Jugar el partido'}</button><button onclick="jugJuega('clave')">Jugadas destacadas</button><button onclick="jugJuega('sim')">Simular</button>`}`:`<span>${jugRolTx()}.</span><button class="pv7-si" onclick="closeMod();avanzarHastaPartido()">Ir al día del partido</button>`; return r; });
jugEnv('continuarQue',(o)=>{ const J=_J(); if(J.ret) return {t:'fin de la carrera',a:'jug'}; if(J.sl) return {t:'te espera la Selección',a:'jug'}; if(J.ev&&J.evs!==J.evv) return {t:'te escribió alguien',a:'jug'}; return o(); });
jugEnv('continuar',(o)=>{ const J=_J(), q=continuarQue(); if(q.a!=='jug') return o(); if(J.ret) return jugRetHTML(); if(J.sl) return jugSeleHTML(); J.evv=J.evs; irTab('jugv'); rContinuar(); });
function jugHead(){ const J=_J(), p=_jp(), h=document.getElementById('fhJug'); if(!h||!p) return; const c=(b,i,k,f)=>`<button class="fh-d ${k||''}" onclick="${f}"><b>${b}</b><i>${i}</i></button>`, W=document.getElementById('wTop'), S=document.getElementById('fhSem'), P=document.getElementById('fhPos'), T=document.getElementById('fhPts');
  h.innerHTML=c(W?W.textContent:'',S?S.textContent:'','cel',"irTab('cal')")+c(jPl(J.pl),'En el banco','cel',"irTab('jugc')")+c(Math.round(jRat()),'Media','',"irTab('jugf')")+c(P?P.textContent:'',T?T.textContent:'','',"irTab('cal')")+c(Math.round(J.dt),'El técnico','',"irTab('jugt')")+c(Math.round(J.fa),'Fama','',"irTab('jugv')");
  const n=document.getElementById('teamNameTop'), d=document.getElementById('dtTop'); if(n) n.textContent=J.n; if(d) d.textContent=`${jPn(J.pos)} de ${G.teamName}`; }
jugEnv('updateUI',(o,a)=>{ if(G._falsa) return; if(!JUG.mud){ jugTick(); jugSella(); const m=esDiaDePartido()&&jugProx(), k=m&&jugKey(m); if(k&&JUG.xi!==k){ JUG.xi=k; dtPicksXI(); } } const r=o(...a); if(!JUG.mud&&esJug()) jugHead(); return r; });
(function(){ const s=document.createElement('style'); s.textContent=`.jg-me{display:grid;grid-template-columns:104px 1fr 34px;gap:10px;align-items:center;padding:7px 0;font-size:14.5px}
.jg-me i{height:8px;border-radius:4px;background:var(--mid);overflow:hidden}
.jg-me u{display:block;height:100%;background:var(--gold)}
.jg-me b{text-align:right;font-family:var(--f-data)}
.jg-ch{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:7px}
.jg-ch button{padding:9px 12px;border:1px solid var(--linea);border-radius:6px;background:var(--panel);color:var(--tx);font:600 14px var(--f-txt);cursor:pointer;text-align:left}
.jg-ch .on{background:var(--gold);border-color:var(--gold);color:var(--dark)}
.jg-l{margin:0;padding:6px 0;font-size:14.5px;line-height:1.42;color:var(--t2)}
.jg-l b{color:var(--tx)}
.jg-si{margin:4px 0 14px;font-size:18px;line-height:1.42;max-width:62ch}
.jg-op{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:9px}
.jg-op button{display:flex;flex-direction:column;gap:3px;text-align:left;padding:13px 14px;border:1px solid var(--bdr);border-radius:7px;background:var(--panel);color:var(--tx);font-family:var(--f-txt);cursor:pointer}
.jg-op button:hover:not(:disabled){border-color:var(--gold);background:var(--panel-3)}
.jg-op button:disabled{opacity:.5}
.jg-op b{font-size:16px}
.jg-op span{font-size:13.5px;color:var(--t2)}
.jg-op em{font-style:normal;font-size:13.5px;font-weight:600}
.jg-dl{display:flex;flex-wrap:wrap;gap:14px 30px;margin:0 0 10px}
.jg-dl dt{font-size:13px;color:var(--t2)}
.jg-dl dd{margin:0;font:800 25px/1.1 var(--f-data)}
.jg-pr{margin:6px 0 0;padding:7px 11px;border-left:4px solid var(--oro);background:var(--panel-3);font-weight:650}
.jg-pr small{font-weight:500;color:var(--t2)}
.jg-of{display:flex;gap:14px;padding:13px 0;border-top:1px solid var(--linea)}
.ctitle+.jg-of{border-top:0}
.jg-of>div{flex:1}
.jg-of b{font-size:16.5px}
.jg-of span{display:block;font-size:14px;color:var(--t2);margin-top:2px}
.jg-yo{display:flex;gap:18px;align-items:center}
.jg-yo h2{margin:0;font-size:26px}
.jg-yo p{margin:4px 0 8px;color:var(--t2)}
.jg-yo strong{font:800 48px/1 var(--f-data)}
.jg-bu{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--linea)}
.ctitle+.jg-bu{border-top:0}
.jg-bu>div{flex:1}
.jg-bu b{display:block;font-size:15px}
.jg-bu span{font-size:13.5px;color:var(--t2)}
.jg-bu em{font-style:normal;font-weight:700;color:var(--green)}
.jg-t{width:100%;border-collapse:collapse;font-size:14.5px}
.jg-t th{font-size:13px;font-weight:600;color:var(--t2);text-align:right;padding:4px 6px}
.jg-t td{padding:7px 6px;border-top:1px solid var(--linea);text-align:right;font-family:var(--f-data)}
.jg-t :is(th,td):nth-child(-n+2){text-align:left}
.jg-t td:nth-child(2) svg{display:inline-block!important;vertical-align:middle;margin-right:8px}
.jg-t td:nth-child(2){font-family:var(--f-txt)}
.jg-t .yo td{background:color-mix(in srgb,var(--gold) 13%,transparent);font-weight:700}
.jg-tl{font-weight:700;font-size:16px}.jg-blo{margin:12px 0;padding:13px 15px;border-left:5px solid var(--gold);background:var(--panel-3);border-radius:0 7px 7px 0}.jg-blo .jg-dl em{font-style:normal}.jg-sc{overflow-x:auto}.jg-rol{margin:10px 0 4px;font-size:16px;font-weight:650}
.jg-ba2{display:flex;align-items:flex-end;gap:5px;height:104px;margin-top:14px}.jg-ba2 i{flex:1;max-width:38px;border-radius:3px 3px 0 0;position:relative;min-height:16px}.jg-ba2 b{position:absolute;left:0;right:0;top:-19px;text-align:center;font:600 12.5px var(--f-data);font-style:normal;color:var(--t2)}
#modBody .jg-si{margin:8px 0 12px}#modBody .lo-fila{margin-top:10px}#fhJug{display:none}body.modo-jug #fhJug{display:flex}body.modo-jug .fh-datos:not(#fhJug){display:none}
@media(max-width:600px){body.modo-jug .pv7-b{flex-wrap:wrap;overflow:visible}body.modo-jug .pv7-b span{order:-1;flex:1 0 100%}body.modo-jug .pv7-b button{flex:1 1 auto}}
body.modo-jug :is(#medCard,#fanCard,#standCopaCard:empty,#btnDls,#sqForeignCounter,#vestBox,#retiroBox,#armadoOv){display:none!important}body.modo-jug #tab-ov .tc2>div:last-child{display:none}body.modo-jug #tab-ov .tc2{display:block}body.modo-jug .ph-tab:not(:first-child){display:none}
body.modo-jug #hmJug .lo-b:not(.pri){background:rgba(0,0,0,.32);border-color:rgba(255,255,255,.4);color:#fff}

@media(max-width:600px){body.modo-jug #fnav .fs[data-sec=plantel]::before{content:'👤'}body.modo-jug #fnav .fs[data-sec=mercado]::before{content:'👥'}body.modo-jug #fnav .fs[data-sec=oficina]::before{content:'💬'}.jg-si{font-size:17px}.jg-dl{gap:12px 22px}}`; document.head.appendChild(s); })();
