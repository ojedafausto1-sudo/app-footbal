// El juego y el servidor de la liga online en la compu, con el guardado en memoria (Fase 176).
//   node tools/online-local.js [puerto]   → http://127.0.0.1:8888
// Desde código: const {arrancar}=require('./tools/online-local.js'); const s=await arrancar(0);  s.url, s.A (el almacén), s.reloj.mas = ms que se adelanta el reloj
const http = require('http'), fs = require('fs'), path = require('path'), RAIZ = path.resolve(__dirname, '..');
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
async function arrancar(puerto, raiz = RAIZ) {
  const { crear, memoria } = await import('../online/servidor.mjs'), A = memoria(), reloj = { mas: 0 }, at = crear(A, () => Date.now() + reloj.mas, async y => JSON.parse(fs.readFileSync(path.join(raiz, 'online', 'anios', y + '.json'), 'utf8'))), H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type', 'Cache-Control': 'no-store' };
  const srv = http.createServer(async (q, r) => {
    const u = new URL(q.url, 'http://x'); if (u.pathname === '/api/liga') { if (q.method === 'OPTIONS') { r.writeHead(204, H); return r.end(); } let t = ''; for await (const c of q) t += c; let b = { op: 'ping' }; try { if (t) b = JSON.parse(t); } catch (e) { } const [c, o] = await at(b, null); r.writeHead(c, { ...H, 'Content-Type': 'application/json' }); return r.end(JSON.stringify(o)); }
    const f = path.join(raiz, decodeURIComponent(u.pathname === '/' ? '/director-tecnico.html' : u.pathname)); if (!f.startsWith(raiz + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => srv.listen(puerto || 0, '127.0.0.1', ok)); return { url: 'http://127.0.0.1:' + srv.address().port, A, reloj, atender: at, cerrar: () => new Promise(ok => srv.close(ok)) };
}
module.exports = { arrancar };
if (require.main === module) arrancar(+process.argv[2] || 8888).then(s => console.log('Abrí ' + s.url));
