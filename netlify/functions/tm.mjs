// FASE 179: las páginas de Transfermarkt para el extractor. Es el mismo código del Worker de Cloudflare
// (online/tm-fuente.mjs, una copia), así no hay que pegar nada a mano: se actualiza con cada publicación.
import worker from '../../online/tm-fuente.mjs';
const SIRVE = /^(ping|tmkader|tmclubs|tmleist|tmcoach|tmdts)$/;
export default async req => {
  const api = new URL(req.url).searchParams.get('api') || '';
  if (req.method !== 'OPTIONS' && !SIRVE.test(api)) return new Response(JSON.stringify({ error: 'Acá sólo hay páginas de Transfermarkt.' }), { status: 400, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
  return worker.fetch(req, {});
};
export const config = { path: '/api/tm' };
