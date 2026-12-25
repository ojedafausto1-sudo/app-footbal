// ═══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 137: filial, comprar y dejar cedido, empleados del club
// ═══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase137.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pg = await (await b.newContext()).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  pg.on('dialog', d => d.accept());
  await pg.goto(F, { waitUntil: 'load' }); await pg.waitForTimeout(400);
  await pg.evaluate(() => { localStorage.setItem('dt_fondo3d', '0'); startGame('boca'); autoFill(); try { closeMod(); } catch (e) { } });
  await pg.waitForTimeout(600);

  // ── la filial ──
  const Fi = await pg.evaluate(() => {
    const o = {};
    // un pibe de 17, titular, para ver que sale del once
    const p = G.squad.find(x => x.pos !== 'ARQ' && x.age <= 20) || G.squad[5];
    G.dt.customProf = dtProfile(G.dt);          // Fase 160: la filial es cosa del técnico
    p.age = 17; p.pot = Math.max(p.pot || 0, p.rat + 15);
    const k = Object.keys(G.slots)[3]; G.slots[k] = p.id;
    openP(p.id, true); o.boton = /A la filial/.test(document.body.innerText); closeMod();
    filialToggle(p.id);
    o.flag = p.filial === true;
    o.fueraOnce = !Object.values(G.slots).includes(p.id);
    o.once = Object.values(G.slots).filter(Boolean).length;
    o.fueraBanco = !(G.bench || []).some(x => x.id === p.id);
    autoFill(); o.autoFill = !Object.values(G.slots).includes(p.id);
    o.pool = !buildBenchPool(Object.values(G.slots).map(id => G.squad.find(q => q.id === id)).filter(Boolean)).some(x => x.id === p.id);
    // crecimiento: un clon fuera del once sin filial contra el de la filial
    const clon = JSON.parse(JSON.stringify(p)); clon.id = 'clon137'; clon.filial = false; clon.name = 'Clon Filial';
    G.squad.push(clon);
    const r0 = p.rat, c0 = clon.rat, pot = p.pot;
    p.apps = 0; clon.apps = 0; p.rat = r0; clon.rat = r0; clon.pot = pot;
    const M = Math.random; let sd = 9; Math.random = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let w = 0; w < 20; w++) { G.week = 10 + w; weeklyTraining(); }
    Math.random = M;
    o.crece = [p.rat - r0, clon.rat - r0];
    o.rf = [p.rendim, clon.rendim];
    G.squad = G.squad.filter(x => x.id !== 'clon137');
    // relación con el DT: no reclama minutos
    const rel0 = p.dtRel || 60; weeklyPlayerDt(); o.rel = (p.dtRel || 60) - rel0;
    // al pasarse de edad vuelve
    p.age = 21; filialSemana(); o.vuelve = !p.filial;
    // el entrenador de reserva sube el rendimiento de la filial
    G.staffLevels.reserva = 0; const a = filialRf(); G.staffLevels.reserva = 2; const b2 = filialRf(); G.staffLevels.reserva = 0;
    o.reserva = [a, b2];
    o.staff = STAFF_ROLES.some(r => r.id === 'reserva') && STAFF_ROLES.find(r => r.id === 'asst').role.includes('Ayudante de campo');
    delete G.dt.customProf; const jv = G.squad.find(x => x.age <= 19 && x.pos !== 'ARQ') || p; jv.age = 18; openP(jv.id, true); o.dtHabla = !/A la filial/.test(document.getElementById('modBody').innerText) && /Hablarlo con/.test(document.getElementById('modBody').innerText); closeMod();
    return o;
  });
  chk('con técnico de la IA, la ficha manda a hablarlo con él', Fi.dtHabla);
  chk('la ficha de un pibe ofrece mandarlo a la filial', Fi.boton);
  chk('en la filial sale del once (y se tapa el hueco) y del banco', Fi.flag && Fi.fueraOnce && Fi.once === 11 && Fi.fueraBanco, 'once ' + Fi.once);
  chk('autoFill y el banco del partido no lo usan', Fi.autoFill && Fi.pool);
  chk('en la filial crece; fuera del once sin filial se estanca', Fi.crece[0] > Fi.crece[1] + 1, `filial +${Fi.crece[0]} · banco +${Fi.crece[1]} · rf ${Fi.rf.join(' / ')}`);
  chk('no se pelea con el DT por los minutos', Fi.rel >= 0, '+' + Fi.rel);
  chk('al pasar los 20 vuelve al plantel', Fi.vuelve);
  chk('el entrenador de reserva sube el rendimiento de la filial', Fi.reserva[1] > Fi.reserva[0], Fi.reserva.join(' → '));
  chk('Cuerpo técnico: entrenador de reserva y el asistente se llama ayudante de campo', Fi.staff);

  // ── comprar y dejarlo cedido ──
  const Ce = await pg.evaluate(() => {
    G.week = 2; G.day = 1; G.budget = 200; const o = {};
    const p = G.market.find(x => !esLibre(x) && x.rat >= 66 && x.rat < 74 && !pIsForeign(x) && !esClasico(G.teamName, x.club) && contractMonths(x) > 12 && jugadorTeAtiende(x).ok);
    const club = p.club, sq0 = G.squad.length;
    openNeg(p.id); const ch = chActual(); o.check = /se lo dejo cedido/.test(document.getElementById('chMesa').innerText);
    chPone('cede', 1); chHace(ch, 'hielo'); chOfertar(ch, { plata: ch.c.piso * 1.4, cede: 1 }); if (ch.c.esp) { ch.c.esp = 0; chListoClub(ch); }
    o.cede = !!ch.c.m.cede; chMostrar(ch.id, 'jug'); chJugHace(ch, 'trato'); chFirmar(ch.id);
    for (let i = 0; i < 8; i++) firmasTick();
    const l = (G.loaned || []).find(x => x.player && x.player.id === p.id);
    o.enPlantel = G.squad.some(x => x.id === p.id); o.cedido = !!l; o.club = l && l.destClub === club; o.vuelve = l && l.returnWeek;
    o.mov = (G.movs || []).slice(0, 4).map(m => m.t + ':' + m.name).join(' ');
    return o;
  });
  chk('la oferta al club tiene la opción de dejarlo cedido', Ce.check && Ce.cede);
  chk('al firmar no ocupa lugar: queda cedido en su club', Ce.cedido && Ce.club && !Ce.enPlantel, 'vuelve en la semana ' + Ce.vuelve + ' · ' + Ce.mov);

  // ── dirigentes contratados ──
  const Ju = await pg.evaluate(() => {
    const o = {}; G.budget = 50; G.board = (G.board || []).filter(m => !m.cargo);
    gTab('pres'); try { rJunta(); } catch (e) { }
    o.panel = /Contratar dirigentes/.test((document.getElementById('presJunta') || {}).innerText || '');
    const s = { income: 1, cat: 'x' }; const i0 = sponIncome(s);
    const u = { eff: 'cap+25000' }; const w0 = obraSemanas(u);
    ['tes', 'mkt', 'soc', 'obr'].forEach(k => juntaContratar(k));
    o.cuantos = junta().filter(m => m.cargo).length;
    o.spon = [i0, sponIncome(s)];
    const fm = G.fanMood = 50; juntaSemana(); o.fan = G.fanMood - fm;
    o.sueldos = juntaSueldosMes();
    // los contratados no le sacan el lugar a un ídolo
    o.idolo = !!juntaSumar({ id: 'idolo137', name: 'Ídolo de Prueba', pos: 'DC' }, 'Vocal', 70);
    const m = junta().find(x => x.cargo === 'mkt'); juntaDespedir(m.id); o.despide = !juntaCargo('mkt');
    G.board = G.board.filter(x => x.id !== 'idolo137');
    return o;
  });
  chk('la Comisión tiene el panel para contratar dirigentes', Ju.panel);
  chk('se contratan los cuatro cargos', Ju.cuantos === 4);
  chk('el de marketing sube los patrocinios 5%', Math.abs(Ju.spon[1] / Ju.spon[0] - 1.05) < 0.001, Ju.spon.join(' → '));
  chk('el de socios mejora el humor cada semana', Ju.fan > 0, '+' + Ju.fan);
  chk('cobran sueldo en los gastos del mes', Ju.sueldos > 0.2, '€' + Ju.sueldos.toFixed(2) + 'M/mes');
  chk('un ídolo igual puede entrar a la Comisión', Ju.idolo);
  chk('se los puede despedir', Ju.despide);

  // ── los retirados que se hacen técnicos ──
  const Rt = await pg.evaluate(() => {
    const p = G.market.filter(x => x.rat >= 74).find(x => _hashN(x.name) % 10 < 4);
    _retMerc = []; const pool0 = G.dtPool.length; retiroMercado(p);
    const m0 = (G.phoneMsgs[0] || {}).id; retiroMercadoNoticias();
    const n = (G.news || []).find(x => /arranca como técnico/.test(x.msg || ''));
    return { pool: G.dtPool.length - pool0, ex: G.dtPool.some(d => d.name === p.name && d.exJugador), noticia: !!n, msg: (G.phoneMsgs[0] || {}).id !== m0 };
  });
  chk('el retirado conocido se hace técnico y entra al mercado de DTs', Rt.pool === 1 && Rt.ex);
  chk('la noticia y el celular lo cuentan', Rt.noticia && Rt.msg);

  const S = await pg.evaluate(() => { saveGame(); G = null; loadGame();
    const fns = []; (function scan(o, k, d) { if (d > 6 || !o) return; if (typeof o === 'function') { fns.push(k); return; } if (typeof o === 'object') for (const kk in o) scan(o[kk], k + '.' + kk, d + 1); })(G, 'G', 0);
    return { fns: fns.length, cargos: junta().filter(m => m.cargo).length };
  });
  chk('guarda y carga con los dirigentes, 0 funciones en G', S.fns === 0 && S.cargos === 3);
  chk('sin errores de página', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(`\n${ok} ok · ${fail} fallan`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
