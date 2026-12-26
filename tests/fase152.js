// tests/fase152.js — cuando Transfermarkt no quiere dar una página (contesta 202).
// Estadísticas: a los 3 clubes seguidos se dejan de pedir y los planteles siguen.
// Planteles: a los 4 pedidos seguidos la corrida se pausa sola y el año no se cierra.
// Se simula el Worker (fetch), así corre el apiGet de verdad.
const path = require('path');
const { chromium } = require('playwright');
const URL = 'file://' + path.resolve(__dirname, '..', 'extractor.html');
let v = 0, x = 0;
const chk = (n, c, d) => { c ? v++ : x++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (d !== undefined ? ' — ' + d : '')); };

const MOCK = () => {
  window.__ped = []; window.__desc = []; window.__leist = '202'; window.__kaderCorte = 0;
  window.addEventListener('DOMContentLoaded', () => { ['histZip','histDTs'].forEach(i=>{document.getElementById(i).checked=false;});
    window.sleep = async () => {};
    window.confirm = () => true; window.alert = () => {};
    window.rawGet = async () => ({ status: 200, body: '' });
    window.histDescargar = (y, f) => __desc.push({ y, n: f.length, pj: f.reduce((a, q) => a + (+q[15] || 0), 0) });
    window.histIdxDescargar = () => {};
    const js = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: { 'Content-Type': 'application/json' } });
    const no = () => js({ error: 'TM no respondió en ninguna URL', status: 202, urls: [] }, 502);
    window.fetch = async (u) => {
      const q = new URLSearchParams(String(u).split('?')[1]), api = q.get('api'), p = q.get('path') || '';
      __ped.push(api + p);
      if (api === 'tmclubs') { const c = p.split('/')[2]; return js({ clubs: Array.from({ length: 6 }, (_, i) => ({ id: c + '-' + i, name: 'club ' + c + ' ' + i })) }); }
      if (api === 'tmkader') {
        if (__kaderCorte && new Set(__ped.filter(z => /^tmkader/.test(z))).size > __kaderCorte) return no();
        return js({ players: Array.from({ length: 14 }, (_, i) => ({ id: p + i, name: 'J ' + p + i, pos: 'Centre-Back', nat: 'Argentina', age: 20 + i, value: 1 })) }); }
      if (api === 'tmleist') {
        const n = __ped.filter(z => /^tmleist/.test(z)).length;
        if (__leist === 'ok' || (__leist === 'saltea' && n % 3 === 0)) return js({ players: Array.from({ length: 14 }, (_, i) => ({ id: p + i, name: 'J ' + p + i, apps: 10, goals: 1, assists: 0, minutos: 900 })) });
        return __leist === '500' ? js({ error: 'x' }, 500) : no();
      }
      return js({});
    };
  });
};
const correr = async (o) => {
  histMarcar(0);
  ['Liga ARG', 'Uruguay'].forEach(lg => { const i = HIST_LIGAS.findIndex(L => L.lg === lg); document.getElementById('hl' + i).checked = true;
    ['hc2', 'hc3'].forEach(h => { const e = document.getElementById(h + i); if (e) e.value = ''; }); });
  document.getElementById('cfWorker').value = 'https://w.test';
  document.getElementById('histDesde').value = 2023; document.getElementById('histHasta').value = 2024;
  document.getElementById('histStats').checked = true;
  __leist = o.leist; __kaderCorte = o.corte || 0; __ped.length = 0; __desc.length = 0;
  await extraerHistorico();
  const run = await xdbGet('hist.run');
  const c = a => __ped.filter(z => z.startsWith(a)).length;
  return { desc: __desc.slice(), leist: c('tmleist'), kader: c('tmkader'), hechos: run.hechos, actual: run.actual, clubsAct: run.clubsAct, fin: run.fin, log: document.getElementById('status').textContent };
};

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];
  const nueva = async () => { const c = await b.newContext(); await c.addInitScript(MOCK); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL); return p; };

  let p = await nueva();
  const A = await p.evaluate(correr, { leist: '202' });
  chk('sin estadísticas: 3 pedidos y se dejan de pedir (antes 72)', A.leist === 3, A.leist);
  chk('los planteles bajan igual, los dos años completos', A.desc.length === 2 && A.desc.every(d => d.n === 168) && A.fin, JSON.stringify(A.desc));
  chk('lo dice con palabras', /estadísticas no salen/.test(A.log) && /planteles.*siguen/.test(A.log));

  p = await nueva();
  const B = await p.evaluate(correr, { leist: 'ok' });
  chk('si las da, se bajan todas', B.leist === 24 && B.desc.every(d => d.pj === 1680), B.leist + ' ' + JSON.stringify(B.desc));

  p = await nueva();
  const C = await p.evaluate(correr, { leist: 'saltea' });
  chk('un fallo suelto no las apaga (sólo tres seguidos)', C.leist === 24, C.leist);

  p = await nueva();
  const D = await p.evaluate(correr, { leist: '500' });
  chk('un error común se sigue reintentando', D.leist === 9, D.leist);

  p = await nueva();
  const E = await p.evaluate(correr, { leist: 'ok', corte: 10 });
  chk('sin planteles (los últimos dos clubes): se pausa sola y NO cierra el año', E.desc.length === 0 && !E.hechos.length && !E.fin && E.actual === 2024, JSON.stringify([E.hechos, E.actual, E.kader]));
  chk('y guarda lo que ya bajó', E.clubsAct === 10, E.clubsAct);
  const F = await p.evaluate(async () => { __kaderCorte = 0; __ped.length = 0; await histRetomar(); const r = await xdbGet('hist.run'); return { d: __desc.slice(), k: __ped.filter(z => /^tmkader/.test(z)).length, fin: r.fin }; });
  chk('al retomar pide sólo lo que faltaba y termina', F.fin && F.k === 14 && F.d.length === 2 && F.d.every(d => d.n === 168), JSON.stringify(F));

  p = await nueva();
  const G2 = await p.evaluate(correr, { leist: 'ok', corte: 4 });
  chk('el corte a mitad de año no sigue probando con los demás clubes', G2.desc.length === 0 && !G2.hechos.length && G2.actual === 2024 && G2.clubsAct === 4 && G2.kader === 8, JSON.stringify([G2.hechos, G2.actual, G2.clubsAct, G2.kader]));

  chk('0 errores de página', !errs.length, errs.slice(0, 2).join(' | '));
  await b.close();
  console.log(x ? `❌ ${v} en verde · ${x} en rojo` : `✅ ${v} en verde · 0 en rojo`);
  process.exit(x ? 1 : 0);
})();
