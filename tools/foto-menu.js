// La foto del menú (Fase 170): fotos/estadio.webp, sacada con el estadio del juego.
//   NODE_PATH=/opt/node22/lib/node_modules node tools/foto-menu.js
// Correla de nuevo si cambian los estadios. No la usa el juego: usa el archivo.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), RAIZ = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_caras', '0'); });
  await p.goto('file://' + path.join(RAIZ, 'director-tecnico.html')); await p.evaluate(() => new Promise(r => e3dCargar(r)));
  const u = await p.evaluate(async () => {
    const R = e3dTono(new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true })); R.setPixelRatio(1);
    const f = fotoEstadio(R, { cap: 78000, nombre: '', color: '#1d5a3c', color2: '#e8e2cf', hora: 'noche', gente: 14000 }, 'inicio', 2400, 1350);
    // fuera de foco, como una foto con el que posa adelante
    const im = new Image(); im.src = f; await im.decode(); const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const x = c.getContext('2d'); x.filter = 'blur(3.2px) brightness(1.12)'; x.drawImage(im, -20, -12, 1960, 1104); return c.toDataURL('image/webp', 0.82); });
  fs.mkdirSync(path.join(RAIZ, 'fotos'), { recursive: true }); const B = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(path.join(RAIZ, 'fotos', 'estadio.webp'), B); console.log('fotos/estadio.webp', Math.round(B.length / 1024) + ' KB'); await b.close();
})();
