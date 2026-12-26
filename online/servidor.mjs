// FASE 176 — el servidor de la liga online: cuentas, salas y guardado. No conoce a Netlify: recibe
// un almacén {leer(k)->{v,e}|null, escribir(k,v,e)->bool, borrar(k)} y así se prueba igual en la compu.
//   e = la marca de la versión que leí: si alguien escribió en el medio, no pisa: vuelve a leer.
// Una cuenta es un nombre y una clave al azar que queda en el celular. No se piden datos personales.
import * as LG from './liga.mjs';
const { Mal, K, PACKS } = LG, mal = t => { throw new Mal(t); };
const AB = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', azar = n => { const b = new Uint8Array(n); crypto.getRandomValues(b); return [...b].map(x => AB[x % 32]).join(''); };
const R = () => { const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0] / 4294967296; };
const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
const FEAS = /put[oa]s?\b|mierd|pij[ao]|conch[au]|verga|nazi|hitler|fuck|nigg|violad|forro|pelotud|trol[oa]\b|sudaca|negro de/i;
const nombre = (t, a, b, q) => { t = String(t || '').replace(/[^\p{L}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, b); if (t.length < a) mal(`${q}: entre ${a} y ${b} letras.`); if (FEAS.test(t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) mal('Ese nombre no va. Elegí otro.'); return t; };
export const VER = 1, MAXSALAS = 4;

// `anio(y)` trae el catálogo de un año: {c: [[liga, club, colores, plantel], …], p: {liga: [cuáles de c la juegan]}} (online/anios/, Fase 177)
export function crear(A, reloj = Date.now, anio = null) {
  const elAnio = async y => { if (!LG.ANIOS.includes(y)) mal('Ese año no está.'); let D = null; try { D = anio && await anio(y); } catch (e) { console.error('año ' + y, e); } if (!D || !Array.isArray(D.c) || !D.c.length) mal(`No se pudieron traer los equipos de ${y}. Probá de nuevo.`); return D; };
  // los libres: gente de otros equipos de esos años y esas ligas, del nivel de los que juegan
  function libresDe(Y, D, cl) { const us = new Set(cl.map(c => c.k)), lgs = new Set(cl.map(c => c.lg)), m = cl.reduce((a, c) => a + LG.mdDe(c), 0) / cl.length, T = Y.flatMap(y => D[y].c.map(q => LG.clubAnio([y, ...q]))).filter(c => !us.has(c.k)), J = T.filter(c => lgs.has(c.lg)), P = (J.length >= 6 ? J : T).map(c => [c, Math.abs(LG.mdDe(c) - m)]).sort((a, b) => a[1] - b[1]).slice(0, 18).map(x => x[0]), lib = []; while (lib.length < 6 && P.length) lib.push(P.splice(Math.floor(R() * P.length), 1)[0]); return lib; }
  // de dónde salen los equipos de una sala: la mezcla de hoy (null), la liga de un país en un año (b.pais = [año, liga]), una de las históricas (b.ev) o los que eligió el que la crea (b.sel = [[año, liga, club], …])
  async function equipos(b) {
    if (b.ev) return LG.deEvento(String(b.ev)); if (b.pais) { const [y, lg] = Array.isArray(b.pais) ? b.pais : [], D = await elAnio(y), I = Object.prototype.hasOwnProperty.call(D.p, lg) ? D.p[lg] : mal('Esa liga no está en ese año.'), cl = I.map(i => LG.clubAnio([y, ...D.c[i]])); return { n: `${LG.LIGAS[lg][0]} ${y}`, t: 'pais', cl, lib: libresDe([y], { [y]: D }, cl) }; }
    if (b.sel === undefined || b.sel === null) return null;
    const S = b.sel; if (!Array.isArray(S) || S.length < 6 || S.length > 20 || S.some(x => !Array.isArray(x) || x.length !== 3)) mal('Elegí entre 6 y 20 equipos.'); if (S.length % 2) mal('Tiene que ser un número par de equipos.'); if (new Set(S.map(x => x.join('|'))).size !== S.length) mal('Hay un equipo repetido.');
    const Y = [...new Set(S.map(x => x[0]))], D = Object.fromEntries(await Promise.all(Y.map(async y => [y, await elAnio(y)]))), cl = S.map(([y, lg, c]) => { const q = D[y].c.find(x => x[0] === lg && x[1] === c); if (!q) mal('Uno de los equipos no está en ese año.'); return LG.clubAnio([y, ...q]); });
    return { n: 'Liga personalizada', t: 'sel', cl, lib: libresDe(Y, D, cl) };
  }
  // leer, cambiar y guardar sin pisar a nadie
  async function cambia(k, fn, vacio) { for (let i = 0; i < 9; i++) { const o = await A.leer(k, i > 3); if (!o && vacio === undefined) return null; const v = o ? o.v : JSON.parse(JSON.stringify(vacio)), r = await fn(v); if (r === false) return v; if (await A.escribir(k, v, o ? o.e : null)) return v; await new Promise(z => setTimeout(z, 20 + 60 * i * R())); } mal('Hay mucho movimiento en la sala. Probá de nuevo.'); }
  async function cuenta(b) { const id = String(b.id || ''), o = /^[A-Z0-9]{8}$/.test(id) ? await A.leer('c/' + id) : null; if (!o || o.v.h !== await hash(id + String(b.clave || ''))) { const e = new Mal('No encuentro tu cuenta.'); e.cod = 'cuenta'; throw e; } return o.v; }
  const pubCta = c => ({ id: c.id, nom: c.nom, packs: c.packs, pend: Math.min(c.pend, PACKS.length - c.packs.length), gan: c.gan, jug: c.jug, ligas: c.ligas });
  // la lista de salas públicas: se rearma con la liga como está AHORA (varios entran a la vez)
  const indice = id => cambia('publicas', async I => { for (const k in I) if (reloj() - I[k].u > 10 * K.DIA) delete I[k]; const o = await A.leer('l/' + id), L = o && o.v; if (L && L.pub && L.est === 'abierta' && L.M.length && L.M.length < L.n) I[id] = { nom: L.nom, tipo: L.tipo, n: L.n, hay: L.M.length, hora: L.hora, vueltas: L.vueltas, u: reloj(), ...(L.hist ? { h: L.hist.n } : {}) }; else if (I[id]) delete I[id]; else return false; }, {});
  const anota = (cta, id, si) => cambia('c/' + cta, c => { const ya = c.ligas.includes(id); if (si === ya) return false; c.ligas = si ? [id].concat(c.ligas).slice(0, 12) : c.ligas.filter(x => x !== id); });
  const sala = async id => { id = String(id || '').toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(id)) mal('El código tiene seis letras o números.'); return id; };
  // toda lectura de una liga juega antes las fechas que ya tocaban
  async function conLiga(id, fn) { let gano = null; const L = await cambia('l/' + id, async L => { const n = LG.avanzar(L, reloj(), R), r = fn ? await fn(L) : false; if (L.est === 'fin' && !L.prem) { L.prem = 1; gano = L; } return n || r !== false || gano ? undefined : false; }); if (!L) mal('No encuentro esa liga.'); if (gano) await premiar(gano); return L; }
  async function premiar(L) { for (const c of L.C) if (c.u) await cambia('c/' + c.u, a => { a.cob = a.cob || []; if (a.cob.includes(L.id)) return false; a.cob.unshift(L.id); a.cob.length = Math.min(a.cob.length, 60); a.jug++; if (L.camp && L.camp.u === c.u) { a.gan++; a.pend++; } }); }
  const OPS = {
    ping: async b => { if (!b.probar) return { ok: 1, ver: VER }; let n = 0; await cambia('prueba', o => { n = ++o.n; }, { n: 0 }); await cambia('prueba', o => { if (o.n < n) mal('El guardado no anda bien.'); o.n++; }); return { ok: 1, ver: VER, guarda: 1, anios: anio ? (await elAnio(2005)).c.length : 0 }; },
    cuenta: async (b, ip) => { const nom = nombre(b.nom, 3, 16, 'Tu nombre'), d = new Date(reloj()).toISOString().slice(0, 10); if (ip) { let n = 0; await cambia('ip/' + d + '/' + (await hash('dt' + d + ip)).slice(0, 20), o => { n = ++o.n; }, { n: 0 }); if (n > 25) mal('Demasiadas cuentas nuevas desde esta conexión. Probá mañana.'); }
      const id = azar(8), clave = azar(20), c = { id, h: await hash(id + clave), nom, packs: [], pend: 0, gan: 0, jug: 0, ligas: [], cre: reloj() }; if (!await A.escribir('c/' + id, c, null)) mal('Probá de nuevo.'); return { cuenta: pubCta(c), clave }; },
    yo: async b => { const c = await cuenta(b), L = []; for (const id of c.ligas.slice(0, 8)) { const o = await A.leer('l/' + id); if (!o) continue; const l = o.v, y = l.C ? l.C.find(x => x.u === c.id) : null; L.push({ id, nom: l.nom, est: l.est, n: l.n, hay: l.M.length, club: y ? y.nom : null, h: l.hist ? l.hist.n : null, prox: l.est === 'jugando' ? LG.cuando(l, l.fe) : null, fe: l.fe, tot: l.F ? l.F.length : 0, of: l.O && l.C ? l.O.filter(o => o.a === l.C.indexOf(y)).length : 0 }); } return { cuenta: pubCta(await cuenta(b)), salas: L, ahora: reloj() }; },
    nombre: async b => { const c = await cuenta(b), nom = nombre(b.nom, 3, 16, 'Tu nombre'); return { cuenta: pubCta(await cambia('c/' + c.id, a => { a.nom = nom; })) }; },
    clubes: async () => ({ packs: PACKS, clubes: LG.CLUBES.map(LG.resumen), tam: K.TAM, min: K.MIN }),
    historicas: async () => ({ anios: LG.ANIOS, ligas: LG.LIGAS, ev: LG.EV.map(e => ({ id: e.id, n: e.n, d: e.d, c: LG.deEvento(e.id).cl.map(c => { const r = LG.resumen(c); return { k: r.k, nom: r.nom, md: r.md, top: r.top.slice(0, 1) }; }) })) }),
    anio: async b => { const y = Math.round(+b.y), D = await elAnio(y); return { y, p: D.p, c: D.c.map(([lg, c, , L]) => { const r = LG.resumen({ L }); return [lg, c, r.md, r.top[0][0]]; }) }; },
    publicas: async () => { const o = await A.leer('publicas'); return { salas: Object.entries(o ? o.v : {}).map(([id, s]) => ({ id, ...s })).sort((a, b) => (b.hay / b.n) - (a.hay / a.n) || b.u - a.u).slice(0, 40) }; },
    crear: async b => { const c = await cuenta(b); await cupo(c); const nom = nombre(b.nom || 'Liga de ' + c.nom, 3, 28, 'El nombre de la liga'), H = await equipos(b); if (H && b.sel) b.n = H.cl.length; for (let i = 0; i < 5; i++) { const L = LG.nueva({ ...b, id: azar(6), nom }, c, reloj(), H); if (await A.escribir('l/' + L.id, L, null)) { await anota(c.id, L.id, true); await indice(L.id); return { liga: LG.vista(L, c.id, reloj()) }; } } mal('Probá de nuevo.'); },
    entrar: async b => { const c = await cuenta(b), id = await sala(b.liga); if (!c.ligas.includes(id)) await cupo(c); const L = await conLiga(id, L => LG.entrar(L, c, b.k, reloj())); await anota(c.id, id, true); await indice(L.id); return { liga: LG.vista(L, c.id, reloj()) }; },
    salir: async b => { const c = await cuenta(b), id = await sala(b.liga); let L; try { L = await conLiga(id, L => LG.salir(L, c.id, reloj())); } catch (e) { if (!(e instanceof Mal)) throw e; } await anota(c.id, id, false); if (L) { if (L.est === 'abierta' && !L.M.length) await A.borrar('l/' + id); await indice(id); } return { ok: 1 }; },
    empezar: async b => { const c = await cuenta(b), L = await conLiga(await sala(b.liga), L => LG.empezar(L, c.id, reloj(), R)); await indice(L.id); return { liga: LG.vista(L, c.id, reloj()) }; },
    ver: async b => { const c = await cuenta(b), L = await conLiga(await sala(b.liga)); return { liga: LG.vista(L, c.id, reloj()) }; },
    pack: async b => { const c = await cuenta(b), p = PACKS.find(x => x.id === b.pack); if (!p) mal('Ese pack no existe.'); return { cuenta: pubCta(await cambia('c/' + c.id, a => { if (a.packs.includes(p.id)) mal('Ese pack ya lo tenés.'); if (a.pend < 1) mal('Para abrir un pack hay que ganar una liga.'); a.pend--; a.packs.push(p.id); })) }; },
  };
  async function cupo(c) { let n = 0; for (const id of c.ligas) { const o = await A.leer('l/' + id); if (o && o.v.est !== 'fin') n++; } if (n >= MAXSALAS) mal(`Podés estar en ${MAXSALAS} ligas a la vez.`); }
  for (const [op, fn] of Object.entries({ equipo: LG.armar, ofrecer: LG.ofrecer, responder: LG.responder, listar: LG.listar, vender: LG.vender, pujar: LG.pujar })) OPS[op] = async b => { const c = await cuenta(b); let r; const L = await conLiga(await sala(b.liga), L => { r = fn(L, c.id, b, reloj()); }); return { ...(r || {}), liga: LG.vista(L, c.id, reloj()) }; };
  return async function atender(b, ip) { try { const f = b && Object.prototype.hasOwnProperty.call(OPS, b.op) ? OPS[b.op] : null; if (!f) mal('No entendí el pedido.'); return [200, await f(b, ip)]; } catch (e) { if (e instanceof Mal) return [400, { error: e.message, cod: e.cod }]; console.error('liga online', e); return [500, { error: 'Falló el servidor. Probá en un rato.' }]; } };
}
// un almacén en memoria, para probar
export function memoria() { const m = new Map(); let n = 0; return { m, async leer(k) { const o = m.get(k); return o ? { v: JSON.parse(o.t), e: o.e } : null; }, async escribir(k, v, e) { const o = m.get(k); if ((o ? o.e : null) !== e) return false; m.set(k, { t: JSON.stringify(v), e: 'v' + (++n) }); return true; }, async borrar(k) { m.delete(k); } }; }
