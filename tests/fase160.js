// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 160: la charla con el técnico y con el presidente, el
// pedido que se trabaja ya, las áreas del club, los sponsors que se hablan y
// lo de la cancha, que es del técnico
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase160.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d !== undefined ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d !== undefined ? ' — ' + d : '')); } };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), err = [];
  const abre = async (modo, club, vp) => {
    const pg = await (await b.newContext({ viewport: vp || { width: 1280, height: 850 } })).newPage();
    pg.on('pageerror', e => err.push(e.message)); pg.on('console', m => m.type() === 'error' && !/ERR_/.test(m.text()) && err.push(m.text().slice(0, 200)));
    await pg.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); });
    await pg.goto(F, { waitUntil: 'load' });
    await pg.evaluate(([m, c]) => { setModo(m); startGame(c); document.getElementById('teamSelect').style.display = 'none'; autoFill(); closeMod(); preseasonSaltear(); closeMod(); updateUI();
      window.dice = t => { const q = hbQuien(); hbHilo(q).length = Math.min(hbHilo(q).length, 40); const n = hbHilo(q).length; hbDecir('_txt', null, t); return hbHilo(q).slice(n + 1).map(m => m.txt.replace(/<[^>]+>/g, '')).join(' '); }; }, [modo, club || 'boca']);
    return pg;
  };
  const [P, D, A] = await Promise.all([abre('pres'), abre('dt'), abre('ambos')]);

  console.log('═══ LA CANCHA ES DEL TÉCNICO ═══');
  const c = await P.evaluate(() => { const o = {}, p = G.squad.find(x => x.pos !== 'ARQ' && !x.injured && puedeReconvertir(x).length), j = G.squad.find(x => x.age <= 20) || G.squad[0], h = () => { const v = !!document.getElementById('hbBox'); closeMod(); _HB = null; return v; };
    const f0 = p._foco, w0 = G.trainedWeek; o.van = [() => doTrain('fis'), () => setTrainIntensity('alta'), () => setTrainFocus('tec'), () => setFoco(p.id, 'PAS'), () => openReconv(p.id), () => filialToggle(j.id), () => setRecovery(p.id, 'accel'), () => juvFocoPone((G.youth.players[0] || {}).id, 'FIS')].map(f => { f(); return h(); });
    o.nada = p._foco === f0 && G.trainedWeek === w0 && !p.reconv && !j.filial;
    openP(p.id, true); const t = document.getElementById('modBody').innerText; o.ficha = /Hablarlo con/.test(t) && !/Reconvertir|A la filial/.test(t); closeMod();
    G.week = 6; G.trainedWeek = 0; dtTrabaja(); o.entrena = G.trainedWeek === 6; irTab('trn'); o.pag = document.getElementById('tab-trn').innerText; o.sel = [...document.querySelectorAll('#tab-trn button, #tab-trn select')].filter(x => x.offsetParent).length;
    o.focos = G.squad.filter(x => x._foco).length; return o; });
  chk('siendo presidente, entrenar, reconvertir, la filial y la recuperación abren la charla y no cambian nada', c.van.every(Boolean) && c.nada, c.van.join(' '));
  chk('la ficha manda a hablarlo con él', c.ficha);
  chk('el técnico entrena solo todas las semanas, y cada uno trabaja lo suyo', c.entrena && c.focos >= 8, c.focos + ' con foco');
  chk('la página cuenta qué hace y no tiene perillas', /Esta semana/.test(c.pag) && c.sel === 1, c.sel);
  const ca = await A.evaluate(() => { G.week = 6; G.trainedWeek = 0; doTrain('fis'); const e = G.trainedWeek === 6; const p = G.squad.find(x => x.pos !== 'ARQ'); setFoco(p.id, 'PAS'); closeMod(); G.trainedWeek = 0; dtTrabaja(); return [e, p._foco === 'PAS', G.trainedWeek === 0]; });
  chk('siendo técnico entrenás vos, y nadie lo hace por vos', ca.every(Boolean), ca.join(' '));

  console.log('═══ LA CHARLA CON EL TÉCNICO ═══');
  const t = await P.evaluate(() => { const o = {}; G.budget = 40; hablar('dt');
    o.hola = dice('hola profe'); o.ref = dice('necesito un 9 de 74 por menos de 10 millones'); const c = hbCx('dt'); o.nom = c.esp && _pm(c.esp.pid); o.ok = !o.nom || (o.nom.rat >= 74 && askingPrice(o.nom) <= 10); o.nom = o.nom && o.nom.name;
    o.otro = dice('no, otro'); const n2 = c.esp && c.esp.pid && _pm(c.esp.pid); o.dist = !n2 || n2.name !== o.nom; o.barato = dice('más barato'); o.nada = dice('asdf qwer zxcv');
    const p = G.squad.find(x => x.rat >= 78 && Object.values(G.slots).includes(x.id) && x.pos !== 'ARQ'); o.p = p.name; o.sac = dice('sacalo a ' + p.name.split(' ').pop()); const e = c.esp;
    if (e && e.k === 'ped') { o.disc = 1; const r0 = G.dtRel === undefined ? 65 : G.dtRel, a0 = G.autoridad || 50; o.orden = dice('es una orden'); o.precio = G.dtRel < r0 && autoridad() > a0; o.pr = [r0, G.dtRel, a0, G.autoridad, p._banco, o.orden]; } o.banco = p._banco > 0 || !!(e && e.k !== 'ped'); autoFill(); o.fuera = !Object.values(G.slots).includes(p.id);
    o.forma = dice('por qué no juega ' + _mejorEnBanco().name); dice('más pases en el entrenamiento'); G.week++; G.trainedWeek = 0; dtTrabaja(); o.ses = _dtPlan().ses;
    dice('necesito resultados'); o.esp = (c.esp || {}).k; dice('dale'); o.acu = acus().length; o.html = dice('<img src=x onerror=window._x=1>'); o.xss = !window._x && !document.querySelector('#hbBox .ch-m img'); hbCierra(); return o; });
  chk('contesta con datos y nombres', /\?|\./.test(t.hola) && t.ref.length > 60 && t.ok, `${t.nom} · ${t.ref.slice(0, 90)}`);
  chk('«otro» y «más barato» siguen la charla', t.dist && t.otro !== t.ref && t.barato.length > 30, t.otro.slice(0, 90));
  chk('si le pedís algo que no comparte, lo discute; ordenarlo sale y cuesta', t.banco && t.fuera && (!t.disc || t.precio), `${t.p}: ${t.sac.slice(0, 90)} ${t.banco} ${t.fuera} ${JSON.stringify(t.pr)}`);
  chk('lo que se acordó lo hace: la semana siguiente se entrena eso', t.ses === 'pas', t.ses);
  chk('se le puede pedir una meta de puntos, y queda anotada', t.acu >= 1, t.esp + ' ' + t.acu);
  chk('lo que no entiende lo dice, y no mete HTML', t.nada.length > 20 && t.xss, t.nada.slice(0, 60));
  const mt = await P.evaluate(() => { const t = {}; let igual = 0; hablar('dt'); for (let i = 0; i < 2; i++) { const p = G.squad[4 + i]; const r = [0, 1, 2].map(() => { hbCx('dt').neg = null; hbCx('dt').esp = null; const Q = hbPedido('sentar', p.id); return Q ? Math.round(Q.r * 100) : 0; }); if (new Set(r).size === 1) igual++; } hbCierra(); const G1 = JSON.stringify(hbHilo('dt')); return [igual, G1.length < 40000, hbHilo('dt').length <= 60]; });
  chk('preguntar de nuevo no cambia la respuesta, y el hilo no engorda el guardado', mt[0] === 2 && mt[1] && mt[2], mt.join(' '));

  console.log('═══ SIENDO DT: SE LO PEDÍS Y SALE A BUSCARLO ═══');
  const d = await D.evaluate(() => { const o = { dias: [], si: 0, no: 0, ya: 0, mudo: 0 }; const mk = G.market.slice(), sq = G.squad.length;
    for (let i = 0; i < 48; i++) { G.budget = 35; G.week = 2; G.day = 1; G.pedidosDT = []; G.market = mk.slice(); G.firmas = []; G._dia159 = 2000 + i * 40; G._pedAv = null; hbCx('pres').esp = null;
      const q = { k: 'puesto', pos: ['DC', 'MC', 'DFC', 'ED', 'EI', 'MCO', 'DFI', 'ARQ'][i % 8], titulo: 'x' }, r = pedHabla(q); if (!r || r.length < 30) o.mudo++; if (q.estado === 'no') { o.ya++; continue; }
      let n = 0; const h0 = hbHilo('pres').length; while (q.estado === 'espera' && n++ < 20) { G._dia159++; pedDia(); } o.dias.push(n); if (q.estado === 'si') { o.si++; if (!(G.firmas || []).length) o.mudo++; } else { o.no++; if (!/\d|otro club|no quiso|propuesta/.test(hbHilo('pres').slice(-1)[0].txt)) o.mudo++; } }
    G.market = mk; G.firmas = []; G.pedidosDT = []; o.max = Math.max(...o.dias); o.med = o.dias.sort((a, b) => a - b)[o.dias.length >> 1]; delete o.dias; return o; });
  chk('contesta en el acto y en una semana sabés si salió o no', d.mudo === 0 && d.max <= 8 && d.si >= 8, JSON.stringify(d));
  const d2 = await D.evaluate(() => { const o = {}; G.budget = 60; G.week = 2; G.pedidosDT = []; hbCx('pres').esp = null; hablar('pres'); o.a = dice('necesito un central'); o.b = dice('uno hecho'); const x = pedidos()[0]; o.ped = x && x.k === 'puesto' && x.pos === 'DFC'; o.como = dice('cómo viene lo que le pedí'); o.plata = dice('hay plata?'); const p = G.squad.slice().sort((a, b) => b.rat - a.rat)[0]; o.prot = dice('no venda a ' + p.name.split(' ').pop()); o.p = p._dtProtege === G.season;
    dice('necesito tiempo'); o.meta = (hbCx('pres').esp || {}).k; dice('sí'); o.acu = acus().some(a => a.k === 'dtp'); hbCierra();
    // el aviso de que cierra el mercado
    G._pedAv = null; hbHilo('pres').length = 5; const v = ventanasPases()[0]; G.week = v.fin; G.day = 2; const n = hbHilo('pres').length; pedCierre(); o.av = hbHilo('pres').slice(n).map(m => m.txt).join(' '); pedCierre(); o.una = hbHilo('pres').length === n + 1; return o; });
  // El círculo de la captura: proponía a uno, lo rechazaba al decirle que sí y volvía al anterior
  const cir = await D.evaluate(() => { Object.assign(presIA(), { perfil: 'equilibrado', rel: 55 }); const o = { of: 0, desdice: 0, repite: 0, ins: 0, insSi: 0, mism: true }, mk = G.market.slice(), pd = G.pedidosDT, fi = G.firmas, bu = G.budget, w = G.week, c = hbCx('pres'), pi = JSON.stringify(G.presIA); G.week = 2;
    for (let s = 0; s < 24; s++) { G.presIA = JSON.parse(pi); G.pedidosDT = []; G.market = mk.slice(); G.firmas = []; G.budget = 15 + s * 4; c.esp = null; c.pv = null; const pos = ['DFC', 'MC', 'DC', 'DFI', 'EI'][s % 5], x = mk.filter(p => p.pos === pos && p.rat >= (s % 3 ? 68 : 58) && p.rat <= (s % 3 ? 80 : 64) && !p.loanFin && !cupoLleno(p)).sort((a, b) => _h99(a.id + '|' + s) - _h99(b.id + '|' + s))[0]; if (!x) continue;
      if (presEvaluaFichaje(x).si !== presEvaluaFichaje(x).si) o.mism = false; const v = new Set([x.id]); presPide('jugador', x);
      if (c.esp && c.esp.ins && s % 2) { o.ins++; const t = [].concat(presHabla('insisto', null, { t: '' })).join(' '); if (!/sigue siendo no/.test(t)) o.insSi++; }
      for (let k = 0; k < 8 && c.esp && c.esp.k === 'planB'; k++) { o.of++; if (v.has(c.esp.pid)) o.repite++; v.add(c.esp.pid); const t = [].concat(presHabla('si', null, { t: '' })).join(' '); if (/no va|sigue siendo no/.test(t)) o.desdice++; G.pedidosDT = G.pedidosDT.filter(q => q.estado === 'no'); } }
    G.presIA = JSON.parse(pi); const no = mk.filter(p => p.rat >= 60 && !cupoLleno(p)).filter(p => { const e = presEvaluaFichaje(p); return !e.si && e.chance > 0; }); o.sirve = +(no.filter(p => presEvaluaFichaje(p, 0.3).si).length / no.length).toFixed(2);
    G.pedidosDT = pd; G.market = mk; G.firmas = fi; G.budget = bu; G.week = w; G.presIA = JSON.parse(pi); c.esp = null; c.pv = null; return o; });
  chk('al que propone él no lo rechaza después, no repite a nadie y se le puede insistir', cir.of >= 6 && !cir.desdice && !cir.repite && cir.mism && cir.ins > 0 && cir.sirve > 0.15 && cir.sirve < 0.7, JSON.stringify(cir));
  chk('la charla con el presidente: refuerzo, plata, cómo viene, no vendas', d2.ped && d2.p && /€/.test(d2.plata) && d2.como.length > 15, d2.b.slice(0, 110));
  chk('podés pedir tiempo a cambio de una promesa', d2.meta === 'meta' && d2.acu);
  chk('avisa una vez, con días por delante, que se cierra el mercado', /cierra en \d+ días/.test(d2.av) && d2.una, d2.av.slice(0, 100));
  const cu = await D.evaluate(() => { const o = {}; acus().forEach(a => { a.n0 = 0; }); const cal = G.calendar.filter(m => !m.friendly).slice(0, 5); cal.forEach(m => { m.played = true; m.result = 'L'; m.score = '0 - 1'; }); const r = presIA().rel; acuTick(); o.baja = presIA().rel < r; o.fin = !acus().some(a => a.k === 'dtp'); cal.forEach(m => { m.played = false; delete m.result; delete m.score; }); return o; });
  chk('la promesa que no se cumple se paga', cu.baja && cu.fin);

  console.log('═══ LAS ÁREAS DEL CLUB ═══');
  const g = await P.evaluate(() => { const o = {}; G.ges = null; gesEst(); o.neutro = Object.keys(GES).every(k => gesE(k) === 0) && gesMes() === 0; const s0 = sociosObjetivo(), m0 = sponsorMood(), c0 = campoFactor(), v0 = votoEstimado();
    Object.keys(GES).forEach(k => gesPresu(k, 2)); o.cuesta = gesMes(); const R = Math.random; Math.random = () => 0.99; for (let i = 0; i < 60; i++) { G.week++; gesSemana(); } o.sube = Object.keys(GES).map(k => Math.round(gesN(k)));
    o.efecto = sociosObjetivo() > s0 && sponsorMood() >= m0 && campoFactor() < c0 && votoEstimado() >= v0; Object.keys(GES).forEach(k => gesPresu(k, 0)); o.ahorra = gesMes(); for (let i = 0; i < 80; i++) { G.week++; gesSemana(); } o.baja = Object.keys(GES).map(k => Math.round(gesN(k))); Math.random = R; o.ef2 = sociosObjetivo() < s0 && campoFactor() > c0;
    Object.keys(GES).forEach(k => { gesPresu(k, 1); G.ges.a[k].n = 60; }); G.week = 20; return o; });
  chk('sin tocar nada el club es el de siempre (0 de efecto, 0 de costo)', g.neutro);
  chk('reforzar cuesta y se nota; ajustar ahorra y también', g.cuesta > 0 && g.ahorra < 0 && g.efecto && g.ef2 && Math.min(...g.sube) >= 75 && Math.max(...g.baja) <= 45, `${g.cuesta} ${g.sube.join(' ')} · ${g.ahorra} ${g.baja.join(' ')}`);
  const as = await P.evaluate(() => { const o = { mal: [], n: 0 }; G.budget = 80; G.sponsors = G.sponsors || []; if (!G.sponsors.length) { const s = SPONSORS.find(x => sponsorEnRegion(x)); G.sponsors.push(Object.assign({}, s, { weeksLeft: 30, income: 0.1, rel: 60 })); }
    Object.keys(ASU).forEach(k => { let n = 1; try { G.ges.as = []; const x = gesAsunto(k); n = ASU[k].ops(x).length; } catch (e) { o.mal.push(k + ' ' + e.message); return; }
      for (let j = 0; j < n; j++) { G.ges.as = []; try { gesAsunto(k); const h0 = G.ges.h.length, w = G.ges.h[0]; G.budget = 80; gesResolver(0, j); o.n++; if (G.ges.as.length || G.ges.h[0] === w || /undefined|NaN/.test(JSON.stringify(G.ges.h[0]))) o.mal.push(k + j); } catch (e) { o.mal.push(k + j + ' ' + e.message); } } });
    // vencer: decide sola
    G.ges.as = []; gesAsunto('banos'); G.week += 4; const R = Math.random; Math.random = () => 0.99; gesSemana(); Math.random = R; o.vence = !G.ges.as.length; o.temas = Object.keys(ASU).length; closeMod(); return o; });
  chk('todos los asuntos se resuelven por cualquier salida y dejan qué pasó', !as.mal.length && as.temas >= 19 && as.n >= 40, `${as.temas} temas, ${as.n} salidas ${as.mal.slice(0, 5).join(' | ')}`);
  chk('el que no contestás se decide solo', as.vence);
  const cd = await P.evaluate(() => { const o = {}; const L = cdGente(); o.n = L.length; o.nom = L.every(p => p.n && !/undefined/.test(p.n)); const C = cdEstado(); o.ban = ['ofi', 'ind', 'opo'].every(b => L.filter(p => p.b === b).length === C[b]); const i = L.findIndex(p => p.b === 'ind'); const s = JSON.stringify(cdGente().map(p => p.n)); o.igual = s === JSON.stringify(L.map(p => p.n)); const t0 = JSON.stringify(C); cdJunta(i); closeMod(); o.algo = JSON.stringify(cdEstado()) !== t0; o.props = ['portal', 'sede', 'abono', 'becas', 'plan'].every(k => CD_PROPS[k]); return o; });
  chk('los doce directivos tienen nombre y les importa algo; juntarte con uno mueve su voto', cd.n === 12 && cd.nom && cd.ban && cd.igual && cd.algo && cd.props, JSON.stringify(cd));

  console.log('═══ LOS SPONSORS SE HABLAN ═══');
  const s = await P.evaluate(() => { const o = { ac: 0, reg: 0, pas: 0, n: 0, tot0: 0, tot1: 0 }; const cat = SPONSORS.filter(x => sponsorEnRegion(x) && sponsorEnRep(x, G.rep)).slice(0, 12);
    cat.forEach(c => { G.sponsors = []; G.sponsorOffers = []; const f = spnNueva(c); G.sponsorOffers.push(f); o.n++; o.tot0 += f.weekly; spnFirmar(f.oid); if (G.sponsors.length === 1 && G.sponsors[0].income > 0) o.ac++;
      G.sponsors = []; const h = spnNueva(c); G.sponsorOffers = [h]; spnAbrir(h.oid); ['gente', 'copa', 'figura', 'titulos'].forEach(k => { if (SPN_ARG[k] && SPN_ARG[k][1] && SPN_ARG[k][1]()) spnArg(h, k); }); let mejor = h.weekly; const T = Object.assign({}, h.T); let w = h.weekly; for (let i = 0; i < 8 && G.sponsorOffers.includes(h); i++) { w = Math.round((h.of ? h.of.wk : w) * 1.06 * 1000) / 1000; if (spnVal(Object.assign({}, h.T, { wk: w }), h) > spnTope(h, Object.assign({}, h.T, { wk: w }))) break; spnPropone(h, Object.assign({}, h.T, { wk: w })); mejor = w; if (h.ok || h.fin) break; } o.tot1 += mejor; if (G.sponsorOffers.includes(h)) o.reg++; closeMod();
      const z = spnNueva(c); G.sponsorOffers = [z]; spnAbrir(z.oid); for (let i = 0; i < 6 && G.sponsorOffers.includes(z); i++) spnPropone(z, Object.assign({}, z.T, { wk: z.weekly * 3 })); if (!G.sponsorOffers.includes(z)) o.pas++; closeMod(); });
    G.sponsors = []; G.sponsorOffers = []; o.gana = Math.round((o.tot1 / o.tot0 - 1) * 100); return o; });
  chk('aceptar firma, y pedir el triple termina con la marca levantándose', s.ac === s.n && s.pas === s.n, JSON.stringify(s));
  chk('negociar rinde, con techo (entre 3% y 50% más)', s.gana >= 3 && s.gana <= 50, '+' + s.gana + '%');
  const s2 = await P.evaluate(() => { const o = {}, c = SPONSORS.find(x => sponsorEnRegion(x) && sponsorEnRep(x, G.rep)); G.sponsors = []; G.sponsorOffers = []; G.spnBus = null; G.week = 10; G._dia159 = G._dia159 || 100; const cat = spnLibres().find(c => _spCand(c).length); spnBuscar(cat); closeMod(); for (let i = 0; i < 12 && !G.sponsorOffers.length; i++) { G._dia159++; spnDia(); } o.bus = G.sponsorOffers.some(x => x.cat === cat);
    G.sponsorOffers = []; const f = spnNueva(c); G.sponsorOffers.push(f); spnAbrir(f.oid); const T = Object.assign({}, f.T, { comp: ['cara'].filter(k => SPN_COMP[k]) }); o.comp = Object.keys(SPN_COMP); closeMod(); spnFirmar(f.oid); const S0 = G.sponsors[0]; S0.rel = 60; const h = G.fanMood; G.fanMood = 5; for (let i = 0; i < 10; i++) { G.week++; spnSemana(); } o.baja = S0.rel < 60; G.fanMood = h;
    S0.rel = 20; S0.weeksLeft = 3; S0._renovOf = false; G.sponsorOffers = []; weeklySponsorsVida(); o.noRen = !G.sponsorOffers.some(x => x.renov); S0.rel = 90; S0._renovOf = false; weeklySponsorsVida(); o.ren = G.sponsorOffers.some(x => x.renov); irTab('pat'); o.txt = document.getElementById('sponsorsList').innerText.length; return o; });
  chk('podés mandar a buscar una marca para un lugar libre', s2.bus);
  chk('la relación se enfría con la gente enojada, y con mala relación no renuevan', s2.baja && s2.noRen && s2.ren, JSON.stringify(s2));

  console.log('═══ ENTRA EN EL CELULAR Y SE GUARDA ═══');
  const M = await abre('pres', 'river', { width: 320, height: 640 });
  const w = await M.evaluate(() => { const o = [], v = (n, el) => { if (document.documentElement.scrollWidth > 322) o.push(n + ' pág ' + document.documentElement.scrollWidth); if (el && el.scrollWidth > el.clientWidth + 2) o.push(n + ' ' + el.scrollWidth + '>' + el.clientWidth); }; hablar('dt'); hbDecir('_txt', null, 'necesito un central'); v('charla', document.getElementById('hbBox')); hbCierra(); gesEst(); ['recital', 'banos'].forEach(k => gesAsunto(k)); irTab('ges'); v('gestión', document.getElementById('gesBox')); const f = spnNueva(SPONSORS.find(x => sponsorEnRegion(x) && sponsorEnRep(x, G.rep))); G.sponsorOffers = [f]; irTab('pat'); v('sponsors', document.getElementById('sponsorsList')); spnAbrir(f.oid); v('marca', document.getElementById('spBox')); spnCierra(); dtTrabaja(); irTab('trn'); v('entrenamiento', document.getElementById('tab-trn')); irTab('pres'); v('presidencia', document.getElementById('tab-pres')); return o; });
  chk('a 320 px nada se sale de la pantalla', !w.length, w.join(' | '));
  const sv = await P.evaluate(() => { const fn = o => { let n = 0; const v = new Set(); (function r(x) { if (!x || typeof x !== 'object' || v.has(x)) return; v.add(x); Object.values(x).forEach(y => typeof y === 'function' ? n++ : r(y)); })(o); return n; }; const f = fn(G); saveGame(); const n = hbHilo('dt').length, a = G.ges.a.campo.n; loadGame(); const v = hbHilo('dt').length === n && G.ges.a.campo.n === a;
    const j = JSON.parse(leerSave()); ['ges', 'cv', 'acu', 'dtPlan', 'spnBus', '_spnS'].forEach(k => delete j[k]); (j.sponsors || []).forEach(x => { delete x.rel; delete x.comp; }); localStorage.setItem('dtg_v7', SAVE_LZ + lzwComp(JSON.stringify(j))); loadGame(); let e = ''; try { ['ges', 'pat', 'trn', 'pres', 'juv'].forEach(t => irTab(t)); hablar('dt'); dice('hola'); hbCierra(); for (let i = 0; i < 3; i++) { G.week++; gesSemana(); spnSemana(); dtTrabaja(); acuTick(); } updateUI(); } catch (x) { e = x.message; } return [f, v, e]; });
  chk('0 funciones en G, se guarda, y una partida anterior sigue andando', sv[0] === 0 && sv[1] && !sv[2], sv.join(' '));
  chk('0 errores de página', !err.length, err.slice(0, 4).join(' | '));
  await b.close();
  console.log(`\n${fail ? '❌' : '✅'} ${ok} en verde · ${fail} en rojo`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.stack); process.exit(1); });
