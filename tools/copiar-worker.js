// El sitio corre el mismo código que el Worker de Cloudflare (Fase 179). Después de tocar
// cloudflare-worker/sportdb-cache.js:  node tools/copiar-worker.js     (tests/fase179.js avisa si falta)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
fs.writeFileSync(path.join(R, 'online', 'tm-fuente.mjs'), '// COPIA de cloudflare-worker/sportdb-cache.js (la hace tools/copiar-worker.js). No lo edites acá.\n' + fs.readFileSync(path.join(R, 'cloudflare-worker', 'sportdb-cache.js'), 'utf8'));
console.log('online/tm-fuente.mjs');
