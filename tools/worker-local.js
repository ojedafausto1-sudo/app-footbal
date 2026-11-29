// Corre el Worker de Cloudflare (cloudflare-worker/sportdb-cache.js) en la
// compu, con un KV en memoria, para probar las salas online sin desplegar nada
// (Fase 116). Es el archivo REAL del Worker, no una imitación.
//   node tools/worker-local.js [puerto]        → http://127.0.0.1:8787
// Desde código: const {arrancar}=require('./tools/worker-local.js'); const w=await arrancar(0);
//   w.url, w.kv (el Map del KV), await w.cerrar()
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { pathToFileURL } = require('url');

function kvEnMemoria() {
  const m = new Map();
  return {
    map: m,
    async get(k) { return m.has(k) ? m.get(k) : null; },
    async put(k, v) { m.set(k, String(v)); },
    async delete(k) { m.delete(k); },
  };
}
async function arrancar(puerto) {
  // el Worker es un módulo ES (export default): se copia a un .mjs para importarlo
  const src = path.resolve(__dirname, '..', 'cloudflare-worker', 'sportdb-cache.js');
  const tmp = path.join(os.tmpdir(), 'dt-worker-' + process.pid + '-' + Date.now() + '.mjs');
  fs.writeFileSync(tmp, fs.readFileSync(src, 'utf8'));
  const W = (await import(pathToFileURL(tmp).href)).default;
  const kv = kvEnMemoria(), env = { CACHE: kv };
  const srv = http.createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c);
    const body = chunks.length ? Buffer.concat(chunks) : null;
    const url = 'http://' + req.headers.host + req.url;
    const r = await W.fetch(new Request(url, { method: req.method, headers: req.headers, body: (req.method === 'GET' || req.method === 'HEAD') ? null : body }), env);
    const h = {}; r.headers.forEach((v, k) => h[k] = v);
    res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise(ok => srv.listen(puerto || 0, '127.0.0.1', ok));
  return { url: 'http://127.0.0.1:' + srv.address().port, kv: kv.map, cerrar: () => new Promise(ok => { srv.close(ok); try { fs.unlinkSync(tmp); } catch (e) { } }) };
}
module.exports = { arrancar };
if (require.main === module) {
  arrancar(+process.argv[2] || 8787).then(w => console.log('Worker local en ' + w.url + '  (probá ' + w.url + '/?api=ping)'));
}
