// Regresión de Director Técnico: ciclo de fichaje, temporada completa (450 fixtures)
// y las 6 jugadas clave. Sale con código 1 si algo falla.
//
//   npm i -D playwright
//   node pruebas/regresion.mjs
import pw from 'playwright'; import path from 'path'; import { fileURLToPath } from 'url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
import fs from 'fs';
const EXE = process.env.CHROMIUM || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
let fallas = 0;

async function mercadoYTemporada() {
  const b = await pw.chromium.launch({ executablePath: EXE });
const page = await b.newPage({ viewport: { width: 1280, height: 800 } });
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0,200)));
page.on('dialog', d => d.dismiss().catch(()=>{}));
await page.goto('file://' + path.resolve(DIR, '../director-tecnico.html'), { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await page.evaluate(() => { startGame('boca'); autoFill(); });
await page.waitForTimeout(1200);
const out = {};
// 1) Ciclo de fichaje (los modales se completan con los valores por defecto)
out.fichaje = await page.evaluate(() => {
  G.budget = 1e9; // presupuesto de sobra para que no frene la prueba
  const cand = G.market.filter(p => p.rat < 78).slice(0, 4);
  for (const p of cand) { negStartPlayer(p.id); negSendPlayer(p.id, 0, 0, 0); }
  const log = [];
  const firmados = () => cand.filter(p => G.squad.some(s => s.name === p.name)).length;
  for (let w = 0; w < 12; w++) {
    weeklyNegotiations();
    for (const n of (G.negs||[])) {
      if (n.stage === 'jugador_ok') { negOpenClub(n.pid); negSendClub(n.pid); }
      else if (n.stage === 'contraoferta') { negAcceptCounter(n.pid); }
    }
    log.push((G.negs||[]).map(n => n.stage).join(','));
  }
  return { candidatos: cand.length, firmados: firmados(), etapas: [log[0], log[3], log[11]] };
});
// 2) Temporada completa
out.temporada = await page.evaluate(() => {
  let n = 0, guard = 0;
  while (guard++ < 900) {
    const m = G.calendar.find(x => !x.played);
    if (!m) break;
    try { applyMatchResult(m, Math.floor(Math.random()*3), Math.floor(Math.random()*3)); } catch(e) { return { error: e.message, jugados: n, comp: m.comp }; }
    n++;
  }
  const fix = G.arFix || [];
  return { misPartidos: n, fixturesLiga: fix.length, fixturesJugados: fix.filter(f=>f.played).length, pendientesCalendario: G.calendar.filter(x=>!x.played).length };
});
await b.close();
console.log(JSON.stringify(out, null, 1));
  if (errs.length) { console.log('ERRORES:', errs); fallas++; }
  if (out.temporada.fixturesJugados !== 450 || out.temporada.pendientesCalendario) { console.log('FALLA: la temporada no se completó'); fallas++; }
  if (!out.fichaje.firmados) { console.log('FALLA: no se firmó ningún jugador'); fallas++; }
}


async function jugadasClave() {
  const b = await pw.chromium.launch({ executablePath: EXE });
const page = await b.newPage({ viewport: { width: 1280, height: 860 } });
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0,200)));
page.on('dialog', d => d.dismiss().catch(()=>{}));
await page.goto('file://' + path.resolve(DIR, '../director-tecnico.html'), { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await page.evaluate(() => { startGame('boca'); autoFill(); });
await page.waitForTimeout(1000);
await page.evaluate(() => { playMatch(); });
await page.waitForTimeout(1500);
const hasLM = await page.evaluate(() => typeof LM !== 'undefined' && !!LM && !LM.done);
const res = [];
const jugadas = [{type:'penalty',side:'me'},{type:'penalty',side:'opp_penalty'},{type:'freekick',side:'me'},{type:'corner',side:'me'},{type:'attack',side:'me'},{type:'defense',side:'opp'}];
for (const ev of jugadas) {
  const e0 = errs.length;
  const r = await page.evaluate((ev) => {
    if (typeof LM === 'undefined' || !LM || LM.done) return { ok:false, motivo:'sin partido en vivo' };
    clearInterval(LM.timer); LM.min = 30; try { startSituation(ev); } catch (e) { return { ok:false, motivo:e.message }; }
    return { ok: !!SIT, label: SIT && SIT.label };
  }, ev);
  await page.waitForTimeout(1200);
  // patear / jugar: disparo por arrastre o tecla de tiro
  await page.evaluate(() => { const s = SIT; if (!s) return; s._clickPt={nx:0.2,ny:-0.3}; s._clickPow=1; s._clickRaw={dx:-20,dy:30,len:60}; s._clickFire=true; s.keys.shoot=true; });
  await page.waitForTimeout(600);
  await page.evaluate(() => { if (SIT) SIT.keys.shoot=false; });
  await page.waitForTimeout(3500);
  const fin = await page.evaluate(() => !SIT);
  if (!fin) await page.evaluate(() => { try { sitEnd('miss'); } catch(e) {} });
  await page.evaluate(() => { if (typeof LM!=='undefined' && LM) clearInterval(LM.timer); });
    res.push({ jugada: ev.type + (ev.side==='opp_penalty'?' (en contra)':''), arranco: r.ok, motivo: r.motivo, terminoSola: fin, errores: errs.length - e0 });
  await page.waitForTimeout(400);
}
await b.close();
console.table(res);
  if (errs.length || res.some(r => !r.arranco)) { console.log('ERRORES:', errs); fallas++; }
}


await mercadoYTemporada();
await jugadasClave();
console.log(fallas ? `\n${fallas} falla(s)` : '\ntodo bien');
process.exit(fallas ? 1 : 0);
