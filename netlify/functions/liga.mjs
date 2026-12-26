// FASE 176: la liga online. Las reglas están en online/liga.mjs y el guardado en online/servidor.mjs;
// acá sólo se conecta con Netlify Blobs (el guardado del mismo sitio, sin configurar nada).
import { getStore } from '../../online/blobs.mjs';
import { crear } from '../../online/servidor.mjs';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Cache-Control': 'no-store' };
const almacen = () => {
  const S = getStore({ name: 'liga-online', consistency: 'strong' });
  return {
    // la marca de versión viene con la lectura; si no viene (o el que escribe insiste sin suerte: `lista`), se la pide a la lista, comparando antes y después
    async leer(k, lista) {
      if (!lista) { const o = await S.getWithMetadata(k, { type: 'json' }); if (!o || !o.data) return null; if (o.etag) return { v: o.data, e: o.etag }; }
      const marca = async () => { const L = await S.list({ prefix: k }); return (L.blobs.find(b => b.key === k) || {}).etag; };
      for (let i = 0; i < 5; i++) { const a = await marca(); if (!a) return null; const v = await S.get(k, { type: 'json' }); if (v && a === await marca()) return { v, e: a }; } throw new Error('no se pudo leer ' + k);
    },
    async escribir(k, v, e) { const r = await S.set(k, JSON.stringify(v), e ? { onlyIfMatch: e } : { onlyIfNew: true }); return r.modified; },
    async borrar(k) { await S.delete(k); },
  };
};
// Los equipos de cada año son archivos del mismo sitio (online/anios/). Los últimos quedan en memoria.
const AN = new Map();
const anio = base => async y => { if (AN.has(y)) return AN.get(y); for (const u of new Set([base, process.env.URL].filter(Boolean))) { try { const r = await fetch(new URL(`/online/anios/${y}.json`, u)); if (r.ok) { const D = await r.json(); if (AN.size > 7) AN.delete(AN.keys().next().value); AN.set(y, D); return D; } } catch (e) { console.error('año', y, u, e && e.message); } } return null; };
const sale = (c, o) => new Response(JSON.stringify(o), { status: c, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' } });
export default async (req, ctx) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  let b = { op: 'ping' }; if (req.method === 'POST') { const t = await req.text(); if (t.length > 6000) return sale(413, { error: 'Demasiado largo.' }); try { b = JSON.parse(t); } catch (e) { return sale(400, { error: 'No entendí el pedido.' }); } }
  const [c, o] = await crear(almacen(), Date.now, anio(new URL(req.url).origin))(b, ctx && ctx.ip); return sale(c, o);
};
export const config = { path: '/api/liga' };
