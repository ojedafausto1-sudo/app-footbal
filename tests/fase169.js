// ══════════════════════════════════════════════════════════════════════
// VERIFICACIÓN FASE 169: cada cancha es distinta, la del partido es la del
// que hace de local, y la sombra y el desgaste se ven en el pasto
// ══════════════════════════════════════════════════════════════════════
//   export NODE_PATH=/opt/node22/lib/node_modules
//   node tests/fase169.js
const path = require('path');
const { chromium } = require('playwright');
const F = 'file://' + path.resolve(__dirname, '..', 'director-tecnico.html');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n + (d ? ' — ' + d : '')); } else { fail++; console.log('  ✗ ' + n + (d ? ' — ' + d : '')); } };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const p = await b.newPage({ viewport: { width: 900, height: 560 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_mute', '1'); localStorage.setItem('dt_cine', '0'); }); await p.goto(F);
  await p.evaluate(() => new Promise(r => e3dCargar(r)));

  console.log('\n═══ EL PLANO ═══');
  const A = await p.evaluate(() => { const o = { mal: [], tipos: {}, luga: [] }; const L = []; for (const k in STADIUMS_DB) { const n = k.split('|').pop(); L.push([n, k.includes('|') ? k.split('|')[0] : '', STADIUMS_DB[k].capacity]); } for (let i = 0; i < 60; i++) L.push(['Club ' + i, ['Liga ARG', 'Premier', 'Chile', 'Alemania'][i % 4], 4000 + i * 900]);
    L.forEach(([nombre, lg, cap]) => { const q = { nombre, lg, cap }, P = plano9(q), R = plano9(q); o.tipos[P.Q.t] = (o.tipos[P.Q.t] || 0) + 1; if (P.Q.t !== R.Q.t || P.alto !== R.alto) o.mal.push(nombre + ' cambia');
      let gente = 0; P.forEach(f => { f.p(0).forEach(([x, z]) => { if (Math.abs(x) < 54.2 && Math.abs(z) < 35.6) o.mal.push(nombre + ' tribuna adentro de la cancha ' + Math.round(x) + ',' + Math.round(z)); }); f.b.forEach(t => { for (let i = 0; i < t.n; i++) { const q = f.p(t.off + i * 0.8); for (let j = 1; j < q.length; j++) gente += Math.hypot(q[j][0] - q[j - 1][0], q[j][1] - q[j - 1][1]) / 0.52; } }); if (f.p(3).length !== f.p(0).length) o.mal.push(nombre + ' camino'); }); if (cap > 15000) o.luga.push(gente / cap); if (!(P.alto > 3 && P.alto < 75)) o.mal.push(nombre + ' alto ' + P.alto); });
    o.luga.sort((a, b) => a - b); o.fam = [canchaDe9({ nombre: 'Boca Juniors', cap: 54000, lg: 'Liga ARG' }).t, canchaDe9({ nombre: 'Inter', cap: 75000, lg: 'Italia' }).t, canchaDe9({ nombre: 'Boca Juniors', cap: 12000, lg: 'Liga ARG' }).t]; o.mal = [...new Set(o.mal)]; return o; });
  chk('siete arquitecturas, y ninguna se queda con todo', Object.keys(A.tipos).length === 7 && Math.max(...Object.values(A.tipos)) < 0.45 * Object.values(A.tipos).reduce((a, b) => a + b, 0), JSON.stringify(A.tipos));
  chk('a cada club le toca siempre la misma, y ninguna tribuna pisa la cancha', !A.mal.length, A.mal.slice(0, 4).join(' | '));
  chk('entra la gente que dice el estadio', A.luga[~~(A.luga.length * 0.1)] > 0.8 && A.luga[~~(A.luga.length * 0.9)] < 1.45, A.luga[~~(A.luga.length * 0.1)].toFixed(2) + ' a ' + A.luga[~~(A.luga.length * 0.9)].toFixed(2) + ' veces');
  chk('las que todos reconocen; y con otra capacidad manda el tamaño', A.fam.join() === 'caja,torres,barrio', A.fam.join());

  console.log('\n═══ SE ARMAN ═══');
  const B = await p.evaluate(() => { const o = { r: [], az: 0 }, M = Math.random, R = new THREE.WebGLRenderer(); R.setSize(320, 200); const cam = new THREE.PerspectiveCamera(40, 1.6, 0.5, 1200); cam.position.set(0, 34, 95); cam.lookAt(0, 0, 0); Math.random = () => { o.az++; if (!o.q) o.q = new Error().stack.split('\n').slice(2, 6).join(' < '); return M(); };
    for (const [nombre, lg, cap, hora] of [['Boca Juniors', 'Liga ARG', 54000, 'tarde'], ['River Plate', 'Liga ARG', 84000, 'atardecer'], ['Inter', 'Italia', 75000, 'noche'], ['Marseille', 'Francia', 67000, 'tarde'], ['Liverpool FC', 'Premier', 61000, 'tarde'], ['Bayern Munich', 'Alemania', 75000, 'noche'], ['X', 'Chile', 8000, 'tarde']]) { const t0 = performance.now(), E = _e3dSinAzar(() => e3dEstadio({ nombre, lg, cap, hora, color: '#1d3f8f', color2: '#f2b600', gente: 3000 })); _e3dSinAzar(() => { e3dOrden156(E, R); R.render(E.S, cam); }); const c = E.plan9 && (() => { const q = plano9({ nombre, lg, cap }), t = _e3dSinAzar(() => piso9(THREE, q, { hora, noche: hora === 'noche' }, 105, 68, 6)).image, d = t.getContext('2d').getImageData(0, 0, t.width, t.height).data; let s = 0, g = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 120) s++; if (d[i + 1] > 60) g++; } return [s * 400 / d.length, g * 400 / d.length]; })(); o.r.push([nombre, E.plan9.Q.t, R.info.render.calls, Math.round(performance.now() - t0), c[0], c[1]]); }
    Math.random = M; FM169.on = false; const V = _e3dSinAzar(() => e3dEstadio({ cap: 70000, color: '#1d3f8f', hora: 'noche', gente: 3000 })); o.viejo = !V.plan9 && V.alto > 20; FM169.on = true; return o; });
  chk('las siete se arman sin errores y sin gastar azar', B.r.length === 7 && B.az === 0 && B.r.every(r => r[2] < 90), B.r.map(r => r[1] + ' ' + r[2]).join(', ') + ' dibujos' + (B.q || ''));
  const s = n => B.r.find(r => r[0] === n);
  chk('de tarde la tribuna da sombra en la cancha; de noche, no', s('Boca Juniors')[4] > 3 && s('River Plate')[4] > 6 && s('River Plate')[4] < 85 && s('Inter')[4] === 0, B.r.map(r => r[0] + ' ' + Math.round(r[4]) + '%').join(', '));
  chk('la cancha de barrio está más pelada que la de un grande de Europa', s('X')[5] > 1.5 && s('Bayern Munich')[5] === 0, s('X')[5].toFixed(1) + '% / 0%');
  chk('FM169.on=false devuelve el estadio de antes', B.viejo);

  console.log('\n═══ LA DEL LOCAL ═══');
  const C = await p.evaluate(() => { document.getElementById('teamSelect').style.display = 'none'; setModo('ambos'); startGame('boca'); try { preseasonSaltear(); closeMod(); } catch (e) { } const y = cancha9('Boca Juniors'), r = cancha9('River Plate'), z = cancha9('Barracas C.'); G.stadium.capacity = 80000; const a = cancha9('Boca Juniors'); return { y: y.cap, r: r.cap, rc: r.color, yc: y.color, z: z.cap, a: a.cap, lg: _e3dRotulosPub('River Plate').lg, real: stadiumDe('River Plate', 'Liga ARG').capacity }; });
  chk('de visitante se juega en la cancha del otro, con sus lugares y sus colores', C.r === C.real && C.rc !== C.yc && C.z > 3000 && C.lg === 'Liga ARG', 'River ' + C.r + ', Barracas ' + C.z);
  chk('la tuya crece con las obras', C.a === 80000 && C.y === 54000);
  // ── ninguna cámara del partido queda adentro de la tribuna ──
  // Rayos desde el plano cercano de la cámara hasta la pelota, en los siete tipos de cancha, cinco cámaras y el celular parado o acostado.
  { const u = []; await Promise.all([[640, 360], [300, 600]].map(async ([W, H]) => { const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { localStorage.setItem('dt_fondo3d', '0'); localStorage.setItem('dt_fm3d', '1'); localStorage.setItem('dt_caras', '0'); }); await p.goto(F);
    u.push(...(await p.evaluate(async()=>{document.getElementById('teamSelect').style.display='none';startGame('boca');autoFill();try{preseasonSaltear()}catch(e){}closeMod();const m=G.calendar.find(x=>!x.friendly);G.week=m.week;G.day=7;startFullMatch(true);const t0=Date.now();while(!(_FM3.on&&_FM3.E)&&Date.now()-t0<30000)await new Promise(r=>setTimeout(r,200));cancelAnimationFrame(FM.raf);_FM3.R.setSize(32,18,false);FM._cine143=null;_FM3.R.render=()=>{};const out=[],T=THREE,rc=new T.Raycaster(),E0=_FM3.E;
 const X=[['Deportivo X','barrio',9000],['Racing Club','cuatro',30000],['Boca Juniors','olla',54000],['River Plate','anillo',84000],['Bayern Munich','caja',75000],['Inter','torres',80000],['Nadie FC','arcos',60000]];
 for(const [n,t,cap] of X){const S0=E0.S;const E=e3dEstadio({cap,nombre:n,lg:'',color:'#123f8c',color2:'#f7c600',gente:300,asist:.5,hora:'tarde',forma:t});_FM3.E=Object.assign({},E0,E,{S:E.S});E.S.updateMatrixWorld(true);const mesh=[];E.S.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.visible&&o.material&&!Array.isArray(o.material)&&(!o.material.transparent||o.material.opacity>.6)&&o.material.side!==T.BackSide)mesh.push(o)});
  for(const modo of ['atras','lat','dls','tv','cerca','detras','rep']){let mal=0,tot=0,ej='';for(const [x,y] of [[1480,800],[150,60],[2800,1540],[1480,1560],[1480,40],[2700,800]]){_FM3.modo=modo==='rep'?'tv':modo;FM._rpOn=modo==='rep'?{eq:'my',gol:'goal_my',f:0}:null;if(modo==='rep'){_FM3.rpCam=null}FM.ball.x=x;FM.ball.y=y;for(let i=0;i<50;i++){FM.phase='play';FM.ball.x=x;FM.ball.y=y;try{fm3DFrame()}catch(e){ej='ERR '+e.message;break}}const c=_FM3.cam;c.updateMatrixWorld();const [bx,bz]=_FM3.J.toW({x,y}),d=c.getWorldDirection(new T.Vector3());for(const [ox,oz] of [[0,0],[5,0],[-5,0]]){const P=new T.Vector3(bx+ox,.6,bz+oz),v=P.clone().sub(c.position),L=v.length();v.normalize();const cs=v.dot(d);if(cs<=0)continue;rc.set(c.position,v);rc.near=c.near/cs;rc.far=L-1;tot++;const h=rc.intersectObjects(mesh,false)[0];if(h){mal++;ej=ej||`${x},${y} cam ${c.position.toArray().map(q=>q.toFixed(0))} a ${h.distance.toFixed(1)}`}}}FM._rpOn=null;if(mal||ej)out.push([E.plan9&&E.plan9.Q.t,n,modo,mal+'/'+tot,ej].join(' '))}
 }return out})).map(x=>W+'x'+H+' '+x)); await p.close(); }));
    chk('la tribuna no tapa la jugada con ninguna cámara', !u.length, u.slice(0, 3).join(' | ')); }
  chk('0 errores de página', !errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`\n${ok} bien, ${fail} mal`); process.exit(fail ? 1 : 0);
})();
