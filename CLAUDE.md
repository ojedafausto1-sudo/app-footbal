# MANDAMÁS (antes «Director Técnico») — contexto del proyecto

Juego de manager de fútbol en un solo archivo. **El usuario es el PRESIDENTE del
club**, no el DT. Es un proyecto personal ("para boludear con amigos"), no
comercial. El usuario habla español rioplatense; respondele en ese registro.

## Archivos

| Archivo | Qué es |
|---|---|
| `director-tecnico.html` | **El juego entero** (~14.000 líneas, HTML+CSS+JS inline) |
| `players-db.js` | Base de jugadores generada por el extractor |
| `liga-online.js` | Las pantallas de la liga online (Fase 176). Se baja recién al entrar. Sus estilos están en el html (los comparte con Presidente de la liga) |
| `modo-jugador.js` | Ser jugador (Fase 205): la carrera de verdad con vos adentro del plantel. Se baja recién al entrar. Partida propia en `localStorage['dt_jug2']` |
| `tools/sensaciones.js` | ¿Cómo se siente? (Fase 205): si la pelota pica o queda colgada, cuánto caminan con ella, desmarques y ritmo, contra los dos partidos reales. `node tools/sensaciones.js 4 1 [--jugar] [--set=] [--real=<carpeta>]` |
| `juegos-dia.js`, `juegos-db.js` + `tools/juegos.js` | Los juegos del día, el álbum y los resultados de verdad (Fase 197). `juegos-db.js` es **generado**: `node --max-old-space-size=6000 tools/juegos.js`, después de `draft-cartas.js` |
| `netlify/functions/vivo.mjs` | Los partidos de verdad del día (`/api/vivo?d=AAAA-MM-DD`). Con la variable `FOOTBALL_DATA_KEY` en el sitio suma football-data.org |
| `tools/marca.js` | El nombre y el logo en todos lados (Fase 201): `node tools/marca.js "Mandamás"` |
| `online/` + `netlify/functions/liga.mjs` | El servidor de la liga online (Fase 176): `liga.mjs` las reglas, `servidor.mjs` cuentas y salas, `blobs.mjs` el guardado de Netlify (copia de `@netlify/blobs`), `clubes.mjs` los 64 clubes, **generado** por `tools/online-clubes.js` |
| `online/historicas.mjs`, `online/anios/AÑO.json` + `tools/online-historicas.js` | Los equipos de las ligas online históricas y de cada país por temporada (Fase 177), **generados** (~20 s). **Correrla de nuevo si cambia una base** |
| `tools/online-local.js` | El juego y el servidor online en la compu, con el guardado en memoria: `node tools/online-local.js 8888` |
| `players-hist-AÑO.js` | Planteles de una temporada vieja. **Opcional**: el que esté en la carpeta aparece solo en el selector (Fase 39) |
| `dts-db.js` | Base de DTs, **curada a mano** (no pisarla sin fusionar) |
| `dts-anios.js` | Año de nacimiento y último año como jugador de 323 técnicos. **Lo genera `tools/dts-anios.js`** cruzando los nombres con las temporadas históricas (Fase 100) |
| `tools/arnes11.js` | El arnés determinista del 11v11, **en el repo** (Fase 100): `node tools/arnes11.js 12 1 --json=a.json` y `--vs=a.json` para comparar |
| `tools/tactica11.js` | ¿Se nota en la cancha? Juega los MISMOS partidos con dos o más órdenes del técnico y dice qué cambió en tu equipo (Fase 141): `node tools/tactica11.js 12 1 "Media:0" "Alta:G.pressure='Alta'" "Baja:G.pressure='Baja'"`. `--jug=1,9` da lo de cada jugador |
| `tools/vara-real.js` | ¿Se parece a un partido de verdad? (Fase 146): la misma cuenta para el 11v11 y para dos partidos profesionales (datos abiertos de Metrica Sports). `node tools/vara-real.js 4 1 [--jugar] [--set="FM146.on=false"]`; `--real=<carpeta>` recalcula la columna real |
| `tools/movi11.js` | ¿Se mueven como futbolistas? (Fase 142): control, pases que llegan, carreras, regates, desmarques, mano a mano y pelota parada. `node tools/movi11.js 8 1 [--jugar] [--set="FM142.x=0"] [--vs=a.json]` |
| `tools/auditoria.js` | Juega carreras enteras como un usuario y anota todo lo raro (Fase 102): `node tools/auditoria.js madrid 2 1`. Escenarios: boca, madrid, city, flamengo, lanusdt (modo DT), sanmartin, boca2005, river2018, nacional, fundar |
| `tools/hist-valores.js` | Repara los `players-hist-*.js`: el extractor guardaba el **traspaso** como valor de mercado (Fase 103). `node tools/hist-valores.js --verdad` valida contra 2026, `--escribir` reescribe. Idempotente |
| `tools/excel-dls.js` + `tools/excel-dls.py` | Los Excel "para DLS", uno por temporada, con las cuentas del juego (Fase 112): `node tools/excel-dls.js <carpeta> 2000 … 2026` y `python3 tools/excel-dls.py <carpeta>/2026.json "DT DLS 2026.xlsx"` |
| `tools/atributos11.js` | ¿Se nota la ficha en la cancha? (Fase 147; `ref` cambia a los dos arqueros): los MISMOS partidos con un atributo de todo tu equipo bajo y alto. `node tools/atributos11.js 8 1 --solo=sho,alt [--file=otro.html]` |
| `tools/jugada-real.js` | ¿Se JUEGA como en un partido de verdad? (Fase 148): jugada por jugada (cuánto la tiene cada uno, pases, dónde y cómo se pierde, quién llega al área) contra los mismos dos partidos reales. `node tools/jugada-real.js 4 1 [--set="FM148.on=false"]`. Para comparar versiones, 4 semillas |
| `tools/pases-real.js` | ¿Se TOCA como en un partido de verdad? (Fase 175): pases al hueco, a la espalda, de primera, paredes, y qué hace el que queda con campo libre. `node tools/pases-real.js 4 1 [--set=] [--todo]` |
| `tools/ritmo11.js` | ¿A qué ritmo se juega? (Fase 153): en segundos de PANTALLA, cuánto corren, a cuánto va la pelota y cuánto del rato es juego, contra los dos partidos reales. `node tools/ritmo11.js 6 1 [--set=] [--file=] [--real=<carpeta>]` |
| `tools/cinematica.js` | ¿Se mueven como personas? (Fase 182): cuánto aceleran, frenan y giran, contra los dos partidos reales. `node tools/cinematica.js 4 1 [--set=] [--file=]` |
| `tools/llegadas.js` | ¿Con cuántos se llega al área? (Fase 183): por llegada y con su error, contra los dos partidos reales. `node tools/llegadas.js 1,5,9,13 [--set=] [--file=]` |
| `tools/huecos.js` | ¿Defienden ordenados, la pasan a alguien y ataja de verdad? (Fase 192): el hueco más grande de la defensa, los pases a nadie (contra los dos partidos reales) y por dónde le pasa al arquero la que entra. `node tools/huecos.js 5 1 [--jugar] [--set=] [--file=]` |
| `tools/edades.js` | La edad de los años viejos, a la misma fecha en todas las ligas (Fase 192): `node --max-old-space-size=6000 tools/edades.js --escribir`. **Va última**, después de `trayectoria-nivel.js` (que borra r[24]) |
| `tools/trayectoria-nivel.js` | La trayectoria de cada jugador (Fase 184): escribe r[23] en `players-hist-*.js` y `players-db.js`. `node --max-old-space-size=6000 tools/trayectoria-nivel.js --escribir`. **Correrla después de cualquier cambio de base** (detrás de `hist-valores.js`) y, después, `draft-cartas.js`, `online-clubes.js` y `online-historicas.js` |
| `tools/traspasos-reales.js` | ¿Cómo son los pases de verdad? (Fase 187): cruza las temporadas de la carpeta de a dos y dice cuánto sube o baja de nivel el que cambia de club, según qué era y su edad. De ahí salen los números de `F187`. `node --max-old-space-size=7000 tools/traspasos-reales.js 2005 2024` |
| `tools/traspasos-origen.js` | ¿De qué países compra cada liga? (Fase 187): imprime la tabla `ORI187` del juego. `node --max-old-space-size=4000 tools/traspasos-origen.js` |
| `tools/fichas11.js` | ¿Se nota la ficha de CADA uno? (Fase 182): partidos comunes, y en cada atributo el tercio de abajo contra el de arriba. `node tools/fichas11.js 12 1 [--set=] [--file=]` |
| `tools/iconos-windows.py` | Arregla `fonts/IconosDT2.woff2` para Windows (Fase 154). Idempotente; correrla si se rehace la tipografía de íconos |
| `tools/fusionar-base.js` | **Integrar una extracción nueva** (Fase 158): `node tools/fusionar-base.js <players_sportdb.csv o .js> <dts-db.js> [--escribir]`. Nunca pises `players-db.js` a mano. Después: `tools/hist-valores.js --escribir` (usa los valores de hoy), `tools/trayectorias.js`, `tools/prestamos.js`, `tools/dts-anios.js`, `tools/online-clubes.js` y `tools/online-historicas.js` |
| `tools/sumar-paises.js` + `tools/nombres-clubes.js` | **Sumar a la base de hoy lo que bajó el extractor histórico** (Fase 181): `node tools/sumar-paises.js players-hist-2026.js --escribir`: países nuevos, cedidos, contratos. Correrla DESPUÉS de `fusionar-base.js`. El segundo dice cómo se llama cada club |
| `prestamos.js` + `tools/prestamos.js` | Quién está a préstamo cada temporada y de quién es (Fase 158), **generado** |
| `extractor.html` | Herramienta para bajar datos de SportDB/Transfermarkt |
| `datos-hist.js` + `tools/datos-abiertos.js` | Técnicos y préstamos reales de 2000 a 2025 (Fase 179), **generado**. La misma herramienta pone en los `players-hist-*.js` el valor real y las estadísticas. `node --max-old-space-size=8000 tools/datos-abiertos.js <carpeta con los csv> --escribir`; después `tools/hist-valores.js --escribir` y `tools/online-historicas.js` |
| `netlify/functions/tm.mjs` + `online/tm-fuente.mjs` | Las páginas de Transfermarkt para el extractor, en el mismo sitio (`/api/tm`). Es una **copia** del Worker: después de tocarlo, `node tools/copiar-worker.js` |
| `netlify/functions/sportdb.js` | Proxy (soporta transfermarkt, flashscore, tmapi, tmcoach) |
| `netlify/functions/kit.js` | Dibuja camisetas y escudos en PNG para cargarlos en otro juego (Fase 108). `/kit/<c1>-<c2>-<tipo>.png` |
| `cloudflare-worker/sportdb-cache.js` | Mismo proxy + caché KV, desde la Fase 116 las **salas online** del Draft (`api=sala`) y desde la 138 las estadísticas por temporada (`api=tmleist`). El usuario lo tiene desplegado: **hay que volver a pegarlo en Cloudflare** para tener la 138 |
| `tools/worker-local.js` | Corre el Worker REAL en la compu con un KV en memoria (Fase 116): `node tools/worker-local.js 8787`. Lo usa `tests/fase116.js` |
| `draft-cartas.js` + `tools/draft-cartas.js` | Las 9.104 cartas del modo Draft (Fase 113, regeneradas en la 135 con `v:3`), **generadas**: `node tools/draft-cartas.js` las saca con las medias del juego de cada temporada. No se editan a mano (los índices son el código de un equipo) |
| `trayectorias.js` + `tools/trayectorias.js` | Los ex clubes de los 12.721 jugadores de la base de hoy que pasaron por 2+ clubes o salieron de una cantera (Fase 136), **generados** cruzando las temporadas históricas: `node --max-old-space-size=4096 tools/trayectorias.js`. Se carga a demanda al arrancar una partida (0,9 MB) |
| `jugador3d.js` + `tools/jugador3d.js` | El jugador 3D (Fase 140), **generado**: un cuerpo propio esculpido con cuentas (SDF → malla → huesos). `node tools/jugador3d.js` lo rehace en ~15 s (`--rapido` para probar). No se edita a mano |
| `mov3d.js` + `tools/movimientos.js` | Cinco minutos de movimientos de personas reales (Fase 162), **generado** desde las capturas de la Carnegie Mellon (uso libre, piden nombrarlos) |
| `three.min.js` | three.js r160, **local** (el juego no pide nada por red). Se carga recién cuando hace falta 3D (Fase 71) |
| `sw.js` + `manifest.webmanifest` | Service worker e instalación: el juego se guarda en el celular y abre **sin internet** (Fase 79). Subí `DT_VER` en cada deploy |
| `fonts/` | Las cuatro tipografías **locales** (woff2, latin + latin-ext, SIL OFL) con su `fonts.css`. Antes salían de Google |
| `fotos/estadio.webp` + `tools/foto-menu.js` | El fondo del menú (Fase 170): una foto de nuestro propio estadio 3D, **generada** |
| `icons/` | Íconos de la app (180, 192, 512 y 512 *maskable*) |
| `tests/*.js` | Las verificaciones que SÍ están en el repo: `hist-lazy`, `extractor-sumar`, `ui-fifa`, `fase72`, `fase73`, `fase74`, `fase75`, `fase76`, `fase77`, `fase78`, `fase79`, `fase80`, `fase81`, `fase82`, `fase83`, `fase84`, `fase85`, `fase86`, `fase87`, `fase88`, `fase89`, `fase90`, `fase91`, `fase92`, `fase93`, `fase94`, `fase95`, `fase96`, `fase97`, `fase98`, `fase99`, `fase100`, `fase101`, `fase102`, `fase103`, `fase104`, `fase105`, `fase106`, `fase107`, `fase108`, `fase109`, `fase110`, `fase113`, `fase114`, `fase115`, `fase116`, `fase117`, `fase118`, `fase119`, `fase120`, `fase121`, `fase122`, `fase123`, `fase124`, `fase125`, `fase126`, `fase127`, `fase128`, `fase129`, `fase130`, `fase131`, `fase132`, `fase133`, `fase134`, `fase135`, `fase136`, `fase137`, `fase138`, `fase139`, `fase140`, `fase141`, `fase142`, `fase143`, `fase144`, `fase145`, `fase146`, `fase147`, `fase148`, `fase149`, `fase150`, `fase151`, `fase152`, `fase153`, `fase154`, `fase155`, `fase156`, `fase157`, `fase158`, `fase159`, `fase160`, `fase161`, `fase162`, `fase163`, `fase164`, `fase165`, `fase166`, `fase167`, `fase168`, `fase169`, `fase170`, `fase171`, `fase172`, `fase173`, `fase174`, `fase175`, `fase176`, `fase176-servidor.mjs`, `fase177`, `fase178`, `fase179`, `fase180`, `fase181`, `fase182`, `fase183`, `fase184`, `fase185`, `fase186`, `fase187`, `fase188`, `fase189`, `fase190`, `fase191`, `fase192`, `fase193`, `fase194`, `fase196`, `fase197`, `fase198` (también 199 y 200), `fase205` |

## Formato de `players-db.js`

Las columnas nuevas van **siempre al final** para no romper bases viejas:

```
[num, nombre, pos, edad, nac, club, liga, valorM, pie,
 contratoHasta, alturaCm, pos2, clausulaM, goles, asistencias, partidos, nac2,
 valorRef, añoRef, traspaso, estimado, minutos]
```

Goles, asistencias, partidos (13-15) y minutos (21) son de la **temporada
anterior** y las baja el extractor con la casilla 📊 (Fase 138); hoy vienen
en 0 en todas las bases.

## Reglas de diseño que el usuario pidió explícitamente

- **Sos el presidente**: los cambios en el partido y el once los decide el DT.
  La ÚNICA excepción es un **DT personalizado** (`G.dt.customProf`), donde el
  usuario controla todo. `dtIsMine()` distingue los dos casos.
  ⚠️ **Desde la Fase 83 hay MODO DT** (`G.modo==='dt'`): ahí el técnico sos vos
  y el presidente es de la IA (`G.presIA`). Todo lo que sea compra, venta,
  renovación o plata pasa por `MODO_SOLO_PRES` / `modoInstalar()`. Si agregás
  una acción de presidente nueva, sumala a esa tabla.
- Los **DTs reales** juegan como en la vida real: hay una tabla `REAL` en
  `dtProfile()` con perfiles por nombre (Guardiola, Simeone, Gallardo...).
- **Liga Argentina con formato real**: 30 clubes, 2 zonas de 15, Apertura +
  Clausura, los 8 primeros de cada zona a playoffs (octavos → final), descensos
  por **tabla anual**. Todo en `arBuildZones` / `arBuildTournament` / `arSimPair`.
- **El sorteo de zonas parte los clásicos**: `AR_CLASICOS` (10 parejas) se
  reparte una a cada zona ANTES que el resto, así la fecha interzonal
  (`zone:'INT'`, la última de cada torneo) es la fecha de los clásicos: 10 de
  los 15 partidos. La localía se da vuelta entre Apertura y Clausura. Tu club
  siempre queda etiquetado como Zona A (si le tocó la B se dan vuelta los
  nombres, no los clubes).
- **Extranjeros**: un nacionalizado NO ocupa cupo. `isForeign(nat, nat2)`. El
  cupo se cumple en el ONCE (`autoFill`, `clickSlot`, `doSub`), no en el plantel.
  **Extranjero es respecto de la liga que dirigís**, no siempre de Argentina:
  `LIGA_NAT` da las nacionalidades locales de cada una de las 24 ligas (las
  británicas juntas en la Premier, USA+CAN en la MLS) y `natsLocales()` las
  lee. El cupo también es por liga (`CUPO_LIGA` / `cupoExt()`): 5 en Argentina
  y Brasil, 10 en México, 8 en Arabia, 11 (= sin límite) en Europa. Con el
  `'ARG'` fijo de antes, dirigir al Porto daba 25 extranjeros de 27 y el juego
  te bloqueaba autoFill, los cambios, las compras y los libres. Nacionalizar
  suma la nacionalidad LOCAL (`natLocalPrincipal()`), no siempre ARG.
  El **cartel** de la pestaña Plantel tenía el `/5` escrito a mano: el Real
  Madrid mostraba "15/5" en rojo con un cupo real de 11 y Chivas "0/5" con 10.
  Ahora sale de `cupoExt()`, dice "sin cupo" donde no hay límite, muestra
  Mercosur sólo en las ligas sudamericanas (es una regla argentina) y cuenta
  los nacionalizados que están liberando lugar.
- **Todo el que entra o sale pasa por un embudo**: `sacarDelPlantel(p,tipo,det)`
  saca, anota el movimiento (`movAnota` → `G.movs`, pestaña Mercado →
  Movimientos) y **rellena el hueco** del once con `taparHueco`. Antes había
  diez lugares que sacaban gente y ninguno rellenaba: te quedabas con 10.
- **Ninguna firma es instantánea**: `firmaProgramar` encola y `firmasTick`
  (diario) cierra 2-5 días después. Ojo con `pagado:true` en los caminos que
  ya descontaron la plata, si no se cobra dos veces.
- **Rechazar una oferta grande tiene precio**: en `rejOff`, si el club que
  ofertó es un salto de carrera (`ofertaEsSalto`: liga top Y +1,5 de
  prestigio sobre el tuyo, o +6 de cualquier liga) y el jugador pasa de 78,
  hay 60% de que se rebele — moral a 10, `wantsOut`, `dtRel` −20 y un mensaje
  furioso al celular. Medido: 54-62% con un grande, **0% con un club de tu
  liga y 0% con un jugador de 75**. `wantsOut` ya bajaba el valor y la chance
  de retenerlo; ahora además **resta 0,55 al `rf` de `weeklyTraining`**, así
  que el rebelde rinde ~0,6 menos y, como `rf` alimenta `badSpell`, se oxida
  si lo dejás pudrir en el plantel.
- **La cláusula de rescisión abre una charla**, no una venta: `G.clausulas` +
  `clausulaAbrir` / `clausulaResolver` (mejorar contrato, hablar del proyecto,
  dejarlo ir). A los dos intentos fallidos se va igual.
- **La pretemporada son fechas del calendario** (`PRE_SEMANAS=3`): la liga
  arranca en la semana 4 y los amistosos son partidos de verdad, de local y de
  visitante. Si tocás esto acordate de `otherLeagueTable`, que descuenta las
  mismas semanas.
- **El DT se adapta**: `weeklyDtPlan` revisa cada 6 fechas; con menos de 1,2
  pts/partido cambia primero el esquema y después el arquetipo (`ARQ_SIN_GOL` /
  `ARQ_LE_HACEN`). Tu DT propio no se toca.
- **La reputación se gana**: toda suba pasa por `repSuma(d)`, que la frena
  cuanto más alto estás (×0,38 arriba de 78, ×0,12 arriba de 92); las bajas NO
  se frenan. Antes cada victoria daba +1 plano y la rep llegaba a 100 en la
  primera temporada y no se movía más, lo que rompía el objetivo de la
  dirigencia, la plata de TV y las ofertas de otros clubes. Medido en 8
  temporadas: ahora hace 77 → 93 → 86 → 88.
- **Los socios son un stock, no un % del estadio**: `updateFans` los acerca de a
  2% por partido a `sociosObjetivo()`, anclado en la masa histórica del club
  (`G._socAncla`) — ver Fase 83: antes ampliar la cancha los multiplicaba. El arranque lo da `sociosBase()`, la misma
  cuenta, así que no hay salto. Si tocás esto, ojo con el divisor de `socInc`
  (42.000) en el balance mensual.
- **Un club grande cuesta caro**: los gastos operativos suman `_estructura`
  (reputación + masa societaria). Sin eso el club ganaba +18 a +30M netos TODAS
  las temporadas y el presupuesto iba de 29 a 167M en ocho años.
- **Quedar en zona de descenso es el fin del ciclo**: tu club no baja de
  categoría, pero `checkFired` te pide la renuncia si terminás en los puestos
  que descienden. Antes sólo te echaban saliendo último.
  ⚠️ **Desde la Fase 78 hay ascenso y descenso de verdad** entre Primera y la
  Primera Nacional: descendiendo, la asamblea te deja quedarte si la
  aprobación llega a 30 (`ASAMBLEA_SIGUE`); si no, es el fin del ciclo como
  antes. Bajar de la Nacional sigue terminando el ciclo (no hay Federal A).
- **En la Liga ARG la tabla anual NO da título**: los campeones son el Apertura
  y el Clausura, que ya van a `G.trophies`. `archiveSeason` guarda
  `champion:false` y `anual1:true` para no contar doble. Usá `titulosLiga()`
  para contar ligas ganadas, nunca `history.filter(h=>h.champion)`.
- **El partido simulado se juega en DOS TIEMPOS** y la defensa se cae al
  final: `matchStrengths` calcula `defFit` (energía de la línea de fondo, no
  del equipo entero) y `defCansada` (0 arriba del 70%, hasta 1 en 40). El xG
  se reparte 45/55 y el del rival se multiplica por `(1+defCansada*0.45)` sólo
  en el segundo tiempo. Medido con 5000 sorteos por escenario: la relación
  goles 2T/1T va de **1,20× con la defensa entera a 1,81× con la defensa en
  30%**, y cuesta **0,27 puntos por partido** (≈10 en una temporada). Arriba
  del 70% el efecto es exactamente cero. `G._tiempos` guarda el desglose para
  el resumen, que ahora muestra el marcador por tiempo y avisa si te fundiste.
  ⚠️ Esto NO se puede medir con 50 partidos: con ~13 goles por mitad la
  varianza de Poisson (±28%) se come el efecto. Medí el modelo aislado.
- **La planilla del partido simulado sale del partido**: posesión, remates, al
  arco, pases, córners y faltas se calculan en `applyMatchResult` desde `G._S`
  (lo que dejó `matchStrengths`) y el perfil del DT. Antes era todo
  `Math.random()` + el marcador. Medianas medidas: posesión 62% con un DT de
  posesión y 42% con uno de contragolpe, 683 vs 386 pases, 9 vs 14,5 faltas.
  Las amarillas son las de verdad (las que cuenta `cards()` para la quinta),
  no un número aparte.
- **Reconvertir a un jugador le cambia el puesto PRINCIPAL** (`weeklyReconv`):
  el viejo queda como `pos2`.
- **Las instrucciones del banco (`TAC_INSTR`) pisan el perfil** vía
  `tacProfOverride` dentro de `dtProfile`, y sólo con DT propio.
- **Copas internacionales**: Libertadores y Sudamericana comparten motor
  (`INT_COPAS`, `intProximaRonda`, `genIntKO`): grupos → octavos → cuartos →
  semis → final, **una ronda sorteada por vez**. Ganar la Libertadores habilita
  Recopa y Mundial de Clubes al año siguiente (`armarRecopa`,
  `armarMundialClubes`, `resolveCopaCorta`).
- **El grupo de copa es un grupo de verdad**: 4 clubes, 6 fechas, ida y vuelta.
  Tus 6 partidos van a `G.calendar`; los otros 6 (rival vs rival) viven en
  `G.intGrp.fix` y los juega `intGrpPlay(fecha)` desde `simMatch` apenas jugás
  el tuyo, así los cuatro van siempre con los mismos PJ. La tabla sale de
  `intGrpTabla()` (nunca de una fórmula) y **clasifican los dos primeros**.
  Armado en `intBuildGroup` / `intGroupFixture`; la fuerza de cada rival sale
  del bombo (`INT_POW`). `intSimGoals` usa un multiplicador más suave que
  `arSimPair` (1.9 vs 3.2): con el de la liga el grupo terminaba 21:1.
- **Cada club de afuera vale lo que vale** (`INT_RAT` / `intRatDe`). Antes
  `matchStrengths` le ponía 73 fijo a toda la Libertadores y era imposible
  ganarla: 12 temporadas sin llegar ni a una semi. Salir primero del grupo
  ahora te da un cruce más flojo en octavos.
- **Tácticas de los DTs**: 14 arquetipos (`ARQ`) asignados por
  `ARQ_DT` (a mano, ~100 nombres) → `ARQ_LIGA` (default por escuela) →
  hash. La tabla `REAL` de `dtProfile()` pisa al arquetipo. La formación sale
  del arquetipo (`ARQ[k].forms`).
- La **arenga** solo aparece en partidos importantes (`isBigMatch`).
- **Sin relato** jugada a jugada: simular va directo al resumen.
- **Se puede dirigir en cualquiera de las 24 ligas** de la base, no sólo la
  argentina: `_LIGA_ELEGIDA` (global, porque `buildCal`/`buildSquad` corren
  dentro del literal que crea `G`), `G.miLiga`, `ligaComp()`, `esLigaLocal()`,
  `clubesDeLiga()` y `buildCalOtra()` (todos contra todos, ida y vuelta).
  El formato de zonas + Apertura/Clausura y las copas sudamericanas son sólo
  para `Liga ARG`.
- ⚠️ **La IA no modela cansancio** (`arSimPair` mira sólo `clubPower`), así que
  la condición física castiga únicamente al jugador. Si tocás el descanso
  semanal (`_descanso`, hoy 13) movés la dificultad de todo el juego: con 20 el
  jugador ganaba 12 ligas de 12 y el 67% de las Libertadores.
- ⚠️ **En el 11v11, casi nada se arregla subiendo la probabilidad**: lo que ata
  centros, córners y gambetas es la GEOMETRÍA (cuántos ticks hay alguien con la
  pelota en esa situación), no el dado. Antes de tocar un número, medí cuántos
  ticks se da la condición. Hay tres intentos fallidos documentados en el código
  con sus números para no repetirlos.
- **Medí con MEDIANAS, no con promedios**: una tanda de 12 partidos con el mismo
  código da entre 1,6 y 4,7 goles de media. Un solo partido que se dispara mueve
  el promedio entero. `scratchpad/m11.js` ya saca medianas.
- **`autoFill` llena primero los puestos con menos candidatos**. En orden de
  dibujo, un plantel desbalanceado terminaba con un extremo de MCD (castigo 25)
  y el tope de `posMod` (−11%) hundía al equipo.

## Módulos de gestión (los que hacen que la carrera importe)

- **Mercado por prestigio real**: `clubRank()` calcula el nivel de los 551
  clubes de la base desde el valor de sus 15 mejores, en log (PSG 93, Porto
  84, River 75, mediana 63). `pickBuyer(rat)` elige comprador en la ventana
  R−6..R+3 con peso hacia los grandes, y `pickLoanClub(rat)` en R−14..R−3.
  Medido: un OVR 90 recibe ofertas de PSG/Barcelona/Real Madrid/City; un 64,
  de clubes de nivel 60-67. Antes era `opts[random]` sobre 22 nombres a mano
  (con 'Sevilla', que ni existe en la base). Ojo: tu plantel vive en
  `G.squad`, no en `G.market`, y `clubRank` lo inyecta a mano.
- **La obligación de compra se gana jugando**: `G.loaned[].obligApps` es el
  objetivo de partidos; el cedido los va sumando semana a semana según su
  nivel contra el del club que lo pidió, y la compra se ejecuta al vencer la
  cesión sólo si llegó. Antes se cobraba TODO al firmar: era una venta
  disfrazada. Simétrico para los préstamos entrantes (`p.loanObligApps` +
  `p.loanApps0`, que hay que restar porque `p.apps` es de toda la carrera).
- **Precio de entradas**: slider continuo 0.50-2.00 (`setTicket`).
  `ticketTolerancia()` dice hasta dónde banca la gente según los puntos por
  partido y la reputación; `weeklyTicket()` erosiona el humor cada semana que
  estés por encima. `sponsorMood()` ata los sponsors al humor y a la
  asistencia. Medido a 20 fechas: caro + perdiendo lleva el humor de 37 a 2 y
  los sponsors a ×0.69, y el borderó da **menos** plata (7.4M) que a precio
  normal (16.3M).
- **Autoridad del presidente** (`G.autoridad`, 0-100, arranca en 50, se lee
  siempre con `autoridad()`): sube al multar, al plantarte ante la barra y al
  imponerle una decisión al DT; baja al proteger a un jugador, al ceder y al
  arreglar con la barra. **No es decorativa**: con 90 el técnico te acepta un
  pedido el 87% de las veces y con 10 el 63%, y el plantel se manda 6,2
  indisciplinas por temporada con autoridad alta contra 9,8 con el vestuario
  perdido. Suma hasta ±3 puntos al voto de la elección.
- **La indisciplina es MENSUAL y va aparte de `DILEMAS`**
  (`weeklyIndisciplina`, cada 4 semanas): 7 macanas distintas, el jugador sale
  sorteado con peso por rating y moral baja, y hay dos salidas — **multar**
  (moral −20, autoridad +7, CD +4, entra la multa) o **proteger** (moral +12,
  autoridad −9, CD −5, humor −4). Metido en el pool general aparecía en el 13%
  de las temporadas; ahora cae ~8 veces al año. Su `fx` se reconstruye desde
  `d.pid` en `dilemaFx`, porque no está en `DILEMAS`.
- **Elecciones cada 4 temporadas** (`ELECCION_CADA`, `proximaEleccion`,
  `correrEleccion` dentro de `nextSeason`, después de `checkFired`).
  `votoEstimado()` pesa el humor de la hinchada tres veces más que la
  confianza de la CD: **el que vota es el socio**. Medido: gestión normal 56%,
  desastre 16%, y ganar títulos con la hinchada furiosa 50% (perdés).
  ⚠️ Encima del voto hay un **piso duro**: si `(boardConf+fanMood)/2 < 45`
  perdés la elección **siempre**, tengas los títulos que tengas (la autoridad
  arriba de 50 te da hasta 4 puntos de gracia). Sin ese piso, `votoEstimado`
  dejaba ganar con la comisión en 20 y la hinchada en 60 (52%), y con ambos en
  44 pero tres títulos en la vitrina (67%). Verificado en 10 escenarios.
- **Dilemas** (`DILEMAS`, `weeklyDilema`, `dilemaResolver`): 6 escenarios con
  2-3 salidas que mueven confianza, humor, `dtRel`, vestuario y plata. Llegan
  al celular con botones. ⚠️ Las funciones `fx` viven en `_DIL_FX`, **fuera de
  `G`**, porque no se pueden serializar al guardar; si recargás con un dilema
  abierto se reconstruyen desde `DILEMAS` por su `did`.
- **La táctica llega al 2D**: `FM.mentality` salía SIEMPRE en 1 y sólo la
  movía el botón dentro del partido — todo el sistema de `push` por línea
  (`FM_MENTS` 0.55/1.0/1.5) estaba ahí apagado. Ahora sale de
  `G.tactic.mentality`, y si el DT no es tuyo, de su perfil. `sitMent()` hace
  lo mismo en las jugadas clave: acompañantes en el ataque (2.5 / 2.4 / 1.8),
  desde dónde salen, dónde espera el bloque defensivo y cuántos suben al
  córner (4 / 3 / 2). `cornerRunners(n)` ahora recibe el cupo: estaba fijo en
  3 y uno es el pateador, así que al área llegaban siempre 2 exactos.
  Además `baseShift` corre la línea base del bloque (defensa ±7%, medio ±6%,
  ataque ±3% del largo de la cancha): `push` sólo multiplicaba el término que
  depende de dónde está la pelota, y ese se anula con la pelota en el medio.

### ⚠️ El 11v11 está sano salvo UNA cosa: la pelota nunca sale de la cancha

Medido sobre 8 partidos (`scratchpad/ia11.js`), normalizado a 90 minutos:

| | medido | fútbol real | |
|---|---|---|---|
| goles | 3,3 | 2,5-3,0 | ✅ |
| remates | 17,5 | 22-26 | ✅ |
| al arco | 8,7 | 8-9 | ✅ |
| faltas | 22,4 | 20-24 | ✅ |
| pases | 691 | 800-900 | ✅ |
| **córners** | **2,7** | **9-11** | ❌ |

Y la geometría (`scratchpad/corner.js`), que explica el por qué:

| saque | medido /90' | real |
|---|---|---|
| córner | 2,3 | 9-11 |
| **saque de arco** | **0** | 14-18 |
| **lateral** | **2,3** | 40-50 |
| tiro libre | 30,9 | 20-25 |

**La pelota cruza la línea de fondo 2,3 veces por partido; en la realidad son
~25.** No es que falten córners: es que **la pelota no sale nunca**. Está a
menos de 60px de una banda el **2,3% del tiempo** y a menos de 20px el
**0,37%**, aunque el ancho de cancha se usa entero (la pelota recorre y=15 a
1592 sobre 1600, y los jugadores 8 a 1586). Los pases de la IA siempre
encuentran compañero y nada se va afuera: la única interrupción que existe es
la falta, y por eso los tiros libres están inflados (30,9 contra 20-25).

**Arreglado a medias.** Se agregaron las tres fuentes de salida que faltaban:

1. **`fmMandarALaBanda(team)`** — el defensor que roba FUERA del área con un
   rival encima y en campo propio la revienta a la tribuna (34%). El quite
   dentro del área ya iba al córner; fuera del área siempre terminaba en pelota
   jugada, y de ahí venía la ausencia total de laterales.
2. **El portador apretado** en campo propio la tira afuera (3% por tick).
3. **El centro pasado de largo** (26% de los centros) se va por el fondo.

Medido con el mismo método antes y después (10 partidos, **agregado**):

| saque | antes | después | real |
|---|---|---|---|
| lateral | 3,6 | **8,6** | 40-50 |
| córner | 2,4 | **4,3** | 9-11 |
| tiro libre | 36,9 | 38,5 | 20-25 |
| saque de arco | 0,7 | 0,3 | 14-18 |

Y el partido sigue sano: pases 710 (antes 691), remates 22,1 (antes 17,5, ahora
en rango real), faltas 25,5.

⚠️ **Cada salida cuesta juego.** Medido con la rama del portador apretado en
0.055: los pases caían de 691 a **560** y los goles de 3,3 a **2,1**. A 0.030
el compromiso queda parejo. Si querés más laterales, ese es el número, pero
mirá siempre los pases y los goles.

⚠️ **NO subas las probabilidades a ojo.** Se probó (0.34→0.52 y 0.055→0.115) y
salió PEOR: laterales 15,6 → 12,9 y córners 4,0 → 2,8. Otra vez lo mismo que
dice la regla de arriba.

### El que arregló los laterales fue la guarda del aire, no las probabilidades

**La línea de banda es vertical.** El chequeo del lateral tenía una guarda,
`if(b.air>2){b.y=borde;return;}`: la pelota que cruzaba la banda **por el aire
no salía**, se clavaba contra el borde y volvía a la cancha. La línea de FONDO
nunca tuvo esa guarda — por eso el centro pasado sí volaba afuera, y por eso
`fmMandarALaBanda` tenía que ir rasante, que es justamente lo que hacía que la
enganchara cualquiera antes de cruzar.

Medido con la guarda puesta: **`fmMandarALaBanda` se disparaba 30,6 veces por
90' y salían 6,5 laterales — el 21% de efectividad.** Sacada la guarda, el
despeje va por arriba (cubriendo el trayecto, misma cuenta que
`fmMandarAfuera`) y sale casi siempre.

Y como ahora hay ~20 laterales por partido, `SETPIECE_T.throw` bajó de **80 a
45 ticks**: con 80 se congelaba más del 10% del partido en saques de banda. El
lateral es la reanudación más rápida del fútbol.

### Fase 13: error de pase angular, despejes de emergencia y desvíos

Tres mecanismos nuevos, todos con matemática nativa (`Math.cos`/`Math.sin`) y
sin tocar `fmMandarAfuera`:

1. **Error de pase angular** (`fmTeamPass`) — antes el error era un
   desplazamiento **lateral** sumado al vector ya armado, y como la fuerza del
   pase crece con la distancia, el desvío relativo salía igual de chico en un
   pase de 600px que en uno de 200. Ahora se **rota** el vector: el cono se
   abre con la distancia y con la presión rival (suma ponderada de los rivales
   a menos de 150px del pasador) y se cierra con el `PAS`.
2. **Despeje de emergencia** (`fmDespejeEmergencia` + `fmSinSalida`) — rodeado
   (2+ rivales a 112px) **en el propio tercio** y sin línea de pase, revienta:
   55% a la banda, 45% pelotazo al campo rival. `fmSinSalida` es el filtro que
   lo distingue de "estoy apretado": si hay un compañero a 150-460px sin nadie
   encima y con la línea limpia, el pase existe y se juega.
3. **Desvíos en el cuerpo** (`fmBodyBall`) — una pelota a más de 4,6 de
   velocidad que toca a alguien **que no es su destinatario** no se domina: se
   rota el vector y pierde fuerza. La guarda del destinatario
   (`p._recvTick` reciente) es obligatoria: sin ella la IA no completa un pase
   largo nunca.

Los tres coeficientes viven en **`FM13`** (`conoPase`, `desvio`, `despeje`),
fuera de las funciones y mutables, para poder hacer **ablación medida**
(`scratchpad/abl13.js`). Ablación a 6 partidos por escenario:

| escenario | pases | remates | laterales | córners |
|---|---|---|---|---|
| todo apagado | 557 | 19,8 | **21,3** | 2,2 |
| sólo cono de pase | 483 | 24,7 | 19,8 | 2,3 |
| sólo desvíos | 518 | 17,0 | 19,2 | 2,6 |
| sólo despeje emerg. | 587 | 19,5 | 22,1 | 2,5 |
| los tres al 100% | 557 | **13,0** | 19,6 | 1,4 |
| **los tres al 50%** | **589** | **25,3** | 19,2 | 2,1 |

⚠️ **Los tres mecanismos NO aportan laterales por sí solos** — "todo apagado"
ya da 21,3. Lo que compró los laterales fue la guarda del aire. Al 100% los
tres juntos hunden los remates a 13; a 0.50 quedan en 25,3 y los pases en el
máximo de los seis escenarios. Por eso `FM13` va en **0.50 / 0.50 / 0.115**.

Estado final, 12 partidos agregados, contra el estado anterior:

| | antes | ahora | real |
|---|---|---|---|
| lateral | 8,6 | **23,3** | 40-50 |
| tiro libre | 38,5 | **25,5** | 20-25 |
| faltas | 25,5 | **21,4** | 20-24 |
| goles | 1,7 | 2,4 | 2,5-3,0 |
| córner | 4,3 | **1,8** | 9-11 |
| saque de arco | 0,3 | 0,3 | 14-18 |
| pases | 710 | **558** | 800-900 |
| remates | 22,1 | 18,6 | 22-26 |

⚠️ **Los córners bajaron y es el precio, no un bug suelto.** Con la guarda
puesta, la pelota alta que se iba por la banda rebotaba contra el borde y
volvía a la cancha, muchas veces cerca del área, y algunas terminaban cruzando
la línea de fondo. Ahora sale por lateral. Se intentó recuperarlos abriendo el
cono del desvío hasta 2,0 rad **sólo dentro del área propia** (un rebote contra
una pierna a dos metros del arco sale para cualquier lado): medido a 12
partidos, córners 1,8 → 2,3 —ruido— y los pases se caían de 558 a 479.
**Revertido.** Es el cuarto intento fallido de comprar córners con un
parámetro; lo que falta es juego de área, no un número.

⚠️ **Sigue lejos de lo real y estas son las razones medidas:**
- Los **saques de arco no se movieron** (0,3 contra 14-18) porque el centro
  pasado casi no se ejecuta: hay ~1 centro por partido contra los 16-20 reales
  (bug ya documentado y sin resolver). Con 1 centro y 26% de pasados, son 0,26
  saques.
- Los ~9 **remates desviados** por partido deberían dar ~9 saques de arco y no
  llegan a cruzar la línea. Ese es el hilo con más rendimiento que queda.
- La rama `cBody` (despeje en el área → córner) se dispara **0 veces en 994
  minutos**: los centros llegan con `air>13` y nadie los toca, y las pelotas
  rápidas hacia el arco son `b.isShot` y se resuelven en la rama de bloqueo.

⚠️ **Medí AGREGADO, no la mediana por partido.** Un partido tiene 1-3 córners:
la mediana de eso salta entre corridas más que cualquier cambio de código
(medido: 8,8 / 15,6 / 12,9 / 7,6 laterales en corridas del mismo tipo). Sumando
todos los eventos sobre todos los minutos hay diez veces más señal.
`scratchpad/corner.js` ya lo hace así.

⚠️ **Lo demás del pedido de "reescribir la IA" ya está y medido**, algunas
cosas en dirección contraria a lo que parece intuitivo:
- **Amontonamiento**: ya hay repulsión tipo Boids (`sepR=100`). Medido: 177px
  al compañero más cercano, con ~200 como reparto ideal. No hay amontonamiento.
- **Presión**: ya es por cercanía rankeada (`dists.sort` + `myRank`). Medido:
  mediana de **1** jugador encima del portador rival.
- **Arquero**: NO hay que achicarle el alcance. Se lo agrandó a propósito
  porque con `p.r+22` cubría el 10% del arco y el 67% de lo que iba al arco
  era gol. Hoy ataja el 44% de los remates al arco (real 69%): si algo, está
  flojo. Y sale poco: se queda al 2,25% de la cancha de su línea.
- **Arquetipos de DT**: la tabla `T` de `dtProfile()` ya tiene Filósofo, Cholo,
  Heavy Metal, Técnico, Intenso y Defensivo con sus `press`/`line`/`direct`, y
  el 11v11 lee el perfil (10 claves, `press` 0,62 mío vs 0,50 del rival).
- **Faltas**: 22,4 por partido, clavado en el rango real.

### ⚠️ La mentalidad NO mueve el bloque en el 11v11. Medido, cerrado.

Esto estuvo abierto mucho tiempo con la excusa de "hacen falta más partidos".
Ya se midió con **48 partidos por táctica** (4 corridas independientes de 12,
`scratchpad/bloque3.js`) y el resultado es concluyente y **negativo**.

La métrica: posición media del bloque propio a lo largo de la cancha (0% = sobre
mi arco, 100% = sobre el arco rival), muestreada cada 35 ms, mediana por partido,
y después el cruce de cada partido ofensivo contra cada defensivo.

| corrida | Ofensivo − Defensivo | cruces que dan el signo correcto |
|---|---|---|
| 1 | −2,43 | **30,6%** |
| 2 | +3,56 | **75,7%** |
| 3 | −4,57 | **47,9%** |
| 4 | +1,02 (línea defensiva sola) | **50,7%** |

Promedio de los cruces: **51%** — o sea **azar puro** (50% sería tirar una
moneda). Las medianas por partido van de 16% a 64% de la cancha: la varianza
entre partidos es **diez veces** el efecto buscado.

Se probaron tres métricas, todas negativas: el bloque entero, el bloque
condicionado a la pelota en el medio, y **sólo la línea defensiva** (que es la
que más empuja `gBase` y la que menos persigue la pelota).

**Qué significa esto:**
- El mecanismo existe y es correcto: `baseShift=(push-1)*fieldW*0.115*gBase` da
  ±7% de cancha a la línea de fondo, es determinista y está verificado aislado
  (`scratchpad/shift.js`). La regresión verifica que `sitMent()` llegue a los
  dos motores.
- Pero es un **objetivo blando**: los jugadores lo persiguen con `fmMove(...,
  0.038)`, y antes de llegar ya cambió todo. La posición real la mandan la
  pelota, la presión, la línea de offside y los `return` tempranos de la IA.
- **No afirmes que la mentalidad mueve el bloque en el 11v11.** Donde SÍ se
  siente y está verificado es en las **jugadas clave** (`sitMent()`:
  acompañantes 2.5/2.4/1.8, cuántos suben al córner 4/3/2) y en el sim de texto.

**Si lo querés arreglar de verdad**, no toques las constantes (ya falló dos
veces: el empuje asimétrico 0.26/0.115 borró el repliegue, y subir `baseShift`
no se puede verificar). La única salida medible es cambiar el objetivo blando
por un **tope duro** a la línea de fondo (que no pueda replegarse más allá de
cierto % según la mentalidad): un tope se verifica determinista, tick a tick,
sin estadística. Ojo que hay que medir también los goles en contra, y eso sí
necesita muchísimos partidos.
- **Fricción de la pelota** en las jugadas clave: era una constante (.990 /
  .998) y la pelota rodaba eterna. Ahora distingue aire, rodada fuerte, media
  y lenta, y se detiene de verdad por debajo de 0.035.
- **La pelota del 11v11 ahora PARA**: el arrastre era sólo proporcional a la
  velocidad, o sea que se acercaba a cero sin llegar nunca (medido: 521 ticks
  —3,5 minutos de juego— para bajar de 0,002, y seguía). Se le suma un
  **rozamiento lineal** de 0,004/tick, que es desaceleración constante
  (Coulomb) y frena en tiempo finito: 304 ticks. Se SUMA al arrastre en vez de
  reemplazarlo para no romper las distancias de pase ya calibradas — un pase
  fuerte pierde 14% de recorrido y lo que desaparece es la cola infinita.
  Medido en partido: la pelota está quieta el 10,7% del tiempo (antes era
  imposible) y los pases quedan en 666, dentro del rango de siempre.
  ⚠️ Fricción lineal PURA (sin el arrastre) acorta los pases de 839 a 680px:
  rompe el balance. No la reemplaces, sumala.
- **El joystick del 11v11 es flotante**: `#fm-joyzone` captura el toque en
  todo el cuarto inferior izquierdo (90.552px², **7× el área del círculo
  dibujado**) y el joystick se planta DONDE apoyás el dedo, así que nunca
  arranca dando una dirección que no pediste. La zona muerta bajó a 0,07 del
  radio por eso mismo. El overlay se crea dentro de `startFullMatch`, así que
  el elemento no existe hasta abrir un partido (ojo al testearlo).
  Medido: **59,9 fps antes y después** — el joystick sólo toca el DOM en
  `touchstart`/`touchmove`, nunca dentro del `requestAnimationFrame`.

## Pantalla de inicio — selector País → Liga → Club

Todo sale de los datos, **nada está escrito en el HTML**: `tsLigas()` cuenta
las ligas en `PLAYERS_DB` (vía `ligasJugables()`), `buildAllTeams(lg)` arma
los clubes de la elegida y `tsValClub()` saca el valor del plantel. El HTML
tiene un solo `<div id="tsWizard">` vacío.

- `LIGA_PAIS` es lo único a mano: bandera y nombre de país por liga. Son
  metadatos de presentación, no la lista — una liga sin entrada igual aparece,
  con 🏳️.
- El estado son tres variables (`_tsPaso`, `_tsPais`, `_tsLg`) y `tsIr(paso,arg)`.
  El paso 3 llama a `setLigaSel(lg)`, que es el mismo camino que usaba el
  `<select>` viejo: **el flujo de arranque no se tocó**, se lo alimenta.
- El buscador normaliza acentos (`_tsNorm`): sin eso "vel" no encontraba
  "Vélez".
- ⚠️ El conteo de clubes del paso 2 sale de `clubesDeLiga()` / `AR_CLUBS`, NO
  de contar la base: contando la base, la Liga Profesional decía 66 clubes
  (con el ascenso adentro) contra los 30 que muestra el paso siguiente.
- El contenedor va en `justify-content:flex-start`: con `center` se recortaba
  arriba y abajo en cuanto la lista crecía.

## Retro-compatibilidad con partidas guardadas

Los campos nuevos se agregan **siempre con un valor por defecto en el punto de
lectura** (`G.socios||sociosBase()`, `l.apps||0`, `p.loanObligApps||0`), nunca
migrando el save. Un guardado viejo tiene que cargar y seguir jugando sin que
nada explote. La regresión lo verifica de verdad: borra del JSON guardado
`_tiempos`, `_S`, `seasonIni`, `miLiga`, `socios`, `ticketPrice`, `dilemas`,
`elecciones`, `movs`, los `obligApps`/`apps` de los préstamos y los
`loanObligApps`/`loanApps0` de los jugadores, y después carga esa partida y
toca los seis sistemas nuevos.

Un préstamo viejo sin `obligApps` se comporta como un préstamo simple: la
obligación no se dispara nunca (que es lo correcto, nadie la pactó).

## ⚠️ Nada que viva en `G` puede ser una función

`JSON.stringify` las descarta **en silencio**, así que al recargar la partida
el dato vuelve mutilado sin que nada avise. Ya pasó dos veces:

- `G.boardObjectives[].check` — los 3 objetivos de la Junta volvían con
  `check:undefined` y **no se podían cumplir nunca más** (cada uno vale +5 de
  confianza de la CD). Medido: 3 de 3 rotos tras guardar y cargar. Arreglado
  con `BOARD_OBJ` fuera de `G` y `boardObjCheck(id)`: en `G` van sólo
  `{id, desc, completed}`.
- `_DIL_FX` (dilemas) — mismo patrón, ya estaba resuelto así.

La regresión ahora **escanea `G` entero** buscando funciones. Si agregás algo
con un callback adentro, va a fallar ahí.

## La cancha de Táctica

- Las líneas de cal (áreas, área chica, punto de penal, arcos) son hijos
  vacíos `.pk-*` que agrega `rFormation`; el círculo central y la línea de
  mitad salen de `.pitch::after` con `box-shadow`. Nada de imágenes.
- Cada jugador es una mini-card: dorsal en la chapita dorada, nombre, badge
  de rating abajo y **aro de condición física** (`--fit` / `--fitc` en un
  `conic-gradient` enmascarado). Los estados se ven de un vistazo: `p-inj`
  (lesionado, borde rojo), `p-susp` (suspendido, borde punteado) y la llamita
  o el copo por el estado de forma.
- ⚠️ Si la ves gris no está rota: con el DT que no es tuyo la cancha va en
  `opacity:.45` + `grayscale(.7)` a propósito (táctica bloqueada). Para
  mirarla desbloqueada hace falta `dtIsMine()`.

## Sistema de diseño — Tactical Dark Glassmorphism

🛑 **HISTORIA. Desde la Fase 149 la interfaz es «La sede» y esta sección ya no
describe lo que se ve** (ni vidrio, ni azul noche, ni oro fijo, ni Chakra Petch).
Lo vigente está en la Fase 149. Quedan válidas las reglas de fondo: el color
comunica, el canvas no resuelve variables CSS (`GOLD()`), y nada de
`backdrop-filter` en filas.

⚠️ **Desde la Fase 107 los valores de esta tabla los pisa el bloque "NOCHE DE
PARTIDO"** (al final del `<head>`): fondo `#0a1120`, paneles `#111b2d` /
`#17233a`, borde azulado `rgba(140,165,205,.15)`, verde `#2fbf7f`, rojo
`#ef5a5a`, y la letra de títulos, botones y números es **Archivo variable**
(`ArchivoVF`, local en `fonts/`). Las reglas de abajo (el club pone el acento,
el vidrio en los contenedores) siguen igual. Ver la Fase 107.

Los tokens viven en `:root` y **el acento lo pisa `applyTheme()` al arrancar**,
así que un color de acento nuevo va en `UI_THEMES`, no en el `:root`.

| token | valor | qué es |
|---|---|---|
| `--dark` | `#0b0e14` | fondo maestro, **igual para todos los clubes** |
| `--card` | `rgba(6,24,48,.80)` | superficie plana / stop oscuro del vidrio |
| `--card-2` | `rgba(12,40,80,.55)` | stop claro del vidrio (el azul del glassmorphism) |
| `--bdr` | `rgba(255,255,255,.08)` | borde luminoso, **blanco en todos los temas** |
| `--blur` | `blur(12px) saturate(1.2)` | el vidrio |
| `--green` | `#10b981` | verde neón — éxito / energía alta / finanzas en verde |
| `--gold` | `#f59e0b` | oro metálico — élite o advertencia (cambia por club) |
| `--gold-rgb` | `245,158,11` | el mismo, para los `rgba()` del CSS |
| `--red` | `#e84545` | rojo alarma — lesión, deuda, moral baja, expulsión |
| `--sh-deep` / `--sh-lift` | — | sombra en reposo / en hover |

La tarjeta estándar es una sola regla y **todo la hereda**:
`background:linear-gradient(160deg,var(--card-2),var(--card))` + `var(--blur)` +
`1px solid var(--bdr)`, y en hover `translateY(-2px)` con
`border-color:rgba(var(--gold-rgb),.28)`.

- ⚠️ **El club cambia el ACENTO, nunca la superficie.** `applyTeamTheme` pisaba
  `--card` y `--bdr` con valores propios por club, así que el vidrio estándar se
  perdía apenas arrancaba la partida: `--bdr` terminaba **dorado al 18%** en vez
  del blanco al 8%. Ahora `applyTeamTheme` y `applyTheme` sólo tocan
  `--gold` / `--gold-d` / `--gold-rgb`.
- ⚠️ **El borde de las tarjetas no se tiñe.** Un borde dorado permanente
  contradice la regla de que el oro significa "élite o advertencia": el acento
  aparece en el hover, los títulos y las insignias, que es donde comunica algo.
- La barra superior y la navegación van en la misma familia azul pero un escalón
  más oscuras que las tarjetas, para que el contenido quede adelante.
- Medido: 22 cajas de contenido con vidrio real y 2 sin (la cancha de Táctica,
  que es césped, y el bloque de notas). 732 números con `tabular-nums`, 0 sin.

- **Tipografías**: `Plus Jakarta Sans` para cuerpo y tablas, `Chakra Petch`
  para todo dato numérico (`.rb .pv .sv .vc .ac .sv-n`, con `tabular-nums` para
  que las columnas no bailen), `Rajdhani` para títulos y navegación.
- ⚠️ **El canvas no resuelve variables CSS**: un `fillStyle='var(--gold)'` sale
  negro. Para la cancha, las jugadas clave y el 11v11 están `GOLD()` y
  `GOLDA(alpha)`, que leen el valor computado. Si agregás un dibujo con el
  color de acento, usá esas dos.
- **El fondo maestro NO cambia por club**, sólo el acento. Antes cada club
  traía su propio negro (River bordó, Independiente rojo oscuro) y la pantalla
  cambiaba de identidad entera.
- El aviso (`.flash`) va **abajo y al centro**: estaba en `top:14px` con
  `z-index:300` sobre un topbar de `z-index:100`, así que tapaba el nombre del
  club, el presupuesto y la semana justo cuando pasaba algo importante.
- Medido: el `backdrop-filter` cuesta entre −3,6 ms y +2,6 ms por pestaña
  (nada). Los 128 ms del Mercado son del HTML de la lista, no del vidrio.
- ⚠️ **El vidrio va en los CONTENEDORES, no en las filas.** `.card`, `.modal`,
  `.topbar`, `.tabs`, `.achip` y el cartel del cupo llevan `backdrop-filter`
  de verdad; las filas de listas (`.plc`, `.mkrow`, `.pr`) usan translucidez +
  borde luminoso + sombra, que es gratis. Un blur por fila son 30 capas de
  composición en el Plantel y 150 en el Mercado. La regresión falla si aparece
  un `backdrop-filter` en una `.plc`.

## Mini-cards del plantel (estilo FUT)

La lista del Plantel era una grilla de texto plano con cabecera de columnas.
Ahora cada jugador es una `.plc`: disco con la media, **aro de energía** en
`conic-gradient` (el mismo mecanismo que la cancha, vía `--fit` / `--fitc`),
dorsal en la chapita dorada, nombre en negrita y los estados como insignias.
Medido: 30 tarjetas en **1 ms**, todas de 66px (altura pareja) y 60 fps
scrolleando.

- El **borde del disco** dice el NIVEL (`ovrColor`) y el **aro** dice la ENERGÍA
  (`fitColor`): son dos datos distintos y no se pisan.
- `vbadgeTop(p)` muestra **una sola virtud** en las listas (la mejor, y sólo si
  llega a 80 o es élite). Con las dos de `vbadges()` la tarjeta se partía en dos
  líneas y las alturas quedaban desparejas.
- ⚠️ `.plc-sub` va en `nowrap` con `overflow:hidden` a propósito: si no entra,
  se recorta. Una lista que se escanea de un vistazo necesita filas iguales.

### El color comunica, no decora

| | | |
|---|---|---|
| `ovrColor(r)` | oro ≥84 · verde ≥76 · gris debajo | élite / bueno / del montón |
| `fitColor(f)` | verde ≥80 · oro ≥60 · rojo debajo | energía alta / aviso / problema |
| `valColor(v)` | oro ≥25M · texto ≥8M · apagado debajo | **la plata no es "éxito"** |

`valColor` existe porque `.vc` pintaba de verde neón CUALQUIER valor: el verde
es el color de "éxito/energía alta", no el de "acá hay un número".

⚠️ El medidor de contraste marca el **dorsal** como fallo (ratio 1.00): es un
falso positivo, no resuelve el `linear-gradient` del chip. Verificado a mano:
`--dark` sobre `--gold` da **8,99:1** y sobre `--gold-d` **6,06:1**, los dos muy
arriba del 4,5 de AA. Es el mismo falso positivo de los botones dorados.
- Contraste: todo el texto pasa AA salvo tres falsos positivos del medidor
  (texto oscuro sobre el botón dorado, que da 9,6:1). `--t3` se subió de
  `#6b7686` a `#7c8798` porque daba 4,20 contra el mínimo de 4,5.

## Memoria de la carrera: historial, leyendas y vitrina

- `G.history` (una fila por temporada cerrada, la escribe `archiveSeason`)
  guarda además del puesto el **patrimonio de cierre** (`budget`), los
  `titulos` de ESE año (`G.trophies` es de toda la carrera), `socios` y `rep`.
- `G.legends`: el que pasa `LEYENDA_APPS` (100) o `LEYENDA_GOLES` (50) con la
  camiseta entra y **no sale más**, aunque se venda o se retire (`activo`
  marca si sigue en el plantel). Se revisa al cerrar la temporada y también
  **después de cada partido**, así el salto se festeja cuando pasa.
  ⚠️ Usa `careerTotals(p)` cuando existe: `p.apps` es de toda la carrera del
  jugador, no de lo que hizo en TU club.
  ⚠️ **El umbral es generoso para este juego**: con ~50 partidos por
  temporada, 100 PJ son dos años, así que a las 6 temporadas hay ~17
  leyendas. Si querés que sea más exclusivo, subí las dos constantes.
- La **Vitrina** (`rVitrina`) y el **gráfico de patrimonio** (`rFinChart`)
  viven en la pestaña Presidente y se dibujan desde `rPresTab()`.
- El gráfico es **canvas nativo, sin librerías**: escala con
  `devicePixelRatio` para no salir borroso en el celular, dibuja la grilla, el
  área bajo la curva, la línea del cero cuando el rango la cruza, y es
  interactivo (mouse y touch) mostrando año, patrimonio y títulos.
- ⚠️ **La curva del patrimonio va en VERDE o ROJO, no en el acento.** El oro
  significa "élite o advertencia"; acá lo que comunica es la plata, así que
  manda la paleta financiera (`FINCOL` / `FINCOLA`, que leen `--green` /
  `--red` computados porque el canvas no resuelve variables CSS, igual que
  `GOLD()`). El trazo y el área toman el color del ÚLTIMO año y cada punto el
  del SUYO, así un ejercicio en rojo se ve dentro de una carrera en azul.
  Medido: 1.952 px verdes y 0 de oro con el patrimonio en azul, 2.065 rojos
  con deuda.
- ⚠️ **El check de memoria de la regresión no probaba nada.** Con 0
  temporadas cerradas y 0 leyendas, los `every` sobre arrays vacíos daban
  `true` y el check pasaba en verde sin haber ejercitado el sistema. Ahora
  fuerza el caso: cruza los dos umbrales por separado (112 PJ y 61 goles), deja
  un control de 70/31 que NO tiene que entrar, cierra una temporada de verdad
  con `archiveSeason`, y verifica la fila, que no se dupliquen las leyendas,
  los 2 tags en el plantel, los nombres y las copas en la vitrina y el color de
  la curva. Restaura `history`/`legends`/`trophies`/`budget` al terminar porque
  corre en la sesión compartida.

## Sistemas principales (dónde tocar)

- **Simulación rápida**: `simMatch` + `matchStrengths` + `applyMatchResult`
- **Simulación 11v11 que se mira**: `FM` global, `fmAI` / `fmTick` / `fmMove`
- **Jugadas clave jugables**: `SIT` global. Penal, tiro libre y centro usan una
  proyección pseudo-3D (`proj(wx, wz, wy)`); ataque y defensa son cenitales.
- **Mercado con tiempos reales**: `G.negs`, `negStartPlayer` → `negOpenClub` →
  `weeklyNegotiations`. Hay precontratos, libres y competencia de otros clubes.
- **Relación con el DT**: `G.dtRel` (0-100), `setDtRel`, `hbPedido` / `hbPide` (lo que
  le pide el presidente, que puede retrucar; Fase 160).

## Pretemporada: plata contra desgaste

`offerPreseason()` abre **✈️ Ofertas de Pretemporada** al arrancar la partida y
al empezar cada temporada (`setTimeout` de 500ms al final de `initGame`). Tres
opciones excluyentes (`PRESEASON_TOURS`):

| | caja | física en la fecha 1 | extra |
|---|---|---|---|
| ✈️ Asia/EEUU | **+3M** | **75%** | moral +10, rep +2 |
| 🏖️ Copa de Verano | +0,5M | 90% | — |
| 🏋️ Predio | 0 | 100% | química +15 |

⚠️ **`fitIni` es un objetivo para la FECHA 1, no un sumando.** Fijar la física en
la semana 1 no sirve para nada: entre la recuperación diaria (+1,6/día) y el
descanso semanal, un plantel puesto en 75 llega a 100 para la fecha 1 (medido:
**75 → 84,6 → 94,2 → 100**). Por eso se guarda en `G.giraFit` y lo ancla
`preseasonFit()` cuando empieza el torneo, una sola vez por temporada
(`G._giraFitAplicada`).

⚠️ **`preseasonFit()` se llama desde `updateUI()`, no sólo desde el bloque
semanal**, por dos motivos que se descubrieron midiendo: los amistosos adelantan
la semana con un `return` temprano en `simMatch` y **nunca pasan por el bloque
semanal**, y el bloque corre DESPUÉS de `G.week++`, o sea después de jugada la
fecha 1. Es idempotente, así que llamarlo seguido no cuesta nada.

**El costo deportivo está casi todo en el 11v11, no en el sim de texto:**

- Texto: la fuerza del equipo va de **0,77 (100%) a 0,75 (75%)** y la física se
  recupera sola para la fecha 2 (88,6%). Medido a 8 fechas con 7 corridas por
  opción: **22 puntos con la gira contra 20 en el predio** — o sea, ruido. La
  química tampoco mueve la aguja: `chemMod` es `0.97+chem/100*0.06`, así que
  +15 de química valen **+0,7%**.
- 11v11: `fmInit` saca la stamina inicial del `fit` del jugador, y ahí sí duele.
  Medido: llegando al **75%** el equipo cruza el 55% de stamina en el **minuto
  18**; llegando al 100%, en el **minuto 37**.

Si querés que la gira se sienta también simulando, el lugar es `matchStrengths`
(el peso de `avgFit`), no las constantes de la tabla.

## Banco, deuda y embargo

Todo vive en la tarjeta **🏦 Banco y Finanzas** de la pestaña Presidente
(`#loanBox` → `rLoans()`). Hay dos productos:

- **Crédito largo** (`BANK_OFFERS`): 8/20/45M a 52-104 semanas, con requisito de
  reputación. Es para reforzar.
- **Salvataje** (`BANK_RESCUE`, `takeRescue`): **5M → 6,5M en 10 semanas** y
  **15M → 22M en 20**. Usura a propósito: es para no morir, no para reforzar.
  Máximo dos abiertos, y ninguno con 40M de deuda.

Los dos entran al **mismo `G.loans`**, así que los cobra `weeklyLoans()` sin
tocar el loop financiero. Medido: 5M al firmar, 10 cuotas de 0,65 y el préstamo
se borra solo al llegar a 6,5M devueltos.

**Embargo** (`weeklyEmbargo` / `dispararEmbargo`, corre después de cobrar las
cuotas porque la cuota misma puede meterte en rojo): abajo de **−5M** arranca un
contador; a la **cuarta** semana seguida la AFA te saca **3 puntos de
`G.league.table[club].pts`** (la tabla de verdad: la misma que leen la posición,
el descenso y `archiveSeason`), te deja **la moral del plantel en 0**, −15 de
CD, −12 de hinchada, −4 de reputación y −10 de autoridad. Hay dos avisos al
celular antes (semana 1 y semana 3) y el contador se resetea al salir del rojo.

⚠️ **Dos bugs que este sistema destapó y hubo que arreglar para que sirviera:**

- **`p.morale||60` leía el 0 como "sin dato"** y lo devolvía a 60. O sea: la
  moral en 0 del embargo se borraba sola en el primer tick semanal (medido:
  0 → 60 en una semana). Estaba en **41 lugares** del archivo; ahora todos usan
  `(p.morale===undefined?60:p.morale)`. Si agregás un efecto de moral, **no uses
  `||`**: en una escala que empieza en 0, `||` es un bug esperando.
- **El drift semanal de moral se perdía entero por redondeo**: era
  `Math.round(morale + 0.4)`, y `round(3+0.4)=3`, así que un plantel hundido no
  subía nunca. Ahora guarda un decimal, como la línea de vestuario de al lado.
- Con eso arreglado el pozo seguía siendo mortal: a +0,4 por semana, volver de 0
  a 60 son **140 semanas (tres temporadas)**. Se agregó una **salida del pozo**
  proporcional (`+(35-morale)*0.10` sólo por debajo de 35, y sólo si no pidió
  salir ni está colgado). Medido: de 0 a **29 en 16 semanas**, y **arriba de 35
  no cambia nada** — un plantel sano en 72 sigue con el mismo +0,4 de siempre.
  ⚠️ **Desde la Fase 101 la salida del pozo y el +0,4 se fueron**: la moral
  vuelve de a 10% por semana a su ánimo de fondo (`moralFondo`). Después de un
  embargo el plantel llega a ~50-54 en 16 semanas según la forma (antes 29).
- **`fv()` con negativos** mostraba `€-3000K` en vez de `-€3.0M`: los negativos
  caían siempre en la rama de los miles porque `-3` no es `>=1`. Ahora el signo
  se extrae antes.

## Clima del partido (sólo el 2D)

`window.matchWeather` se sortea UNA vez por partido jugable (`weatherPick(key)`,
llamado desde `playMatch` y `startFullMatch`; la clave es el partido, así que
jugar las jugadas clave y después el 11v11 no vuelve a sortear). **La simulación
de texto no lo mira.** Reparto: soleado 60%, lluvia 25%, barro 15% (medido sobre
20.000 tiradas: 59,3 / 25,3 / 15,4).

| | pelota | jugadores |
|---|---|---|
| ☀️ soleado | 822px de recorrido | — |
| 🌧️ lluvia | **1500px (1,82×)**, patina | — |
| 🟤 barro | **387px (0,47×)**, se clava | **−20,1% de velocidad, 2,00× de gasto** |

- ⚠️ **La fricción se escala por la PÉRDIDA, no por el coeficiente.** En los dos
  motores es `Math.pow(k,dt)` con `k` = lo que la pelota conserva; multiplicar
  `k` la haría acelerar. Para eso está `wFric(k)` = `1-(1-k)*ballFric`, y
  `wStop(v)` mueve el umbral en el que se planta.
- ⚠️ **`stam:2.50` en el barro no es un error de tipeo.** El gasto es
  proporcional a la velocidad REAL y esa ya viene 20% más baja, así que un 2.00
  daba **1,60× medido**. Con 2.50 el gasto por minuto es exactamente 2×.
- ⚠️ **`passMul` es obligatorio, no un ajuste fino.** La IA calcula la fuerza del
  pase con `pwr = 1.5 + dd·0.0075`, atado a la fricción del campo. Sin corregir,
  un pase pensado para 200px recorría **407px con lluvia y 105 con barro**: la IA
  no completaba un pase y el partido se caía. La corrección es **parcial a
  propósito** (0.70 y 1.72 contra los 0.63 y 1.87 que igualarían el día
  soleado), así que queda **+15/18% largo con lluvia y −9/11% corto con barro**.
- El accesor se llama **`wxNow()`, no `wx()`**: las jugadas pseudo-3D usan `wx`
  como coordenada local en `proj(wx,wz,wy)` y en varios `forEach`.
- Dibujo: el **barro va en la cancha** (entre el césped y la cal, para no tapar
  las líneas) y la **lluvia en el loop**, arriba de todo, así cae sobre los
  jugadores y sirve para las 5 jugadas incluidas las pseudo-3D. En el 11v11 los
  charcos van en coordenadas de **mundo** y se proyectan con `P()`: dibujados
  sobre la pantalla quedan pegados al vidrio cuando la cámara panea.
- Medido a ×16: **60 fps con los tres climas**, y el equipo llega al 55% de
  stamina en el **minuto 23 con barro contra el 46 con sol**.
- ⚠️ La stamina NO se puede medir por el promedio al final del partido: el piso
  es 52 y con los dos climas se llega. Hay que medir en qué minuto se cruza cada
  escalón (`scratchpad/clima3.js`).

## Niebla de guerra en el mercado

Fuera de la liga que dirigís, un jugador es un rumor: **11,9% del mercado se ve,
13.651 de 15.503 están en niebla**. `isKnown(p)` es el ÚNICO portero (liga
propia, tu plantel, `p.scouted`) y **todo lo que la UI dibuja de un jugador del
mercado tiene que pasar por sus cinco envoltorios**: `rbK` (media), `potK`
(potencial), `vbK` (insignias doradas), `tagK` (⭐/🌟/💡, que sale del rating) y
`attrChipsK` (los 6 chips con `??`). Si agregás un dato a la ficha o a la lista,
gatealo también.

- ⚠️ **El rango NO se centra en el rating real.** Estaba centrado (`rat±m`), así
  que el punto medio de "79–89" era exactamente 84: el número que estás pagando
  por saber, servido en bandeja (medido: **100% de los rangos lo regalaban**).
  Ahora el informante tiene su propia estimación (`ratEst` / `potEst`, corrida
  hasta ±m y estable por jugador) y el rango se dibuja alrededor de ESA. Medido
  sobre los 13.651: el real cae adentro el **100%** de las veces, el punto medio
  lo clava sólo el **10,5%**, error medio **2,48 puntos**.
- ⚠️ **Los filtros y el orden son puertas de atrás.** Ordenar por media con
  `p.rat` te daba el **ranking exacto gratis**; ahora `rat`, `pot` y `ganga`
  ordenan por `ratEst`/`potEst`. El filtro de media mínima juzga al desconocido
  por el TECHO de su rango (así no se pierde el que puede servir) y el de
  virtudes directamente lo excluye: no se busca lo que no sabés.
- Los otros dos agujeros que había: **el comparador** (marcabas dos y te
  mostraba todo en claro) y **la pantalla de negociación** (`openNeg` imprimía
  `rb(p.rat)` y `rb(p.pot)`). Los dos gateados; negociar a ciegas ahora te
  avisa con un link al informe.
- `scoutOne(id)` cobra $0.1M, marca `p.scouted=true` y **cuenta qué salió**:
  media real, potencial, si el jugador es mejor o peor de lo que se decía, y las
  insignias que estaban tapadas (mensaje al celular + flash + log). La misión de
  ojeadores (`processScouts`) revela los 5 hallazgos de una liga por $0.5M.
- Retro-compatible sin migrar: un save viejo no tiene `scouted` en nadie y
  `undefined` es exactamente "sin informe".

⚠️ `dtDemands(d)` es lo que el técnico exige al FIRMAR (strings, en
`G.dt.contract.demands`). Lo que le pide el presidente es otra cosa: `hbPedido`
(Fase 160; antes era `dtAskList`, que ya no existe).

## Cómo probar (Playwright)

```js
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
await page.goto('file://' + path.resolve('director-tecnico.html'),
                { waitUntil: 'domcontentloaded' });
await page.evaluate(() => { startGame('boca'); autoFill(); });
```

- Usar `startGame('boca')` (NO `initGame`) + `autoFill()`
- ⚠️ `G`, `FM`, `SIT`, `FM66`, `FM67`… son globales **léxicas**: están
  declaradas con `let`/`const` en el tope de un `<script>`, y eso **no crea una
  propiedad de `window`**. Se leen por nombre pelado (`FM.phase`), y para
  ESCRIBIRLAS desde un arnés hace falta **eval indirecto**
  (`(0,eval)('FM67.lon=0.5')`). `window.FM67.lon=0.5` tira y, adentro de un
  `try/catch`, **falla en silencio**: ya hizo que una A/B corriera dos veces el
  mismo escenario. Las `function` sí están en `window` (por eso se las puede
  envolver).
- ⚠️ **Nunca pongas `FM.watch=false` en un arnés.** El motor no le corre la IA
  al jugador `f.ctrl` porque ése lo maneja el humano: sin humano queda clavado
  y el partido se puede morir con la pelota parada 76 minutos (Fase 67).
  `startFullMatch(true)` ya deja `watch=true`.
- `fmInit` corre dentro de un `requestAnimationFrame`: esperá ~1s antes de leer
  `FM` — o, mejor, reemplazá `requestAnimationFrame` por una ejecución en el
  acto mientras se arma, que además saca el ruido del reloj de pared
  (`scratchpad/det.js`).
- Verificar sintaxis extrayendo los bloques `<script>` y corriendo `node --check`

**Siempre correr la regresión antes de commitear**: las 6 jugadas clave, una
temporada completa (450 fixtures) y el ciclo de fichaje.

## Dirigir afuera: el bug de la liga que no sobrevivía al guardado

Elegir Real Madrid y encontrarte con los equipos argentinos y la Libertadores no
era un problema del wizard —por ahí anda bien— sino del **guardado**:

- `_LIGA_ELEGIDA` es una **global que no se serializa**. Al recargar volvía a
  `'Liga ARG'` aunque `G.miLiga` dijera `'España'`.
- `loadGame()` llamaba a **`buildAllTeams()` sin argumento**, así que `TEAMS` se
  rearmaba con los clubes de la liga por defecto: escudo, colores y rivales
  argentinos.
- Y como **`buildCal` lee la global** (corre dentro del literal que crea `G`,
  cuando `G` todavía no existe), al empezar la temporada siguiente el Real
  Madrid se encontraba con las zonas, el Apertura/Clausura y la Libertadores.

Arreglado en tres puntos:

1. `loadGame()` restaura `_LIGA_ELEGIDA = saved.miLiga` **antes** de reconstruir
   nada, y llama a `buildAllTeams(_LIGA_ELEGIDA)`.
2. `squadFromDB` y `buildCal` prefieren **`G.miLiga`** cuando hay partida: es lo
   que sí se guarda. La global queda sólo para el momento de la creación.
3. Como consecuencia de (2), `initGame` hace **`G=null`** antes de armar el
   literal: si no, empezar en el Real Madrid desde una partida de Boca en curso
   habría leído el `G.miLiga` de Boca.

La regresión prueba el ciclo entero (elegir afuera → guardar → borrar el estado
en memoria → cargar → pasar de temporada) y verifica que la global, `TEAMS` y el
calendario queden en España.

### La copa continental depende del continente

Había cuatro textos que decían "Libertadores" sin mirar dónde dirigís: el
objetivo de temporada, el objetivo de la Junta (`setBoardTarget`), la virtud
`'Copero'` y el rótulo de la tabla de la pestaña Estadísticas — que además
dibujaba una tabla de Libertadores con 0 partidos. Ahora salen de **`COPA_CONT`
/ `copaCont()`** (Libertadores en Sudamérica, Champions en Europa,
Concachampions en México y la MLS, Champions asiática en Arabia).

⚠️ **Es sólo el NOMBRE que se muestra.** El torneo continental jugable
(`INT_COPAS`, grupos → octavos → final) sigue siendo únicamente sudamericano y
sólo para `Liga ARG`. Un club brasileño tampoco juega la Libertadores todavía.

`esLigaARG()` hace lo mismo con el formato: la tabla de la pestaña Calendario le
explicaba a un club español cómo suman el Apertura y el Clausura y dónde ver las
zonas. Ahora dice el nombre real de la liga y "todos contra todos, ida y vuelta".

Medido con Real Madrid, Man City y Boca: **0 rastros argentinos** en la UI de los
dos primeros (el único que quedaba era "Atl. **Rafa**ela" en el filtro de clubes
del mercado, un falso positivo de la búsqueda) y Boca conserva todo lo suyo.

## La base de datos de septiembre 2026 (la actualización que NO se pudo pisar)

**17.388 jugadores · 619 clubes · 24 ligas** (antes 17.108 / 618).

⚠️ **La extracción nueva venía con 15.172 filas: 1.936 MENOS que la base que
estaba puesta.** Pisar el archivo habría sido un retroceso en casi todo, y el
número lo dijo antes de tocar nada:

| | base anterior | extracción nueva | ahora (fusionado) |
|---|---|---|---|
| jugadores | 17.108 | **15.172** | **17.388** |
| clubes | 618 | **548** | **619** |
| ligas | 24 | **23** | **24** |
| sin nacionalidad | 246 (1,4%) | **2.112 (14%)** | **86 (0,5%)** |
| sin pie | 0 | **912** | **0** |
| sin edad | 0 | 5 | **0** |

La extracción **sí es una actualización real** —1.486 valores cambiados, 481
altas, 202 bajas sobre los clubes que sí trajo— así que lo correcto no era
descartarla ni aplicarla: era **fusionarla**, igual que se hace con los DTs.

### Lo que la extracción perdió: 71 clubes, y una liga entera

Es el patrón que este archivo ya documenta ("el extractor puede perder clubes
en silencio"), pero de un tamaño que no se había visto:

| liga | clubes perdidos |
|---|---|
| **Arabia** | **18 — la liga COMPLETA** |
| Brasil | 20 (toda la primera: Flamengo, Palmeiras, Corinthians, São Paulo…) |
| Italia | 20 |
| Alemania | 3 (Werder Bremen, Heidenheim, E. Braunschweig) |
| Liga ARG | 3 (Belgrano, Unión Santa Fe, Colegiales) |
| Bolivia, Uruguay | 2 cada una |
| España, Liga MX, Premier | 1 (Celta Fortuna · Chivas · Brentford) |

⚠️ **23 de esos clubes tienen estadio curado en `STADIUMS_DB`**, y la regresión
verifica que toda clave exista como club: pisar la base la habría puesto en
rojo en 20 claves. Y perder Arabia no es perder clubes de mercado — es que
`ligasJugables()` devuelve 23 y **desaparece una liga del selector**, con su
`CUPO_LIGA`, su King's Cup y su Champions Asiática.

Los 71 se **rescatan de la base anterior**, que es el precedente de Stade
Brestois. Verificado club por club que ninguna liga quede con menos clubes que
antes.

⚠️ **El arreglo de verdad es volver a correr esas ligas en el extractor.** El
rescate deja esos 2.071 jugadores con los valores de la extracción ANTERIOR: no
están rotos, están viejos.

### Cinco clubes no se perdieron: se RENOMBRARON

Antes de dar un club por perdido hay que buscar el nombre parecido (la lección
de Volos NFC). Verificado comparando plantel contra plantel, que es lo único
que lo prueba:

| nombre viejo | nombre nuevo | coincidencia de plantel |
|---|---|---|
| RSC Anderlecht | **Anderlecht** | 33/33 = 100% |
| Celta de Vigo | **Celta** | 24/24 = 100% |
| Stade Rennais | **Rennes** | 25/26 = 96% |
| NEC Nijmegen | **N.E.C.** | 30/30 = 100% |
| Besiktas | **Beşiktaş** | 31/31 = 100% |

⚠️ **Si no se los excluye del rescate, el club entra DOS VECES** con los dos
nombres y el plantel queda duplicado.

Se adoptan los nombres NUEVOS (es lo que produce el extractor ahora;
renormalizar a mano cada extracción es el problema de `HIST_CLUB_NOM` otra vez)
y se corrigieron las **5 referencias escritas a mano** en el juego: tres claves
de `STADIUMS_DB` (Balaídos, Roazhon Park, Tüpraş) y dos parejas de
`CLASICOS_MUNDO`. De paso se arregló solo un fallo viejo: el bombo de la Europa
League ya decía `'Anderlecht'` cuando el club se llamaba `RSC Anderlecht`, o
sea que **nunca había matcheado**.

⚠️ **Un guardado en uno de esos 5 clubes no explota, pero pierde el escudo.**
Medido en los cinco: carga, el día avanza, la UI dibuja y el partido se simula
con el plantel intacto — sólo que `G.teamName` ya no está en `TEAMS`, así que
se van los colores. **No se migra el save** (es la regla del proyecto) y no se
agrega una tabla de alias, que sería otra lista a mano que se desincroniza en
la extracción siguiente.

### La nacionalidad se recupera por nombre, y es el 97%

`deepNats` cuesta 1 crédito por jugador, y esta corrida volvió con **2.112 sin
nacionalidad (14%) contra las 246 de la anterior (1,4%)** — repartido parejo
por liga (10-21% en las 23), así que no es un club puntual: es la corrida.
Contarlos como están no es neutro: **`UNK` no ocupa cupo de extranjero**
(Fase 14), así que 2.112 fichas se le colaban gratis al cupo de cualquier liga.

Se recuperan del jugador con el mismo nombre en la base anterior —primero el
del mismo club, después por nombre— y sale el **97%** (2.061 de 2.112, 0
ambiguas). Lo mismo con el pie (865 de 912) y la edad (5 de 5). Resultado: la
base queda **mejor que antes** en nacionalidad, 86 sin dato contra 246.

### ⚠️ Rescatar CLUBES no alcanza: también se caen jugadores sueltos

El presidente lo reportó al día siguiente — *"faltan un montón de jugadores,
por ejemplo Maher Carrizo y Alan Lescano"* — y tenía razón, pero por dos
motivos distintos que conviene no mezclar.

**Alan Lescano lo perdió el merge.** El rescate recuperaba los 71 clubes que
desaparecieron ENTEROS, pero para un club que sobrevivió la extracción nueva
mandaba sin más. Los jugadores que se cayeron de esos clubes se iban con ella:
**145 fichas que estaban en la base anterior y no aparecían en NINGÚN club de
la nueva**.

Se podría discutir si son bajas reales (alguien que se fue a una liga que la
base no cubre) o huecos de extracción. **El perfil de edad lo decide:**

| edad | cuántos |
|---|---|
| ≤23 | **90** |
| 24-29 | 46 |
| 30-33 | 7 |
| 34+ | **2** |

Una ventana de pases de verdad se lleva veteranos; una lista con 90 pibes de
23 o menos y dos de 34+ es la firma de un **hueco en la lista de plantel de la
fuente**, que es donde primero se caen los juveniles. Se restauran los 145 (el
club de todos existe en la base, así que no se inventa ninguno). La base pasa
de 17.243 a **17.388**, con 0 duplicados.

⚠️ **La regla completa del merge son DOS rescates, no uno**: los clubes que
desaparecen enteros, y los jugadores que desaparecen de clubes que siguen. El
segundo es el que se olvida.

**Maher Carrizo no lo perdió nadie: nunca estuvo.** Verificado en las dos
extracciones — ni en la de julio ni en la de septiembre. Eso no se arregla
fusionando, porque no hay de dónde sacarlo: hay que **volver a correr esa liga
en el extractor**. Y no se puede comprobar contra Transfermarkt desde acá (el
proxy devuelve 403 en el CONNECT para `transfermarkt.com`), así que lo único
honesto es decirlo.

⚠️ **Los planteles NO están truncados**, y eso descarta la explicación fácil:
mediana 28 fichas por club, p90 32, y sólo 9 clubes de 619 por debajo de 22.
Vélez con 25 está flojo pero dentro del rango. Lo que falta son fichas
sueltas, no un tope.

### Los DTs, fusionados como siempre

La extracción trae 547 nombres con **cero edades, cero nacionalidades y ningún
técnico libre**. Fusionado: **662 DTs · 618 de 619 clubes cubiertos · 128 con
edad y nacionalidad · 44 libres · 0 clubes con dos técnicos**.

- Manda la extracción nueva (es quién dirige HOY), y la edad y la nacionalidad
  se recuperan por nombre de la base curada.
- Los **71 clubes que la extracción no cubrió conservan su DT** — el mismo
  rescate que los planteles.
- ⚠️ **El que perdió el banco pero tiene datos curados NO se tira**: queda como
  técnico libre, que además es lo que pasa en la realidad cuando echan a
  alguien. Sin eso se perdían 7 fichas curadas a mano.
- ⚠️ **Los 134 curados están los 134.** El conteo baja a 128 porque seis
  estaban **duplicados** en la base vieja (De Felippe, Amorim, Runjaić, Vanoli,
  Costas, Íñigo Pérez aparecían dos veces) y la fusión los deduplicó. Antes de
  dar por perdida una ficha curada, contá los duplicados.
- El único club sin DT es **Wilstermann**, que es el único club realmente NUEVO
  de toda la extracción (Bolivia; los dos Potosí que reemplaza fueron
  rescatados, así que Bolivia queda con 17 en la base y 15 jugables por
  `LIGA_TAM`).

### Verificado jugando, no leyendo

83 checks de la regresión en verde, y una partida arrancada en las dos ligas
rescatadas más un renombre y el control:

| club | plantel | inventados | estadio | copas |
|---|---|---|---|---|
| Al-Hilal (Arabia) | 28 | **0** | Kingdom Arena | Champions Asiática + King's Cup |
| Flamengo (Brasil) | 28 | **0** | Maracanã | Libertadores + Copa do Brasil |
| Celta (España) | 24 | **0** | Balaídos | Champions + Copa del Rey |
| Boca (control) | 30 | **0** | La Bombonera | Libertadores + Copa Argentina |

Los valores del top quedaron al día y sin disparos: Haaland 220M, Yamal 220M,
Mbappé 200M, Olise 170M.

## La base de datos de julio 2026 (la anterior)

**17.108 jugadores · 617 clubes · 24 ligas** (antes 15.582 / 557). Lo que suma
son segundas divisiones: Alemania y Portugal pasan de 18 a 36 clubes en la base,
Francia de 18 a 35, la MLS de 26 a 30.

⚠️ **Eso NO agranda las ligas jugables**: `clubesDeLiga()` toma sólo la primera
división, así que Bundesliga sigue en 18, LaLiga en 20 y la Liga ARG en 30. Las
segundas quedan como clubes de mercado, que es donde suman. Verificado: el
conteo del wizard y el de `clubesDeLiga()` coinciden en las 24 ligas.

Tres cosas hubo que arreglar a mano sobre la extracción:

- **Stade Brestois** desapareció (22 jugadores) — el patrón de fallo pasajero de
  siempre. Recuperado de la base anterior.
- **Volos NFC** figuraba como perdido y sólo se había **renombrado** a `Volos`.
  Antes de dar un club por perdido, buscá el nombre parecido.
- **Níger venía como `NIG_NE`** (largo 6, porque `NIG` ya es Nigeria) en 5
  jugadores, y el juego exige códigos de 3 letras. Normalizado a **`NER`**.

Los DTs se **fusionaron, no se pisaron** (`dts-db.js` está curada a mano): la
extracción trae 617 nombres pero **cero edades y cero nacionalidades**, así que
se recuperan por nombre de la base vieja y se conservan los **47 DTs libres**
(sin club). Quedan **706 DTs · 618 clubes cubiertos · 134 con edad y
nacionalidad**.

⚠️ **El check de `nat2` de la regresión tenía un falso positivo.** Daba por
basura todo código que no apareciera 3+ veces como nacionalidad principal, y con
una base más grande eso marca países chicos que existen: CUB, SOM, AZE, NCA,
LVA, UAE, BRN, PUR (21 casos). Ahora verifica los códigos que la extracción
**realmente inventó** (`STA`, `ARA`, `RIC`, `RET` — los que salían de partir en
dos un país de dos palabras) más las invariantes estructurales, y **lista** los
códigos que aparecen sólo como segunda nacionalidad en vez de fallar. Ojo con
ampliar esa lista negra a ojo: agregarle `ISL`, `GUI` y `NOR` —que son Islandia,
Guinea y Noruega— daba 36 falsos positivos.

## Fase 14: extracomunitarios y cupos dinámicos

En España, Italia y Francia la plaza limitada **no es la de extranjero sino la
de EXTRACOMUNITARIO**: un francés en el Real Madrid no ocupa cupo, un brasileño
sí. Sin esa regla el cupo europeo no podía existir —por eso estaba en 11 = sin
límite—, porque contando a todo no-español el Madrid daba 15 de 27 y bloqueaba
el equipo.

`EU_NATS` (UE + EEE + Suiza) y `LIGA_UE` (`['España','Italia','Francia']`) son
lo nuevo. Medido sobre la base: el Real Madrid pasa de **15 extranjeros a 4
extracomunitarios** (2 en el once), el Barcelona a 2 (0 en el once) y el Girona
a 7 (4). Recién ahí un cupo de 3 significa algo.

| liga | cupo | qué cuenta |
|---|---|---|
| España, Italia | 3 | extracomunitarios |
| Francia | 4 | extracomunitarios |
| Colombia | 4 | extranjeros |
| Liga ARG, Chile, Uruguay | 6 | extranjeros |
| MLS | 8 | extranjeros |
| Brasil, Liga MX | 9 | extranjeros |
| Premier, Alemania, Holanda, Portugal, Turquía, Bélgica, Grecia | 99 | sin tope |

⚠️ **Los códigos son los de la BASE, no los ISO.** Escocia es `ESC` (no `SCO`) y
Gales `GAL` (no `WAL`): con los ISO, los 109 británicos de esos dos países se
contaban como extracomunitarios. Y **`MAL` es MALÍ, no Malta** (116 jugadores;
Malta es `MLT`, con 1): meterlo en `EU_NATS` haría comunitarios a 116 malienses.
Los que faltaban y sí son UE están agregados: HUN, BUL, SVK, SVN, EST, LVA, LTU,
LUX, MLT, CYP.

⚠️ **`UNK` no ocupa cupo.** Hay 246 jugadores sin nacionalidad en la base;
contarlos como extracomunitarios llenaba la plaza con gente de la que ni
sabemos de dónde es.

⚠️ **Serbia y los británicos están dentro de `EU_NATS` porque el usuario los
pidió**, pero en la realidad post-Brexit un inglés SÍ ocupa plaza de
extracomunitario en LaLiga, y Serbia no está en el EEE. Es una línea sola: si se
quiere realista, se borra.

### Dos cosas que la especificación pedía y habrían roto el juego

- **`pIsForeign(p)` NO puede sacar la liga de `p.lg`.** El cupo es contra la liga
  que **dirigís**: un brasileño que compra el Real Madrid tiene `lg:'Brasil'`, y
  preguntar "¿es extranjero en Brasil?" da que no — se colaría sin ocupar plaza.
  Además los jugadores de tu plantel no siempre traen `lg`. El tercer parámetro
  de `isForeign(nat,nat2,league)` es **opcional** y por defecto es `ligaMia()`.
- **`isForeign` no devuelve `false` para todos en la Premier.** "Sin límite" y
  "todos son locales" son cosas distintas: si mintiera, el cartel del Man City
  diría "0 extranjeros" (son 15) y se romperían `natsLocales()` y nacionalizar,
  que leen lo mismo. Lo que vale 99 es el **cupo**, no la nacionalidad.

### El grupo del vestuario es social, no administrativo

`vestGrupos()` usaba `isForeign` para armar "Los de afuera". Con la regla
comunitaria, el grupo del Real Madrid habría bajado a 4. Un francés en Madrid
hace rancho aparte igual aunque no ocupe plaza, así que ese grupo mira la
nacionalidad local pura: **15 jugadores contra los 4 del cupo**.

### Medido en 10 clubes de 5 ligas

Ningún once se pasa del cupo, ninguno queda con huecos y ninguna liga se bloquea
en 8 fechas. Los **planteles** sí exceden (Juventus 8/3, Nice 9/4) y eso es
correcto: el cupo se cumple en el ONCE, y el cartel en rojo es el problema a
resolver, igual que en la realidad.

Fichando con el cupo lleno (Madrid 4/3): el francés y el alemán entran, el
argentino queda bloqueado, y un brasileño **con pasaporte búlgaro** entra — que
es exactamente cómo funciona el mercado real.

⚠️ El cupo de la Liga ARG subió de 5 a **6** porque el usuario lo pidió. Afloja
un poco la liga principal respecto de la regla real de 5.

## Fase 15: el reloj mentía — playoffs, calendario y descensos

El síntoma era el solapamiento Apertura/Clausura, pero **el hueco ya existía**:
el Apertura terminaba en la semana 19, el Clausura arrancaba en la 24 y las
semanas 20-23 quedaban libres. Los playoffs igual caían encima (octavos S24,
cuartos S27). La causa estaba dos capas más abajo.

### `G.week` contaba PARTIDOS, no semanas

`simMatch` hacía `G.week++` a secas, una semana por partido. Como en la misma
semana se juega liga y copa —lo normal: **7 veces por temporada en Boca**—, el
reloj se adelantaba una semana cada vez. Medido con instrumentación:

| se juega la fecha de… | el reloj marcaba |
|---|---|
| semana 17 | **21** |
| semana 18 | **22** |
| semana 19 (fin del Apertura) | **24** |

Con el reloj en 24, los playoffs no podían caer en el hueco 20-23 aunque
estuviera reservado: se programaban sobre un reloj corrido. Y cada ronda
siguiente usaba `G.week+1`, así que se dispersaban (octavos 24, cuartos 27)
porque entre una y otra se jugaban fechas del Clausura.

Ahora el reloj lo manda el calendario: si queda algún partido de esta semana o
anterior, sólo se sincroniza; la semana avanza cuando la fecha terminó.

⚠️ **Esto cambia el balance y hay que saberlo.** Medido sobre una temporada
completa, mediana de 5 corridas:

| | antes | ahora |
|---|---|---|
| partidos | 51 | 53 |
| **semanas** | **52** | **49** |
| Δ presupuesto | −12,6M | −15,0M |
| puntos | 67 | 67 |
| **física (mediana)** | **100** | **93** |

Son 3 semanas menos de vida de club por temporada. La caída de física es el
efecto buscado: **jugar liga y copa la misma semana ahora cansa**, en vez de
regalar una semana de recuperación por cada partido extra.

### Los playoffs se programan en su hueco

`arBuildTournament` devuelve `playoffWeeks` (4 semanas, una por ronda) y queda
en `G.arPhases[fase].playoffWeeks`. `arPlayoffWeek(fase,idx)` las lee, y
`arStartPlayoff` / `arAdvancePlayoff` la usan en vez de `G.week+1`. El único
`Math.max` que queda es contra el pasado: no se puede programar un partido en
una semana que ya pasó.

⚠️ **El hueco son 4 semanas, no 3**: los playoffs son Octavos, Cuartos,
Semifinal y Final, una por semana (`PLAYOFF_RONDAS`). Con 3, la final caería sí
o sí sobre la primera fecha del Clausura. Verificado: las 4 llaves caen dentro
de 20/21/22/23 y el Clausura arranca limpio en la 24.

### Cuántos descienden depende de la liga

Era `nClubs>=26?2:1`: en la Liga ARG daba 2 (bien), pero en LaLiga, la Premier
o la Serie A daba **1 solo** cuando en la realidad bajan 3 — terminar 18º de 20
no tenía ninguna consecuencia. Ahora sale de `DESCENSOS` / `cuposDescenso()`:
España, Premier, Italia y Turquía 3; Brasil 4; Alemania, Francia y el resto 2;
Liga MX 1; **MLS 0** (no hay descenso).

⚠️ Ojo con `||` acá también: la MLS es **0**, así que `cuposDescenso` usa
`d!==undefined`. Y los **tres** lugares que decidían descenso —`checkFired`, la
franja roja de la tabla y `archiveSeason`— usan ahora la misma función: antes la
tabla podía pintar de rojo un descenso distinto del que se aplicaba.

### Lo que ya estaba hecho y no hacía falta tocar

- **Las ligas largas ya son round-robin de 38 fechas.** Verificado: España,
  Premier, Brasil y Colombia arman 380 partidos en 38 fechas, semanas 4-41, sin
  zonas ni playoffs (`buildCalOtra`). No hizo falta un `euBuildTournament`.
- **El nombre de la competencia ya es el real** (LaLiga, Premier League,
  Brasileirão, Liga BetPlay) vía `LIGA_NOMBRE`. Llamarlas "Primera División"
  sería un retroceso.

### Lo que NO se hizo, y por qué

Pasar **Colombia y México al formato de zonas + Apertura/Clausura** no es
viable tal como está: `arBuildZones` es específicamente argentino — necesita 30
clubes para partir en dos zonas de 15 y reparte `AR_CLASICOS`, que son las 10
parejas de clásicos **argentinos**. Colombia tiene 20 clubes en el juego y
México 18, y ninguno tiene tabla de clásicos. Se podría hacer, pero es un
motor nuevo por país, no un parámetro.

## Fase 16: jerarquía, préstamos realistas y paneles unificados

### El jugador puede decirte que no

`jugadorTeAtiende(p)` + `jerarquiaBloquea(p)`: una figura (`rat>=83`) no se muda
a un club con menos de **75 de reputación**, por más plata que pongas. El que
decide es el JUGADOR, así que el portero está en las **cuatro** vías —
`openNeg`, `payClause`, `openSwap` y `negLoanOffer`.

⚠️ **La ficha del jugador tiene botones directos de Cláusula y Canje que NO
pasan por `openNeg`**: sin blindar las cuatro, el filtro se esquivaba entrando
por la cláusula.

Medido sobre el mercado real (17.000 jugadores): con Boca (rep 78) y el Real
Madrid (rep 90) **no bloquea a nadie**; con el Girona (rep 64) bloquea los
**539 cracks (3,2% del mercado)** y le deja 1.135 jugadores de 78+ para
trabajar. O sea: muerde sólo a quien tiene que morder.

⚠️ Mira `p.rat` REAL, no `ratEst`. Eso significa que un rechazo te revela que el
tipo es de primer nivel: es una filtración mínima de la niebla de guerra, y es
la correcta — en la cancha te enterás de que un crack es un crack justamente
porque te dice que no.

### A una figura no te la prestan: la edad manda sobre el valor

El escalado por rating ya existía (97/80/50/20% de rechazo). Faltaba lo que más
pesa en un préstamo real: la **edad**. Ahora está en `loanRefusal(p)`, que
además devuelve los motivos y los muestra en el modal.

⚠️ **Primer intento mal, y el número lo delató.** Dejando el corte por valor
(`rat>=87||val>=20`) como estaba, un pibe de 22 con 80 de media y 25M de valor
quedaba "intocable", y medido daba el absurdo de que **el joven se prestaba
menos que el veterano: 58% de rechazo contra 54%**. El valor alto de un juvenil
es proyección, no jerarquía — a esos justamente se los cede. El corte por valor
ahora sólo aplica al que **no** es joven.

Medido después del arreglo, sobre la banda `rat` 76-82:

| | rechazo medio |
|---|---|
| joven (≤23) | **15%** |
| veterano (≥31) | **54%** |

Y la figura (`rat>=87`, o `val>=20` si no es joven) es **rechazo duro**: no se
abre el modal, va un mensaje del agente ("No ceden a sus figuras a préstamo,
solo venta directa"). Antes era 97%, o sea que una de cada 33 se colaba.

### Las compras instantáneas YA no existían

`payClause` → `confirmClause` → **`openPlayerTerms`** → `firmaProgramar`, y
`openSwap` → `confirmSwap` → `openPlayerTerms` → `negQueueClub`. Las dos vías ya
pasaban por términos personales y por el embudo de firmas, con el comentario en
el código: *"La cláusula saltea AL CLUB, no al jugador: primero tiene que firmar
él"*. No hizo falta cambiar nada; la regresión ahora lo **blinda** verificando
que `G.squad` no crezca al pagar una cláusula.

### `.mpanel`: unificación sin blur anidado

El mismo bloque (fondo translúcido + borde luminoso) estaba escrito a mano con
estilos inline en **18 lugares**. Ahora es una clase, con `.mpanel-t` y
`.mpanel-row` para el título y las filas.

⚠️ **NO lleva `backdrop-filter`, y usar `.card` adentro de un modal habría sido
un error**: `.card` y `.modal` llevan vidrio real los dos, así que anidarlos
apila blur — exactamente lo que prohíbe la regla medida de este proyecto ("el
vidrio va en los CONTENEDORES, no en las filas"). Translucidez + borde + sombra
da el mismo lenguaje visual y es gratis. La regresión falla si a `.mpanel` le
aparece un `backdrop-filter`.

## Fase 17: al clásico no le compran, y la cláusula deja enemigos

### El clásico es tabú absoluto

`CLASICOS_MUNDO` (47 parejas: Superclásico, Madrid–Barsa, Inter–Milan, Peñarol–
Nacional, Galatasaray–Fenerbahçe…) + `esClasico(a,b)`, que mira **también**
`AR_CLASICOS`. Esa tabla NO se toca porque además parte las zonas en
`arBuildZones`; los clásicos del resto del mundo van en la tabla nueva.

El bloqueo vive en `jerarquiaBloquea`, o sea en las **cuatro** vías (negociar,
cláusula, canje, préstamo). Medido: bloquea **28 jugadores, el 0,2% del
mercado** — cuesta nada y se nota mucho.

### El "rival directo" se cobra, no se bloquea

El pedido era bloquear también al rival directo. **No se bloquea a propósito**:
entre dos grandes de la misma liga los pases existen y son caros (Boca le compró
a Racing, River a San Lorenzo). Bloquearlos dejaría a los cinco grandes
argentinos sin poder comprarse entre sí, que es más restrictivo que la realidad.
Lo que sí pasa es que te lo cobran: `RIVAL_RECARGO=1.45`.

⚠️ **Un umbral ABSOLUTO de nivel no sirve, y el número lo dijo.** Se probó con
`|nivel−nivel|<=3 && nivel>=70` y medido **no encarecía a nadie**: los niveles
de una liga están comprimidos (la argentina va de 60 a 75), así que el único que
calificaba para Boca era River — que ya está bloqueado por clásico. Lo que
define a un rival directo es la posición **relativa**: `_topLiga()` toma los 6
de mayor nivel de tu liga y son rivales entre sí. Con eso entran Racing e
Independiente, y el precio pasa de **×1,19 a ×1,76** del valor de mercado.

`_topLiga` cachea por liga: si no, recalcularía `nivelClub` de 30 clubes en cada
`_negDemand`.

### Pagar una cláusula deja al club enemistado

`G.angryClubs` + `enojarClub` / `clubHostil`. Robarle un jugador **de tu misma
liga** por la cláusula te deja el club en contra: piden `HOSTIL_RECARGO=3.0`
(medido: la demanda pasa de 5 a 13,7 — **2,88×**, la varianza sale del random de
`_negDemand`) y el agente te avisa antes de que pierdas el tiempo. A un club de
otra liga no le importa tanto: la marca sólo se aplica si `esLigaLocal(p.lg)`.

Retro-compatible **sin migrar el save**: `clubesEnojados()` lee `G.angryClubs||[]`,
y en un guardado viejo eso es exactamente "todavía no le rompiste la relación a
nadie". Verificado borrando el campo del JSON: carga y `_negDemand` no explota.

### La contraoferta hablaba de vender aunque fuera un préstamo

`openNegSell` decía **"💸 Negociar venta"** y "Valor TM" SIEMPRE, aunque la
oferta entrante fuera un préstamo: regateabas un cargo de cesión con una
interfaz que te hablaba de vender. Peor: las condiciones que el club ya había
puesto sobre la mesa (opción de compra, obligación, canje, % de futura venta,
pago en cuotas) **desaparecían de la vista** justo cuando ibas a decidir.

⚠️ **La LÓGICA ya estaba bien.** `accOffAt` mira `o.type` y cede en vez de
vender —el jugador va a `G.loaned`, vuelve en 26 semanas, la obligación se gana
jugando—. Lo único roto era lo que veías. `ofertaCtx(o)` centraliza los rótulos
(título, campo, verbo, referencia) y el modal ahora lista las condiciones
vigentes aclarando que sólo estás regateando el cargo.

## Fase 18: el mercado de la IA

Estaba en **1-3 fichajes cada 3 semanas**: medido, **40 transferencias por
temporada** sobre un mercado de 17.000 jugadores (el 0,23%), todas del mismo
tipo —compra a secas—, sin un solo préstamo, cláusula ni libre.

### La jerarquía salía de dos listas escritas a mano, y estaban rotas

`bigClubs` / `midClubs` tenían 21 nombres a mano de los que **4 ni existían en
la base** ('Inter de Porto Alegre', 'Universidad de Chile', "Newell's Old
Boys", 'Talleres'), y los 17 restantes eran **todos sudamericanos**: dirigiendo
en Europa la jerarquía no aplicaba a nadie, y por eso el AC Milan fichaba a un
jugador de 2,8M sin despeinarse. Ahora el nivel sale de `clubRank()` —el
sistema de prestigio real del proyecto, que cubre los 612 clubes— vía
`aiTier()`: 1 grande (≥80), 2 medio (≥68), 3 chico.

Medido en una temporada: el club **grande** ficha una media de **81**, el
**chico** de **69**.

### Cuatro mecanismos, no uno

`aiCompra` (el grande va por la estrella o el pibe de potencial ≥84; el chico
por la ganga ≤74 y ≤6M), `aiPrestamo` (sub-21 de club grande a club chico, con
`pickBuyer(rat,-1)` que ya existía para eso), `aiClausula` (el grande le paga
la cláusula al de abajo) y `aiLibre` (veterano ≥33 a coste cero).

Medido en una temporada: **117 transferencias** (antes 40) repartidas en compra
38% · libre 39% · préstamo 22% · **cláusula 2%**. La cláusula es rara a
propósito: un bombazo no pasa todas las semanas.

⚠️ **La cláusula no aparecía en las noticias y NO era la lógica.** Aislada,
funciona el 61% de las veces; lo que pasaba es que sus titulares se caían por
el tope de noticias. Antes de tocar una probabilidad, contá la operación, no el
titular.

⚠️ **El primer umbral de la cláusula daba 0 candidatos.** Con `rat>=76 && tier
3` medido sobre una muestra de 260 había **cero**: un jugador de 76+ casi nunca
milita en un club de nivel <68. Aflojado a `rat>=74 && nivel<72`.

### El mercado era casi todo internacional

`pickBuyer` elige por NIVEL sin mirar el país, y como hay 24 ligas el comprador
casi nunca era compatriota: medido, **el 89% de los pases cruzaba de liga**.
`_aiComprador(rat,lgPref,dir)` intenta primero en la liga del jugador
(`AI_DOMESTICO=0.62`) y cae a `pickBuyer` si no hay nadie del nivel adecuado.
Medido: los pases dentro del mismo país pasan de **11% a 37%**.

⚠️ **`ligaDeClub()` recorre los 17.000 del mercado en CADA llamada.** Usarla
para filtrar los 612 clubes por liga serían 10 millones de operaciones por
fichaje. Por eso está `_ligaMap()`, cacheado por temporada igual que `aiClubs`.

### Dos detalles que sólo se ven mirando los titulares

- **El mismo jugador fichaba dos veces en la misma corrida** (Sven Ulreich
  apareció firmando en West Brom y en Stade Brestois). La muestra se arma una
  vez por corrida, así que se marca al que ya se movió (`p._aiMov`) y **la marca
  se limpia al terminar**: si quedara puesta, ese jugador no volvería a
  transferirse en toda la partida.
- **Las noticias de color hablaban siempre de Argentina** ("la Liga ARG es una
  de las más competitivas de Sudamérica", "la prensa argentina debate…") aunque
  dirigieras en la Premier. Ahora salen de `ligaComp()`.

### El tope de noticias estaba partido en dos

`aiNews` cortaba a 50 pero **`_pubRumor` seguía cortando a 35**, y como los
rumores se publican seguido, aplastaban las noticias de fichaje: se veían 11 de
transferencia contra 21 de rumor y el mercado parecía muerto. Los dos comparten
`AI_NEWS_MAX=50`.

Rendimiento: `aiTransfers` cuesta **2,6-3,2 ms por corrida** y el save queda en
3,4 MB. `_aiMuestra(260)` es lo que lo mantiene barato — filtrar los 17.000 por
cada operación y por cada semana es lo que haría lenta esta función.

⚠️ La IA **no puede robarte un fichaje que estás cerrando**: `_aiMuestra`
descarta los ids que están en `G.negs`, y `firmaProgramar` ya saca al jugador
de `G.market` apenas hay acuerdo.

## Fase 19: capitanía y química del vestuario

### La cinta ya existía: es `G.roles.captain`

⚠️ **No se creó `G.captainId`.** El capitán vive en `G.roles.captain` desde que
existen los Designados, y de ahí lo leen `matchStrengths` (bonus de liderazgo) y
el dibujo del once. Un segundo campo con el mismo dato son dos fuentes de verdad
que se desincronizan.

Lo que faltaba era que lo eligiera **el DT**: `dtPicksCaptain()` ordena a los
once por `capScore` — veteranía (27+ vale 18, 24+ vale 6), años en el club (×6),
nivel (×0,55), menos 25 si pidió salir. Con DT propio, si designaste a alguien y
está en cancha, no se lo toca.

**La UI dejaba cambiar al capitán SIEMPRE**, lo que contradice la regla del
proyecto. Ahora con DT de la IA se ve quién la lleva, su edad, sus temporadas en
el club y —si hay conflicto— por qué no cayó bien, pero no se toca.

⚠️ Los pateadores de penales, tiros libres, córners y la marca personal **siguen
abiertos** aunque son decisiones de cancha igual. Es la misma inconsistencia,
pero cerrarlas es otro pedido y cambia bastante la jugabilidad.

### El plantel inicial figuraba como once fichajes nuevos

Bug preexistente que destapó la química: `seasonsAtClub` sólo se ponía **al
fichar** (en 0) y subía +1 por temporada, así que el plantel con el que arrancás
la partida quedaba entero en 0. Rompía **cinco** cosas a la vez:

- la química estructural daba **24 sobre 100** el primer día,
- "los de la casa" del vestuario (`>=3` temporadas) era un grupo vacío,
- nadie llegaba a las 2 temporadas que pide **nacionalizar**,
- el bonus de `casa` en el rendimiento era 0 para todos,
- y todos tenían la misma chance de irse (`irse` descuenta por antigüedad).

`antiguedadInicial(p)` la reparte por edad —que es lo que la correlaciona en la
realidad— y es determinista por nombre para que no cambie entre recargas. Con
eso el capitán de Boca pasa a ser Paredes con **8 temporadas** y la química
inicial de 24 a **79**.

### La química ahora sale del once, pero no lo reemplaza todo

`updateChemistry` ya movía la química por **repetir** el equipo, y eso está bien:
la química se construye jugando. Lo que faltaba es de qué está hecho ese once.

`chemEstructural(xi)` suma sociedades por nacionalidad (el primero de cada país
no suma; los que lo acompañan sí, hasta +20), antigüedad media (×5,5) y resta
3,4 por cada recién llegado y 2,5 por conflicto de capitanía.

⚠️ **No reemplaza al acumulador: le pone TECHO y PISO** (`obj+12` / `obj−18`).
Si fuera absoluto, un mercado movido te reventaría la química de un día para el
otro; y sin techo, repetir once veces un equipo de recién llegados lo
convertiría en un equipo con historia. Medido:

| once | química |
|---|---|
| mismo país + 4 temporadas | **77** |
| once países distintos + 4 temporadas | 64 |
| mismo país, mitad recién llegados | 50 |
| todos recién llegados | **17** |

### Meterte con el once tiene precio

Dos conflictos, los dos en `capitanTrasOnce()`:

- **Cinta a un pibe** (<24) habiendo referentes en cancha (29+, 2+ temporadas,
  nivel parecido): `capConflicto()` devuelve el castigo, la moral baja 2 por
  referente y la química se resiente vía `chemEstructural`.
- **Le exigiste al DT que juegue alguien** (`_forced`, que sale de `dtAskList`)
  y por eso el capitán quedó en el banco: **`dtRel` −14**, moral −6, mensaje
  furioso del técnico al celular y noticia de vestuario. Medido: 65 → 51.
  Se dispara una vez por semana (`G._capQuejaSem`), no una por render.

## Fase 20: mentoreo (el veterano que le enseña al pibe)

Tarjeta **🎓 Grupos de Mentoreo** en la pestaña Entrenamiento (`#mentorBox` →
`rMentor()`). Hasta `MENTOR_MAX=3` parejas en `G.mentoring` — objetos planos
`{mid,pid,desde}`, nada de funciones (ver la regla de `G`). Retro-compatible sin
migrar: `mentorias()` lee `G.mentoring||[]`, que en un save viejo es exactamente
"todavía no armaste ninguna".

Requisitos, validados en `mentorAdd`: **mentor** 30+ y media 75+, **pupilo** ≤22,
y los dos de la **misma línea** (`pgr`). Un jugador no puede tener dos mentores
ni un veterano dos pupilos.

- **`MENTOR_DEV=1.40`** — el pupilo desarrolla 40% más rápido.
- **`MENTOR_HERENCIA=0.02`** — 2% por semana de empezar a heredar una virtud
  élite (≥85, la misma marca que usa `virtues()`) que el mentor tenga y el
  pupilo no.
- La pareja se **pausa sola** si alguno de los dos se lesiona o se va del club
  (`mentorActiva`), y la tarjeta lo muestra en rojo con el motivo.

### La herencia no es un salto

Al heredar queda `p._mentorLegado={k,techo}` y el atributo sube **de a un punto
por semana** hasta el nivel del mentor. Un salto instantáneo de 62 a 89 sería un
regalo; así se ve venir y el veterano se lleva el crédito cuando llega.
Verificado determinista: **ATA 62 → 89 en 27 semanas**, con aviso al celular,
noticia, y el legado se borra al completarse.

### Medido con clones idénticos

⚠️ **La primera medición estaba sesgada y daba +1.** Le había dado titularidad
al pupilo y no al control, y `isXI` mueve `rf`, que multiplica el crecimiento
por `perfMul` — el efecto medido era en buena parte el de jugar, no el del
mentor. Con dos clones idénticos, ambos titulares y los mismos partidos:

| | media ganada en 52 semanas |
|---|---|
| con mentor | **16** |
| sin mentor | 13 |

**+3 puntos de media por temporada.** Y la herencia sobre 200 pupilos: 161
heredan dentro de 150 semanas, **mediana 24 semanas** (el teórico de 2%/semana
es 34; la observada baja porque los 39 que nunca heredaron quedan censurados).

⚠️ **El check de la regresión no puede confiar en el plantel de Boca**: los
checks que corren antes venden, ceden y fuerzan cupos, así que puede no quedar
un veterano y un pibe de la misma línea. Si no los hay, los fabrica — lo que se
prueba es la regla, no la suerte de esa corrida.

## Fase 21: las obras tardan (y mientras tanto molestan)

Construir dejó de ser instantáneo. `confirmBuildStad` y `buildYouthUpg` cobran
la plata **ya** pero encolan la obra en `G.activeConstructions` (objetos planos
`{id,tipo,name,sem,total,eff,desde}`, sin funciones). `weeklyObras()` corre en el
bloque semanal, descuenta una semana a cada una y al llegar a cero marca
`built:true`, aplica los efectos vía `aplicarMejora()`, saca la obra de la lista
y avisa con flash, mensaje del arquitecto y noticia.

Retro-compatible sin migrar: `obras()` lee `G.activeConstructions||[]`, que en un
save viejo es "no hay nada en construcción", y las mejoras ya construidas
conservan su `built:true`.

### El plazo sale del efecto, no de una lista a mano

`obraSemanas(u)` lo deriva de `u.eff`, así que una mejora nueva ya entra con un
plazo razonable sin tocar nada:

| obra | plazo |
|---|---|
| Pantallas HD (`inc+0.3`) | 5 semanas |
| Clínica médica (`medical`) | 8 |
| +8.000 butacas (`cap+8000`) | 10 |
| Techo retráctil (`inc+1.0`) | 11 |
| Centro de entrenamiento (`train`) | 12 |
| +25.000 butacas (`cap+25000`) | **28** |

### ⚠️ La capacidad NO se guarda y se restaura: se calcula al leer

El pedido era guardar la capacidad original y restaurarla sumada a la nueva. **No
se hizo así, y por una razón concreta**: hay CUATRO ampliaciones (`exp1`..`exp4`)
y podés tener dos en curso a la vez. Al terminar la primera, restaurar su
snapshot **pisaría lo que ya sumó la segunda**.

`G.stadium.capacity` guarda siempre la capacidad REAL y `capacidadEfectiva()`
descuenta el 15% mientras haya una ampliación en curso. No hay estado que
restaurar, así que no hay nada que se pueda desincronizar. Sólo hay que
acordarse de leerla por el accesor: la usan la asistencia y el borderó (los dos
únicos lugares donde importa) y la ficha del estadio, que muestra "45.900 (de
54.000, obra en curso)".

Verificado justamente en ese caso: con `exp2` y `exp3` en curso a la vez, al
terminar la primera la capacidad sube **sólo** los 12.000 de la que terminó y la
penalización **sigue puesta** por la que queda.

### UI

`obrasHTML(tipo)` se inyecta arriba de las mejoras disponibles en las dos vistas
(`rStad` y `rJuv`), con barra de progreso que se llena semana a semana. Sigue el
estándar de vidrio: el contenedor (`.card`) ya es vidrio real, así que cada obra
va en un `.mpanel` — translucidez + borde luminoso, **sin `backdrop-filter`**,
para no anidar blur.

## Fase 22: patrocinadores regionales

Dirigiendo al Real Madrid te ofrecían **YPF, Quilmes y el naming de LA
BOMBONERA**. Cada sponsor lleva ahora `region` (`GLOBAL` / `LATAM` / `EU`) y
`SPON_REGION` dice qué mercados te golpean la puerta según la liga.
`sponsorEnRegion(s,lg)` es el portero.

### ⚠️ Filtrar sin rellenar habría borrado ingresos, no regionalizado nada

Medido sobre la tabla vieja: de las 10 categorías, **cuatro eran 100% LATAM**
(Patrocinador Principal 4/4, Bebidas 2/2, Tecnología 2/2, App 2/2). Y las
categorías son **excluyentes** (un contrato activo por `cat`), así que un club
europeo filtrado contra esa tabla se quedaba sin cuatro categorías enteras de
ingreso, sin nada con qué reemplazarlas. Por eso entraron marcas nuevas hasta
que **ninguna de las 24 ligas tiene una categoría vacía** — es la invariante
que verifica la regresión, no una lista a ojo.

### ⚠️ El segundo agujero lo destapó el número: el club chico europeo quedaba peor

Con los EU premium solamente (Emirates 84, Spotify 80, Sky 76, Allianz 78), el
**Girona (rep 64) llegaba a 2 categorías y 7,8M por temporada** contra las **7
categorías y 15,7M de un club argentino chico (rep 62)**: las marcas LATAM
baratas piden rep 48-55 y sus equivalentes europeas arrancaban en 64. Se agregó
la gama baja europea (Betsson 56, Eurosport 52, Kappa 50, Estrella Damm 52,
Orange 48, SEAT 50, Glovo 50) y el Girona pasó a **8 categorías y 19,6M**. La
curva de acceso quedó pareja: Europa paga más en **todos** los escalones, no
sólo arriba.

| club | rep | categorías | por temporada |
|---|---|---|---|
| Boca | 78 | 9 | 32,3M |
| club ARG chico | 62 | 7 | 15,7M |
| Real Madrid | 90 | 10 | **55,4M** |
| Girona | 64 | 8 | 19,6M |

### Lo que cuesta, aislado

Corriendo el Real Madrid una temporada completa con el catálogo viejo forzado
(`SPON_REGION['España']=['GLOBAL','LATAM']`) contra el nuevo, mediana de 3:
**+379M → +421M**. O sea el cambio pesa **+42M, el 11%**.

⚠️ **Los +379M por temporada del Real Madrid ya existían** y NO los trajo esta
fase. **Causa encontrada y arreglada en la Fase 23**: era el borderó, que salía
del valor del plantel en vez de la capacidad del estadio. Ver abajo.

⚠️ **`winBonus` amplifica el ingreso ×3,5 por victoria.** Los 0,33/sem extra
del Madrid son 16M teóricos en 49 semanas, pero el delta medido es 42M: la
diferencia son los bonos por partido ganado, que salen de `income*3.5`. Subir
el `income` de un sponsor pega **mucho** más fuerte de lo que dice la ficha.

### Tres cosas más que había que arreglar para que esto sirviera

- **El naming era `'Naming Bombonera'` escrito a mano** y se lo ofrecían a
  cualquiera. Ahora los sponsors con `dyn:'stad'` pasan por `sponName(s)`, que
  lo arma con `G.stadium.name`: "Naming Santiago Bernabéu", "Allianz Santiago
  Bernabéu".
- **El filtro también va en `signSponsor`**, no sólo en la lista: si no,
  `signSponsor('sp5')` firmaba YPF dirigiendo en la Premier. Misma regla que
  las cuatro vías de la Fase 16.
- **Los contratos activos NO se filtran.** `G.sponsors` guarda una COPIA, así
  que un save viejo puede tener Quilmes firmado en el Madrid: ese contrato se
  sigue cobrando hasta que vence. Filtrarlo le borraría al jugador un ingreso
  que ya pactó. Un sponsor sin `region` (save o tabla vieja) se trata como
  LATAM, que es lo que era el juego entero antes de esto.

### Y de paso, 23 capas de blur

Las filas de la pestaña eran **23 `.card` con `backdrop-filter` real**, contra
la regla medida del proyecto ("el vidrio va en los CONTENEDORES, no en las
filas"). Pasaron a `.mpanel`: misma translucidez + borde luminoso, sin blur. La
regresión falla si vuelve a aparecer una `.card` ahí.

⚠️ **MLS y Arabia van con el paquete `EU`, no con `LATAM`.** No tienen marcas
propias en la base, y dejarlas sólo con `GLOBAL` les daba una única opción por
categoría. Emirates es del Golfo y Spotify/Santander/Heineken operan en Estados
Unidos, así que se les abre el mismo mercado premium que a Europa.

## Fase 23: estadios reales — y el borderó que salía del plantel

`STADIUMS_DB` (136 entradas) mapea club → `{name, capacity}` con datos reales, y
`resolverEstadio(name, lg, squad)` lo resuelve en `initGame`. Antes de esto,
**todos los clubes menos los 5 grandes argentinos** jugaban en "Estadio de
&lt;primera palabra&gt;" con capacidad sacada del valor del plantel.

### El bug caro no era el nombre: era el ingreso

`G.stadium.income` es la base de la recaudación por partido (el bloque
`_homeGame` de `applyMatchResult`), y salía de `0.35 + val*0.022` — **lineal en
el valor del plantel**, que en Europa es 10-20 veces el argentino. Medido:

| | borderó por partido | temporada completa (mediana de 3) |
|---|---|---|
| Real Madrid **antes** | **29,7M** | **+282,7M** |
| Real Madrid **ahora** | 3,5M | **+21,4M** |
| Man City antes | 30,3M | — |
| Man City ahora | 2,4M | — |
| Boca (sin cambios) | 1,8M | −14,1M |

Una cancha de 53.400 no recauda 17 veces una de 54.000 por tener mejores
jugadores adentro. Ahora `stadIncomeDe(cap) = 0.3 + cap/25000`, anclado a los
números del pedido (Bernabéu 81.044 → 3,5 · Emirates 60.704 → 2,7).

⚠️ **Boca queda intacto en −14,1M**, que es la línea base documentada en la
Fase 15 (−15,0M): el balance con el que está tuneado el juego no se movió. Los
5 grandes argentinos conservan su `income` escrito a mano en el diccionario.

### Los otros dos bugs que tapaba el nombre genérico

- **`name.split(' ')[0]`** daba **"Estadio de Real"** para el Real Madrid *y*
  la Real Sociedad, y **"Estadio de Man"** para los dos de Manchester.
- **El tope de 48.000 saturaba**: **60 clubes clavados ahí**, o sea el
  Villarreal con la misma cancha que el Bernabéu. Es exactamente el mismo bug
  que ya había tenido la reputación con su tope de 76. El fallback nuevo es
  exponencial y no satura.

### El fallback sale del NIVEL, no del valor

`stadCapDeOvr(ovr)` toma la media de los 11 mejores y usa los dos anclajes del
pedido —OVR 65 → 12.000 y OVR 82 → 45.000, o sea ×1,081 por punto— así que se
extiende sola hacia los dos lados:

| OVR | 58 | 62 | 65 | 70 | 75 | 82 | 88 |
|---|---|---|---|---|---|---|---|
| capacidad | 7.000 | 9.500 | **12.000** | 17.500 | 26.000 | **45.000** | 71.500 |

Se resuelve en `initGame` y no en `buildAllTeams` porque necesita `G.squad`, que
recién existe una vez armado el literal de `G`.

### ⚠️ Las claves son las de la base, no las de memoria

Una clave mal escrita **no dispara nunca** y el club se cae al fallback sin que
nada avise. Escribiendo el diccionario de memoria se coló `'Vélez'`, que en la
base es `'Vélez Sarsfield'`. La regresión ahora verifica que **toda** clave de
`STADIUMS_DB` exista como club en `players-db.js`.

⚠️ **Hay nombres repetidos entre ligas** ('Racing Club' en Argentina y Uruguay,
'Nacional' en Uruguay y Colombia) — el mismo problema que ya documenta
`buildAllTeams`. Esas entradas van con prefijo `Liga|Nombre` y `stadiumDe()`
prueba primero la calificada.

Los estadios **compartidos sí son correctos** y no hay que "arreglarlos": San
Siro (Inter/Milan), Olimpico (Roma/Lazio), Maracanã (Flamengo/Fluminense),
Atanasio Girardot (Nacional/Medellín), El Campín (Millonarios/Santa Fe), King
Abdullah (Al-Ittihad/Al-Ahli) y "Diego Armando Maradona", que es el nombre real
de la cancha del Napoli **y** de la de Argentinos Juniors.

Cobertura: 11-12 clubes de cada liga top europea, 15/20 en Brasil, 20/30 en la
Liga ARG. Chile, Uruguay y Colombia quedan flojos (2-7) y ahí manda el fallback.

⚠️ `TEAMS[].stadName/stadCap/stadInc` ya **no los lee nadie** — `initGame`
resuelve el estadio por `resolverEstadio`. Se mantienen coherentes por si algo
los vuelve a leer, pero la fuente de verdad es el diccionario.

## Fase 24: los patrocinios se negocian, no se compran en una góndola

La pestaña era un supermercado: veías las 40 marcas y firmabas la más cara que
te permitiera la reputación. Ahora las marcas **te buscan**: `weeklySponsors()`
corre en el bloque semanal y, si tenés una categoría libre y les servís por
reputación, aparece una oferta en `G.sponsorOffers` con **tres** números —
`upfront` (prima a la firma, entra a la caja al instante), `weekly` y `bonus`
por salir campeón. Llega un mensaje del Gerente de Marketing al celular.

Retro-compatible sin migrar: `ofertasSponsor()` lee `G.sponsorOffers||[]`, y
`G.sponsors` **no se toca** — los contratos que ya tenías se siguen cobrando.
El contrato que firma `spnFirmar` entra con la MISMA forma de siempre
(`income`/`winBonus`/`obj`), así que el balance semanal, la vitrina y los saves
viejos no se enteran de nada.

⚠️ El estado del modal vive en **`_SPN`, fuera de `G`**, igual que `_PT` y
`_DIL_FX`: es de la pantalla, no de la partida. Verificado: 0 funciones en `G`.

### Sin góndola, ¿el club se muere de hambre? Medido: no

Es el riesgo real del cambio —el mismo de la Fase 22, filtrar sin rellenar— así
que se midió una temporada entera:

| | categorías cubiertas | primas | por semana |
|---|---|---|---|
| firmando todo lo que llega | 9 de 10 | 4,7M | 0,44M |
| **negociando al límite** | 9 de 10 | **6,7M** | **0,65M** |

Contra los 0,66M/semana que daba la góndola eligiendo lo mejor de cada
categoría. O sea: **negociar bien te devuelve exactamente lo que perdiste al
sacar la góndola**, y aceptar sin regatear cuesta un 33% del semanal. Ese es el
juego.

### ⚠️ El techo saturaba, y el número lo delató (tercera vez en este proyecto)

Lo que la marca banca sale del contrato escalado por **cuánto la superás en
reputación**: si estás justo en el mínimo que pide, no tenés nada para apretar.
El primer coeficiente (0,025 por punto, tope 1,35) **saturaba**: contra una
marca de `reqRep` 48, un club de rep 70 ya estaba 22 puntos arriba y quedaba
capado — medido, **+25% con rep 60 y +35% desde rep 70 para arriba**, o sea que
la reputación dejaba de discriminar justo en el rango donde se juega el juego.

Es el mismo bug que ya habían tenido la **reputación** (tope 76) y la
**capacidad del estadio** (tope 48.000). Con 0,012 y tope 1,45 se usa la escala
entera:

| marca | rep 55 | rep 65 | rep 78 | rep 90 |
|---|---|---|---|---|
| chica (`reqRep` 48) | +8% | +20% | +36% | +45% |
| media (65) | 0% | 0% | +16% | +30% |
| premium (84) | 0% | 0% | 0% | +7% |

Contra una marca premium a la que **apenas** calificás no tenés margen, que es
exactamente lo que se buscaba.

### Pasarse tiene precio, y hay un aviso

`spnEnviar()` compara el pedido contra `spnTecho(o)`. Si entra, firman en el
acto. Si no, **primero avisan** ("bajá el pedido o cerramos la carpeta") y al
segundo abuso **se levantan de la mesa y la oferta desaparece** — el mismo
patrón de los dos intentos que ya usa `clausulaResolver`. Los sliders llegan
hasta ×2,2 a propósito: si no te dejaran pasarte, no habría riesgo. El gerente
te da una pista del margen ("ve margen" / "estamos al límite" / "ojo que se
levantan") **sin revelar el número**.

Las ofertas **vencen a las 6 semanas** (`SPN_VENCE`) y el buzón topea en 4.

### ⚠️ Un check de la regresión verificaba "llegó un mensaje" por el LARGO del array

`addPhoneMsg` **topea en 80**: a partir de ahí cada `unshift` va seguido de un
`pop`, así que `G.phoneMsgs.length` **deja de crecer**. El check de mentoreo
comprobaba la herencia con `phoneMsgs.length > msgs0` y empezó a dar falso
negativo apenas otro check llenó el buzón antes — lo destapó justamente el de
ofertas de patrocinio, que manda ~50 mensajes. Ahora compara el **id del
mensaje más nuevo**, que sí cambia siempre. Si escribís un check que verifica
una notificación, no uses el largo.

## Fase 25: auditoría de los 5 pedidos de "reescribir la IA del 2D"

Se pidió reescribir `fmAI` (905 líneas) entero con máquina de estados, gravedad
zonal, raycasting de pases, tiro racional y física desacoplada. **Cuatro de los
cinco ya estaban**, medidos sobre 3 partidos y 670 muestras:

| pedido | estado medido |
|---|---|
| **Gravedad zonal / tethering** | ✅ ya está: el DFI pasa **0%** del tiempo en el campo derecho. `homeX`/`homeY` salen de la posición en el dibujo (`p.hx`/`p.hy`) + `gBase` + `blockLen` |
| **Raycasting en el pase** | ✅ ya está, y es **más fuerte** que un raycast: proyecta cada rival sobre la recta pasador→receptor y compara **tiempo de pelota contra tiempo de defensor**. El score de pase ya premia progresión (`fwdScore`), desmarque (`near`) y respeta la línea de offside |
| **Tiro racional** | ✅ ya está: `canShoot` escala la distancia con el `TIR` del rematador (`_pegada`) y el remate lejano exige TIR ≥74 **y** ángulo central (`\|b.y−mid\|<VH·0.34`) |
| **Física desacoplada** | ✅ ya está: la pelota está **sin nadie a menos de 26px el 70% del tiempo**. No está pegada al pie |
| **Fases de juego** | ❌ **roto de verdad** — ver abajo |

⚠️ **No hay campos de estado por jugador** (`estado`/`state`/`mode`): la IA es
una cascada de condiciones, no una máquina de estados explícita. Funciona, pero
si algún día se reescribe, ese es el cambio estructural.

### El único pedido que faltaba, y el tope duro NO lo arregla

Medido sobre 3 partidos: el equipo termina **más ancho DEFENDIENDO (1039px) que
atacando (923px)**, al revés del fútbol real. El multiplicador ya existe
(`spread` escala ×1,1 con pelota y ×0,8 sin) pero se lo comen los overrides que
vienen después —todos hacia la pelota, los de arriba al área—.

Se probó el **tope duro** al final de `homeY` (piso de amplitud atacando, techo
defendiendo), que es lo que la nota de la mentalidad dejó escrito como "la única
salida medible". Ablación a 5 partidos por escenario, 445 minutos por lado:

| | apagado | encendido (0.30 / 0.36) |
|---|---|---|
| ancho con pelota | 962 | 879 |
| ancho sin pelota | 1003 | 952 |
| **delta buscado** | **−41** | **−73 (PEOR)** |
| pases | 672 | **584** (−13%) |
| remates | 17,8 | **14,0** (−21%) |
| córners | 1,8 | 3,2 |
| faltas | 28,1 | 33,6 |

Con el techo apretado (0.26) fue peor todavía: **los remates se partieron al
medio, de 108 a 56 crudos**. **REVERTIDO.**

⚠️ Y la métrica es **ruidosa entre corridas**: el mismo tipo de código dio
delta **+26, −19 y −73** en tres corridas. Es la misma trampa que ya está
documentada para la posición del bloque (48 partidos por táctica → 51% de
aciertos, azar puro). No sirve para decidir con pocas corridas.

**Por qué falla y qué habría que hacer.** El ancho no lo manda el objetivo
lateral: lo mandan dónde está la pelota y los overrides de ataque al área.
Clampear `homeY` al final pelea contra esos y sólo empeora el posicionamiento
—de ahí que caigan pases y remates—. El arreglo estructural sería que la FASE
cambie la **base del dibujo** (`p.hy`), o sea dos formaciones por equipo que se
intercambian al perder/recuperar la pelota, en vez de corregir el objetivo
final. Eso es un motor nuevo, no un parámetro.

Es el **quinto** intento fallido de comprar comportamiento acá con una
constante. El patrón ya está claro: en este motor la geometría manda sobre los
números.

## Fase 26: los 4 "bugs críticos" del 11v11, medidos uno por uno

Se reportaron cuatro: pelota fantasma/NaN, enjambre, faltas constantes y offside
roto. Medido sobre **5 partidos y 450 minutos**:

| reportado | medido | veredicto |
|---|---|---|
| pelota desaparece / NaN | **0 NaN y 0 ticks fuera de la cancha** en 1.951 muestras | no se reproduce |
| enjambre / se amontonan | **167px** al compañero más cercano (~200 es el reparto ideal); mediana de **0** compañeros a menos de 70px de la pelota | no se reproduce |
| faltas constantes | 25,4 por 90 contra 20-24 reales | apenas alto — **pero ver abajo** |
| offside roto | 3,2 por 90 contra 4-5 reales | se cobra **de menos**, no de más |

### El offside ya estaba exactamente como pedía la especificación

Se evalúa **sólo en el frame del pase** (dentro de `fmTeamPass`), **sólo sobre
el receptor previsto** (`squad[bestI]`) y contra el **2º defensor más atrasado
sin contar al arquero** (`oDefXs` filtra `!o.isGK`). No hay chequeo por frame ni
sobre atacantes que no participan. Endurecerlo lo habría empeorado: ya está por
debajo del rango real.

### Lo único que se agregó: la red de seguridad de la pelota

`fmBallGuard(f)` corre como **última línea de la física**, después de `fmBall()`
(que ya resolvió lateral, córner y saque de arco):

- **NaN** en `x/y/vx/vy/air` → al centro con velocidad 0. Un NaN envenena todo
  lo que lo lee (distancias, colisiones, dibujo) y el partido no vuelve.
- **Fuera de los límites con 40px de margen** → se la mete adentro y se le baja
  la velocidad al 20%. ⚠️ **NO al centro**: mover la pelota media cancha se
  vería peor que el bug.
- Pelota sana → no la toca.

⚠️ **Es un SEGURO, no el arreglo de algo observado**: 0 activaciones en 450
minutos. Verificado determinista en la regresión inyectando los tres casos.

### ⚠️ El cooldown de faltas se probó y se REVIRTIÓ por no poder medirlo

`fmAI` no tiene ningún cooldown: **cada** defensor cerca del portador tira el
dado en **cada** tick. Se implementó uno (marca en `fmFoul`, chequeo en `fmAI`)
y al medirlo el instrumento se contradijo:

| corrida (mismo código, baseline) | faltas por 90 |
|---|---|
| 1 | **25,4** |
| 2 | **3,6** |
| 3 | **4,5** |

**Un factor 7 sobre el mismo código.** Y las ablaciones daban que un cooldown de
faltas **duplicaba los pases** (257 → 521), que es causalmente posible (menos
pitazos = más juego corrido) pero no verificable con un instrumento así.

La causa del ruido está identificada: al terminar el partido **`FM` se reinicia**
y la muestra siguiente trae los contadores en cero, así que el resultado depende
de en qué momento del ciclo cayó el último `setInterval`. Congelar en el minuto
más alto visto no alcanzó.

**Revertido.** La regla del proyecto es explícita: si no se puede verificar, se
dice — no se shippea. Si se retoma, primero hay que arreglar el arnés
(muestrear con un hook dentro del motor en vez de por `setInterval` desde
afuera), y recién ahí tocar el balance.

⚠️ **NO se tocó la hitbox del quite**, que era parte del pedido: la geometría
del robo está calibrada (`winProb` con `DEF` contra `REG`) y en este motor tocar
constantes de geometría salió mal cinco veces documentadas.

### Nombres de campos del motor, para no volver a perder tiempo

| dato | campo |
|---|---|
| minuto del partido | **`f.minute`** (no `f.min`) |
| marcador | **`f.sc`** (array `[my, opp]`) |
| estadísticas | **`f.stat`** (no `f.stats`), con `shots/sot/pass/corner/foul/off` |

## Fase 27: pruebas de inferiores (la camada anual)

`weeklyIntake()` corre en el bloque semanal y en la **semana 30**
(`INTAKE_SEMANA`) genera una camada de 3-5 pibes en `G.youthIntake` — objetos
planos, 0 funciones en `G`, sobreviven al guardado. Llega un mensaje del
Coordinador de Inferiores y se abre el modal (`rIntake`), donde cada chico se
firma o se descarta. Los que no firman **no vuelven**.

⚠️ **La marca de "ya pasó" es la TEMPORADA (`G._intakeSeason`), no un
booleano**: con un booleano las pruebas habrían pasado una sola vez en toda la
carrera. Verificado: dispara, la segunda llamada de la misma temporada no
re-genera, y la temporada siguiente sí.

| | |
|---|---|
| camada | 3-5 jugadores |
| edad | 15-16 |
| media | 45-55 |
| techo de potencial | `60 + nivel*6` → **66 / 72 / 78 / 84 / 90** por nivel de academia |

### ⚠️ El rango de potencial NO se centra en el real

Es la misma lección que la niebla de guerra del mercado: si el rango fuera
`pot±m`, el punto medio **es** el número que estás tratando de adivinar y la
decisión deja de ser una apuesta. El ojeador tiene su propia estimación
(`potEst`), corrida hasta ±`err` y **estable por jugador** (guardada en el
objeto, no recalculada en cada render). Medido sobre ~700 pibes: el real cae
dentro del rango el **100%** de las veces y el punto medio lo clava sólo el
**14%**.

### ⚠️ Los nombres salen de la BASE, no de una lista a mano

La cantera del Real Madrid producía "Thiago González" y "Santiago Romero"
porque `promOne` tenía 6 nombres y 6 apellidos argentinos escritos a mano.
`_youthNames(lg)` arma el pool con los jugadores **reales** de la liga que
dirigís (filtrando por `natsLocales()`), cacheado por liga porque recorre los
17.000 de `PLAYERS_DB`. Medido:

| liga | camada |
|---|---|
| Liga ARG | Valentín Barrios · Mateo Fenoglio |
| España | Àlex Bigas · Xavi Tárrega |
| Italia | Nicola Adorante · Giorgio Trombini |
| Premier | Jake Brewster · Dylan Swanson |

Si una liga tiene menos de 25 locales en la base, cae a la lista argentina.

### ⚠️ El canterano del Real Madrid ocupaba cupo de extracomunitario

`promOne` metía al juvenil con **`'ARG'` y `'Liga ARG'` fijos**. Medido: en el
Real Madrid el pibe subía con `nat:ARG`, `lg:'Liga ARG'` y **`pIsForeign` daba
true** — el cupo pasaba de **4 a 5 con un tope de 3**. Un canterano es local por
definición. Ahora sale de `natLocalPrincipal()` y `ligaMia()`, igual que
nacionalizar. Es el mismo bug que el `'ARG'` fijo de la Fase 14 y el naming de
la Bombonera de la Fase 22: **tercera vez que aparece un valor argentino
escrito a mano en un camino que corre en las 24 ligas.**

## ⚠️ Arrancar una partida NO puede heredar la liga de la anterior

Espejo del bug de "dirigir afuera" que ya estaba documentado — aquel cubría
Real Madrid **después** de Boca, pero no la vuelta.

El wizard fija `_LIGA_ELEGIDA` en su paso 3 (`setLigaSel`), pero entrar directo
por `startGame('boca')` **no la tocaba**: quedaba la de la partida anterior.
Medido: elegir Man City por el wizard y después arrancar Boca daba **Boca
Juniors jugando la Premier, con la primera fecha contra Coventry** y la
nacionalidad local en `ING`.

Arreglado en `startGame`, que ahora fija la global desde `TEAMS[teamId].liga`
antes de llamar a `initGame`. La regresión lo blinda ensuciando la global a
propósito y verificando que Boca vuelva a la Liga ARG sin rivales ingleses en
el calendario.

## Fase 28: masa societaria — el cobro que ya existía, con nombre

### ⚠️ El pedido, tal cual, cobraba las cuotas DOS VECES

"Cada 4 semanas sumá a `G.budget` el resultado de `(G.members * G.memberFee)`"
habría **duplicado un ingreso que ya estaba**: el balance mensual cobra las
cuotas desde siempre, escondidas adentro del rubro *"TV y socios"* con un
divisor mágico —`socios/42.000`— que nadie podía leer como una cuota. Y la
restricción del pedido ("que el cobro no se pise con los sponsors") apuntaba al
lugar equivocado: los sponsors cobran aparte y no chocan con nada; **el choque
real era con el socio**.

Tampoco se creó `G.members`: los socios ya viven en `G.socios` desde que existe
`sociosBase()`, y un segundo campo con el mismo dato son dos fuentes de verdad
que se desincronizan (la misma lección que `G.roles.captain` en la Fase 19).

Lo que se hizo es al revés: se le puso **nombre** al número que ya se cobraba.
`ingresoSocios()` = `socios × cuotaSocio() × humor`, que es **la misma plata**:

```
viejo:  socios*(0,28 + humor*0,0028)/42.000  = socios*(6,667e-6 + 6,667e-8*humor)
nuevo:  socios*10,3*(0,65 + humor*0,0065)/1e6 = socios*(6,695e-6 + 6,695e-8*humor)
```

Barrido de 8 tamaños de club × 21 niveles de humor: **peor desvío 0,83%**.

⚠️ **Tres decimales, no dos.** Con `Math.round(...*100)/100`, un club de 15.000
socios con la gente podrida daba 0,11 contra 0,105 — **4,8% de desvío por
redondeo justo donde menos plata hay**. El balance mensual redondea a un decimal
igual, así que la precisión extra no agrega ruido.

El rubro `tv` quedó como **derechos de TV solos** y las cuotas van a un rubro
nuevo, `socios`, así que la pestaña de Finanzas ahora muestra las dos cosas por
separado. `G.finLast.tv` sigue siendo la suma (lo lee la tarjeta de
Estadísticas, que tiene un solo renglón).

### Los socios reaccionan, y eso sí es nuevo

| evento | efecto | dónde engancha |
|---|---|---|
| salir campeón | **+15%** | `sociosTitulos()` |
| fichar una figura (`rat>=82`) | +5% | `firmasTick` |
| 3 derrotas al hilo | −5% | `updateFans` |
| vender al capitán | −5% | `sacarDelPlantel` |

- **Un solo portero para los títulos.** Hay tres lugares que empujan a
  `G.trophies` (torneo, copa internacional, copa corta) y las ligas largas ni
  siquiera pasan por ahí: el campeonato queda en `G.history[].champion`.
  `sociosTitulos()` es un watchdog sobre el TOTAL, así que no hay que tocar cada
  lugar donde se grita campeón y no se escapa ninguno. Con `G._socTitulos ===
  undefined` (save viejo) **se ancla sin disparar**: si no, cargar una partida
  con seis títulos en la vitrina regalaba seis empujones de golpe.
- **No existía ningún contador de racha de resultados.** Los `streak` del
  archivo son locales del armado del fixture (tiradas de local/visitante) y el
  `racha` del borderó es un multiplicador, no una cuenta. `G._socDerrotas` es
  propio: dispara a las 3, 6 y 9, y se limpia con cualquier resultado que no sea
  derrota.
- **Vender al capitán es distinto de perderlo.** El evento pide `tipo==='sale'`
  **y** `det.monto>0`: una rescisión, un retiro o el fin de un préstamo no son
  rifar al referente. Verificado en la regresión con los dos casos.

⚠️ **Es un EMPUJÓN, no un escalón.** `updateFans` acerca los socios de a 8% por
partido a un objetivo que sale de la reputación, así que el +15% del título se
sostiene sólo si el título además te subió la rep. Es lo correcto: la gente se
asocia con la ilusión y se borra si el club vuelve a ser el mismo.

### Lo que cuesta, medido con ablación

Temporada completa de Boca, 3 corridas por escenario, con los cuatro `pct` en 0
contra los valores reales:

| | socios al cierre | cuotas de la temporada |
|---|---|---|
| eventos apagados | 230-242k (**mediana 241k**) | 35,3M con 1 título |
| eventos encendidos | 262-264k (**mediana 262k**) | 38,0M con 1 título |

**+8,7% de masa societaria** y, a igual cantidad de títulos, **+7,7% de cuotas**
(≈ +2,8M por temporada). El Δ presupuesto de la temporada no se puede leer
directo de esta tabla: está dominado por cuántos títulos salieron en cada
corrida (las corridas "apagado" sacaron 3/1/2 y las "encendido" 1/1/2), que es
justamente lo que mueve la rep y la TV. Si algún día hay que apretar la
economía, el lugar es `SOC_EVENTOS.titulo.pct`.

### ⚠️ Un check de la regresión no puede sacar jugadores del plantel

El check nuevo probaba "vender al capitán" con `G.squad[0]`, y eso **rompió el
de mentoreo**, que corre después: el mentoreo elige mentor con un `find` sobre
`G.squad`, así que con dos jugadores menos caía en otro —a veces lesionado— y
la herencia no arrancaba nunca. Aislado daba **12 de 12**; dentro de la
regresión, falso negativo intermitente.

La regresión corre en **una sola sesión compartida**: lo que un check toca, lo
tiene que devolver. Ahora los capitanes de prueba son clones descartables
(`regCap1`/`regCap2`), se borran al final y el check verifica que el plantel
quede del mismo largo. Es el mismo tipo de trampa que el `phoneMsgs.length` de
la Fase 24: el check falla por el vecino, no por lo que prueba.

### Y de paso, el cuarto `'Liga ARG'` escrito a mano

`firmasTick` metía a **todos** los refuerzos con `p.lg='Liga ARG'` fijo: un
fichaje del Real Madrid quedaba anotado como jugador de la liga argentina. Es la
**cuarta** vez que aparece el mismo patrón (después del `'ARG'` de nacionalizar,
el naming de la Bombonera y el `'ARG'`/`'Liga ARG'` de `promOne`). Ahora sale de
`ligaMia()`.

## Fase 29: los dilemas ahora FRENAN el club

El motor de dilemas ya existía (`DILEMAS`, `weeklyDilema`, `dilemaResolver`) y
la parte que faltaba no era el banco de escenarios sino la **interrupción**.
Medido antes de tocar nada, con un dilema abierto:

| | antes |
|---|---|
| pasar el día | ✅ pasaba |
| simular el partido | ✅ jugaba |
| abrir el plantel | ✅ |
| modal en pantalla | ❌ nunca aparecía |
| quedaba en `G.news` | ❌ no |

O sea: llegaba al celular y se podía jugar la temporada entera sin contestar.

### Las cinco puertas del tiempo

`dilemaBloqueante()` + `dilemaFrena()` cierran **`advanceDay`, `playMatch`,
`startFullMatch`, `simMatch` y `runContinuousSim`**. Medido en 4 temporadas
completas: **4,3 dilemas del pool por temporada y 4,3 frenos** — frenó el 100%
de las veces.

⚠️ **`runContinuousSim` necesita su propio portero.** Bloquear `simMatch` no
alcanza: el bucle de la simulación continua ve `m.played` en `false` y hace su
`G.week++` de fallback, así que habría seguido corriendo las semanas sin jugar.

⚠️ **El portero no rebota: vuelve a abrir el modal.** Si sólo dijera "no
podés", una partida recargada con el modal cerrado quedaba trabada sin forma de
llegar a la decisión.

### ⚠️ El candado NO puede ser un flag propio — el juego se trabó, medido

Primer intento con un `_DIL_LOCK` booleano y salió un soft-lock de verdad: el
dilema salta **dentro del bloque semanal**, o sea DURANTE la resolución del
partido, y el resumen del partido abre su modal un instante después y lo pisa.
Con el flag puesto, `closeMod` seguía viendo "hay un dilema" y **se negaba a
cerrar un resumen que no tiene botones para contestar**. Reproducido:
`PANTALLA_TRABADA: true`, sin salida.

El candado ahora se **deriva del DOM**: `dilemaEnPantalla()` mira si lo que se
está viendo tiene los botones `dilemaResolver(`. `closeMod` se niega sólo en
ese caso, y **al cerrar cualquier otra cosa vuelve a asomar el dilema**. Con
eso el resumen del partido se lee entero y la decisión igual es inevitable.
Verificado: se pisa el modal → se cierra el resumen → aparece el dilema con sus
botones.

Es la misma lección de `G.roles.captain` y `G.members`: **un estado derivable no
se duplica en una variable**, porque las dos se desincronizan.

### Bloquea el POOL, no la indisciplina mensual

Sólo frena lo que lleva `bloquea:true`, que lo pone `weeklyDilema`. La
indisciplina mensual (`weeklyIndisciplina`, **7,0 por temporada medidas**) sigue
viviendo en el celular a propósito: frenar el juego nueve veces al año por la
misma macana sería un peaje, no una decisión. Un dilema de un **save viejo**
tampoco tiene la marca, así que no traba una partida en curso — se sigue
contestando desde el teléfono.

### Los 4 escenarios institucionales

Los seis viejos giran alrededor de un jugador; estos cuatro son del CLUB. Van al
mismo pool (el motor ya resuelve una vez por temporada cada uno, nunca dos
abiertos, `fx` fuera de `G`). Medido: **41% de los dilemas que salen son de los
nuevos** (7 de 17 en 4 temporadas), que es lo que corresponde a 4 de 10.

| dilema | A | B |
|---|---|---|
| 🌱 campo destruido | replantar 0,5M → lesiones **×0,80** | jugar así → lesiones **×1,35** |
| 🍾 fiesta antes del clásico | multar **+0,2M**, moral de los 3-4 al piso, autoridad **+12** | taparlo → moral intacta, **−4 de reputación** |
| 🚌 micro roto | chárter 0,1M → **química +10** | micro barato → **física al 80%** en el próximo partido |
| 💸 sueldos atrasados | pagar (~3,5M) → moral del plantel a **84** | pedir que aguanten → moral a **54** |

- **El estado del campo vence solo.** `G.campoEstado` es un objeto plano
  `{mult,hasta,nombre}` con vencimiento por semana, y `campoFactor()` multiplica
  el `injChance` del bloque semanal. Verificado: 1 → 1,35 → sigue 1,35 en la
  semana del borde → 1 y se limpia solo. Un save viejo no lo tiene y da 1.
- ⚠️ **La física del micro NO se puede aplicar al decidir.** Entre la decisión y
  el partido corren los días y la recuperación diaria (+1,6/día) se come el
  castigo — es exactamente el error de `fitIni` que ya está documentado en la
  pretemporada. Se guarda en `G.dilFitProx` y lo ancla `dilFitTick()` cuando
  arranca el partido, una sola vez. Medido: **100 al decidir → 100 tras 4 días
  → 80 en la cancha**, y llamarlo de nuevo no repite el castigo.
- Los fiesteros salen de `_dilFiesteros()`: 3-4 con peso hacia los titulares,
  que son los que hacen ruido en la tapa del diario.

### La decisión queda en el historial

`dilemaResolver` ahora escribe en **`G.news`** (`type:'misc'`) además del
celular y el log: la decisión es parte de la gestión y tiene que poder releerse.
⚠️ Ojo que `G.news` topea en `AI_NEWS_MAX` (50) y los rumores de transferencias
lo llenan rápido, así que las decisiones viejas se caen de la lista.

### ⚠️ Frenar el club rompe TODO bucle que simule una temporada

Es la consecuencia menos obvia del cambio y apareció en tres lugares:

- **En el juego**, `runContinuousSim` tenía el bug de verdad: el portero de la
  entrada no alcanza porque el dilema puede saltar **en medio** de la seguidilla
  (cae en el bloque semanal del partido recién jugado). A partir de ahí cada
  `simMatch` volvía bloqueado, `m.played` quedaba en `false` y el `G.week++` de
  fallback **quemaba una semana por iteración sin jugar un solo partido**. Ahora
  el bucle corta con `if(dilemaBloqueante())break;`.
- **En la regresión**, cuatro bucles de temporada se colgaron, y **dos pasaron
  en verde igual**: "temporada completa" contaba *iteraciones*, así que informó
  **900 partidos** en vez de 55 y se dio por bueno; los playoffs bajaron de 4
  llaves a 2 y su assert seguía dando `true`. Es el mismo pase vacío que ya
  había tenido el check de memoria con los `every` sobre arrays vacíos.

Ahora hay un `dilResolver()` compartido arriba de la regresión por el que pasan
los cuatro bucles, y el de temporada completa **exige 40+ partidos jugados de
verdad** en vez de contar vueltas.

### Lo que NO se tocó, y por qué

- **La probabilidad sigue en 8,5% por semana**, no 10%. El pedido decía "ej.
  10%": la diferencia son 0,75 dilemas por temporada, ruido contra los 4,3
  medidos. Cambiarla no se puede verificar con temporadas sueltas.
- **No se creó `triggerDilemma()`**: `weeklyDilema()` ya es esa función y está
  cableada en el bloque semanal con el pool, el "uno por temporada" y el "nunca
  dos abiertos" ya resueltos.
- **`G.morale` SÍ existe** — esta nota decía lo contrario y estaba mal (ver
  Fase 34). Es el medidor del CLUB: está en el literal de `G`, lo dibuja la
  barra de la UI y entra en `matchStrengths`. Lo que sí es cierto es que
  **`G.morale` y `p.morale` son cosas distintas**, y que la moral que mueve el
  rendimiento semanal y el `badSpell` es la de cada jugador. Por eso los
  dilemas que "bajan la moral" recorren el plantel en vez de tocar sólo el
  medidor.

## Fase 30: `DT_ARCHETYPES` — y la regla general de qué se puede tocar en el 11v11

Se pidieron cuatro palancas para que los arquetipos muevan el 11v11
(`lineaDefensiva`, `presionAgresividad`, `riesgoPase`, `amplitud`). **Las
cuatro ya existían** en el motor como `prof.line`, `prof.press`, `prof.direct` y
`prof.width`/`prof.flank`. Lo que faltaba era saber **cuáles funcionan**, y eso
se midió con un arnés nuevo.

### El arnés: hook DENTRO del motor, no `setInterval` desde afuera

La lección del cooldown de faltas (que se contradijo 7× sobre el mismo código)
era explícita: *"muestrear con un hook dentro del motor"*. `scratchpad/arq1.js`
envuelve **`fmTick`** —que es el loop real— y **`fmTeamPass`**, así que cada
muestra es un tick determinista y no depende de cuándo cayó un temporizador.
56.800 ticks por escenario, 170.000 en total.

⚠️ **`startFullMatch(true)` no alcanza para arrancar un partido de prueba: hay
que poner `G.day=7` antes.** Si no, sale por la guarda de "sólo se juega el día
del partido" y `FM` queda con `phase:null` — se pierde una corrida entera
mirando ceros. La receta de arriba en este archivo es de antes de esa guarda.

### Sólo 1 de las 4 palancas separa, y el patrón es nítido

| palanca | qué es en el motor | resultado medido |
|---|---|---|
| **`riesgoPase`** (`prof.direct`) | **una DECISIÓN**: qué pase elige | ✅ **funciona y es monótona** |
| `presionAgresividad` (`prof.press`) | umbral de radio de persecución | ❌ no monótona |
| `lineaDefensiva` (`prof.line`) | objetivo blando de posición | ❌ no monótona |
| `amplitud` (`prof.width`/`flank`) | objetivo blando + peso chico en el score | ❌ no monótona |

**`riesgoPase`, sobre 4 arquetipos:**

| `direct` | pases hacia adelante | pelotazos | fuerza del pase | pases totales |
|---|---|---|---|---|
| 0,10 posicional | **51%** | **1,0%** | 4,61 | 1.136 |
| 0,45 gegenpress | 58% | 3,9% | 3,81 | 663 |
| 0,62 bloquebajo | 64% | 3,0% | 3,55 | 861 |
| 0,88 directo | **74%** | **9,5%** | 5,57 | 494 |

Monótona en las dos columnas que importan y con un rango de **9,5×** en
pelotazos. Ésta es la palanca de verdad.

**`presionAgresividad`, aislada** (las otras nueve claves CLAVADAS — si se
cambia el arquetipo entero no se sabe cuál de las diez movió el número) y
**condicionada a que la pelota la tenga el rival** (sin condicionar se mide
posesión, no presión: posicional daba 1.136 pases contra 663):

| `press` | dist. del más cercano | jugadores a <300px | a <150px |
|---|---|---|---|
| 0,92 | 175 | 2,69 | 1,12 |
| 0,50 | 174 | **3,00** | 1,14 |
| 0,25 | 184 | 2,60 | 0,82 |

**Con 0,50 se presiona MÁS que con 0,92.** El `radio=(430+press*380)` existe,
pero lo tapa que sólo persiguen los 2-3 primeros del ranking (`myRank`) y que la
densidad natural de la formación cerca de la pelota manda sobre el umbral.

**`lineaDefensiva` y `amplitud`** re-confirman lo que ya estaba documentado:
gegenpress (`line` 0,80) juega **más atrás** (30,5% de cancha) que bloque bajo
(`line` 0,18, 33,4%), y el equipo más ancho es directo (974px) con `width` 0,55,
por encima de posicional (889px) con 0,78.

### ⚠️ Sexto intento fallido de comprar comportamiento con una constante

`flankBias` topeaba en ±25 contra un `Math.random()*40` del mismo score, así que
la hipótesis era buena: subirlo debería destapar la amplitud. Se probó
**60 → 170** y salió **peor**:

| `flank` | apertura con 60 | apertura con 170 |
|---|---|---|
| 0,92 | 34,1% | 35,5% |
| 0,55 | 39,9% | **26,6%** |
| 0,30 | 35,0% | **37,2%** |

Con 170 el de `flank` 0,30 quedó **más ancho** que el de 0,92, y el caso del
medio saltó **13 puntos entre corridas** — más ruido que cualquier efecto
buscado. **REVERTIDO**, queda en 60 con el número anotado en el código.

### La regla que sale de todo esto

**En este motor funcionan las palancas que cambian una DECISIÓN (qué pase
elige), no las que cambian un OBJETIVO DE POSICIÓN (dónde se para).** Es la
explicación de los seis intentos fallidos: el bloque, la amplitud por fase, el
tope duro de `homeY`, el cono del desvío, el cooldown de faltas y ahora
`flankBias`. Antes de tocar el 11v11, preguntate si lo que estás moviendo es una
decisión o un objetivo blando.

### Lo que sí se entregó

- **`DT_ARCHETYPES`**, la cara del arquetipo que mira el motor, con los cuatro
  nombres del pedido. ⚠️ **Es DERIVADA de `ARQ[k].prof`** vía `_arqEngine()`, no
  una segunda tabla: escribir los mismos números dos veces en unidades distintas
  es exactamente el bug que ya apareció en `G.members`/`G.socios`,
  `G.captainId`/`G.roles.captain` y `_DIL_LOCK`/DOM. Para retocar un arquetipo el
  lugar es `ARQ`, y la tabla del motor se recalcula sola (verificado en la
  regresión: cambiar `direct` a 0,11 mueve `riesgoPase` a 0,11).
- **`locolindo`, el 15º arquetipo** 🤪 — línea 0,93 y amplitud 1,278, los dos más
  altos de los quince, con cinismo 0,06 y la disciplina más baja (0,28). Es el
  contrario exacto del resultadista.

### El caso Resultadista/Copero YA estaba, y anda

`fmAdjustProfile` (línea 18964) lo resuelve desde antes: ganando y pasado el
minuto 62, `hold=min(1,late)*(0.35+cyn*0.65)` baja `line` y `press` **escalado
por el cinismo**. Verificado:

| Resultadista (`cyn` 0,94) | línea | presión | modo |
|---|---|---|---|
| empatando, min 40 | 0,320 | 0,380 | normal |
| **ganando, min 80** | **0,078** | **0,169** | **hold** |
| perdiendo, min 80 | 0,559 | 0,581 | allout |

Y el Loco lindo, que no tiene cinismo, **cae 0,098 contra los 0,242 del
resultadista**: no se cuelga del travesaño. Además `_mode==='hold'` sí tiene
efecto medible, porque entra en `fmTeamPass` (`longChance*0.3` y `fwdW=0.06`) —
o sea que actúa por la palanca que funciona, la de decisión.

## Fase 31: las DOS FORMACIONES por fase — implementadas, medidas y REVERTIDAS

Tres fases seguidas dejaron escrito que "la única salida estructural" para que el
bloque responda era **cambiar la base del dibujo (`p.hy`), o sea dos formaciones
por equipo que se intercambian al perder/recuperar la pelota**. Se hizo. **No
funciona tampoco**, y ahora sabemos por qué.

### Qué se construyó

Cada jugador pasó a tener tres pares de coordenadas en vez de uno:
`hx0/hy0` (el dibujo, intocable salvo el espejo del entretiempo), `hxA/hyA`
(atacando) y `hxD/hyD` (defendiendo). `p.hx/p.hy` —que es lo que leen `homeX` y
`homeY`— pasó a ser la forma VIGENTE. `fmShapeApply()` deriva las dos formas del
perfil del DT ya ajustado por el marcador, y `fmShapeTick()` las intercambia
según `f.possSide` con histéresis de 26 ticks.

El bloque se **comprime**, no se traslada: atacando los de atrás suben ×1,15 y
los de arriba ×0,40; defendiendo al revés (×0,45 / ×1,40). Trasladarlo entero
pondría a los once en fila.

### El mecanismo anda EXACTO — eso está verificado sin estadística

Sonda determinista sobre 15.472 ticks (`scratchpad/fase0.js`):

| | |
|---|---|
| `hx0` del volante | 925 |
| `hxA` (atacando) | **1.229** — hacia el arco rival |
| `hxD` (defendiendo) | **763** — hacia el propio |
| la fase sigue a la posesión | **99,8%** de los ticks |

O sea: la base se mueve, en la dirección correcta, y el cambio de fase engancha
bien. Nada de esto es dudoso.

### Y sin embargo el resultado emergente sale al revés

Ablación, métrica agregada sobre todos los ticks, condicionada a la posesión:

| | ancho atacando − defendiendo | bloque atacando − defendiendo |
|---|---|---|
| apagado | −54 | −3,3 |
| **encendido (sube + ensancha)** | **−195** | **−10,9** |
| sólo estrecha al defender | −13 | −2,0 |

Encendido es **claramente peor** (el equipo termina más angosto y más atrás
atacando, que es justo lo que se quería corregir). La variante conservadora
queda **dentro del ruido del propio baseline**: las tres corridas de "apagado"
dieron Δ ancho **−37, −8 y −54**, así que una mejora de 41px no se puede
distinguir de nada.

**REVERTIDO ENTERO.** Es el **séptimo** intento fallido, y el más caro, porque
falsifica la salida que las Fases 25, 29 y 30 habían dejado anotada como "la
buena".

### Las dos cosas que sí se aprendieron

1. **La base del dibujo también es un objetivo blando.** Se creía que `p.hy` era
   distinto de `baseShift` porque es la ENTRADA de la cascada en vez de una
   corrección al final. No lo es: los overrides que empujan a todos hacia la
   pelota dominan la posición final **sin importar dónde esté la base**. Mover la
   base sólo cambia de dónde salen antes de ser arrastrados.
2. **El dibujo YA usa todo el ancho de cancha** (`toMyXY` mapea `s.x` 0-100 a
   `y` 0-1600), así que "abrirse atacando" es **geométricamente imposible**: el
   clamp de banda se lo come y sólo el estrechar tiene efecto. Por eso la
   asimetría del resultado. Para que el ancho pueda crecer habría que dibujar la
   formación base más angosta, y eso recalibra todo lo demás que cuelga de ella.

### Qué queda abierto (y qué NO intentar de nuevo)

La conclusión de la Fase 30 se refuerza en vez de romperse: **en este motor sólo
funcionan las palancas que cambian una DECISIÓN** (qué pase elige, adónde va la
pelota). Ninguna palanca posicional ha funcionado nunca acá — ni la constante, ni
el tope duro, ni la base del dibujo.

Si alguna vez se retoma, lo único que queda sin probar es **tocar los overrides
mismos**: que la cascada de `fmAI` que manda a todos hacia la pelota mire la
fase antes de disparar (por ejemplo, que defendiendo sólo los 3 más cercanos
persigan y el resto ignore la pelota). Eso no es un parámetro ni una base: es
cambiar quién decide moverse, que es la única categoría que en este motor da
resultados. Y ojo que ahí se toca la marca y el offside.

## Fase 32: se tocaron los OVERRIDES — y acá se cierra el tema para siempre

Era lo último que quedaba sin probar: que la cascada de `fmAI` **mire la fase
antes de mandar a todos hacia la pelota**. Se hizo, y de paso apareció la causa
raíz de los siete fracasos anteriores.

### La causa raíz, que estaba a la vista en dos líneas

```js
let bCen = b.x + dirF*(...)                              // el bloque se ancla a la PELOTA
let homeY = mid + spread + (b.y-mid)*(theyHave?0.22:0.10);  // los ONCE se corren hacia la pelota
```

**La formación no es la referencia de nada — la pelota lo es.** `p.hx` entra sólo
como `depth01` (el rango dentro del bloque) y `p.hy` sólo como `spread`. Por eso
daba igual dónde estuviera la base del dibujo (Fase 31), dónde estuviera el tope
(Fase 25) o cuánto valiera la constante (Fases 13, 24, 30): **el jugador ignora
su posición y se va atrás de la pelota**, siempre.

### Qué se probó

`FM_FASE={lat,lon}`, con `_libre=(myRank-2)/4` (0 para los tres más cercanos, 1
del séptimo en adelante):

- **`lat`** corta el arrastre lateral `(b.y-mid)*0.22` para el que está lejos.
- **`lon`** ancla su profundidad al dibujo (`p.hx`) en vez de a la pelota.

Es un cambio de **decisión** —quién se mueve—, no de posición, que es la única
categoría que en este motor había dado resultados.

### Resultado, con pases y remates adentro

| | Δ ancho | Δ bloque | pases/90 | remates/90 |
|---|---|---|---|---|
| apagado | −188 | −8,9 | 255 | 10,4 |
| lat 0,6 | −191 | −6,0 | 313 | 8,3 |
| **lat 1,0** | **−401** | **−14,8** | **163** | **4,4** |
| sólo lon | −302 | −12,9 | — | — |

`lat 1.0` **parte los remates al medio** (10,4 → 4,4) y empeora las dos métricas
buscadas. `lat 0.6` no se distingue del apagado y cuesta 20% de remates. `lon` es
el mismo desastre que las dos formaciones. **REVERTIDO.**

### ⚠️ Lo importante no es el fracaso: es que la MÉTRICA no sirve

El mismo escenario "apagado", con **código idéntico**, dio:

| corrida | Δ ancho | Δ bloque |
|---|---|---|
| A | −65 | −1,0 |
| B | −188 | −8,9 |

**123px y 7,9 puntos de diferencia sobre el mismo código.** Eso es más grande
que el efecto de cualquiera de los ocho mecanismos probados. O sea: **la
diferencia de amplitud/bloque entre atacar y defender NO SE PUEDE MEDIR en este
motor con corridas de este tamaño**, y sin medirla no se puede decidir nada.

Retroactivamente eso explica los ocho "fracasos": algunos capaz no fracasaron,
pero son **inverificables**, y en este proyecto inverificable = no se shippea.

### 🛑 EL TEMA ESTÁ CERRADO. No lo intentes nueve.

Probado y revertido, con números, en este orden: constantes de `baseShift` ·
empuje asimétrico · tope duro de `homeY` · cono del desvío · cooldown de faltas ·
`flankBias` · dos formaciones por fase · overrides conscientes de la fase.

**Si alguien lo retoma, lo PRIMERO no es tocar el motor: es construir un arnés
que pueda medir esto.** Mientras el baseline se mueva ±120px entre corridas
idénticas, cualquier resultado —bueno o malo— es una moneda. Un arnés que
serviría: fijar la semilla del `Math.random` del motor y correr el mismo partido
con y sin el cambio, comparando tick a tick en vez de por promedios.

Y lo que **sí** funciona y ya está entregado sigue siendo lo mismo: las palancas
de **decisión** (`prof.direct` en el pase: 51% → 74% de pases hacia adelante y
1,0% → 9,5% de pelotazos, monótono y medido).

✅ **EL ARNÉS SE CONSTRUYÓ (Fase 67) Y EL TEMA SE DESTRABÓ.** Este párrafo tenía
razón en todo menos en el pronóstico: el arnés era lo que faltaba, y con él el
amontonamiento se arregló a la primera (tercio 12,7 → 11,4 bajando en **los 20**
partidos pareados). De los ocho intentos de arriba, al menos uno estaba
**bien y se descartó por un instrumento roto**: la mitad LONGITUDINAL del
`FM_FASE` de la Fase 32 es exactamente `FM67.lon`, que funciona. La lateral
estaba bien descartada. Antes de volver a leer esta lista como una prohibición,
leé la Fase 67 — y sobre todo los cuatro bugs del arnés, que explican de dónde
salía el "factor 5 sobre el mismo código".

## Fase 33: aprobación presidencial y destitución

### ⚠️ NO se creó `G.approval` — la aprobación ya existía, derivada

El pedido era inicializar `G.approval=75` y moverlo a mano en cada evento. Eso
habría sido la **quinta** vez que este proyecto se hace el mismo daño: un campo
nuevo con un dato que ya vive en otro lado y que se desincroniza (`G.members` vs
`G.socios`, `G.captainId` vs `G.roles.captain`, `_DIL_LOCK` vs el DOM,
`DT_ARCHETYPES` vs `ARQ`).

La aprobación **ya se mueve sola en cada partido**: `boardConf` sube 3 por
victoria y baja 4 por derrota, `fanMood` lo mismo vía `updateFans`, y el piso de
la elección ya era literalmente `(boardConf+fanMood)/2 < 45`. O sea: el número
existía, la fórmula existía y el juego ya la usaba para decidir si te quedabas.
Lo único que faltaba era **mostrarla y darle consecuencias**.

```js
function aprobacion(){
  const cd=(G.boardConf===undefined?50:G.boardConf);
  const hi=(G.fanMood===undefined?55:G.fanMood);
  return Math.max(0,Math.min(100,Math.round((cd+hi)/2)));
}
```

Con eso, los seis eventos del pedido (ganar +2, perder −3, clásico +5, balance
mensual ±, venta de figura) **cuatro ya estaban aplicados** por los medidores de
siempre. Se agregaron los **dos que faltaban de verdad**:

- **Balance mensual**: en rojo `boardConf −10`, con caja arriba de `wages*6`
  `+5`. Antes el presupuesto no tocaba la confianza de la CD en ningún lado.
- **Vender a una leyenda o al capitán**: `fanMood −18` y `boardConf −12`, que
  dan exactamente los **−15 de aprobación** que pedía el pedido. Va en
  `sacarDelPlantel` (el embudo único), y exige `tipo==='sale'` **y**
  `det.monto>0`: rescindir, retirarse o volver de un préstamo no es rifar al
  referente. Medido: capitán −15, leyenda −15, rescisión 0.

⚠️ **Retro-compatible sin migrar**: no hay campo que agregar al save. Un
guardado viejo ya trae `boardConf` y `fanMood`, así que la aprobación funciona
en una partida en curso desde el primer render.

### Medido antes de elegir los umbrales

| escenario | aprobación |
|---|---|
| temporada normal de Boca | nunca baja de 43,5 y **se clava en 100** |
| 10 derrotas al hilo (modelo aislado) | 50 → **2,5** (cruza 25 en la 6ª, 15 en la 8ª) |
| 16 victorias al hilo | satura en 100 |
| desde 9, diez victorias | vuelve a 54 |

O sea: con el juego andando bien **el game over no dispara nunca**, y hace falta
un desastre sostenido de 8-10 partidos para cruzar el umbral. Eso es lo que se
quería. Los umbrales quedaron en `APROB_CRISIS=15` durante `APROB_SEMANAS=4`, y
un piso duro en `APROB_PISO=5` que destituye en el acto.

⚠️ **El piso tiene que ser 5, no 0.** `boardConf` está clampeado con
`Math.max(5,...)` en el golpe por derrota, así que la aprobación **no puede
llegar a 0** ni con 60 derrotas seguidas (medido: se planta en 2,5). Un game
over atado a 0 no se habría disparado jamás.

### El freno del tiempo reusa el patrón de los dilemas

`juegoTerminado()` + `finFrena()` se cuelgan de las **mismas cinco puertas** que
ya tenían los dilemas de la Fase 29 — `advanceDay`, `playMatch`,
`startFullMatch`, `simMatch` y `runContinuousSim` — con `if(finFrena())return;`
**antes** de `if(dilemaFrena())return;`: si te destituyeron, no importa que
quede un dilema sin contestar.

El modal es un overlay **propio** (`#destOv`, `z-index:99999`), no el `#modOv`
del juego: así `closeMod()` no lo toca y no hay forma de seguir jugando por
atrás. Verificado que sobrevive a un `closeMod()` suelto.

### ⚠️ El bug que casi brickea un save: "seguir la carrera en otro club"

`checkFired` ya ponía `G._fired=true` al final de una temporada mala **y no lo
leía nadie** — la destitución existía sólo como texto. Al engancharle el portero
del tiempo, apareció el camino que el modal viejo de fin de ciclo ya ofrecía:
**"📨 Ver ofertas de otros clubes"**, que cierra el modal y te deja asumir en
otro club con `G._fired` **todavía puesto**.

`acceptCareerOffer` tiene dos ramas. La de un club **con plantel jugable** llama
a `initGame` y rearma `G` entero, así que se limpiaba sola. La de un club **sin
plantel propio** conserva `G`: ahí el juego quedaba **frenado para siempre**, sin
modal en pantalla y sin manera de destrabarlo. Parcheadas las dos, más el reset
en `initGame`.

Y un segundo agujero en la misma rama: conservar `G` también conserva los
medidores. Venías de una destitución con la CD en 5 y la hinchada en 0, asumías
en el club nuevo con **aprobación 2** y te echaban a la semana siguiente. Un
mandato nuevo arranca con medidores nuevos (`boardConf 50`, `fanMood 55`),
igual que hace `initGame` en la otra rama.

La regresión blinda el camino entero: destituye, acepta una oferta de un club
que no está en `TEAMS`, y verifica que el día avance y que la semana siguiente
no vuelva a destituir.

### La barra

`rAprob()` dibuja `#presAprob` dentro de la tarjeta de la pestaña Presidente:
número grande, barra de progreso y rótulo por tramo (`Respaldo total` /
`Gestión aprobada` / `En la cuerda floja` / `Crisis institucional`), más el
contador de semanas en crisis cuando lo hay. Colores por `aprobColor()`: verde
arriba de 50, oro arriba de 25, rojo de ahí para abajo.

Sigue el estándar de vidrio: la `.card` lleva `backdrop-filter` real y las filas
de adentro van en `.mpanel` sin blur. La regresión falla si aparece uno.

Antes de destituir hay **dos avisos al celular** (la primera semana en crisis y
la anteúltima), y si repuntás el contador se limpia con un mensaje de que la CD
levanta la reunión.

## Fase 34: personalidades ocultas

Cada jugador tiene una cabeza además de una media: **Normal 60% · Mercenario
15% · Leal 15% · Conflictivo 10%**. No se ve en ningún lado — se descubre
negociando, renovando o dejando a alguien en el banco.

### ⚠️ NO hay un campo `p.personality` guardado, y no es pereza: son 395 KB

El pedido decía "asignale a cada jugador una propiedad `p.personality`".
`G.market` tiene **17.000 fichas** y el save ya pesa 3,2 MB. Medido guardando
el campo en todas: **3.147 KB → 3.542 KB, +395 KB** para un dato que se puede
derivar del nombre. Es la misma regla que ya salvó a `G.socios`,
`G.roles.captain`, `DT_ARCHETYPES` y `G.approval`: **un estado derivable no se
duplica**.

`persDe(p)` es el único portero. Honra `p.personality` si alguien lo fijó a
mano, y si no lo deriva del hash del nombre — **el mismo hash que ya usa
`antiguedadInicial`** (se probó uno con avalancha y da igual).

Medido sobre los 17.108 nombres reales de la base: **59,8 / 15,1 / 14,9 /
10,1**. En el mercado vivo de una partida, 59,8 / 15,1 / 15,1 / 10,0.

⚠️ **Es determinista a propósito.** Si se sorteara al leer, **recargar la
partida hasta que te toque un Leal sería una estrategia**. El `salt` por
carrera (`G._persSalt`, que se ancla en la primera lectura como
`G._socTitulos`) hace que el mismo jugador no sea siempre lo mismo en todas
tus partidas: medido, cambia el **58,9%** de las personalidades, contra un
máximo teórico de 58,5% con estos pesos. Verificado que sobrevive a guardar y
cargar sin re-sortear, y que un save viejo sin el campo ancla solo.

### El recargo del mercenario va en el EMBUDO, no en el modal

El pedido decía "modificá `negStep3`". Puesto ahí, **entrar por la cláusula lo
esquivaba** — es el mismo agujero de las cuatro vías de la Fase 16. Va en
`_negWageExpect`, que es lo que leen negociar, cláusula, canje y préstamo vía
`openPlayerTerms`. Medido: **×1,40 exacto**.

La renovación (`openContract`) es la excepción: **no usa `_negWageExpect`**,
tiene su propia cuenta (`rat*0.55`), así que el recargo hay que aplicarlo
aparte. Está.

### La ruptura instantánea es lo que le da precio al 40%

Sin eso el rechazo era gratis: el modal ofrece "↔ Mejorar oferta" y podías
tantear el número hasta dar con el que acepta. Con el mercenario **se termina
el tanteo** — `window._negData=null`, sin botón de mejorar, y lo mismo en
`ptSubmit` (tope de intentos 1 en vez de 3), que es la puerta de la cláusula,
el canje, el libre y el préstamo. Verificado que el **Normal conserva** su
segunda chance: es la asimetría lo que se prueba, no que el mercenario corte.

### El Leal: el preview tiene que decir la verdad

`renovPiso(p)` devuelve **0,80 para el leal y 0,85 para el resto**, y lo leen
**los dos** lugares: `submitContract` (la decisión) y `updContract` (el
semáforo). Si el semáforo dijera "🔴 rechazará" y el leal firmara igual, se
leería como un bug del juego, no como una personalidad.

### ⚠️ El umbral del Conflictivo, tal cual se pidió, NO disparaba NUNCA

El pedido era `rat>75` y **menos del 30% de los partidos**. Medido sobre una
temporada completa de Boca (49-51 partidos): de los **13 jugadores que pasan
de 75, el que menos jugó llegó al 35%**, y el resto va de 49% a 90%.
**Cero candidatos.** El motor rota y tapa lesiones, así que en el acumulado
nadie baja de un tercio.

| rat>75, % de partidos jugados | 35 · 49 · 51 · 53 · 65 · 71 · 71 · 73 · 73 · 78 · 84 · 90 · 90 |
|---|---|
| bajo 30% | **0** |
| bajo 50% | 2 |

Y el acumulado de temporada tampoco sirve como señal aunque se bajara el
número. Medido sobre un jugador al que se dejó afuera a propósito, su
porcentaje fue **50 → 63 → 63 → 69 → 73 → 71**: después del segundo mes ya casi
no se mueve, o sea que dejar de ponerlo HOY no se nota en el número hasta
dentro de medio año — al revés de cómo funciona un vestuario.

**Por eso la medida es una VENTANA MÓVIL**: cuántos de los partidos del último
mes jugó. Ahí el 30% del pedido sí significa algo (de 4 partidos, jugó 1 o
ninguno) y reacciona en el mes. El checkpoint son dos números planos
(`G._persPJ0`, `p._persApps0`), con guarda para el salto de temporada: los
contadores vuelven a 0 y sin la guarda la ventana daba negativa y el evento se
disparaba solo en la semana 4.

Medido en 3 temporadas: **2 explosiones** (~0,7 por temporada). Raro como para
que sea un evento, no tan raro como para no descubrirlo nunca.

### `G.morale` SÍ existe — la nota de la Fase 29 estaba equivocada

Decía "`G.morale` no existe y no se creó". **Existe**: está en el literal de
`G`, la dibuja la barra de la UI, la lee `boardConf` y **entra en
`matchStrengths`** (`0.70+(G.morale−70)/100*0.5`). Lo que es cierto es que
**`G.morale` y `p.morale` son dos cosas distintas**: una es el medidor del
club, la otra es de cada jugador y alimenta el rendimiento semanal y el
`badSpell`. El evento toca las dos: **−15 al equipo** (lo que se pidió) y **−6
a cada jugador**, menos al que armó el quilombo, que está convencido de que
tiene razón.

Lo que cuesta, medido en el modelo aislado (la varianza de una temporada se
come un efecto de este tamaño): la fuerza del equipo cae **−1,65%** y la moral
tarda **13 semanas** en volver.

Se dispara **una vez por temporada y por jugador** (`p._persQueja=G.season`,
no un booleano — con un booleano pasaba una sola vez en toda la carrera, la
misma trampa que `G._intakeSeason`), y **el lesionado no se queja**: el que no
juega porque está roto no tiene de qué.

### Invisible en la UI, que era el requisito

La regresión recorre las 7 pestañas **y la ficha del jugador** buscando
"Mercenario", "Conflictivo" y "personalidad": **0 fugas**. Lo único que te
delata a un jugador es lo que hace — el número que pide, que se levante de la
mesa, que firme una rebaja o que te rompa el vestuario.

### Y el quinto `'Liga ARG'` escrito a mano

Apareció al lado, en el relleno de libres cuando el plantel queda corto:
`p.lg='Liga ARG'` fijo, así que un libre que entraba al Real Madrid quedaba
anotado en la liga argentina. Es la **quinta** vez (después de nacionalizar, el
naming de la Bombonera, `promOne` y `firmasTick`). Ahora sale de `ligaMia()`.

## Fase 35: la conferencia de prensa que SÍ te frena el club

### ⚠️ El sistema de conferencias ya existía entero — y era ignorable

`pressConf()` ya tenía banco de preguntas por resultado (con variantes de
goleada, copa y Libertadores), repreguntas de presidente (el DT, los refuerzos,
la hinchada, la CD), 12 periodistas reales, modal glassmorphism titulado
"🎙️ Conferencia de prensa", 3 opciones con `{morale, conf, fans, dtRel}` y los
efectos a la vista antes de contestar. No hacía falta escribir nada de eso.

Lo que estaba roto era **cuándo aparece**. Medido sobre 3 temporadas:

| | |
|---|---|
| conferencias ofrecidas | **165 de 165 partidos** |
| conferencias obligatorias | **0** |

Es un botón optativo al pie del resumen del partido: se puede jugar la carrera
entera sin abrir una sola. O sea, color, no gestión. Y `G.pressConfDone` estaba
en el literal de `G` **sin que lo leyera ni lo escribiera nadie** — campo muerto.

### Las dos conviven a propósito: 53 bloqueantes al año sería un peaje

La conferencia post-partido queda **como está**, optativa. La nueva
(`prensaHito`) salta sólo cuando pasó algo y ahí sí frena el club. Hacer
bloqueantes las 53 del año es exactamente el error que ya está documentado con
la indisciplina mensual: *"frenar el juego nueve veces al año por la misma
macana sería un peaje, no una decisión"*.

Frecuencia medida con Boca, 3 temporadas:

| hito | por temporada |
|---|---|
| goleada en contra (3+) | 1 · 0 · 0 → **0,33** |
| títulos | 0 · 2 · 3 → **1,7** |
| fichaje bomba (>10M) | lo decidís vos |
| **total medido, contestando** | **2 · 2 · 1** |

El mismo orden que los 4,3 dilemas que ya bloquean.

⚠️ **"Diferencia de 3 goles" tiene que ser EN CONTRA, y el número lo dice.**
Medido, las goleadas **a favor** son **13, 17 y 14 por temporada**. Con
cualquier diferencia de 3 la conferencia saltaba ~15 veces al año y volvía a
ser peaje.

### ⚠️ No existe `G.approval`: para moverla hay que mover las dos patas

El pedido decía "aplicá los modificadores a `G.approval`". No existe y no se
creó (Fase 33): la aprobación es **derivada** de `boardConf` y `fanMood`.
`aprobMover(d)` mueve las dos `d` puntos, porque el promedio de (+d,+d) es
exactamente +d. Verificado: −5 → −5, +8 → +8, y contra el piso de un medidor
(7/2, −5) mueve lo que puede, −2.

⚠️ **Ojo al medir esto**: `prensaResolver` termina en `updateUI()`, que evalúa
los objetivos de la Junta y puede sumar `boardConf`. Medido paso a paso, un
−5 limpio quedó en −4 **por `updateUI`, no por la cuenta**. Si verificás el
delta exacto, medí `aprobMover` aislado.

### El banco vive fuera de `G`, y en `G` quedan tres primitivas

`PRENSA_HITOS` tiene funciones (la pregunta se arma con los datos del hito) y
`JSON.stringify` las descarta en silencio. En `G` va sólo
`{hito, dato, week}` más `G._confUltima` y `G._confTitulos`. Misma regla que
`_DIL_FX` y `BOARD_OBJ`. Verificado: **0 funciones en `G`**.

Retro-compatible sin migrar: un save viejo no tiene ninguno de los tres campos,
y eso es exactamente "no hay conferencia pendiente y nunca hubo una".

### Detalles que salieron de aplicar las lecciones ya documentadas

- **El título sale de un watchdog sobre el TOTAL** (`prensaTitulos`), no de
  parchear los tres lugares que empujan a `G.trophies` —las ligas largas ni
  pasan por ahí, quedan en `G.history[].champion`—. Es el mismo mecanismo que
  `sociosTitulos()`. Con `G._confTitulos===undefined` **ancla sin disparar**:
  si no, cargar una partida con seis copas en la vitrina abría seis
  conferencias.
- **El bombazo se engancha en `firmasTick`**, donde la firma se cierra de
  verdad, no en el acuerdo: entre una cosa y la otra la firma todavía se cae
  por plantel lleno o por falta de plata.
- **El cooldown mira la última conferencia CONTESTADA**, no la última
  encolada. Si mirara la encolada, un hito descartado por cooldown igual
  reiniciaba el reloj.
- **Nunca se apilan dos**: si ya hay una esperando gana la de mayor prioridad
  (título > bomba > goleada). Sin eso, una goleada de la fecha siguiente te
  borraba la conferencia del título.
- **El candado se deriva del DOM** (`prensaEnPantalla`), igual que el del
  dilema. Verificado el caso que en la Fase 29 trabó la pantalla: el resumen de
  temporada **pisa** el modal y al cerrarlo la conferencia **vuelve**.
- **`runContinuousSim` necesita su propio corte.** Es el mismo bug real de la
  Fase 29: la conferencia salta EN MEDIO de la seguidilla, y de ahí en adelante
  cada `simMatch` vuelve bloqueado mientras el `G.week++` de fallback quema una
  semana por vuelta sin jugar.
- **Una moral que baja 20 tiene que llegar a los jugadores**: `G.morale` es el
  medidor del club y `p.morale` es lo que mueve el rendimiento semanal. El
  resolver toca las dos (los jugadores, a la mitad).

### ⚠️ Frenar el club volvió a romper la regresión — y destapó dos checks podridos

Tercera vez que pasa lo mismo (Fase 29 lo documentó para los dilemas): el
`dilResolver()` compartido ahora tiene que contestar **también** las
conferencias, o los cuatro bucles de temporada se cuelgan.

Y al cambiar el estado compartido, dos checks que venían en verde se cayeron.
**Ninguno de los dos era culpa de la prensa** — los dos estaban mal escritos
desde antes y pasaban por suerte:

- **`personalidades` era FLAKY**: verde una corrida y rojo la siguiente sobre
  el mismo código. El salt de personalidad es aleatorio por carrera, así que
  cuáles de los 30 son Conflictivo cambia en cada corrida; si a otro con
  rat>75 le tocaba serlo, se quejaba él y "una por temporada" daba rojo. Ahora
  el check fija las 30 personalidades a mano: prueba la regla, no la suerte.
- **`mentoreo` tenía un bug latente de 4 fases de antigüedad.** Le inyectaba
  al mentor una virtud élite **después** de clonarle los atributos al pupilo, y
  siempre como `PAS`. **Un arquero no tiene la clave `PAS`** (sus atributos son
  ATA/REF/POS/SAQ/VEL/FIS), así que con un mentor arquero sin virtud élite
  propia el pupilo heredaba una clave inexistente: `P.attrs[V.k]` daba
  `undefined` y la herencia no podía completarse nunca. Pasaba o fallaba según
  qué mentor devolvía el `find`. Ahora la virtud se fuerza **antes** de clonar
  y sobre un atributo que el mentor realmente tiene.

⚠️ **La lección, por cuarta vez: el check de mentoreo falla por el vecino.**
Antes de tocar el producto porque un check se puso rojo, **verificá el
mecanismo aislado**. Acá la herencia daba 87/87 en una sesión limpia con el
código nuevo puesto: el producto estaba bien y el instrumento estaba roto.

## Fase 36: el buscador del Mercado, y el cartel "🆓 LIBRE" que mentía

### El buscador ya existía; lo que faltaba era la normalización

`#mkQ` está desde antes y además busca **nombre, club y liga**, no sólo el
nombre. Lo que no hacía era normalizar los acentos, y el número dice cuánto
costaba: de las **17.075 fichas, 4.687 nombres (27,4%) llevan tilde**.

| se busca | antes | ahora |
|---|---|---|
| `rodriguez` | 6 | **109** |
| `martinez` | 7 | **81** |
| `hernandez` | 0 | 33 |
| `gutierrez` | 0 | 26 |
| `munoz` | 0 | 24 |
| `tevez` | **0** | 5 |

Sobre esos ocho apellidos solos había **303 jugadores inalcanzables**.

⚠️ **Se reusa `_tsNorm`**, que ya existía para el buscador de clubes del
wizard, en vez de escribir el `.normalize('NFD')` de nuevo en `renderMkt`. Dos
normalizadores es la misma clase de bug que ya apareció cinco veces en este
proyecto: se desincronizan.

El input pasó a vidrio real (`.mksearch`). ⚠️ **Acá el `backdrop-filter` SÍ va**
—y no contradice la regla del proyecto— porque los filtros del Mercado **no
viven adentro de una `.card`**: `#tab-mkt` es un `.tc` pelado, así que no hay
vidrio sobre vidrio. Verificado en la regresión con `closest('.card')`. El chip
del filtro, en cambio, es una fila: translucidez y borde, sin blur.

### ⚠️ El filtro de libres destapó que `isFreeAgent` mentía

El pedido nombraba `p.teamId` nulo o `'FREE'`. **Ese campo no existe**: medido,
`p.teamId` está en **0 de 17.075** fichas (`teamId` en este juego es el id del
CLUB que dirigís — `boca`, `river`—, no un campo del jugador). Los libres se
marcan con `p.freeAgent` y `p.club==='Libre'`.

Pero al ir a usar el predicado que ya había, apareció el problema de verdad:

```js
function isFreeAgent(p){ return contractMonths(p)<=0 || p.freeAgent; }
```

`contractMonths` devuelve 0 cuando el contrato **vence esta temporada y la
temporada se está terminando** — pero el tipo sigue jugando en su club hasta
que `expireContracts` lo libera en el salto de temporada. Medido en la semana
49 de la primera temporada:

| | |
|---|---|
| `isFreeAgent` dice que hay | **5.262 libres** |
| de esos, con la marca `freeAgent` | **0** |
| de esos, con `club:'Libre'` | **0** |
| **siguen en su club** | **5.262** |

O sea: el mercado le ponía **"🆓 LIBRE"** a Imanol González **jugando en
Gimnasia (M)**, y la pantalla de negociación decía **"sin ficha"** y **"no hay
club con el que negociar"**. Entre ellos había **517 jugadores de 75+**.

⚠️ **La plata que se regalaba era poca y conviene no exagerarlo**: con el
contrato en 0 meses `askingPrice` ya está aplastado en **0,05M**, así que la
diferencia era 0,05M por cabeza. Lo que sí pasaba es que **el club dueño del
pase no participaba**: te llevabas a un jugador con contrato vigente sin que
nadie negociara ni pudiera negarse.

Arreglado separando las dos preguntas en vez de retocar una sola:

- **`esLibre(p)`** = `p.freeAgent===true || p.club==='Libre'` — no tiene club,
  llega sin ficha. Es lo que usan el filtro, el cartel de la fila y la
  negociación.
- **El contrato que se vence** ya estaba cubierto por otros dos mecanismos que
  no se tocaron: el **precontrato** (`months<=6`) y el descuento por contrato
  corto.

### El ciclo de vida de los libres, medido

| momento | libres de verdad |
|---|---|
| temporada 1, semana 1 | **0** |
| temporada 1, semana 49 | 0 (los 5.262 eran el falso positivo) |
| tras cerrar la temporada 1 | **948** |
| tras cerrar la temporada 2 | 1.219 |

De los 948, **126 pasan de 70 de media**: el filtro sirve, pero **recién a
partir del primer cierre de temporada**. Por eso el filtro con la lista vacía
no se queda mudo — explica que los libres aparecen al cerrar la temporada y que
mientras tanto el camino es el precontrato. Un filtro que devuelve una lista
vacía sin decir por qué se lee como un bug.

El estado del chip (`_mkLibres`) vive **fuera de `G`**, como `_PT`, `_SPN` y
`_DIL_FX`: es de la pantalla, no de la partida.

## Fase 37: de jugador a staff — el retiro que casi no existe

### ⚠️ Medido primero, y el número cambió el diseño entero

El pedido ataba la Junta Directiva a "cuando una leyenda se retira". Medido
con Boca antes de escribir una línea:

| | |
|---|---|
| retiros en 6 temporadas | **3** (0 · 0 · 3 · 0 · 0 · 0) |
| de esos, leyendas | **0** |
| leyendas acumuladas al final | 16 |

`seRetira` pide **41 años, o 35+ con media <60**, y una leyenda tiene 75-85:
la vendés o se te va libre mucho antes de decaer tanto. Y hay dos cosas peores,
las dos verificadas:

- **Una leyenda vendida desaparece entera**: no queda en `G.squad` **ni en
  `G.market`**. El objeto jugador se borra; lo único que sobrevive es su
  entrada en `G.legends` con `activo:false`.
- **0 de los 17.080 jugadores del mercado** cumplen `seRetira` jamás — el
  mercado no envejece hacia el retiro.

O sea: no existe **ningún** camino por el que una leyenda llegue a retirarse.
Tal cual se pidió, `G.board` quedaba **vacío toda la carrera**, y con él el
toggle de delegar y toda la automatización de los objetivos 2 y 3.

⚠️ **NO se tocó `seRetira`.** Las tres constantes (35 / 60 / 41) son perillas
de balance del plantel; moverlas para que esta pantalla dispare más seguido
sería cambiar la dificultad del juego entero para llenar una tarjeta.

**La solución sale del registro que sí sobrevive.** `juntaTick()` mira
`G.legends` y trae de vuelta al ídolo **dos temporadas después de que dejó el
club** (`JUNTA_ESPERA`), que además es lo que pasa en la realidad: el que se
fue vuelve de traje. `registrarLeyendas` ahora estampa `l.salio` cuando
`activo` cae; un save viejo no lo trae y cae a `l.desde`.

### ⚠️ El arquero no tiene DEF ni PAS

Segunda vez que aparece esta trampa (la primera fue el check de mentoreo).
El pedido decía "si `DEF` es su stat más alta → Bloque Bajo; si `PAS` → 
Posicional", pero `ATTR_PROFILES.ARQ` es **`{ATA,REF,POS,SAQ,VEL,FIS}`**: un
arquero que se retira **no caía en ninguna rama**.

`_staffArquetipo(p)` mapea el mejor atributo **de los que el jugador realmente
tiene**, cubre las seis claves de campo y manda al arquero por su puesto:

| mejor atributo | arquetipo |
|---|---|
| DEF | `bloquebajo` / `resultadista` ← los del pedido |
| PAS | `posicional` / `toque` ← los del pedido |
| TIR | `ofensivo` / `vertical` |
| REG | `bandas` / `toque` |
| VEL | `contragolpe` / `vertical` |
| FIS | `fisico` / `gegenpress` |
| (ARQ) | `bloquebajo` |

Los cuatro nombres del pedido existían tal cual en `ARQ` (`bloquebajo`,
`resultadista`, `posicional`, `toque`). La elección dentro del par es
**determinista por nombre**, para que el mismo tipo no cambie de arquetipo al
recargar. Verificado que los cuatro casos devuelven una clave que existe en
`ARQ`, incluido el arquero.

El ex jugador entra a `G.dtPool` como **técnico LIBRE**, así que lo podés
contratar de verdad; no se duplica si ya hay uno con ese nombre.

### ⚠️ `G.legends.includes(id)` da SIEMPRE false

El pedido lo usaba literal. `G.legends` es un array de **objetos**
`{id,name,pos,num,rat,activo}`, no de ids: medido sobre 6 temporadas, **0
aciertos**. El resto del archivo ya usaba `.some(l=>l.id===p.id)` y es lo que
se usa acá.

### La Junta

`G.board` son objetos planos `{id,name,pos,role,nivel,desde}` — 0 funciones en
`G`, verificado. Retro-compatible sin migrar: `junta()` lee `G.board||[]`, que
en un save viejo es "todavía no armaste ninguna Junta". Tope `JUNTA_MAX=4`, y
el primero que llega toma el cargo de **Director Deportivo**.

El `nivel` de gestión sale de la carrera del tipo (media × 0,55 + partidos +
goles + temporadas en el club), no de un número suelto.

### Delegar renovaciones: el nivel del director se nota

Con el toggle puesto, `weeklyJunta()` cierra hasta 3 contratos por mes. No es
gratis, y la medición lo confirma — 25 corridas por nivel:

| nivel del Director | contratos cerrados | sueldo mediano |
|---|---|---|
| 90 | **81-92%** | **37k** |
| 65 | 67% | 44k |
| 40 | **43-55%** | **51k** |

Monótono en las dos columnas: el bueno cierra más y paga menos. Un director
flojo te sale caro y encima te deja jugadores sin renovar.

⚠️ **Se apoya en `renovPiso(p)` y en la misma cuenta de pretensión que usa
`openContract`** (con el recargo del mercenario incluido), no en una fórmula
nueva. Si el manual y el automático usaran números distintos, delegar
cambiaría el precio de las cosas y se leería como un bug.

Corre **una vez por mes** (`DELEG_SEMANAS=4`), no todas las semanas, y no hace
nada sin Director Deportivo ni con el toggle apagado — las tres cosas
verificadas.

### UI

Tarjeta **🏛️ Comisión Directiva** en la pestaña Presidente (`#presJunta` →
`rJunta()`), con cada dirigente en un `.mpanel` y su barra de gestión. El
switch (`.sw`) es nuevo y **no lleva `backdrop-filter`**: vive dentro de un
`.mpanel` que vive dentro de una `.card` con vidrio real, así que ponerle blur
sería anidarlo. Con la Junta vacía la tarjeta explica cuándo llegan los
dirigentes y cuántas leyendas hay esperando afuera, en vez de quedarse muda.

## ⚠️ El extractor puede perder clubes en silencio

Un club cuyo `/clubs/{id}/players` falla se salteaba con un `✗ Sin datos`
perdido entre cientos de líneas y **desaparecía de la base sin que nadie se
enterara**. Así se perdieron 12 clubes entre dos extracciones —Santos, Porto,
Emelec, Coventry, Modena, Paris FC, Rostov, Puebla, Botafogo-SP, Atl. Rafaela,
Real Oruro y Volos— desperdigados por 11 ligas: el patrón de fallos pasajeros.

Ya está arreglado: `apiGet` reintenta ante **cualquier** error (antes sólo
429/503) y ante cortes de red, cada club tiene una segunda oportunidad con
pausa larga, y al final la corrida **lista por nombre** los que quedaron sin
plantel más un conteo de clubes por liga. Si ves una liga con menos clubes de
los que debería, volvé a correr esa liga.

Para comparar dos versiones de la base y ver qué se perdió:
```js
// clubes que estaban en la base vieja y ya no están en la nueva
const clubes=DB=>{const m={};DB.forEach(r=>m[r[6]+'|'+r[5]]=1);return m;};
Object.keys(clubes(viejo)).filter(k=>!clubes(nuevo)[k]);
```

## ⚠️ La segunda nacionalidad decide el cupo: no se inventa

`nat2FromProfile` sacaba el segundo país de un regex sobre texto libre
(`"from <País1> <País2>"`). Con un país de DOS palabras partía el único país
del jugador y guardaba la mitad como si fuera otra nacionalidad:

| descripción real | nat / nat2 guardados | casos |
|---|---|---|
| `from United States` | `USA` + `STA` | 167 |
| `from Saudi Arabia` | `ARB` + `ARA` | 293 |
| `from Costa Rica` | `CRC` + `RIC` | 6 |
| — (ni país era) | `* ` + `RET` | 487 |

Eran **1.069 nat2 basura**, ya borrados de la base. No daban cupo de más (un
código inventado nunca coincide con la nacionalidad local) pero tapaban la
segunda nacionalidad de verdad. Ya está arreglado: `nat2FromProfile` sólo
acepta la LISTA estructurada de nacionalidades del perfil (nunca el texto
libre), `mapNat(nat, true)` devuelve `''` en vez de inventar un código con
`slice(0,3)`, y se descarta el nat2 igual al nat1.

El mismo `slice(0,3)` había roto **nat1**: 327 turcos quedaron como `TÜR`
(el mapa sólo conocía `turkey`/`türkei`, no `Türkiye`) y 87 marfileños como
`COT`. Dirigiendo en Turquía, los 327 turcos contaban como extranjeros. Los
alias que faltaban están agregados y la base normalizada (475 nat1 + 141 nat2).

Quedan **3.608 segundas nacionalidades válidas**, de las cuales 2.375 liberan
cupo en alguna liga.

## Estado auditado de los 3 bugs prioritarios

Re-auditados de cero sobre el código actual (`scratchpad/audit3.js` + `audit4.js`),
y ahora **blindados en la regresión** para que no puedan volver en silencio:

| bug | estado medido |
|---|---|
| `nat2` / cupos | 3.608 segundas nacionalidades, **0 basura**, 0 iguales al nat1, 0 con largo ≠3. `isForeign(nat,nat2,league)` con aridad 3 (la liga es opcional) y los 12 casos de la regla comunitaria correctos. **0 nacionalizados** contados como extranjeros por error |
| API | `fetch=0`, `XMLHttpRequest=0`, `tmapi/tmcoach/sportdb=0` en el juego, 0 URLs http fuera de las fuentes de Google, los 2 scripts locales. **0 peticiones** jugando una temporada + recorriendo toda la UI |
| `dtDemands` ≠ `dtAskList` | aridad 1 vs 0 · array de strings vs array de objetos `{id,label,desc,resist,argue,apply}` · las exigencias quedan en `G.dt.contract.demands`, los pedidos no dejan nada en `G`, y ninguno se cuela en el otro |

- **Nacionalizar da el pasaporte de la liga que dirigís**, no un `ARG` fijo.
  Verificado en 6 ligas: ARG→ARG, Portugal→POR, Premier→ING, MX→MEX,
  Turquía→TUR, MLS→USA, y en las seis el jugador deja de ocupar cupo.
- ⚠️ `naturalizePlayer(id)` **sólo abre el modal**; el que aplica es
  `confirmNaturalize(id)`. Si lo probás llamando al primero no pasa nada.
- ⚠️ **`autoFill` puede dejar huecos y eso es correcto.** Con 18 extranjeros
  forzados, cupo 5 y los lesionados de una temporada, puede no haber once
  jugadores LEGALES: el juego deja el puesto vacío antes que romper el cupo. La
  regresión verifica que nunca se pase, no que siempre llene 11.

## El juego NO pide nada por red

⚠️ **Desde la Fase 79 tampoco las tipografías**: antes venían de Google Fonts
(lo único externo que quedaba) y ahora están en `fonts/`. Desde el sitio,
`sw.js` guarda el juego en el teléfono y abre sin conexión.

`director-tecnico.html` no tiene un solo `fetch` ni `XMLHttpRequest`: la base
entra por `<script src="players-db.js">` y `<script src="dts-db.js">`, ambos
locales y con `onerror` que deja el array vacío. **Ojo: tienen que ser `.js`
con `window.PLAYERS_DB=[...]`, no `.json`** — un `fetch` de JSON no funciona
abriendo el archivo con `file://` (CORS), y el usuario juega así. El extractor
es una herramienta aparte que se corre a mano para regenerar la base; el juego
nunca lo llama. La regresión verifica que no se abra ninguna conexión.

## Estado del extractor (julio 2026)

| Fuente | Estado |
|---|---|
| SportDB `/clubs/{id}/players` | ✅ planteles, valores, altura, pie |
| SportDB `/players/{id}/profile` | ✅ **nacionalidad** (viene en `description`: "from Colombia") |
| `tmapi` (transfermarkt-api.fly.dev) | ❌ caída, 500 en todo |
| `tmcoach` (web de Transfermarkt) | ✅ DT desde `/mitarbeiter/verein/{id}` |

La nacionalidad cuesta **1 crédito por jugador**, por eso está detrás de un
checkbox aparte (`deepNats`). El Worker la cachea 30 días.

Los DTs salían **sólo** dentro del bucle que baja plantel por plantel, así que
actualizar los técnicos obligaba a rebajar todos los jugadores (y a pagar los
créditos). La búsqueda de clubes se extrajo a `clubsDeLiga(lg, li)` y ahora hay
un botón **"3b. Extraer SÓLO los DTs"** (`extractAll(true)` → `extractDTsOnly`)
que llega a la lista de clubes por standings —gratis, pocos pedidos— y hace UNA
consulta `tmcoach` por club. Medido con proxy simulado: 5 pedidos y 0 planteles
contra 12 pedidos del modo normal.

⚠️ El diagnóstico (`testExtras`) consultaba `tmapi` una vez **por club** aunque
ya supiera que está caída, y su `ERROR 500 en /clubs/189/players` no decía de
qué fuente venía — parecía que fallaban los planteles cuando lo que fallaba era
la API libre. Ahora la caída se late una sola vez (`tmapiDown`) y el error
nombra la fuente. La sonda `probeNats` también reconoce las rutas que **ya**
están cableadas (`YA_CONECTADAS`) en vez de pedir que se las pasen.

## Fase 38: la Primera Nacional, y la economía del club chico que ya estaba rota

### La segunda división se DERIVA, no se re-etiqueta

`players-db.js` lo regenera el extractor, así que retaggear a mano los clubes
del ascenso se pierde en la próxima extracción. En su lugar hay
`LIGA_DB={'Primera Nacional':'Liga ARG'}` + `ligaDB(lg)`: la liga nueva lee las
filas de `'Liga ARG'` y `clubesDeLiga()` le saca los 30 de `AR_CLUBS`. Metadatos
nuevos: `LIGA_TAM` 20, `LIGA_NAT` `['ARG']`, `CUPO_LIGA` 6, `DESCENSOS` 4,
`LIGA_PAIS` y `LIGA_NOMBRE`. Formato: todos contra todos ida y vuelta, **38
fechas** (`buildCalOtra`), sin zonas, sin Apertura/Clausura y **sin copa
continental** (`hayCopaCont()` / `objetivoCopa()`: el objetivo es *ascender*,
no "clasificar a la Libertadores (Top 4)" — un torneo que esa categoría no
juega).

⚠️ **`clubesDeLiga('Liga ARG')` estaba mal desde antes.** Ordenaba los clubes
por valor de plantel y se quedaba con los 30 primeros: metía a **Gimnasia (M),
Ciudad Bolívar y Midland** (que son del ascenso) y dejaba afuera a **Central
Córdoba (11,0M), Aldosivi (10,4M) y San Martín SJ (7,1M)**, que sí son de
Primera. La lista tiene que ser `AR_CLUBS`, no un ranking.

⚠️ **`squadFromDB` no habría encontrado una sola fila** de un club del ascenso
—filtra por `r[6]===lg` y en la base dice `'Liga ARG'`— y habría caído al
plantel inventado. Ahora pasa por `ligaDB()`. Verificado: **0 jugadores
inventados**.

⚠️ **`buildAllTeams` tenía el mismo filtro y ahí el síntoma era peor**: el mapa
de valores quedaba VACÍO, así que los 20 clubes del ascenso salían con `val=0`,
o sea **rep 35, 9.000 de capacidad y 2M de presupuesto, los veinte idénticos**.
Ahora hay **8 reputaciones distintas**.

### ⚠️ Y ahí apareció lo de verdad: NINGÚN club chico del juego podía sobrevivir

El ascenso fundía en la primera temporada, pero **no lo traía este feature**.
Medido con temporada completa y el mismo arnés, en tres ligas que ya eran
jugables:

| liga | club | rep | presup. | cierre | en rojo desde |
|---|---|---|---|---|---|
| Liga ARG | San Martín (SJ) | 39 | 3M | **−36,6M** | semana 8 |
| Paraguay | CS San Lorenzo | 35 | 3M | **−20,8M** | semana 8 |
| Venezuela | Anzoátegui | 38 | 3M | **−18,9M** | semana 8 |
| Liga ARG | Boca (control) | 78 | 28M | +60,6M | nunca |

**Todos** entraban en rojo en la semana 8. La causa son tres números planos:

1. **El sueldo era lineal.** `wage = rat*0.4`: un plantel de media 60 pagaba
   **2,8M/mes contra los 3,5M de Boca —el 80%— teniendo el 7% del valor**. Ahora
   es `wageDeRat()`, convexo con el **mismo exponente que ya usa
   `_negWageExpect`** (2.35) — una sola curva de sueldos en el juego, no dos — y
   anclado en la media de Boca. Medido por rat 50/60/70/80/90: **12/18/26/35/47k**
   (antes 20/24/28/32/36). Un rat 90 cobra **3,9×** lo de un rat 50; antes, 1,8×.
2. **La parte FIJA de los gastos era la misma para todos.** `_estructura` ya
   hacía que crecer saliera caro, pero base + cuerpo técnico + estadio + plantel
   = **3,6M/mes idénticos** para Boca y para un club de rep 39 con 24.000
   socios. `escalaEstructura()` la escala por reputación: **×0,27 con rep 39**.
   ⚠️ **Tiene TOPE en 1 a propósito**: escala hacia abajo nada más. La punta de
   arriba ya la cubre `_estructura`, que está calibrada (Fase 23), así que de
   Boca para arriba no se mueve un peso.
3. **El catálogo de sponsors arrancaba en `reqRep:48`** y el juego tiene clubes
   jugables en rep 35: un club de rep 39 llegaba a **0 de las 10 categorías** y
   cerraba el año con **cero plata de patrocinio**. Es el mismo agujero que la
   Fase 22 tapó por REGIÓN, ahora por REPUTACIÓN. Se agregó la gama baja (8
   marcas, `reqRep` 28-36, GLOBAL porque un sponsor modesto existe en los 24
   países): el club chico pasa a **7 categorías, 8,3M/temporada**.

⚠️ **La gama baja lleva `maxRep`** porque `weeklySponsors` elige con
`cand[random]` **uniforme**: sin tope, a Boca le ofrecerían la marca de 0,02 en
vez de Nike. `sponsorEnRep(s,rep)` es el portero y va en las **dos** vías (la
oferta semanal y `signSponsor` por id), igual que las cuatro vías de la Fase 16.
Y `!==undefined` en vez de `||`, como `cuposDescenso`.

Resultado, mismo arnés antes y después:

| club | antes | ahora |
|---|---|---|
| San Martín (SJ) | −36,6M | **−5,7M** |
| Anzoátegui | −18,9M | **+4,2M** |
| CS San Lorenzo | −20,8M | **+2,6M** |
| Almirante Brown (2ª ARG) | — | **−1,6M** |

⚠️ **Boca no se movió, pero NO se puede demostrar con el delta de temporada.**
Con el arnés que firma todos los patrocinios, 5 temporadas del **mismo código**
dan **77,2 · 68,5 · 77,9 · 117,9 · 59,1** — 59M de dispersión, más que
cualquier efecto buscado (la misma trampa de la Fase 32). La mediana pasa de
**77,2 a 82,0**, que cae adentro del ruido. Lo que sí prueba que no se movió son
los **deterministas**: ops/mes 5,0 → 5,0, sueldos/mes 3,5 → 3,4, masa salarial
864k → 858k por semana, y las categorías de sponsor de Boca 9 → 9.

⚠️ **El balance mensual es NEGATIVO hasta para Boca** (−3,6M/mes): el club se
sostiene con el borderó y los sponsors, que sí escalan. Si alguna vez hay que
apretar la economía, el lugar es `escalaEstructura` — no las cuotas ni la TV,
que son lo único que le queda a un club de rep 39.

## Fase 39: temporadas históricas — el mundo cerrado sale del dato

Transfermarkt guarda los planteles de **todas** las temporadas. El extractor
los baja a `players-hist-AÑO.js`, **un archivo por temporada** (~170 KB del
fútbol argentino; treinta años en un solo archivo serían 5 MB que el juego
cargaría siempre, aunque juegues 2026).

Los archivos **se enchufan solos**: el juego escribe con `document.write` los
`<script src="players-hist-AÑO.js">` de 1992 a 2026 y los que no están fallan en
silencio. Dejar el archivo en la carpeta lo hace aparecer en el selector, sin
tocar una línea.

⚠️ **`document.write` y NO `appendChild`**: un script agregado por JS carga
asíncrono y `PLAYERS_DB_HIST` no existiría todavía cuando arranca el juego.
⚠️ **Tienen que ser `.js`, no `.json`** — el usuario juega con `file://` y ahí
un `fetch` de JSON muere por CORS. La misma razón que `players-db.js`.

### El mundo cerrado no es una regla: es la consecuencia del dato

`aplicarTemporada(y)` cambia `window.PLAYERS_DB` entero y el resto del juego no
se entera, porque las ligas jugables, los clubes, los valores, los nombres de la
cantera y el mercado salen **todos** de esa misma global. Si el archivo de 2015
sólo trae fútbol argentino, `ligasJugables()` devuelve `['Liga ARG']` y listo.
**No hay un modo histórico que apagar ni una lista de ligas que filtrar.**
Verificado: con un 2015 inyectado, `ligasJugables()` da exactamente `Liga ARG`.

⚠️ **Hay CINCO cachés derivados de la base** y hay que tirarlos todos o el juego
mezcla dos mundos (valores de 2026 con planteles de 2015): `_tsValCache`,
`_rankCache`/`_rankSeason`, `_ynCache`, `_aiClubsCache`/`_aiClubsSeason` y
`_topLiga._v`. Están enumerados en `aplicarTemporada` para que agregar uno nuevo
sin sumarlo se note.

⚠️ **`_DB_SEASON` es una global y las globales NO se serializan** — el mismo bug
de `_LIGA_ELEGIDA` un escalón más abajo. El año va en **`G.dbSeason`** y
`loadGame` llama a `aplicarTemporada` **antes** que a `buildAllTeams`, porque
esa función ya lee `PLAYERS_DB`. Sin eso, una partida de 2015 recargada rearmaba
`TEAMS` con los planteles de hoy.

⚠️ **`P()` firmaba contratos hasta 2028 jugando 2015.** El año base caía a
**2026 fijo** porque `squadFromDB` corre DENTRO del literal que crea `G`, o sea
cuando `G.season` todavía no existe: todo el plantel quedaba con treinta años de
vínculo y se rompían precontratos, libres y el descuento por contrato corto.
Ahora cae a `tempActual()`. Medido: contrato máximo **2018**, no 2028.

Verificado de punta a punta: sin archivos no aparece el selector · con 2015
aparece y cambia la base · mundo cerrado · Boca 2015 juega con plantel de 2015 ·
temporada completa de 48 partidos y salto a 2016 sin rivales de otro mundo ·
sobrevive al guardado con las dos globales ensuciadas · volver a 2026 no deja
restos.

### 🛑 El extractor histórico NO está verificado contra Transfermarkt

Se programó **sin poder hacer un solo pedido a transfermarkt.com**: el
contenedor donde se trabajó sólo tiene salida a GitHub. Lo que está probado es
el **parser contra el layout conocido** (17 asserts en `scratchpad/kader.js`:
nombre con acentos, dorsal, posición, edad, doble nacionalidad, altura, pie, el
contrato como la ÚLTIMA fecha de la fila, y el valor en los dos formatos que usa
TM — `€1,20 mill.` de la versión .es y `€1,200,000` de la .com). Lo que **no**
está probado es que el sitio tenga hoy ese layout.

Dos ramas nuevas en el Worker (`cloudflare-worker/sportdb-cache.js`), gratis y
sin créditos porque bajan el HTML server-rendered:

| | |
|---|---|
| `api=tmkader&path=/verein/{id}/saison/{año}` | el plantel de ese club en ese año |
| `api=tmclubs&path=/wettbewerb/{id}/saison/{año}` | los clubes de esa liga ese año |

⚠️ **Las dos SÓLO están en el Worker**, no en la función de Netlify.

**Todo está diseñado para que un fallo sea legible en UNA vuelta**, que es lo
único sensato cuando no se puede probar:
- las dos ramas devuelven **siempre** un bloque `diag` (`filas`, `parseados`,
  `conValor`, `conNac`, `conPos`) — si `filas` es 0 cambió el contenedor de la
  tabla; si `filas`>0 y `parseados` es 0, cambió la fila;
- con `&debug=1` viene además **el HTML crudo de la primera fila**;
- el botón **🩺 Diagnosticar una temporada** del extractor lo imprime entero;
- **una respuesta vacía NO se cachea**: cachear un fallo de parseo lo dejaría
  clavado 30 días y parecería que el club no existe (el bug de los 12 clubes
  perdidos, otra vez);
- los **IDs de competición son campos de la UI** (`AR1N` / `ARG2` por defecto),
  no constantes en el código: si TM los cambió, se corrigen sin tocar nada.

⚠️ `rawGet` del extractor **pegaba siempre en Netlify ignorando el Worker** y
cortaba el cuerpo en 400 caracteres, así que un diagnóstico podía decir "tu
proxy no lo soporta" con un Worker que sí lo soporta, y nunca mostraba el HTML.
Arreglado, y el `&debug=1` va como parámetro suelto: adentro de `path` se lo
comía el `encodeURIComponent`.

### Fase 40: el simulacro de extracción 2025, y los 4 bugs que destapó

No se puede pedirle nada a transfermarkt.com desde donde se programa esto
(el proxy devuelve **403 en el CONNECT** para `transfermarkt.com`, `.es`,
`transfermarkt-api.fly.dev` y `api.sportdb.dev`; el README del proxy dice que
un 403 así es política y que se reporte en vez de buscarle la vuelta). Pero
**todo lo que pasa después del fetch sí se puede probar**, y ahí estaba lo roto.

`scratchpad/hist2025.js` fabrica el HTML tal como lo sirve TM (20 clubes × 25
jugadores), lo pasa por el parser REAL del Worker (`parseKader`/`parseClubes`)
y por las funciones REALES del extractor (`histFila`, `mapPos`, `mapNat`,
`parseContractYear`), y escribe `players-hist-2025.js` **exactamente** como lo
escribiría `histDescargar`. Después `hist2025b.js` levanta el juego con ese
archivo en la carpeta, sin inyectar nada.

La conversión salió limpia de una: 500 filas, 500 parseadas, **0 posiciones
UNK, 0 nacionalidades UNK, 0 `nat2` basura, 0 edades fuera de rango, 0 valores
en cero**, pies `der/izq/amb`, contratos 2026-2028. Lo que estaba roto era el
JUEGO, no el extractor:

| bug | síntoma medido |
|---|---|
| **`AR_CLUBS` es la Primera de 2026** | `clubesDeLiga('Liga ARG')` devolvía **13 de los 20** clubes del archivo: todo club que hoy no está en Primera se borraba en silencio |
| **la liga se armaba igual con 30** | `arBuildZones` rellenaba con los 10 que faltaban de la lista de hoy → 17 rivales que ese año no existían, con plantel inventado |
| **`TEAMS` no se limpia** | el selector mostraba **36 clubes argentinos**, mezclando 2025 y 2026 |
| **`_tsLigasCache`** | el wizard seguía ofreciendo las **25 ligas** de 2026 aunque `ligasJugables()` ya decía sólo `Liga ARG` |

⚠️ **El primero es el patrón de "clubes que desaparecen sin que nadie se
entere"**, el mismo que ya costó 12 equipos en la extracción. En 2015 jugaban
Olimpo, Nueva Chicago, Crucero del Norte y Arsenal: filtrar ese año contra la
lista de hoy los tira a todos.

Arreglado con **una sola fuente de verdad**: `clubesDeCategoria(lg)` —que la
Liga ARG resuelve por `clubesPrimera()` y el resto por el corte por valor— y la
usan `buildAllTeams` **y** el paso 3 del wizard, que la tenían escrita cada uno
por su lado. `clubesPrimera()` deriva la lista **de la base cargada** cuando
`esHistorica()`, que a su vez es derivado (`PLAYERS_DB !== _PDB_ACTUAL`), no un
flag nuevo.

⚠️ **Las zonas exigen 30 clubes de verdad** (`_zonasOK` en `buildCal`). Con 20
va al formato común, todos contra todos ida y vuelta — reproducir el formato
REAL de cada año sería un motor por temporada, que es la misma razón por la que
Colombia y México no tienen zonas. Y el rótulo de la tabla sale ahora de
`juegaZonas()` (¿hay `G.arPhases`?) en vez de `esLigaARG()`: si no, le explicaba
el Apertura/Clausura a un año que no lo juega.

⚠️ Los cachés a tirar en `aplicarTemporada` pasaron de cinco a **siete** más el
purgado de `TEAMS` (sólo los `generado:true`; los 5 curados se quedan).

Medido después, con el archivo de 2025 en la carpeta y sin inyectar nada:
selector con **20 botones y 0 clubes de 2026** · Boca 2025 con plantel de 2025,
**38 fechas contra los 19 rivales del año**, sin zonas · temporada completa de
39 partidos, 11º de 20 · guardado y carga con las dos globales ensuciadas ·
salto de temporada sin rivales de otro mundo · volver a 2026 deja 17.108 filas
y 25 ligas.

### ⚠️ Y el check de la regresión que escribí en la Fase 38 no probaba nada

`const rivales=[...new Set(G.calendar.map(m=>m.opp))]` — **el campo no se llama
`opp`**: las fechas de `G.calendar` tienen `home`/`away`. Ese array daba `[]`
siempre, así que el assert de "sin rivales de Primera" pasaba en verde sin
ejercitar nada. Es el **quinto** pase vacío documentado en este proyecto
(después del check de memoria con `every` sobre arrays vacíos, la temporada que
contaba iteraciones, los playoffs con 2 llaves y el `phoneMsgs.length`).

El check histórico también era demasiado amable: usaba 30 clubes sacados de la
base actual, o sea que **ninguno de los cuatro bugs de arriba lo habría puesto
en rojo**. Ahora fabrica un 2015 de **20 clubes con dos que hoy no existen en
Primera** (`Olimpo BB`, `Nueva Chicago`) y verifica las cuatro cosas por
separado: que no se borre ningún club del año, que `TEAMS` no arrastre ninguno
de 2026, que se juegue contra los del año y que no haya zonas.

### ⚠️ Los 5 argentinos curados sobreviven al purgado de `TEAMS`, y está bien

El check nuevo lo agarró: tras cambiar de temporada, `TEAMS` seguía teniendo un
club argentino que el 2015 de prueba no traía. Son los **5 curados a mano**
(Boca, River, Racing, Independiente, San Lorenzo), que NO llevan
`generado:true` y por eso no se borran — guardan colores, escudo y el borderó
escrito a mano que `buildAllTeams` no puede reproducir (Fase 23). Borrarlos
para que el check diera verde habría perdido esos datos para toda la sesión.

Lo que importa no es que la bolsa quede limpia sino que **no se pueda LLEGAR a
un club de otro año**, y eso ya estaba cerrado: el paso 3 del wizard filtra por
`clubesDeCategoria` y `buildCal` nunca lee `TEAMS` para armar la liga. El check
ahora afirma las dos cosas por separado, y juntas son más fuertes que el assert
que tenía: el **selector muestra exactamente** los clubes del año, y si algo de
otro año quedó en `TEAMS` sólo puede ser uno de los curados (un `generado`
colado sigue dando rojo).

⚠️ **`players-hist-2025.js` NO está en el repo y no tiene que estarlo**: son
datos sintéticos para probar el pipeline. El archivo de verdad lo genera el
usuario con el extractor y lo deja en su carpeta.

### Fase 41: la primera corrida real contra Transfermarkt — y el error que no se leía

El usuario corrió el histórico 2015-2026 desde el sitio de Netlify. Resultado:
**12 temporadas vacías, 24 pedidos, `ERROR 400 en /wettbewerb/AR1N/saison/2015
(fuente: tmclubs)` repetido 24 veces**, y nada que dijera por qué.

El 400 es correcto y esperable —**los planteles históricos sólo están en el
Worker de Cloudflare**, no en la función de Netlify (decisión de la Fase 39:
el parser son ~150 líneas y tenerlo en los dos lados serían dos fuentes de
verdad)—. Lo que estaba mal era **todo lo demás**:

| | antes | ahora |
|---|---|---|
| pedidos para descubrirlo | **24** | **1** |
| el mensaje del proxy llegaba a pantalla | ❌ nunca | ✅ |
| decía qué hacer | ❌ | ✅ |

⚠️ **`apiGet` logueaba el status pero NUNCA el cuerpo**, que es justo donde el
proxy explica el error. La función de Netlify devolvía el texto exacto
—"api=tmclubs sólo está en el Worker de Cloudflare: pegá su URL en el
campo…"— y moría ahí adentro. Ahora el cuerpo se imprime (hasta 400 chars) y
el log dice **por qué proxy** salió el pedido.

⚠️ **Un fallo de CONFIGURACIÓN no se reintenta 24 veces.** `extraerHistorico`
hace ahora un **preflight**: un solo `tmclubs` antes del bucle. Si vuelve 400
(el proxy no conoce la fuente) o **0** (no se llega al proxy), corta y explica.
Un 500/502 avisa y sigue, porque ese sí puede ser pasajero.

⚠️ **Cortar sólo con 400 no alcanzaba, y lo dijo la medición.** Probado con un
Worker inalcanzable: `rawGet` devuelve **status 0** (el fetch ni sale) y la
corrida seguía las 24 vueltas igual. Verificado con la red interceptada, los
dos casos cortan en **1 pedido**:

| escenario | mensaje |
|---|---|
| sin Worker (Netlify) | "Los planteles históricos SÓLO salen por el Worker… Pegá la URL" |
| Worker que no responde | "No responde `<url>` — revisá que esté bien escrita y desplegado" |
| Worker viejo (400) | "Actualizalo con `cloudflare-worker/sportdb-cache.js` del repo" |

Y si **todas** las temporadas salen vacías con el proxy andando, el resumen
final ya no se limita a listarlas: dice que no es un problema de un año —o
cambiaron los IDs de competición, o cambió el HTML— y manda a 🩺 Diagnosticar,
que es lo único que permite distinguirlos.

⚠️ En ese momento **seguía sin verificarse que el parser casara con el HTML
real de TM**: el 400 frenó antes de llegar al sitio. **Ya está verificado** —
ver la Fase 43, con cinco temporadas bajadas de verdad.

### Fase 42: `?api=ping` — porque no había forma de saber si el Worker estaba actualizado

El usuario desplegó su Worker, abrió la URL en el navegador y vio
`{"error":"Missing API key"}`. Esa respuesta **no dice nada**: la devuelven
IGUAL la versión vieja y la nueva, porque sin parámetros `api` cae en
`flashscore` y ahí sí hace falta key. Verificado corriendo el archivo real del
Worker en un server local:

| | URL pelada | `?api=ping` |
|---|---|---|
| Worker **nuevo** | `{"error":"Missing API key"}` | `{ok, version:'2026.09-hist', historicos:true, cacheKV}` |
| Worker **viejo** | `{"error":"Missing API key"}` | `{"error":"Missing API key"}` |

O sea: **la pregunta "¿tomó el deploy?" no tenía respuesta**, y eso ya costó dos
vueltas completas. `?api=ping` la contesta y no pide key a propósito — tiene que
poder abrirse desde la barra del navegador.

Devuelve también **`cacheKV`**, que importa: un Worker recién creado desde el
dashboard no trae el binding KV, así que anda pero re-baja cada temporada entera
en vez de servirla del caché.

El extractor tiene el botón **🔌 ¿Mi Worker está actualizado?**, verificado
contra el código REAL del Worker (no una imitación) en los tres casos:

| Worker | lo que dice |
|---|---|
| nuevo | ✅ ACTUALIZADO — versión, fuentes, y si le falta el KV |
| viejo | ✗ WORKER VIEJO + los pasos exactos para actualizarlo |
| inalcanzable | ✗ NO RESPONDE + revisá la URL y el deploy |

⚠️ **Los mensajes ya no asumen que el Worker se llama `sportdb-cache`.** El del
usuario es `round-flower-f1cc` (el nombre que pone Cloudflare solo), así que
mandarlo a buscar "sportdb-cache" en el dashboard lo habría hecho buscar algo
que no existe.

### 🔶 El check `dilemas` es FLAKY — está sin arreglar, no sin ver

Medido sobre el MISMO código, cinco corridas: **verde 4, rojo 1**. En la roja
cayeron tres sub-flags a la vez (`destraba`, `saveViejo`, `indisciplina`).
Es el mismo patrón que ya tuvo `personalidades`, que se arregló fijando a mano
lo que el motor sortea; acá el pool de dilemas también es aleatorio por corrida.

**No se tocó el producto por esto**: antes de mover nada hay que verificar el
mecanismo aislado, que es la lección que este archivo ya repite cuatro veces
("el check falla por el vecino"). Queda anotado para pinchar el sorteo como se
hizo con `personalidades` — pero si lo ves rojo, **corré la regresión de
nuevo antes de creerle**.

## Fase 43: la primera extracción REAL — 2021-2025 en la carpeta

El usuario corrió el extractor contra Transfermarkt y bajó cinco temporadas.
Es la primera evidencia de que **el parser casa con el HTML real del sitio**,
que era lo único que este archivo tenía anotado como sin verificar. Andaba: 500
de 500 filas parseadas por club, 0 posiciones UNK, 0 nacionalidades UNK, 0
edades fuera de rango y planteles completos. Lo que vino mal fue todo lo de
alrededor, y son cinco cosas distintas.

Después llegaron veintiuna más (2000-2020) y **ya son VEINTISÉIS temporadas
en la carpeta**, de 2000 a 2025, **sin un solo hueco**. Todas vinieron limpias de valores y de
nacionalidades: lo único que traían era el mismo problema de los nombres,
porque el usuario las bajó con el extractor de antes.

| temporada | jugadores | clubes (Primera + Nacional) |
|---|---|---|
| 2000 | 693 | 16 + — |
| 2001 | 723 | 20 + — |
| 2002 | 825 | 18 + — |
| 2003 | 853 | 17 + — |
| 2004 | 602 | 16 + — |
| 2005 | 781 | 17 + — |
| 2006 | 955 | 22 + — |
| 2007 | 942 | 17 + — |
| 2008 | 1.271 | 17 + 20 |
| 2009 | 1.408 | 20 + 20 |
| 2010 | 1.484 | 20 + 20 |
| 2011 | 1.516 | 20 + 20 |
| 2012 | 1.493 | 19 + 20 |
| 2013 | 1.955 | 16 + 22 |
| 2014 | 2.283 | **30** + 22 |
| 2015 | 1.896 | **30** + 22 |
| 2016 | 2.261 | **30** + 23 |
| 2017 | 2.104 | 28 + 25 |
| 2018 | 2.109 | 26 + 25 |
| 2019 | 2.683 | 24 + 32 |
| 2020 | 2.773 | 26 + 35 |
| 2021 | 2.542 | 28 + 37 |
| 2022 | 2.541 | 28 + 37 |
| 2023 | 3.277 | 28 + 38 |
| 2024 | 2.609 | 28 + 36 |
| 2025 | 1.821 | 27 + 36 |

### ⚠️ El nombre del club salía del SLUG de la URL

`parseClubes` cae al slug cuando el `<a>` no trae `title` ni texto, y eso es lo
que pasa en la página de competición: llegaron **"club atletico boca juniors"**,
**"cd riestra"** y **"club atletico central cordoba sde "** (con espacio al
final). De 77 clubes distintos, **75 vinieron del slug**.

No es cosmético: el juego indexa los clubes **por nombre**. Con el slug, Boca
1994 juega sin escudo, sin sus colores y en un estadio genérico, porque los 5
`TEAMS` curados a mano, `STADIUMS_DB` y los clásicos se enganchan por ahí.

`HIST_CLUB_NOM` (77 entradas) + `histClubNombre()` viven en **el extractor**, no
en el juego: el que genera el dato es el que lo tiene que dejar bien. La clave
es el slug NORMALIZADO, así que la misma entrada sirve venga el nombre del
`title` o del slug. El club que no está en la tabla **se nombra en el log** en
vez de quedarse en minúscula en silencio.

⚠️ **La tabla es a mano y tiene que serlo.** Se probó un emparejador
automático contra los clubes de la base actual y los errores eran del peor tipo:
"defensores de belgrano" → **Belgrano**, "gimnasia y esgrima de jujuy" →
**Gimnasia** (que es la de La Plata), "independiente rivadavia" →
**Independiente**, "atletico racing cordoba" → **Racing Club**. Cuatro clubes
fusionados con un grande por parecido de nombre.

### ⚠️ "€930,000" se leía como 930 MILLONES

`valorEnMillones` normalizaba los separadores con "el último manda", que es
correcto para `€1,20 mill.` pero no para el formato sin unidad de la .com:
`€930,000` son 930 mil euros y quedaban en 930. Un jugador de Patronato valía
más que todo el fútbol argentino junto. Y la alternancia `(bn|m|k|mil|th)`
hacía que la `m` ganara antes que `mil`, así que **"€930 mil" también daba 930
millones**.

Ahora la unidad se lee entera y **sin unidad los separadores son de miles,
siempre**. 15 casos verificados (los dos formatos de TM, `Th.`, `mil`, `mill.`,
`mrd.`, euros crudos). El umbral viejo (`v>=10000 ? v/1e6 : v`) también se fue:
dejaba pasar `€2.500` como 2.500 millones.

### Dos categorías, un mismo club, y filas repetidas

Un club puede aparecer en las **dos** competiciones del año (medido en 2025:
Godoy Cruz, 34 filas repetidas). Si se baja dos veces, el plantel queda
duplicado y el club sale en las dos categorías. Ahora gana la primera, que es
Primera, y dentro de cada plantel se descarta el mismo nombre repetido. Total
sobre las cinco temporadas: **77 filas**.

### ⚠️ La 2ª división histórica venía etiquetada y el juego la leía como Primera

Los archivos traen la categoría REAL de cada club (`Liga ARG` / `Primera
Nacional`), que es mejor dato que el corte por valor. Pero `ligaDB` mandaba a
leer `Primera Nacional` bajo la etiqueta `Liga ARG` —el alias que necesita la
base actual, donde las dos categorías comparten etiqueta— y después le restaba
los de Primera. Medido con el 2023 real: **Primera 28 clubes ✓, Primera
Nacional 0**.

`tagsDB()` (cacheado, el **octavo** caché que tira `aplicarTemporada`) dice qué
etiquetas trae la base cargada y `ligaDB` prefiere la que existe. Derivado del
dato, sin flag nuevo.

⚠️ **La Nacional se recorta a 20 clubes** (`LIGA_TAM`) aunque el año tenga 38:
38 clubes son 74 fechas y la temporada no entra en el calendario. Es la misma
razón por la que Colombia y México no tienen zonas. La Primera sí entra entera
(28 clubes = 54 fechas, semanas 4-57) y la temporada se juega y se cierra bien:
medido con Boca 2023, 58 partidos, 2º con 122 puntos, salto a 2024 sin rivales
de otro mundo y guardado/cargado con las dos globales ensuciadas.

### ⚠️ Y apareció un candado en el juego NORMAL: el 🏋️ Predio

Probando el histórico, el club se quedó clavado en la semana 3 día 7. No era
del histórico: `advanceDay` se planta en el día 7 hasta que se juegue la fecha,
y los amistosos de pretemporada son los **únicos** partidos de las semanas 1-3.
`bookFriendlies` los repartía con `i%PRE_SEMANAS`, así que con menos amistosos
que semanas las últimas quedaban vacías. Medido en la partida normal de 2026:

| opción | amistosos por semana | hasta dónde llega el reloj |
|---|---|---|
| ✈️ Asia (4) | 2 · 1 · 1 | semana 25 |
| 🏖️ Verano (3) | 1 · 1 · 1 | semana 25 |
| **🏋️ Predio (2)** | **1 · 1 · —** | **semana 3, con 2 partidos jugados** |

Y cerrar el modal con la ✕ o con "no viajar" era peor: **cero** amistosos y el
candado en la semana 1. Ahora `bookFriendlies` garantiza uno por semana de
pretemporada (el predio pasa de 2 a 3), la ✕ pasa por `preseasonSaltear()` —que
reserva los amistosos igual— y el aviso del día 7 dice la verdad cuando no hay
partido. Medido: el predio llega a la semana 22.

⚠️ Se salía tocando "simular" (que salta al próximo partido), pero **"pasar el
día" estaba muerto** y no había nada en pantalla que lo explicara.

### ⚠️ La temporada 2025 es, en realidad, el plantel de hoy

Transfermarkt, para la temporada en curso, sirve el plantel ACTUAL. Medido con
Marcos Rojo: 30/31/32/33 años en 2021-2024 (coherente con cada año) y **36 en
2025, ya en Racing** — o sea el plantel de 2026. Por eso 2025 tiene menos
jugadores (1.821, mediana 29 por club) y por eso Godoy Cruz aparecía en la
Nacional. No hay nada que arreglar en el código: es cómo responde el sitio.
Las **temporadas viejas sí son del año** (Mastantuono 14/15/16 en 2022/2023/2024).

⚠️ La lista de clubes de cada año la da la página de competición y **viene
corrida un año** respecto de la temporada que juega el archivo (el "2023"
trae la Primera del 2024). Los PLANTELES sí son del año pedido, que es lo que
importa; la categoría de un club suelto puede no coincidir.

### Lo que blinda la regresión

El check `temporadas históricas` prueba el MECANISMO con un 2015 fabricado; el
nuevo, `temporadas reales`, prueba el DATO que está en la carpeta: 0 nombres
sacados del slug, 0 con espacio al borde, 0 filas repetidas, 0 clubes en las dos
categorías, 0 valores disparados, 0 nat/pos UNK, 0 `nat2` inventado, mundo
cerrado en 2 ligas, la Nacional jugable con plantel real y **Boca enganchando el
`TEAMS` curado**. Si una extracción futura vuelve a traer slugs, se pone rojo.

⚠️ **Y el check nuevo daba por sentado que River siempre está en Primera.**
Se puso rojo con 2011 — donde River está en la B, que es justamente lo que
prueba que la categoría sale del año y no de hoy. Ahora exige **Boca** en
Primera (nunca descendió) y de River sólo que ESTÉ en alguna de las dos.

⚠️ Y el check viejo tuvo que aprender a convivir con los archivos de verdad:
`sinArchivos` y `limpio` comprobaban `!hayHistoricos()`, que era cierto sólo
mientras la carpeta estuviera vacía. Ahora el check vacía `PLAYERS_DB_HIST`,
mide, y lo restaura.

### Lo que agregaron las veintiuna temporadas viejas (2000-2020)

- **18 clubes que no existían en la tabla de nombres**, y los nombró el log
  igual que estaba pensado: Olimpo, Crucero del Norte, Atl. Paraná, Boca
  Unidos, Douglas Haig, Estudiantes SL y Juventud Unida (G) en 2016-2020;
  Dep. Merlo, Sp. Desamparados, Sp. Belgrano (SF), Villa San Carlos, Guaraní
  A. Franco, Unión (MdP) y Juventud Unida (SL) en 2011-2015; y Tiro Federal,
  Sp. Ben Hur, Sp. Italiano y CAI en 2006-2010; y Alte. Brown (Arr.) y
  Gimnasia (CdU) en 2000-2004. Se agregan en una línea cada uno, y el aviso
  funcionó en las cinco tandas: ni un club quedó en minúscula en silencio.
  ⚠️ **Alte. Brown (Arr.) es el de Arrecifes**, no el Almirante Brown de
  Isidro Casanova que ya estaba en la tabla: dos clubes distintos con el
  mismo nombre corto.
- ⚠️ **Belgrano sale en las DOS competiciones en 2019, 2020 y 2021**, con dos
  slugs distintos (`Club Atlético Belgrano` y `ca belgrano`). Verificado que es
  el mismo club y no dos: los planteles coinciden **36/36, 55/55 y 31/31
  nombres**. De ahí salen las 39 y 56 filas repetidas de esos años — y quién
  gana el empate lo decidió recién el dato de 2011-2013 (ver abajo).
- **2016 tiene 30 clubes de Primera, así que SÍ juega con zonas** (`_zonasOK`)
  — Apertura + Clausura + playoffs, el formato argentino completo, con
  `AR_CLASICOS` filtrado a los clubes que ese año existen. Medido: Boca 2016
  con Tévez, Bentancur, Cardona y Rossi gana el Apertura y sale 2º en la anual.
  2014 y 2015 también llegan a 30 y juegan igual; de los quince años son los
  únicos tres. Medido además: Boca 2011 (Orión, Ustari, un Paredes de 18) juega
  38 fechas contra los 19 del año y River 2013 (Barovero, Driussi) 30 fechas
  contra los 15, los dos sin un jugador inventado y en su cancha real. Y más
  atrás todavía: Boca 2006 (Riquelme, Bobadilla, Caranta) sale campeón en 46
  partidos y River 2009 (Buonanotte) termina 2º en 42.
- ⚠️ **Los rivales de copa NO son del año.** La Libertadores y la Copa
  Argentina salen de listas escritas a mano (`INT_POW`, `caPool`), así que Boca
  2016 se cruza con Always Ready y LDU Quito de la lista de hoy. El TORNEO
  local sí es del año; el internacional no, y arreglarlo es bajar los cuadros
  históricos de cada copa, no un parámetro.
- **El contrato lo arregla `P()` solo y no hay que tocar el dato.** Un tercio de
  las filas viejas trae un contrato ya vencido para ese año (el parser toma la
  ÚLTIMA fecha de la fila y a veces es la de llegada): `(contractUntil >= _yr)`
  lo descarta y pone uno plausible. Verificado que los años se agrupan donde
  corresponde — el archivo 2018 tiene el pico en 2018/2019 y el de 2023 en
  2023/2024. Queda un ~1% con contratos largos de verdad, que es dato real.

### ⚠️ En 2011-2013 la lista de Primera que devuelve TM es la de HOY

Es el hallazgo caro de los años viejos, y no se ve mirando: los clubes de
Primera de 2011 y 2012 son **exactamente los 28 de 2025**, y los 26 de 2013
son un subconjunto de esos. Los PLANTELES sí son del año —salen de
`/verein/{id}/saison/{año}`, que es otra página—, pero la división no.

La prueba es un conteo, no una impresión: cuánto comparte la Primera de cada
año con la de 2025.

| año | 2011 | 2012 | 2013 | 2014 | 2016 | 2019 | 2022 | 2023 |
|---|---|---|---|---|---|---|---|---|
| clubes en común con 2025 | **28/28** | **28/28** | **26/26** | 20/30 | 21/30 | 21/25 | 26/28 | 28/28 |

De 2014 en adelante la serie crece de a poco hasta 2025, que es lo que hace la
historia de verdad. En 2011-2013 está pegada al techo: es la lista de hoy.

⚠️ **Ojo al medir esto**: comparar los nombres YA canónicos con
`histClubNombre` los rompe (`'Atl. Tucumán'` vuelve como `'Atl Tucuman'`) y la
primera medición dio 14/28 — el bug estaba en el instrumento. Normalizá los dos
lados con `histNorm` antes de comparar.

**La lista del ASCENSO sí es del año** (la de 2011 trae River, Quilmes,
Chacarita, Merlo, Desamparados), así que de ahí sale la regla: **cuando un club
aparece en las dos competiciones, gana la SEGUNDA**. Verificada en los 14 casos
que existen —los 8 de 2011, los 9 de 2012, los 10 de 2013, Belgrano 2019-2021
y Godoy Cruz 2025— y en todos es lo históricamente correcto:

| | con "gana Primera" | con "gana la segunda" |
|---|---|---|
| River 2011 | Primera | **B** ✓ (descendió en junio de 2011) |
| Independiente 2013 | Primera | **B** ✓ (descendió ese año) |
| Belgrano 2019-2021 | Primera | **B** ✓ |
| Primera 2011 | 28 clubes | **20**, que es el tamaño real de ese torneo |

⚠️ **NO se parchearon los archivos: la regla vive en el extractor**, donde el
club que ya vino en la otra competición no se vuelve a bajar (el plantel es el
mismo) y sólo se le **cambia la etiqueta**. Los quince archivos se
re-generaron con ella, así que una extracción nueva da exactamente lo mismo.

⚠️ **Sigue sin ser el torneo de ese año, y conviene no venderlo como tal.**
Con la corrección, la Primera 2011 tiene los 20 que corresponden, pero adentro
hay **Riestra, Barracas Central, Central Córdoba y Platense** —que ese año
estaban en el ascenso— y faltan Olimpo, All Boys, Arsenal, Colón y Rafaela. El
arreglo de verdad es bajar 2011-2013 con el ID de competición VIEJO de TM (la
Primera División anterior a la Superliga), si es que existe uno aparte; el
campo del extractor ya está para eso. De 2014 en adelante la lista es del año
y no hace falta nada.

### ⚠️ Antes de 2008, TM no cubre el ascenso — y una liga sin planteles NO se ofrece

Es el límite que trajeron los años viejos, y no tiene nada que ver con el
parser: el sitio directamente no tiene esas fichas. La medida que importa no es
"cuántos clubes hay" sino **cuántos tienen plantel de verdad** (15+ fichas),
porque a los demás `squadFromDB` les inventa el equipo entero:

| año | Primera | 2ª división |
|---|---|---|
| 2000 | 16 de 16 | **2 de 12** |
| 2002 | 16 de 18 | **5 de 11** |
| 2003 | 16 de 17 | **6 de 11** |
| 2006 | 17 de 22 | **8 de 15** |
| 2005 | 16 de 17 | **4 de 8** |
| 2007 | **15 de 17** | **7 de 20** |
| 2008 en adelante | 16-30 de 16-30 | **20 de 20** |

(2001 y 2004 directamente vuelven con la 2ª vacía o casi.)

**La Primera nunca cae ahí** —lo peor es 2007 con 15 de 17— así que el corte
separa exactamente lo que hay que separar. `ligasJugables()` ahora exige
**10 clubes con 15+ fichas** (`LIGA_MIN_CLUBES` / `LIGA_MIN_PLANTEL`) en vez de
contar clubes a secas, y con eso la 2ª división anterior a 2008 **desaparece
del selector**. Verificado que **no toca ninguna de las 25 ligas de la base
actual**: están todas al 100% (30/30, 20/20, 18/18…).

⚠️ Y hay una coincidencia que conviene entender: los clubes flacos de Primera
son casi siempre **los mismos que la lista de hoy metió de prestado** (Central
Córdoba, Barracas C., Sarmiento, Talleres). Están flacos *porque* ese año
militaban tres categorías más abajo y TM no los cubría. O sea que las dos
fallas —lista moderna y plantel incompleto— se explican con el mismo dato.

Los grandes están completos siempre: **Boca 2000 trae 50 fichas y River 48**.
Medido jugando: Boca 2000 (Óscar Córdoba, Abbondanzieri) sale campeón en 34
partidos, River 2003 (un Carrizo de 20, Celso Ayala) en 36, y Boca 2005
(Abbondanzieri, Bobadilla, Palermo) y River 2005 (Germán Lux y un **Gallardo
de 30, como jugador**) en 36 cada uno.

⚠️ **Un archivo que se vuelve a bajar puede ser idéntico al que ya está.** El
2004 llegó dos veces —la primera con la 2ª división vacía, que parecía una
corrida a medias— y comparando fila por fila salieron **602 idénticas, 0
diferencias**: no era una extracción incompleta, es lo que TM tiene de ese año.
Antes de re-instalar un archivo repetido, compará; si no, se reescribe por
nada y se pierde el rastro de qué cambió.

### ⚠️ Un arnés que no drena bien los dilemas informa una temporada de 7 fechas

River 2009 "terminó" con **7 partidos jugados y campeón con 9 puntos**, y el
juego estaba perfecto: el arnés resolvía los dilemas recorriendo `G.dilemas`
con `d.did`, y el que FRENA lo devuelve `dilemaBloqueante()` y se contesta por
`d.id`. Con eso arreglado la misma corrida da **42 partidos y 2º puesto**.
Es otra vez el instrumento y no el producto: **antes de creerle a una
temporada corta, revisá el drenaje**. La regresión ya lo hace bien
(`dilResolver()`), así que lo correcto es copiar de ahí y no escribirlo de
nuevo.

🔶 **`la fatiga no separa` es FLAKY**, como `dilemas`. El umbral es
`roto > sano*1.35` sobre 4.000 tiradas de Poisson y se cae por centésimas
(medido: 1,64 contra 1,647 de umbral, y verde en la corrida siguiente con el
mismo código). Si lo ves rojo, corré de nuevo antes de creerle.

## Fase 44: la inflación del mercado — un año viejo no se mide con la plata de hoy

El síntoma que reportó el usuario: **el mejor jugador del 2000 tenía 69 de
media**. La media sale del VALOR (`valToRat` es logarítmica) y la plata del
fútbol creció, así que una liga vieja entera quedaba aplastada contra el piso.

### El factor se DERIVA, no se escribe a mano

No hay índice de inflación en el código ni traído de memoria: se compara **la
misma liga contra sí misma**, el promedio de los 10 valores más altos de la
Primera de ese año contra el de 2026 (`_inflAncla`). Medido:

| año | 2000 | 2003 | 2005 | 2010 | 2015 | 2020 | 2025 |
|---|---|---|---|---|---|---|---|
| factor | **×6,86** | ×5,52 | ×1,70 | ×1,79 | ×1,11 | **×0,87** | ×0,87 |

⚠️ **No es una curva suave y eso importa**: la corrección es fuerte hasta 2003
y de 2004 en adelante es casi nada. En 2017-2020 el factor es **menor que 1**
—esos años la liga argentina valía MÁS que hoy— y se corrige para abajo, que es
lo consistente: la escala tiene que significar lo mismo en los 26 años.

Como el rating es logarítmico, multiplicar el valor **suma puntos fijos**:
×2 son +3,3 y ×10 son +10,9. Resultado contra la referencia de 2026
(mediana 66 · p90 74 · máx 82):

| 2000 | mediana | p90 | máx | jugadores de 80+ |
|---|---|---|---|---|
| antes | 56 | 61 | 76 | **0** |
| ahora | **65** | **70** | **85** | **4** |

### ⚠️ Lo que el factor NO arregla, y conviene no prometerlo

La **dispersión**. En 2000-2003 el **94-96% de las fichas no tiene valoración
en TM** (quedan en el 0,1 de fallback del extractor), así que el plantel sigue
siendo más plano que uno de hoy: **sd 3,4 contra 6,1**. Eso es dato que no
existe, no una constante para tunear.

Y ojo: **eso prueba que el parser anda**. Si fuera un fallo de parseo sería
todo o nada por página; acá la cobertura sube de a poco con el año (96% sin
valor en 2000 → 17% en 2025) y en la MISMA página de 2004 hay jugadores con
precio y jugadores sin él.

Se probó la alternativa —escalar **sólo** a los que sí tienen precio— y deja la
mediana en 56: le arregla la media a los cuatro cracks y abandona al resto.
Medido, peor. Por eso se escala la columna entera.

### Dónde vive

`_dbInflada(y,db)` devuelve una **copia** de la base del año con los valores
escalados y la cachea; `aplicarTemporada` la enchufa en lugar del array del
archivo. Verificado:

- **el archivo del disco no se toca** (el máximo de `players-hist-2000.js`
  sigue abajo de 3M),
- **ir y volver entre temporadas no escala dos veces** (2000 → 2026 → 2000 da
  el mismo 13,095 y el mismo factor),
- una partida de 2000 **sobrevive al guardado** con el factor puesto,
- y medido sobre la base ya corregida el ancla vuelve a dar **×1,00** contra
  2026, que es la definición de que quedó en escala.

⚠️ `_inflCache` está indexado por AÑO y sale del archivo, que no cambia, así que
**NO va en la lista de cachés que tira `aplicarTemporada`** (sería recopiar la
base entera en cada ida y vuelta). Es el único derivado de la base que
sobrevive al cambio de temporada, y está comentado ahí para que no se lo sumen
sin querer.

⚠️ **Una partida YA guardada conserva las medias viejas**: `G.squad` se
serializa con el `rat` calculado al crearla. Es la regla de siempre —no se
migra el save—, así que la corrección se ve en las partidas nuevas.

⚠️ Los clubes curados a mano (Boca, River, Racing, Independiente, San Lorenzo)
tienen reputación y presupuesto escritos en `TEAMS`, así que **no se mueven con
el factor**: Boca sigue en rep 78 y 28M en los 26 años. Lo que sí se empareja
es el ONCE, que es lo que se quería — medido, el promedio del once titular de
Boca queda en **73-77 de 2000 a 2026** en vez de caer a 60 en los años viejos.

## Fase 45: la lista del usuario — reconversiones, cláusulas y campos que se escriben

### Reconvertir a lateral te devolvía un delantero

`RECONV` usaba **`'LD'` / `'LI'`, que no son puestos en este juego**: son sólo
la ETIQUETA que dibuja la cancha (`lbl` en `FORMATIONS`). Los códigos de
verdad son `DFD` / `DFI`. Al terminar la reconversión el jugador quedaba con un
puesto que nadie reconoce y `pgr()` se caía por su última línea,
`return 'DEL'`. Medido: `pgr('LD')` da `'DEL'` y `pgr('DFD')` da `'DEF'`.

⚠️ **Los mismos códigos fantasma estaban en otros dos lugares**: `nuevasCamadas`
(que fabricaba juveniles del mercado como delanteros y sin perfil de atributos)
y el sorteo de asistencias, donde simplemente no coincidían nunca. `MI`/`MD`
además no tenían ninguna reconversión posible, y ahora sí.

### El filtro de puesto del Plantel se reseteaba solo

`rSq(f)` tomaba el filtro por argumento y `updateUI()` la llamaba con `'all'`
clavado, así que cualquier acción devolvía la lista entera. Ahora vive en
`_sqFiltro`, **fuera de `G`** como el resto del estado de pantalla (`_PT`,
`_SPN`, `_mkLibres`). Medido: con DEF muestra 10 de 30 y sobrevive a `updateUI()`.

El **tope del plantel es `PLANTEL_MAX` (45)**: estaba escrito a mano en nueve
lugares, así que subirlo era encontrarlos todos.

### La cláusula se PAGA, no se negocia — y no la tiene cualquiera

El bloqueo del clásico (`jerarquiaBloquea`) se aplicaba también a la cláusula,
que es justamente el camino que existe para saltear al club. Ahora recibe
`viaClausula`. Medido con un jugador de River: negociar sigue bloqueado, la
cláusula no. El club **igual queda hostil**, porque `enojarClub` ya se dispara
con cualquier cláusula de tu misma liga y un clásico lo es por definición. La
IA juega con la misma regla: dejar que sólo el presidente ignore un clásico
sería darle una herramienta que nadie más tiene.

⚠️ **`clauseOf` le inventaba una cláusula a TODOS.** Medido: **0 de las 17.108
fichas** de la base traen una de verdad, así que el botón salía en cada tarjeta
del mercado. Ahora `tieneClausula(p)` la decide por liga y perfil, determinista
por nombre igual que `persDe`: **España 100%** (allá es obligatoria por ley),
Brasil 57%, Liga ARG 37%, Premier 31% — **39% del mercado**. Las dos vías de la
IA exigen que exista antes de usarla.

### Los filtros del Mercado eran listas de cuatro opciones

Valor, edad y media se elegían de un `<select>` con 4 escalones fijos: no había
manera de pedir "más de 37,5M". Los seis son ahora **campos numéricos**
(`mkMaxV`/`mkMinV`, `mkMaxAge`/`mkMinAge`, `mkMinR`, `mkMinPot`), más un
selector de **situación contractual**.

⚠️ **El potencial mínimo NO puede leer `p.pot`.** Sería la misma puerta de atrás
que ya se tapó con la media: al desconocido se lo juzga por `potHi(p)`, el
techo de su rango estimado, igual que `ratHi` para `minR`.

⚠️ **`wantsOut` y `onLoan` no sirven para filtrar el mercado, y el código lo
dice.** Los cinco lugares que ponen `wantsOut` y el único que pone `onLoan`
tocan **sólo a tu plantel**, así que en el mercado dan 0 siempre — un filtro
que nunca encuentra nada se lee como un bug. Lo que sí existe en la ficha de
cualquiera es el año de contrato y la cláusula, así que las cuatro opciones son
**con cláusula · precontrato (≤6 meses) · último año (≤18) · contrato largo
(3+ años)**. El precontrato da 0 en la semana 1 y **lo explica**, igual que el
filtro de libres.

### El buscador del Plantel

`#sqQ` busca por nombre, puesto, segundo puesto y nacionalidad, con **el mismo
`_tsNorm`** del Mercado y del wizard — tres normalizadores distintos se
desincronizan. Si no encuentra nada lo dice en vez de dejar la lista en blanco.

### Los montos se escriben: `nPair` / `nRead` / `nClamp`

Siete montos negociables (sueldo de la oferta, términos personales, renovación,
propuesta al jugador, años, plata del canje, sueldo del DT, prima y semanal del
sponsor) eran **sliders puros**. Con un rango de 22 a 77 el slider obliga a
cazar el pixel. Ahora cada uno es un **par atado**: el slider para tantear y un
campo para escribir el número exacto.

⚠️ **Un `<input type="number">` NO se acota solo al tipear, y acotarlo en cada
tecla es peor**: escribir "35" con mínimo 12 daría 1 → 12 → 122. Por eso se
acota al **salir** del campo (`onchange`) y, sobre todo, **al leerlo**
(`nRead`), que es lo que usan las funciones que deciden. Si agregás un monto
escribible, leelo con `nRead` y no con `.value`.

⚠️ **`soft` es obligatorio cuando el callback REDIBUJA el panel que contiene al
par** — el sponsor (`spnSet` → `spnRender`) y el canje (`updSwapInfo`). Sin eso
el campo se destruiría a mitad del número y se perdería el foco. Con `soft` el
campo avisa al salir y el slider sigue dando la vista previa en vivo.

Medido en los siete: el campo se acota arriba y abajo, el slider lo sigue, y
`nRead` devuelve el tope aunque el campo tenga 999999 adentro. `.npair` no
lleva `backdrop-filter`: vive dentro de un modal que ya es vidrio real.

⚠️ **El `ticketSlider` y las barras de perfil del DT (`cdtProf`) quedan como
están**: ahí el control ES el dato (una preferencia continua de 0,50 a 2,00 y
unos diales 0-100), no un monto que se quiera escribir.

## Fase 46: el resto de la lista — giras, libres, cláusulas, % de reventa y el lag

### La gira no miraba quién sos

El usuario lo reportó jugando con Chacarita y cruzándose con el City. Medido
sobre 50 sorteos por club, `tourRivals` tomaba **los 40 de MAYOR nivel de la
zona** y sorteaba entre ellos:

| club | nivel | rivales de la gira internacional |
|---|---|---|
| San Martín (SJ) | 53 | Barcelona 88 · PSG 88 · Real Madrid 88 |
| Boca Juniors | 72 | Arsenal 88 · Barcelona 88 · Real Madrid 88 |

O sea **exactamente los mismos para los dos**. Ahora salen de una banda
alrededor de TU nivel (`TOUR_BANDA=7`, medido en la misma escala: el promedio
de tus 14 mejores, `_tourMiPow`). Después del arreglo:

| club | rivales |
|---|---|
| San Martín (SJ) | Estoril 71 · Rio Ave 71 · Rostov 71 … Celta Fortuna 64 |
| Boca | Crystal Palace 84 · Brentford 84 · Napoli 84 … Charleroi 70 |

⚠️ **La banda se ABRE hasta encontrar rivales.** Filtrar sin rellenar es el
error que este archivo ya documenta dos veces, y acá además sería un **candado**:
sin amistosos, las semanas 1-3 quedan sin partido y `advanceDay` se planta en el
día 7 (es el bug del 🏋️ Predio de la Fase 43).

⚠️ **No sirve `nivelClub` para la banda**: es el logaritmo del VALOR del
plantel, otra escala. Mezclarlas haría que la ventana no quiera decir nada.

### A la gira internacional te INVITAN

`reqRep:68` en `PRESEASON_TOURS.asia`. Sin eso, un club de rep 39 —cuyo
presupuesto ENTERO son 3M— elegía Asia/EEUU y **duplicaba la caja en la semana
1** cobrando lo mismo que Boca. Y la plata ya no es una constante:
`tourIngreso(t)` la escala por reputación (ancla en Boca, rep 78), con tope
1,6× y piso 0,35×.

El portero va en las **dos** vías, no sólo en la lista: `doPreseason` también
lo chequea, igual que `signSponsor` y las cuatro vías de la Fase 16.
Verificado: con rep 35 la gira no aparece, el modal **explica por qué** en vez
de esconderla, y forzarla por código cobra **0**.

### Con un libre sólo se negocia el contrato

Medido sobre un libre de 74 con 2,5M de valor: **`askingPrice` pedía 2,7M** de
ficha por alguien que no tiene club, la ficha del mercado le ofrecía **Cláusula
y Canje**, y `openNeg` abría la pantalla de traspaso hablando de "Valor TM".

- `askingPrice` y `clauseOf` devuelven **0** si `esLibre(p)`.
- `libreBloquea(p,via)` es el portero único y va en las **cuatro** vías más
  `openNeg`, porque la ficha tiene botones directos que no pasan por ahí. No
  rebota y ya: **te manda a los términos personales**, que es lo que sí existe.
- La ficha de un libre muestra un solo botón: *"🆓 Arreglar contrato (llega
  sin ficha)"*.

⚠️ De paso: el botón de Cláusula del mercado salía **siempre**, aun para el
61% de los jugadores que desde la Fase 45 no tienen una. Ahora se dibuja sólo
si `clauseOf(p)>0`.

### La cláusula de rescisión se negocia (al firmar y al renovar)

Era un número que el juego inventaba y con el que vos no tenías nada que ver.
Ahora es parte del contrato y tiene el sentido que tiene en la realidad: **es
la puerta de salida DEL JUGADOR**. `PT_CLAUS` son cinco opciones sobre el valor
de mercado —la misma escala que ya usaba `clauseOf`— y el peso va en la
dirección correcta, verificado monótono:

| | sin cláusula | 2× | 3,5× | 6× | 10× |
|---|---|---|---|---|---|
| puntaje del jugador al firmar | 3,00 | **4,80** | 4,35 | 3,80 | 3,10 |
| piso que pide para renovar | **0,910** | 0,802 | 0,829 | — | 0,904 |

Vive en **un solo lugar** (`PT_CLAUS`) y lo leen las tres pantallas: los
términos personales (las cuatro vías de fichaje), `negStep3` (la negociación
larga) y `openContract` (la renovación). Queda **escrita** en `p.clause`, que
`clauseOf` ya respetaba, y **"sin cláusula" deja `-1`** — la marca que
`tieneClausula` ya conocía, así que no se la vuelve a inventar por liga.

⚠️ El semáforo y la decisión usan la MISMA función (`renovClausAjuste`). Si el
preview dijera 🟢 y el jugador rechazara, se leería como un bug — es la misma
regla que `renovPiso` en la Fase 34.

### El % de futura venta se ofrece en la mesa

El mecanismo existía **sólo al revés**: cuando un club te compraba un jugador
podía dejarte un % (`o.sellOn`). Comprando no había manera de ofrecerlo, que es
justamente cómo se cierran los pases difíciles.

⚠️ **NO se creó un campo nuevo.** Se reusa `p.ownedPct`, que YA está cableado
en la venta (`val=val*p.ownedPct`) y en la insignia ➗ del plantel. `sellOnPct`
existía en el archivo y **no lo leía nadie** — campo muerto. Dos campos para el
mismo dato es el bug que este proyecto ya se hizo cinco veces.

Medido de punta a punta con Kevin Mac Allister (valor 12M, piden 14,5M):

| | oferta mínima que da verde |
|---|---|
| sin ceder nada | **12,8M** |
| cediendo el 30% de una futura venta | **10,8M** |

y al venderlo después en 20M cobrás **14M**. Ese es el trade.

### La Junta salva contratos en el cierre de temporada

`weeklyJunta` ya renovaba, pero corre **una vez por mes** y cierra hasta 3, así
que en el cierre quedaban varios vencidos y se iban libres. `juntaRenovFin()`
es el último barrido, **justo antes** de `expireContracts`. Medido, 12 corridas
por nivel con 8 contratos vencidos:

| | contratos salvados (mediana de 5) |
|---|---|
| sin delegar | **0** |
| sin Director Deportivo | **0** |
| Director nivel 40 | 2 |
| Director nivel 65 | 3 |
| Director nivel 90 | **4** |

⚠️ **No salva a todos** (`JUNTA_RENOV_MAX=5`): si lo hiciera, delegar apagaría
el riesgo entero de quedarte sin plantel. Con 8 vencidos salva 5 y **quedan 3**.

⚠️ **Corre ANTES de `expireContracts`, no adentro**: `seVaLibre` tira un dado en
CADA llamada, así que preguntarlo dos veces por el mismo jugador daría dos
respuestas distintas.

### Lo que pide un jugador mira su VALOR, y de qué club viene

Dos agujeros, los dos medidos:

1. **El valor no entraba en la cuenta.** A igual rating la dispersión es
   enorme —un rat 84 va de **12M (p10) a 75M (máximo)**, seis veces— y los dos
   pedían lo mismo. `_wageValFactor` compara contra la **mediana de su propia
   banda de rating**, así el rating no se cuenta dos veces: sólo entra lo que
   el rating no explica. `×3 de valor = +16%`, con tope. Medido: 0,88 en el
   p10 · 1,00 en la mediana · 1,14 en el máximo.
2. **El club de origen era un regex con 11 nombres a mano** que cubría **14 de
   los 612 clubes de la base**. Y peor: decía `Man\. City` con punto, y en la
   base el club se llama `Man City`, así que **el bonus nunca se disparó para el
   Manchester City**. Es el mismo patrón de `bigClubs`/`midClubs` de la Fase 18.
   Ahora sale de `clubRank()`: hay **27 clubes de nivel 84+** y 14 no estaban en
   la lista. Medido con el mismo jugador clonado: Man City/Real Madrid **68k** ·
   Boca **61k** · Aldosivi **56k**.

### ⚠️ El juego trabado: `updateUI` dibujaba las SIETE pestañas y guardaba 3,1 MB

El usuario lo reportó y la causa son dos líneas. Medido con `performance.now`,
mediana de 7 corridas:

| | antes |
|---|---|
| `updateUI` | **167 ms** |
| …de eso, `saveGame` | **137,6 ms** (el 82%) |
| …de eso, `renderMktSafe` | **58,5 ms**, aunque estuvieras mirando el Plantel |
| `renderMkt` | 37,5 ms, de los cuales **27,7 son el ORDEN** |

Tres arreglos:

1. **El guardado se agrupa** (`saveSoon` / `SAVE_DEBOUNCE=900`). ⚠️ **`saveGame()`
   sigue guardando en el acto**: hacer que la llamada explícita "guardá" no
   guarde sería el tipo de bug silencioso que este archivo documenta una y otra
   vez — y de hecho **lo destapó la regresión**, que hace `saveGame(); G=null;
   loadGame();` y se encontró con que no había nada. Lo que se agrupa es el
   guardado automático de cada render. Hay `saveFlush()` en el fin de partido,
   el cambio de temporada y `beforeunload`.
2. **Se dibuja la pestaña que se VE** (`_TAB_R` + `pintarTab` + `gTab`). ⚠️ Una
   función que no esté en `_TAB_R` no se dibuja nunca: si agregás una tarjeta,
   sumala a su pestaña.
3. **El orden del Mercado precalcula la clave** en vez de llamar a `ratEst`
   dentro del comparador (480.000 llamadas contra 17.075), y `_scoutHash` se
   cachea por jugador como propiedad **no enumerable** — con 17.000 fichas, un
   campo más se va al save, que es el problema de los 395 KB de `p.personality`.
   `nivelClub` pasó de un `find` lineal sobre 612 clubes a un mapa.

| | antes | ahora |
|---|---|---|
| `updateUI` en el Plantel | 167 ms | **2,9 ms** |
| `updateUI` en el Mercado | 167 ms | **13,2 ms** |
| `renderMkt` | 37,5 ms | **16 ms** |
| cambiar de pestaña | — | 0,6 ms |

### ⚠️ Y dibujar estaba CREANDO estado del juego

Es la consecuencia peligrosa de (2) y la destapó la regresión: `G.league` lo
construía **`rStand`**, o sea la tabla de posiciones. Con las pestañas
perezosas, una partida en la que nunca abriste el Calendario quedaba con
`G.league` en **null** — y de ahí leen la posición, el descenso y
`archiveSeason`.

Auditado comparando la huella de `G` antes y después de pintar las siete
pestañas: eran **cinco campos**. `G.league` (`rStand`), `trainIntensity` y
`trainFocus` (`rTrain` — y los **lee `weeklyTraining`**, así que sin abrir la
pestaña el club entrenaba con `undefined`) y `dtPool` (`rStaff`, del que sale
la Junta). Los cinco se inicializan ahora en `updateUI`, que es donde
corresponde. Los dos que quedan (`_dtF`, `_socialReal`) son estado de pantalla
y no los lee ninguna regla del juego.

**Dibujar no puede ser lo que crea el estado del juego**, y la regresión ahora
lo verifica comparando esa huella.

### Dos trampas nuevas del instrumento, las dos ya documentadas antes

- **El check de la gira comparaba contra la constante 3M.** La plata ahora
  escala con la reputación, así que se caía en cuanto otro check de la sesión
  compartida movía la rep. Peor: el esperado se calculaba DESPUÉS de la gira, y
  la de Asia da `rep:2` — se pedía un número más alto que el que se cobró.
- **El check del embudo dependía de un dado.** `submitNegTerms` acepta por
  puntaje con un `Math.random()` en la banda del medio, y el puntaje se mueve
  con la reputación. Verde una corrida y rojo la siguiente con el mismo código.
  Se fija el dado: lo que se prueba es que el número LLEGUE al embudo, no la
  suerte del jugador.

## Fase 47: inmersión — que el juego CUENTE lo que pasa

Medido antes de escribir una línea, jugando 8 fechas: llegaron **36 noticias y
ninguna era de tus partidos** (24 fichajes ajenos, 8 rumores, 4 varias), el
vestuario mandó **9 mensajes y ninguno mencionaba un gol o una derrota**, y
entre fecha y fecha el club no hacía absolutamente nada.

### ⚠️ Las "Calificaciones XI" eran la MEDIA del jugador

El resumen tenía un bloque titulado **📋 Calificaciones XI** que imprimía
`rb(p.rat)`. O sea: el mismo número todos los partidos, ganaras 5-0 o
perdieras 0-4. No era una calificación, era la ficha.

`calcNotas()` da una nota de 3,5 a 10 por titular, y sale **sólo de lo que
pasó en el partido**: el resultado, sus goles y asistencias, la valla invicta
(al arquero y a la defensa), la posesión (al mediocampo), los remates al arco
(al ataque), las tarjetas de ESE partido, con qué energía terminó y su nivel
dentro del once. Medido a 10 partidos: rango **5,3 a 10,0**, 11 notas por
partido y **3,2 puntos** de diferencia media entre el mejor y el peor.

⚠️ **El ruido tiene que ser DETERMINISTA por partido** (hash del nombre + la
semana + la competencia). Si se sorteara al dibujar, volver a abrir el resumen
cambiaría las notas y se leería como un bug. Verificado.

⚠️ **Van calculadas después de `stats`, no arriba con el MVP.** `stats` se
arma 65 líneas más abajo que el bloque del MVP: calculadas allá, `calcNotas`
recibía `undefined`, el `try/catch` se lo comía **en silencio** y las
calificaciones no se dibujaban nunca sin que nada avisara.

⚠️ **La figura del partido salía del jugador de mayor MEDIA.** En un 0-0 la
figura era siempre el más caro del once, jugara como jugara. Ahora es el de
mejor nota, que ya contempla los goles y la valla invicta.

⚠️ **`N&&N[p.id]` devuelve `null`, no `undefined`**, cuando no hay notas: el
guard tiene que ser `typeof n==='number'` o `.toFixed` revienta el resumen
entero. Lo agarró la primera medición.

### Tus goles no tenían asistencia

`G.league.assists` se acreditaba para los clubes de la IA desde siempre, pero
cuando el gol era **tuyo** no la anotaba nadie: la columna de asistencias de tu
plantel se movía sólo por los partidos ajenos. Ahora el pase gol tiene dueño
(68% de los goles, con peso hacia los `MCO`/`EI`/`ED`), aparece en el resumen
al lado del gol y va también a la tabla de la liga.

### La crónica: el resumen cuenta el partido

⚠️ **Esto NO es relato jugada a jugada** — el usuario pidió expresamente que
simular vaya directo al resumen, y va. Lo que cambia es que el resumen ahora
**cuenta** el partido en vez de sólo tabularlo, y se arma después, con el
partido terminado.

Todo el material ya estaba y no lo leía nadie: `G._tiempos` (goles por tiempo y
energía de la defensa), `G._S` (posesión, fuerzas, rival) y los minutos de cada
gol. Medido: **10 de 10 crónicas distintas**, todas con minutos, nombres y
porcentajes reales.

⚠️ **Cada frase tiene que salir de un dato del partido.** Una crónica genérica
("fue un partido intenso") es peor que no tenerla: se nota en dos fechas que
siempre dice lo mismo. Por eso hay variantes elegidas por el hash del propio
partido, y por eso la frase de la valla invicta —que es muy frecuente— sale
sólo en 1 de cada 3.

⚠️ **Nada de clima en la crónica.** `window.matchWeather` se sortea sólo en los
partidos JUGABLES y la simulación de texto no lo mira: al simular quedaría el
clima del último partido que jugaste a mano y la crónica contaría una lluvia
que no existió.

### La prensa cubre TU club

`prensaCubrePartido` publica un titular por partido en `G.news` con tipo nuevo
`'club'` (y su pestaña en el diario). Sale del partido: la goleada, el clásico,
el hat-trick, el arco en cero, el papelón — más el ángulo del día, que es la
nota más alta o la más baja con el nombre de un diario real.

⚠️ **Se publica en `applyMatchResult`, no en `showMatchSummary`**: el resumen se
puede reabrir desde el botón "📊 Ver resumen" y publicaría el mismo titular
dos veces.

⚠️ **EL TOPE DE NOTICIAS SE LA COMÍA, y el recorte estaba escrito en CUATRO
lugares.** Medido sobre una temporada de 40 partidos: se publicaron 40
titulares y **sobrevivieron 7**. `G.news` topea en 50 y los rumores y fichajes
de la IA entran varias veces por semana. Es exactamente el bug que la Fase 18
ya arregló entre `aiNews` y `_pubRumor` — con el tope partido en dos — sólo que
ahora eran cuatro `G.news.length=AI_NEWS_MAX` sueltos. Los cuatro pasan por
`newsRecortar()`, que tira **primero lo ajeno** y le reserva `NEWS_CLUB_MIN=18`
a tu club. Medido después: **18 sobreviven**. ⚠️ No agregues un quinto
`G.news.length=` suelto.

### El vestuario reacciona a la cancha

Los chats existían (`weeklyChats`) pero se disparan por el estado general
—moral baja, contrato por vencer, pocos minutos— y nunca por un partido
concreto. `vestuarioTrasPartido` agrega cinco reacciones al partido que se
acaba de jugar: el del hat-trick, la figura de una tarde enorme, el goleador
que no viene jugando, la goleada en contra (habla el **capitán** y cae la moral
de todos) y el que sacó una nota de desastre.

⚠️ **Una por partido y con umbral.** Un vestuario que te escribe 50 veces por
temporada es ruido, no inmersión — es la misma lección que la indisciplina
mensual (Fase 29) y las conferencias por hito (Fase 35).

⚠️ **Y había un bug que lo destapó la regresión**: la rama de "salió redondo"
se disparaba también **después de un 0-4**, porque sólo miraba la nota del
jugador. Felicitar a la figura tras una goleada en contra se lee como un bug
del juego. Ahora pide que el equipo no haya cobrado (`ga-gf<3`).

### La vida del club entre fecha y fecha

Pasar el día no era nada: se recuperaba la física, avanzaban las negociaciones
y de vez en cuando sonaba el teléfono por el mercado ajeno. `vidaDeClub()`
agrega seis voces, **todas derivadas del estado real**: el parte del cuerpo
médico del que está más cerca de volver, el juvenil que está pegando el salto,
el veterano cerca de los 100 partidos o los 50 goles, el humor de la calle
(que sale de `fanMood`), el técnico avisando quién entrena de mala gana, y la
tesorería cuando la caja está en rojo.

⚠️ **Lo que sale de acá tiene que ser VERDAD sobre el estado actual.** Un
generador de frases de color se gasta en una semana; un parte que te informa
algo que no sabías, no.

⚠️ **Dos cosas que hubo que medir para que no fuera ruido.** El primer valor
(`0.30`) daba **2,8 mensajes por semana (94 en una temporada)** y, peor, la
misma rama una y otra vez: 4 de cada 5 eran el Coordinador de Inferiores
elogiando a un pibe distinto. Ahora `VIDA_CLUB_P=0.16` (**1,3 por semana**
medido), nunca dos veces seguidas la misma rama, y al mismo juvenil no se lo
elogia dos veces en el mismo semestre.

### El estado, como manda el proyecto

`G._notas` (11 números por partido), `G._vidaUlt`, `p._vidaPibe`, `p._yelMatch`
y `p._redMatch` son primitivas: **0 funciones en `G`**, verificado. Retro-
compatible sin migrar: un save viejo no tiene ninguno y eso es exactamente "no
hay notas de ningún partido todavía" — el bloque de calificaciones no se dibuja
y el resto sigue igual.

## Fase 48: el fuera de juego, con la línea de la ley

⚠️ **El pedido decía `director-tecnico_2.html`: ese archivo no existe.** El
juego es `director-tecnico.html` y no hay ninguna copia `_2`.

Y la mitad del pedido **ya estaba desde la Fase 26**, que lo había medido: se
evalúa sólo en el frame del pase (dentro de `fmTeamPass`), sólo sobre el
receptor previsto, con la comparación dada vuelta según `attRight`, y se
reanuda con tiro libre para el que defiende y el cartel en el canvas. Eso no se
reescribió. Lo que estaba mal eran **cuatro cosas concretas**, y las cuatro se
midieron antes de tocar.

### 1 · ⚠️ La línea excluía al arquero y después tomaba igual el índice [1]

```js
const oDefXs = rivals.filter(o=>!o.isGK)...   // saca al arquero
const offLine = oDefXs[1];                     // …y toma el SEGUNDO igual
```

La ley dice **"el penúltimo ADVERSARIO"**, y el arquero es un adversario —
normalmente el último. Filtrándolo y tomando igual el `[1]`, la línea caía
sobre el **antepenúltimo**: un defensor entero más atrás.

Medido sobre **696 pases de un partido**, comparando la línea que usaba el
código contra la de la ley en cada frame de pase: **53px de diferencia
promedio**, y siempre en la misma dirección (más profunda). O sea que el
atacante quedaba en fuera de juego **53px antes** de lo que corresponde.

El caso que lo vuelve importante es el **arquero salido**: ahí el último
adversario ya no es él, y contar a los once es la única forma de que la línea
sea la correcta. Verificado determinista en la regresión con el arquero en
2000 y los defensores en 2600/2500: la línea pasa al 2500.

### 2 · ⚠️ El pitazo se tiraba a los dados

```js
if(bestOff && Math.random()<0.65){ ... }   // el 35% NO se cobraba
```

Jugado el pase al adelantado, **uno de cada tres fuera de juego reales no se
cobraba**. Una regla no depende del azar: si las dos condiciones se cumplen en
el frame del pase, es offside. Ahora es `if(bestOff)`.

⚠️ **Lo que SÍ sigue siendo un dado, y está bien, es otra cosa**: que el
pasador PREFIERA al compañero habilitado (`Math.random()<0.66` sobre la
elección del receptor). Eso no es el reglamento, es una decisión de la IA — un
equipo no le pasa a propósito a un tipo adelantado — y vive en el score del
pase, no en la validación.

### 3 · ⚠️ La raya que se DIBUJABA no era la que se cobraba

El dibujo de la cancha tomaba el **último** defensor de campo
(`max(q.x)` sobre los no-arqueros) y la validación usaba el **anteúltimo**.
O sea: veías una línea punteada y te sancionaban por otra, 53px más atrás.
Las dos salen ahora de `fmOffsideLine` — una sola fuente de verdad, la misma
regla que `G.roles.captain` o `ARQ`/`DT_ARCHETYPES`.

### 4 · Las tolerancias eran asimétricas

16px contra la línea y 30px contra la pelota, escritas en la misma expresión.
Ahora hay una sola, `OFF_TOL=6`, simétrica, y la duda favorece al atacante.
Verificada **en el píxel exacto** de los dos lados: a `offLine+6` está
habilitado y a `offLine+7` no.

### Cómo quedó

```js
const OFF_TOL=6;
function fmMasAdelante(a,b,attRight){ return attRight ? (a>b+OFF_TOL) : (a<b-OFF_TOL); }
function fmOffsideLine(rivals,attRight,f){
  const xs=(rivals||[]).map(o=>o.x).sort((a,c)=>attRight?c-a:a-c);
  if(xs.length>=2)return xs[1];
  if(xs.length===1)return xs[0];
  return attRight?f.rightGL:f.leftGL;
}
function fmEsOffside(tx,ballX,offLine,attRight,f){
  const enCampoRival = attRight ? (tx>f.VW/2) : (tx<f.VW/2);
  if(!enCampoRival) return false;
  return fmMasAdelante(tx,offLine,attRight) && fmMasAdelante(tx,ballX,attRight);
}
```

`f.VW/2` es la mitad de cancha de verdad: `VW=2960`, `leftGL=92`,
`rightGL=2868`, y `(92+2868)/2 = 1480 = VW/2`. Verificado antes de usarlo.

### 🛑 La FRECUENCIA no se pudo medir, y no se afirma que haya mejorado

Es la regla del proyecto y acá aplica de lleno. Con el mismo arnés, antes y
después:

| | minutos | pases | offsides | por 90 |
|---|---|---|---|---|
| antes | 90 | 312 | **2** | 2,0 |
| después | 360 | 1.676 | **7** | 1,8 |

**Dos eventos contra siete no deciden nada**, y encima el arnés ni siquiera
acumuló los mismos minutos en las dos corridas (90 contra 360) — es el mismo
problema del instrumento que la Fase 26 documentó con las faltas (25,4 / 3,6 /
4,5 por 90 **sobre el mismo código**) y la Fase 32 con el bloque. Así que:
**la regla está bien; cuántas veces por partido cae, no se sabe.**

Lo que sí queda anotado es la dirección de cada cambio, que se cancelan entre
sí: la línea correcta es **más benévola** (se corre 53px hacia el arco rival,
así que hay menos adelantados), el pitazo determinista es **más severo** (+35%
de los jugados), y la tolerancia de 6px también. Si algún día hay que acercarse
a los 4-5 por 90 reales, el lugar NO es la validación —que ahora es el
reglamento— sino el `0.66` de "el pasador ve el offside", que es lo que decide
cuántos pases se llegan a jugar a un adelantado.

### La regresión lo blinda DETERMINISTA, sin estadística

16 asserts de geometría pura, que es la única forma de blindar algo en este
motor (el baseline se mueve ±120px entre corridas idénticas): la línea con el
arquero adentro, la simetría atacando a la izquierda, el arquero salido, un
solo rival, ningún rival, las dos condiciones por separado (adelantarse a una
sola NO es offside), la propia mitad, la tolerancia en el píxel exacto de los
dos lados, que `fmTeamPass` ya no tenga `Math.random()` en la rama del cobro,
que se reanude con `freekick` y el cartel, que ninguna otra función del motor
llame a `fmEsOffside`, y que el dibujo use `fmOffsideLine`.

## Fase 49: nueve pestañas en blanco — las claves de `_TAB_R` eran inventadas

El usuario lo reportó con **Juveniles y CT vacías**. La causa es de la Fase 46,
donde `updateUI` dejó de dibujar las siete pestañas y pasó a dibujar la que se
mira (`_TAB_R` + `pintarTab` + `gTab`). La tabla que dice qué dibuja cada
pestaña **se escribió con nombres inventados**, no con los ids reales del DOM:

```js
const _TAB_R={ sq, tac, mkt, ent, cal, pres, est, social };   // 8 claves
```

Pero los `<div class="tc">` del juego son **quince**:

```
ov sq dt tac mkt trn stad juv ct pat cal stats news social pres
```

`ent` y `est` **no existen como pestaña**, y encima agrupaban cosas de cuatro
pestañas distintas bajo una sola clave (`ent` tenía `rTrain`, `rStaff`, `rInd`
y `rJuv`, que viven en `trn`, `ct`, `trn` y `juv`). `pintarTab` tiene
`if(!fns) return;`, así que **se iba en silencio**.

Medido con el archivo de antes del arreglo, entrando a las 15 pestañas:

| pestaña | antes (caracteres de texto) | ahora |
|---|---|---|
| Juveniles | **12** (vacía) | 1.534 |
| CT | **17** (vacía) | 14.370 |
| Stats | **15** (vacía) | 793 |
| Noticias | **21** (vacía) | 95 |
| Estadio | 11 al entrar de cero | 3.941 |
| Mi DT | 308 (a medias) | 1.894 |
| Entrenamiento | 112 (a medias) | 1.699 |
| Patrocinadores | 136 (a medias) | 325 |
| Inicio | 1.231 (sin la tabla) | 2.376 |

**Nueve de quince pestañas rotas**, cuatro de ellas permanentemente en blanco.
Las seis que andaban (Plantel, Táctica, Mercado, Temporada, Redes, Presidente)
son justo las que tenían la clave bien escrita.

### El reparto se MIDIÓ, no se leyó

Adivinar qué render va en qué pestaña es cómo se llegó al bug. Se hookeó
`document.getElementById` y se anotó, por cada render, dentro de qué `.tc` cae
el elemento que toca (`scratchpad/tabs2.js`). De ahí salen las 15 entradas, y
de ahí también que sólo van las funciones **raíz**: `rPresTab` ya llama a
rVitrina/rFinChart/rJunta/rAprob/rSocios, `rTrain` a rTrainMeta/rMentor,
`rStaff` a rDtList, `rDtTab` a rDtProfile/rDtReport/rDtXI, `rCal` a
`rOtherLeagues` y `rFormation` a `rBench`.

Dos cosas que la medición corrigió respecto de lo que estaba escrito:
**`rStand` dibuja en la portada (`ov`), no en el Calendario** —estaba en
`cal`— y **`rMovs` no estaba en ninguna clave**, así que la solapa de
Movimientos del Mercado tampoco se dibujaba sola.

### ⚠️ Una pestaña sin entrada ya no se va en silencio

`pintarTab` ahora avisa por `console.error` y por el log del juego la primera
vez que le piden una pestaña que no está en la tabla, y los errores de cada
render se imprimen con el nombre de la pestaña y de la función en vez de
morir en un `catch(e){}` pelado. Sin eso, el próximo `<div class="tc">` que se
agregue vuelve a quedar en blanco sin que nada avise.

### ⚠️ Y el check de la regresión era un PASE VACÍO (el sexto documentado)

Esto lo tenía que haber agarrado la regresión y dio verde con nueve pestañas
rotas. El motivo:

```js
const conts={sq:'sqList', mkt:'mkList', pres:'loanBox', cal:'calView'};
```

Probaba **cuatro pestañas elegidas a mano — justo cuatro de las seis que
funcionaban**. Ahora recorre **las que hay en el DOM**, exige que las 15
tengan entrada en `_TAB_R`, que no sobre ninguna clave, y que al entrar quede
texto de verdad (40+ caracteres). Es el mismo tipo de trampa que el check de
memoria con los `every` sobre arrays vacíos, la temporada que contaba
iteraciones, los playoffs con 2 llaves, el `phoneMsgs.length` y el
`m.opp` que no existía.

## Fase 50: la deflación histórica va en la MEDIA, no en el precio

Reemplaza el factor derivado de la Fase 44. El pedido traía una regla estricta
—**no tocar `p.val`**— y esa regla arregla un problema real que el sistema
viejo tenía y esta documentación no decía.

### ⚠️ El sistema viejo SÍ reescribía el precio de Transfermarkt

`_dbInflada` escalaba la columna de valor (`r[7]`) de la base del año y
enchufaba esa copia. Medido antes de tocar nada:

| año | archivo (lo que dice TM) | lo que mostraba el juego |
|---|---|---|
| 2000 | **€1,91M** | **€13,1M** |
| 2005 | €10M | €17M |
| 2010 | €8M | €14,3M |
| 2020 | €20M | €17,3M |

O sea: la ficha, el Mercado y el balance mentían sobre un dato ajeno. La media
es un número nuestro y se puede corregir; el precio no.

### ⚠️ Y el ancla derivada tampoco servía: no es inflación, es cobertura

Salía del promedio de los 10 valores más altos de Primera de ese año, o sea de
**si TM valuó o no a los cracks de ese año**. Medido año por año, salta:

```
2003 ×5,52  →  2004 ×1,31  →  2005 ×1,70  →  2011 ×2,86  →  2017 ×0,89
```

Un acantilado de 4× entre dos años consecutivos no es el mercado. Con ese
factor puesto, las medianas seguían hundidas justo en el medio de la serie:
**2015 daba 58 y 2020 daba 57** contra los 63 de 2026.

### Lo que hay ahora

`INFL_TABLA` + `getYearInflation(year)`: índice monótono, ×5,0 en 2000 bajando
a ×1,0 en 2022 y 1,0 de 2024 en adelante. Se aplica **adentro de
`ratValPts`, sobre una variable local**. Medido después:

| año | factor | mediana | p90 | máx | 80+ |
|---|---|---|---|---|---|
| 2000 | ×5,0 | **64** | 69 | 84 | 4 |
| 2005 | ×3,7 | 63 | 74 | 89 | 20 |
| 2010 | ×2,4 | 65 | 73 | 87 | 10 |
| 2015 | ×1,55 | **60** | 72 | 88 | 9 |
| 2020 | ×1,1 | 58 | 69 | 81 | 3 |
| 2025 | ×1,0 | 62 | 71 | 84 | 6 |
| **2026** | ×1,0 | **63** | 72 | 82 | 5 |

La serie queda pareja contra 2026 en vez de caer a 57-58 en el medio.

⚠️ **Los valores quedan intactos, verificado por identidad**: la base del año
que se enchufa es **el mismo array del archivo** (`window.PLAYERS_DB===H[y]`) y
la suma de la columna de valor coincide al centavo en los 6 años medidos.

⚠️ **Y 2026 no se movió ni un punto**: huella de las 17.108 medias de la base
moderna, antes y después — misma suma (1.150.306) y mismo hash. La fase es un
no-op exacto para una partida normal.

### ⚠️ Tres trampas que el pedido no veía y hubo que resolver

- **No existen `G.startYear` ni `G.seasonYear`.** El año que importa es el de
  la **BASE cargada** (`_DB_SEASON`, que `loadGame` restaura desde
  `G.dbSeason`), no `G.season`. Con `G.season`, empezar en 2000 y llegar a 2006
  le habría bajado la media a todo el plantel un poco cada año sin que nadie lo
  tocara — y los planteles siguen siendo los de 2000, con los precios de 2000.
  El accesor es `anioBase()` y tiene que andar con `G` en null, porque
  `squadFromDB` corre DENTRO del literal que crea `G` (el mismo motivo por el
  que el contrato de `P()` cae a `tempActual()`).
- **`ratToVal` es la inversa y tiene que DIVIDIR por el factor.** No es
  teórico: `calcVal` la llama cada vez que un jugador sube o baja un punto
  (`weeklyTraining`) y en cada tick del mercado. Sin la división, el plantel
  del 2000 arrancaba con sus precios de 2000 y se los reescribía ×5 solo, **de
  a un jugador por vez**, en cuanto empezaban a entrenar. Medido con un salto
  de +6 de media: **€1,86M → €5,41M** con la división puesta contra los
  **€29,9M** que daba sin ella (×5,53, o sea moneda de hoy).
- **Aplicar la tabla ENCIMA del factor derivado daba ×34 en el 2000.** Por eso
  `_dbInflada`, `_inflAncla`, `_inflCache` e `INFL_ANCLA/MIN/MAX` se fueron
  enteros: son dos correcciones para lo mismo y este proyecto ya se hizo cinco
  veces el daño de tener dos fuentes de verdad.

`inflFactor()` sigue existiendo pero ahora devuelve `getYearInflation(anioBase())`.
Y `aplicarTemporada` perdió un caché que tirar: la tabla no copia nada.

### Lo que esto NO arregla, igual que antes

La **dispersión**. En 2000-2003 el 94-96% de las fichas no tiene valoración en
TM, así que el factor las levanta a todas por igual y el plantel sigue siendo
más plano que uno de hoy. Es dato que no existe, no una constante para tunear.

⚠️ Y una consecuencia nueva del cambio: como el factor levanta también el
fallback de €0,1M, en los años viejos **ya no hay nadie en el piso de 55**
(2000: 0 jugadores) mientras que en 2020-2023 hay más de mil. Eso no es la
tabla funcionando mal — es la 2ª división de esos años, que TM valúa en cero.

## Fase 51: las copas existen en las 25 ligas (y el reloj no se traba más)

El usuario lo reportó así: *"después de unas temporadas se rompe el formato de
la liga, no se juega la champions ni la libertadores, ni ninguna copa
nacional"*. Son **cinco bugs distintos**, y ninguno era el obvio.

### ⚠️ Lo primero que había que medir: cuánto se juega de verdad

Jugando temporadas completas y contando los partidos **jugados** (no los del
calendario, que es lo que engañaba):

| club | antes |
|---|---|
| Real Madrid | 6 temporadas de **"LaLiga 38 + 1 partido de copa"**, cero Champions |
| Boca | temporada 1 completa (53 partidos) y **0 partidos de la 2ª en adelante** |
| Boca 2019 (histórico) | sin zonas, **sin Libertadores y sin Copa Argentina** |

### 1 · El motor internacional ya era genérico: lo ataban DOS líneas

`intBuildGroup`, `intProximaRonda`, `genIntKO` e `intGrpTabla` trabajan con la
clave de la copa y leen `INT_COPAS`. Lo único hardcodeado era:

```js
function intCopaDe(comp){ if(comp.includes('Libertadores'))return 'lib'; … }
const isLib=c.includes('Libertadores'), isCA=c.includes('Copa Argentina');  // resolveKO
```

Las dos preguntan por el NOMBRE. Ahora preguntan por la tabla
(`for(const k in INT_COPAS)`), y con eso quedaron cableadas solas las cuatro
copas nuevas: **Champions League, Europa League, Concachampions y la Champions
Asiática**. `INT_COPAS` pasó de 2 a **6** entradas, cada una con `ligas` y
`tier`, y el mapa liga→copa se **deriva** (`copaIntDeLiga`) en vez de
escribirse dos veces.

⚠️ **El bombo se deriva de `clubRank()`** (`intBombo`), con la lista escrita a
mano sólo como red. Una lista fija se desincroniza con la extracción
siguiente — es el bug de `bigClubs`/`midClubs` de la Fase 18, donde 4 de 21
nombres ni existían en la base.

### 2 · La copa nacional de las otras 24 ligas era un partido MUERTO

`buildCal` metía una sola llave llamada `'Copa Nacional R16'`, y `resolveKO`
no conocía ese nombre: **ganarla o perderla no hacía absolutamente nada**. Ni
ronda siguiente, ni título, ni eliminación.

`COPA_NAC` le pone nombre real a cada país (Copa del Rey, FA Cup, Coppa
Italia, DFB-Pokal, Copa do Brasil, Copa MX, US Open Cup, King's Cup…) y
`caProximaRonda` arma los nombres con el PREFIJO de tu liga en vez de con
`'Copa Argentina'` escrito cinco veces. Es el mismo motor de rondas sorteadas
una por vez que ya tenía la Copa Argentina.

⚠️ `esCopaNac` acepta también `'Copa Nacional'`: si no, una partida en curso
se quedaba con esa llave muerta sin ningún camino que la resolviera.

⚠️ El tope de la fecha era `Math.min(38,…)` — el largo de una liga europea,
no el de la Liga ARG con zonas, que llega a la semana 49. Sale del propio
calendario.

### 3 · ⚠️ `_intSemana` pedía una semana TOTALMENTE libre, y en una liga de 38 fechas no existe

Éste es el que explica "la Champions no se juega" aunque el grupo sí saliera:

```js
function _intSemana(desde){ const usadas=new Set(G.calendar.map(m=>m.week));
  let w=desde; while(usadas.has(w))w++; return w; }
```

En la Liga ARG hay huecos (los playoffs, el corte Apertura/Clausura) y por eso
zafaba. En LaLiga las semanas **4 a 41 están todas ocupadas**, así que cada
llave se empujaba más allá del fin de temporada: los octavos caían en la última
semana y **cuartos, semis y final no se jugaban nunca** — `intProximaRonda`
sorteaba el rival y el partido moría en el calendario.

Ahora son **dos pasadas**: primero una semana libre (así la Liga ARG sigue
metiendo las llaves en el hueco de los playoffs, **exactamente igual que
antes**) y, si no queda ninguna, comparte semana con otra competencia — que es
lo normal y el juego ya lo modela desde la Fase 15.

### 4 · ⚠️ Una semana vacía era un CANDADO, y por eso el club se moría a la 2ª temporada

El reloj sólo corre adentro de `simMatch`. `advanceDay` se planta en el día 7
si no hay partido, así que **una semana sin un solo partido deja "pasar el
día" muerto para siempre**. Dos caminos llegaban ahí:

- **La pretemporada sin amistosos.** `offerPreseason` sale de un `setTimeout`
  500 ms después de `nextSeason`, que termina en `closeMod()`. Cualquier modal
  que caiga en esa ventana —un dilema, una conferencia, el resumen de
  temporada— pisa la oferta, y entonces nadie reserva los amistosos. Medido:
  **0 partidos jugados de la segunda temporada en adelante**. La Fase 43 había
  tapado la ✕ y el botón "no viajar", pero no este camino.
- **El hueco de los playoffs.** La Liga ARG reserva las semanas 20-23 y si NO
  clasificás quedan vacías. Hasta ahora las tapaba de casualidad el sorteo de
  la copa, que justamente buscaba semanas libres.

Dos arreglos:

- **`preseasonGarantizar()`**, llamado desde `updateUI` igual que
  `preseasonFit`: si estás en pretemporada y no hay ningún amistoso, los
  reserva. Es idempotente y no pisa tu elección, porque **`bookFriendlies`
  ahora borra del calendario los amistosos que no se jugaron** antes de
  reservar (antes sólo vaciaba `G.friendlies` y los viejos quedaban huérfanos:
  elegir la gira después dejaba seis amistosos en vez de tres).
- **`advanceDay` corre el reloj una semana** cuando no hay ningún partido
  pendiente de esta semana o anterior. Avanza de a UNA y sólo habiendo un
  partido más adelante, así que no puede quemar semanas en el vacío (el bug
  del `G.week++` de fallback de `runContinuousSim`).

⚠️ La contra: los rubros semanales (finanzas, dilemas) no corren en esas
semanas vacías, porque el bloque semanal vive adentro de `simMatch`. Es un
peaje chico contra un candado.

### 5 · ⚠️ `G.qualifiedLib` se LEÍA y no lo escribía nadie

`buildCal` decidía la copa con `(tc.initRep>=72)||G.qualifiedLib`, y ese campo
**no se asignaba en ningún lado del archivo**. O sea: en qué copa jugás quedaba
clavado en una constante para toda la carrera. Medido: Barracas salió campeón
y siguió en la Sudamericana; Boca terminó 18º y siguió en la Libertadores.

Lo escribe `archiveSeason`: **top 4 de la tabla, o campeón de la copa
nacional**. Lo lee un solo lugar (`_tierCont`).

### 6 · Y el nivel del rival de copa era un 70 fijo — el "73 de la Libertadores" otra vez

`INT_RAT` es una tabla sudamericana, así que en la Champions **todos** los
rivales caían en el fallback de 70. Medido: el Real Madrid ganaba la copa las
4 temporadas seguidas. Ahora, para las copas que no son lib/sud, el nivel sale
del plantel real del club (`clubPowerAny`, la misma escala que `clubPower`,
que filtraba por `p.lg===ligaMia()` y por eso devolvía 66 a cualquier club de
afuera).

⚠️ **La Libertadores y la Sudamericana no se tocan**: su balance está
calibrado y cambiarle el rating a los clubes que no están en `INT_RAT` movería
una dificultad ya medida.

### Lo que da ahora, medido temporada a temporada

| club | liga | copa continental | copa nacional |
|---|---|---|---|
| Real Madrid | 38 | Champions: grupos + octavos + cuartos + semis + final | Copa del Rey R32→Final |
| Man City | 38 | Champions completa (campeón 2 de 2) | FA Cup R32→Final |
| Boca | 30 + playoffs | Libertadores completa + Recopa + Mundial de Clubes | Copa Argentina R32→Final |
| Flamengo | 38 | **Libertadores** (antes un club brasileño no la jugaba) | Copa do Brasil |
| Club América | 34 | Concachampions hasta semis | Copa MX |
| Al-Hilal | 34 | Champions Asiática completa | King's Cup |
| Boca 2019 (histórico) | 46 | Libertadores completa | Copa Argentina |
| Gimnasia (M), 2ª ARG | 38 | **ninguna** (correcto) | Copa Argentina |

Boca pasa de **53 partidos en la temporada 1 y 0 después** a **54-60 todas las
temporadas**, con las 30 fechas de liga completas.

### 7 · Y de paso: el ascenso no tenía amistosos

`tourRivals` arma la zona `local` con `[ligaMia()]`, pero la Primera Nacional
vive en la base bajo la etiqueta `'Liga ARG'` (ver `ligaDB`): no encontraba un
solo club y el ascenso jugaba **0 amistosos** en todas las temporadas. Ahora
mira las dos etiquetas.

### Lo que NO se arregló, y por qué

**El formato de un año histórico con menos de 30 clubes sigue siendo todos
contra todos.** Las zonas + Apertura/Clausura necesitan 30 equipos de verdad
(`_zonasOK`), y 2014/2015/2016 los tienen. Reproducir el formato REAL de cada
temporada —cuándo hubo torneos cortos, cuántas zonas, qué playoffs— es un
motor por año, no un parámetro: la misma razón por la que Colombia y México no
tienen zonas. Lo que sí se arregló de esos años es que **ahora juegan sus
copas**, que era la mitad de lo que faltaba.

### La regresión

Check nuevo, `copas en las 25 ligas`: las 6 copas continentales identificables
por prefijo, ninguna liga jugable sin copa continental ni nacional,
`_intSemana` devolviendo semana con el calendario lleno, una temporada entera
de Real Madrid con 38 + 6 de grupos + 7 de llaves + 5 rondas de Copa del Rey,
que una semana vacía destrabe el reloj y que `archiveSeason` escriba
`G.qualifiedLib`.

⚠️ Y el check `inmersión` se puso rojo por un vecino, otra vez: ahora hay
amistosos donde antes no había, y **los amistosos salen de `simMatch` por un
`return` temprano** (no tienen crónica ni calificaciones), así que contaban
7 de 10. Se juegan igual pero no entran en la muestra.

⚠️ `_LIGA_ELEGIDA='España'` **no alcanza** para arrancar con un club español
en la regresión: los `TEAMS` los arma `setLigaSel`, y sin eso el `find`
devolvía `undefined` y el check terminaba jugando la Liga ARG — 30 fechas en
vez de 38, con el assert en verde por el motivo equivocado.

## Fase 52: el centro por la banda, y la línea de fondo que ya estaba bien

### ⚠️ La mitad del pedido era un bug que no existe, y el eje lo delató

El pedido pedía que en `fmBall` "una pelota desviada que cruza la línea fuerce
saque de arco o córner" y que "no rebote infinitamente en los límites
verticales", con un ejemplo que hablaba de `y=0` y `y=f.VW`. **Ese eje está
cambiado**: en este motor `x` es el largo (`VW=2960`, `leftGL=92`,
`rightGL=2868`) e `y` es el ancho (`VH=1600`). `y=f.VW` no es ningún límite.

Medido determinista, inyectando la pelota en un `FM` de prueba y llamando a
`fmBall(1)`:

| situación | resultado |
|---|---|
| remate desviado que cruza la línea de fondo **por el aire** (`air=20`) | **saque de arco**, `v=0`, la pelota se planta en la línea |
| la misma, tocada por el que defiende | **córner** |
| pelota que cruza la banda por el aire | **saque de banda**, `v=0` |
| pelota adentro | **no dispara nada** |

O sea: **ya funcionaba**, y funciona incluso por arriba, que es el caso difícil
—la línea de FONDO nunca tuvo la guarda del aire que sí tenía la de banda, y
sacarle esa guarda a la banda fue justamente lo que arregló los laterales en su
momento—. No se tocó una línea de `fmBall`; lo que se agregó es la verificación
determinista, que es la única que vale en este motor.

### El centro por la banda: implementado, medido y APAGADO

Es una palanca de **decisión** (qué pase elige), que es la única categoría que
alguna vez funcionó acá, así que valía la pena probarla: el carrilero que llega
al fondo apretado, en vez de devolverla, tira el centro al área.

⚠️ **`p.pos` es `undefined` en los 22 jugadores del 11v11.** El motor no guarda
el puesto: arma a los once desde `hx`/`hy` y `roleStyle`. El primer intento
filtraba con `/^(EI|ED|MI|MD|DFI|DFD)$/.test(p.pos)` y **no matcheó nunca**
—0 de 318 llamadas a `fmTeamPass` en 45 minutos—. Es la misma trampa que los
códigos fantasma `LD`/`LI` de la Fase 45 y el `p.teamId` de la Fase 36: el
campo que parecía obvio no existe. Quién juega abierto se deriva del **dibujo**
(`|p.hy − mid| > VH·FM52.bandaDibujo`).

⚠️ **Y el área está VACÍA en el momento del centro.** El segundo intento exigía
un compañero ya dentro del área y daba `destino:0`: cuando el carrilero llega
al fondo, los delanteros todavía están entrando. Ahora el centro va al espacio
(punto de penal / palo lejano) y elige compañero sólo si hay alguno cerca.

**Resultado medido: no se puede verificar, así que va en 0.**

| | remates/90 |
|---|---|
| baseline (rama sin escribir) | 15,5 |
| `FM52.centro=0` (ablación) | 22,5 |
| `FM52.centro=0.42` | 18,3 |

La rama dispara **0,5 veces por 90'**, y el mismo camino de código da 15,5 y
22,5 remates entre corridas — **45% de dispersión sobre el mismo código**. Es
exactamente lo que la Fase 32 dejó cerrado: mientras el arnés se mueva así,
cualquier resultado es una moneda.

`FM52.centro` queda en **0**, o sea `Math.random()<0` — la rama no puede
disparar y el motor queda idéntico al de antes. **Poniéndolo en 0.42 se
enciende sin tocar una línea más**, para el día que haya un arnés con semilla
fija que permita medirlo.

## Fase 53: el bombo de copa contra el año — la mitad que el dato permite

La Fase 43 dejó anotado que "Boca 2016 se cruza con Always Ready y LDU Quito de
la lista de hoy". El pedido era derivar los bombos de la base del año.

⚠️ **No se puede, y el dato lo dice.** Medido sobre los 26 archivos de la
carpeta (2000, 2006, 2011, 2016, 2020, 2025): traen **únicamente `Liga ARG` y
`Primera Nacional`** — **cero clubes de Brasil, Chile, Uruguay, Colombia o
Paraguay**. Derivar el bombo extranjero de `PLAYERS_DB` daría una lista vacía y
dejaría la Libertadores sin rivales. Es el mismo error que ya está documentado
dos veces: **filtrar sin rellenar**.

Lo que SÍ existe en esos archivos es el fútbol argentino del año, así que
`histFiltraBombo(lista)` filtra **sólo a los clubes argentinos** del bombo
contra la base cargada: en 2000 no aparece Talleres —ese año no estaba— y sí
los que estaban. A los de afuera no se los juzga.

- Con la base moderna es un **no-op exacto** (todos los clubes existen).
- Con menos de 6 supervivientes **vuelve la lista entera**: el bombo nunca
  puede quedarse vacío.
- Entra por **un solo lugar**: la última línea de `intBombo` (que ya deriva de
  `clubRank()` cuando puede) y el sorteo de grupos de `buildCal`.

⚠️ **Y lo que cambia sobre el dato REAL es casi nada — conviene no venderlo
como más de lo que es.** Medido sobre los 42 clubes de los dos bombos
sudamericanos en las 26 temporadas de la carpeta:

| año | 2000 | 2006 | 2011 | 2016 | 2020 | 2025 |
|---|---|---|---|---|---|---|
| clubes del bombo que se caen | **1** (Godoy Cruz) | 0 | 0 | 0 | 0 | 0 |

La razón es que de los 42 sólo **seis son argentinos** (River, Racing,
Estudiantes LP, Lanús, Godoy Cruz, Huracán) y cinco de ésos están en la base
todos los años. El resto del bombo es extranjero y, como la base histórica no
trae un solo club de afuera, no se lo puede juzgar. O sea: **el mecanismo es
correcto y está blindado, pero la mejora visible es un club en un año**. Para
que Boca 2016 deje de cruzarse con Always Ready hay que bajar los cuadros
históricos de la Libertadores, que es otra extracción y no un filtro.

⚠️ **Los nombres son los de la BASE.** El club es `'CA Talleres'`, no
`'Talleres'`, y una clave mal escrita no dispara nunca y deja el filtro apagado
sin que nada avise — es el bug de `STADIUMS_DB` de la Fase 23. La regresión
verifica que el filtro pueda MORDER (3+ clubes del bombo de la Libertadores
existen como clubes de `AR_CLUBS`).

## Fase 54: libres desde la fecha 1, y dos checks que fallaban por el vecino

### ⚠️ El criterio del pedido daba CERO, y había que medirlo

El pedido era inyectar en `G.market` a los jugadores cuyo club no esté en
ninguna liga jugable **y** que tengan `freeAgent` marcado. Medido sobre
`players-db.js`:

| | |
|---|---|
| filas con `freeAgent` | **0 de 17.075** |
| filas con columna de contrato | 8 de 17.075 |
| jugadores en clubes que no juegan ninguna liga visible | **4.554** |
| de ésos, con 33 años o más | **434** |

`freeAgent` es un flag de RUNTIME, no viene en la base: ese AND no marca a
nadie. Lo que sí existe es el club invisible — segundas divisiones que la base
trae como mercado —, y un veterano ahí es exactamente el que en la vida real
está sin equipo.

`LIBRES_INI` + `libresIniciales()`: los mejores **150** de ese conjunto con
**33+ años y 62+ de media** arrancan la partida como agentes libres. Medido en
la semana 1: Areola 80, José Sá 80, Morata 79, Raúl Jiménez 78, Trippier 77.

- **Determinista** (orden por media y nombre, no `Math.random`): recargar hasta
  que salga el libre que querés no puede ser una estrategia. Misma regla que
  `persDe` y `antiguedadInicial`.
- **No le saca un jugador a nadie**: ninguno sale de un club de una liga
  jugable. Verificado contra `clubesDeCategoria` de las 25.
- Llegan **sin ficha ni cláusula** (`askingPrice` y `clauseOf` ya devuelven 0
  para un libre desde la Fase 46) y guardan `_exClub`/`_exLg`.
- Corre **sólo en `initGame`**: una partida guardada no se toca, que es la
  regla de siempre. Como viven en `G.market`, que se serializa, sobreviven al
  guardado sin migrar nada.

⚠️ **El check del filtro "Libres" daba por sentado que en la semana 1 no hay
ninguno** (probaba justamente el cartel "No hay agentes libres"). Ahora fabrica
ese caso desmarcándolos y los restaura: es el séptimo "pase vacío" del
proyecto, sólo que atrapado antes de shippear.

### Los tres checks flaky, arreglados por la causa y no por el síntoma

- **`la fatiga no separa`** era Monte-Carlo: 4.000 tiradas de Poisson por
  escenario contra un umbral con **7% de margen** (teórico sano 1,2222 / roto
  1,7722 contra 1,650). Caía por centésimas. Pero el modelo es **determinista**,
  así que ahora se verifica el modelo: los coeficientes se **leen de
  `simMatch`** (copiarlos sería una segunda fuente de verdad) y la escalera de
  `defCansada` se mide en cuatro puntos — 95%→0, 70%→0, 55%→0,50, 40%→1,00.
  Cero estadística.
- **`dilemas`** caía con tres sub-flags juntas (`destraba`, `saveViejo`,
  `indisciplina`), y esa firma —tres a la vez— era la pista: las tres son
  "`advanceDay` SÍ corre", y `advanceDay` tiene **otros tres porteros** además
  del dilema (la prensa de la Fase 35, la destitución de la Fase 33 y el día 7
  con partido pendiente). Cualquiera de ellos las ponía en rojo sin que el
  dilema tuviera nada que ver. Ahora el check despeja el entorno antes de
  medir.
- **`personalidades`** volvió a caer, esta vez en `rebajaLeal`: buscaba un Leal
  **entre los 30 del plantel** y el salt es aleatorio por carrera, así que una
  corrida de cada ~125 no tenía ninguno. Se fijan las dos personalidades a
  mano, igual que ya hacía el punto del Conflictivo.

⚠️ **El patrón es siempre el mismo y ya van seis: el check falla por el vecino
o por el dado, no por el producto.** Antes de tocar el juego porque un check se
puso rojo, verificá el mecanismo aislado.

## Fases 55-58 (el roadmap V8 del presidente)

⚠️ **El documento las numeraba 51-54 y esos números ya estaban usados** (copas
universales, centro por la banda, bombos históricos, libres iniciales). Se
renumeran 55-58 para no pisar la historia de este archivo.

## Fase 55: la curva de edad es la del Excel

`ageAdj` tenía `(-3,-2,0,1,5,7)` y el modelo de la calculadora V2.2 dice
`(-5,-3,0,1,5,8)`: el pibe está **más** castigado (su precio es proyección
pura, no rendimiento) y el veterano más premiado (su precio ya descontó los
años que le quedan).

Medido sobre las 17.108 fichas: **cambian 3.933 (23%)** y la media global se
mueve de **67,24 a 67,08**. Sólo se corren las dos puntas —≤18 baja 2, 19-21
baja 1, 35+ sube 1— y las tres bandas del medio (9.689 jugadores) no se tocan.

⚠️ **No hay una segunda tabla que se pueda desincronizar**: `ratToVal` es la
inversa y RESTA esta misma función, así que se ajusta sola. La regresión lo
verifica con ida y vuelta sobre 24 combinaciones de edad y precio (desvío peor:
0 puntos).

## Fase 56: los bombos de copa salen de la base, no de una lista a mano

### La Copa Argentina se jugaba contra clubes que no existen

Medido contra `players-db.js`: de los **15 nombres** del `caPool` escrito a
mano, **7 no existen como club de la base** — Chacarita (que ahí se llama
`Chacarita Jrs.`), Brown de Adrogué, Villa Dálmine, Temperley, Sacachispas,
Comunicaciones y Deportivo Morón. A un club que no existe `squadFromDB` le
inventa el plantel entero, así que media copa se jugaba contra equipos
fantasma. Es el patrón de `bigClubs`/`midClubs` (Fase 18) y de `STADIUMS_DB`
(Fase 23): una lista a mano se desincroniza de la extracción siguiente.

Ahora el bombo lo deriva `_copaNacArmar` de **`clubesDeCategoria('Primera
Nacional')`**, que sale de la base del AÑO cargado. Verificado: 2026 sortea
contra Gimnasia (M), Ciudad Bolívar, Midland, Nueva Chicago… y **2016 contra el
ascenso de 2016** (Guillermo Brown, Boca Unidos, Ferro), los dos con 0
fantasmas.

⚠️ **Hubo que partir el `if` del derivador.** Era uno solo para los dos bombos
(`if(!chicos||!grandes)`), así que pasar los grandes a mano y dejar los chicos
en null **pisaba los grandes que sí venían**. Ahora llena sólo lo que falta.

⚠️ Y el fallback de `caProximaRonda` tenía la MISMA lista podrida. También
deriva.

### La Libertadores: 4 bombos de `clubRank()`, no 28 nombres

`intBombo` ya derivaba el bombo del nivel real de cada club **para las cuatro
copas nuevas de la Fase 51 — pero no para las dos sudamericanas**, que eran las
únicas que seguían con lista a mano. De sus 28 nombres, **6 no existen en la
base** (Atlético Mineiro, Nacional (URU), Atlético Nacional, Dep. Cali,
Sporting Cristal y Talleres — el club es `CA Talleres`).

Se les agregó `ligas` y `tier`, y `intPots(copa,excluir,n)` parte el bombo ya
ordenado en N. **No es una segunda tabla: es reparto.** La lista escrita queda
de red.

| | antes | ahora |
|---|---|---|
| clubes fantasma en el bombo | 6 de 28 | **0 de 24** |
| Bombo 1 | lista fija | Palmeiras · Flamengo · Cruzeiro · Corinthians · River · Bahia |
| países representados | — | **8** |

⚠️ **Tope de 5 por país, y no es decorativo.** Sin él, medido, el bombo salía
con **12 clubes de Brasil sobre 24**, incluida media segunda división
(Coritiba, Londrina, Mirassol, Remo): la base trae esas ligas enteras y el
orden es por nivel a secas. En la copa de verdad ningún país mete más de 5.

⚠️ **Y una guarda de 3 países, o el año histórico rompe todo.** Jugando 2016 la
base es argentina sola, así que filtrar por las diez ligas sudamericanas
devolvía los ~30 clubes de la Liga ARG y **la Libertadores quedaba siendo un
torneo argentino**. Con menos de 3 ligas representadas cae a la lista de red.
Verificado con 2016: sortea la lista curada, no 4 bombos de argentinos.

### ⚠️ Y apareció el "73 fijo" otra vez

`intRatDe` tenía `clubPowerAny` **después** del fallback por competencia, así
que todo club fuera de la tabla `INT_RAT` valía **73 en la Libertadores y 67 en
la Sudamericana**, tuviera el plantel que tuviera. Con los bombos derivados eso
pasa de raro a norma: medido, **9 de los 24** del bombo no están en `INT_RAT` y
su nivel real va de 67 a 80 (Bahia vale 76, no 73).

Ahora el orden es: tabla curada → plantel real → fallback por competencia. La
tabla manda porque su balance está calibrado; el que no está vale lo que vale.
El nivel medio del bombo casi no se mueve (**71,75**), así que la dificultad de
la copa queda donde estaba.

### Lo que NO se hizo, y por qué

El pedido decía usar **`esLigaUE`** para separar Europa de LATAM. **Esa función
no significa "Europa"**: `LIGA_UE` son sólo `['España','Italia','Francia']` —
es la regla de EXTRACOMUNITARIOS de la Fase 14. Medido: `esLigaUE('Premier')` y
`esLigaUE('Alemania')` dan **false**, así que la Champions se habría quedado sin
ingleses ni alemanes. El continente sale de `INT_COPAS[copa].ligas`, que ya
existe desde la Fase 51 y es la fuente de verdad.

Y **las copas de las otras 24 ligas ya estaban** (Fase 51): `_copaIntArmar` y
`_copaNacArmar` las arman desde `intBombo`. Lo único que quedaba con lista a
mano era la rama argentina.

## Fase 57: los centros y el saque de arco que no existía

El mecanismo del centro se había construido en la Fase 52 y quedó **apagado por
inverificable**. El presidente lo volvió a pedir, así que se encendió — pero
buscando la métrica que **sí** se puede medir.

### ⚠️ Encendido no alcanzaba: la rama no disparaba NUNCA

Con `centro:0.42` puesto, el contador `centros` seguía en **0**. Sonda dentro
de `fmTeamPass` sobre 1.426 pases:

| condición | se cumple |
|---|---|
| juega de carrilero (por el DIBUJO, `hy`) | 853 (60%) |
| está abierto AHORA (por su `y`) | 458 (32%) |
| está cerca del fondo | 24 (1,7%) |
| **las tres juntas** | **3** |

Y el dato que lo explica: **el portador nunca se acerca a menos de 288px de la
línea de fondo**. Las dos condiciones de banda están **anti-correlacionadas**:
el que llega al fondo ya se cerró hacia el área. No es mala suerte, es la ley
de este motor documentada desde la Fase 32 — *"el bloque se ancla a la PELOTA,
no a la formación"*.

Se sacó la condición de "estar abierto ahora" (quien centra es el que JUEGA de
carrilero) y `tercio` pasó de 0,34 a **0,45**, que sube las oportunidades de 15
a 129 sobre 1.426 pases. **Los dos números salen de esa tabla, no de probar a
ojo** — que es lo que este archivo prohíbe seis veces.

### El saque de arco: la única métrica que escapa al ruido

Los remates de este motor se mueven **15,5 · 16,5 · 20,3 · 22,5 · 30,0** entre
corridas del MISMO código, así que no sirven para decidir nada. El saque de
arco sí: venía clavado en **0,3 por 90'** contra los 14-18 reales, y un número
tan bajo no se confunde con ruido.

| saque de arco /90 | corridas (360 min c/u) |
|---|---|
| **apagado** | 0,3 · 0,5 · 0,5 · 1,3 |
| **encendido** | **2,0 · 3,0 · 4,3** |

**Los dos rangos no se tocan** en 4 contra 3 corridas independientes. Es la
primera vez en este proyecto que un cambio del 11v11 se puede afirmar.

Y lo que el archivo exige mirar siempre: **pases 307 → 376 y goles 3,50 →
3,25**. El mecanismo no cuesta juego.

⚠️ **`pasado:0.20` apunta AFUERA a propósito, no le suma ruido al vector.** Un
centro con dispersión gaussiana casi nunca cruza la línea: el vector ya es
corto. El destino del centro pasado se pone DETRÁS de la línea de fondo y
`fmBall` lo resuelve solo (último toque del que ataca → saque de arco). No hubo
que tocar `fmBall`.

⚠️ **`centro` se quedó en 0,28 y NO en 0,55, y también por medición.** Con 0,55
hay el doble de centros (10,8 contra 5,8 por 90) y **los mismos saques de arco**
(2,8 contra 3,0 — ruido), pero se pierden laterales (13,5 contra 18,0) y tiros
libres (17,8 contra 24,5). Pagar el doble por nada es exactamente el error que
este archivo documenta seis veces.

⚠️ **Sigue lejos de lo real y conviene decirlo**: 6 centros por 90 contra 16-20,
y 3,4 saques de arco contra 14-18. Lo que falta es lo que ya está anotado desde
la Fase 13: los ~9 **remates desviados** por partido que deberían cruzar la
línea y no la cruzan. Ése sigue siendo el hilo con más rendimiento.

### ⚠️ El pedido mandaba a `fmAI` y el mecanismo va en `fmTeamPass`

`fmAI` decide **moverse**; la elección de qué hacer con la pelota vive en
`fmTeamPass`. Meter el centro en `fmAI` habría sido un objetivo de posición —
la categoría que en este motor falló las ocho veces (Fase 32).

## Fase 58: siete checks de la regresión que envejecieron solos

- **`deflación histórica`** guardaba la suma y el hash de las 17.108 medias de
  2026 **escritos a mano** (1.150.306) y se puso rojo al cambiar la curva de
  edad — un cambio legítimo que no tiene nada que ver con la deflación. Lo que
  importa es que ir a un año viejo y volver no deje restos, así que ahora la
  huella se compara **contra sí misma** (antes de irse contra después de
  volver). Un número congelado ahí es la misma trampa que una lista de clubes
  a mano: envejece sola.
  ⚠️ Y encima la huella inicial se tomaba **con la base de otro año**: el
  check de `temporadas reales` corre antes y deja un año histórico cargado
  (medido, 166.493 contra 1.147.665). Ahora fuerza 2026 antes de medir.
- **`línea de fondo`** afirmaba `FM52.centro===0`. Ahora verifica la GEOMETRÍA
  del centro pasado, que es lo determinista: que el destino caiga detrás de la
  línea de fondo por los dos lados.
- **`personalidades`** volvió a caer, ahora en `recargo` (rojo 1 de 3 sobre el
  mismo código) y por **dos** causas del instrumento a la vez: el `find` del
  mercenario dependía del salt, así que medía un jugador distinto cada corrida,
  y el cociente de dos sueldos **ya redondeados a entero** se desvía hasta ±2%
  cuando el sueldo es chico — justo el umbral del assert. Ahora fija el
  jugador (el de mayor media, o sea el de sueldo más grande) y compara contra
  el entero esperado en vez de contra un cociente.
- **`copas en las 25 ligas`** exigía `nacRondas>=3`, o sea **ganar dos llaves
  seguidas de la Copa del Rey**: una moneda. Medido sobre el mismo código, la
  Copa del Rey del Real Madrid dio **5, 2 y 1 rondas** según cómo salieran los
  partidos. Bajarlo a 2 no alcanzaba —seguía pidiendo ganar una llave—, así
  que ahora el assert es el MECANISMO: hubo una segunda ronda **o** el último
  partido de copa se perdió. Si te eliminaron en la primera, que no haya
  segunda es lo correcto; el bug de la Fase 51 era que no había segunda ni
  ganando. Es el séptimo check de este proyecto que probaba la suerte en vez
  del mecanismo.
- **`inmersión`** (`figura`) costó **tres intentos** y la causa de verdad
  estaba en el producto, no en el check — que es justo lo que este archivo
  repite: **verificá el mecanismo aislado antes de tocar nada**. En orden:
  buscaba al de mejor nota dentro de `G.slots` (el once de AHORA, que puede
  haber cambiado desde el partido) y comparaba por NOMBRE en vez de por nota,
  así que un empate arriba lo decidía el `sort`; después, se medía **después**
  de que el propio check re-dibujara el resumen con un 2-1 inventado, que
  vuelve a elegir la figura con datos que no son los del partido. Los dos se
  arreglaron y **seguía cayendo 1 de cada 5**. La causa final:
  `showMatchSummary` pone **`G._lastMVP=null` en una derrota sin goles**, a
  propósito — no hay figura en un 0-2. El rojo dependía de cómo saliera el
  último partido de la muestra. Un `null` ahí es la respuesta correcta y el
  check ahora lo acepta.
- **`mercado de la IA`** pedía `movidos>=90` sobre un contador estocástico que
  mide 126 · 129 · 130 · 131 · 133 · 135 · 140 · 150 **y una cola en 85**: el
  umbral estaba pegado a la cola. Lo que se afirma es "antes 40, ahora ~130",
  y 70 lo prueba igual sin ser una moneda.

## Fases 59-62 (roadmap V8, parte 2)

⚠️ **El documento las volvió a numerar 55-58 y esos números ya estaban usados**
(curva de edad, bombos derivados, centros, checks). Van como 59-62.

## Fase 59: la cantera hablaba en argentino en TRES lugares más

La Fase 27 dejó escrito que los nombres de los juveniles salen de la liga vía
`_youthNames(lg)`. **Era cierto sólo para `promOne`.** Había otros tres
generadores con listas argentinas escritas a mano:

| | qué genera |
|---|---|
| `buildYouth()` | el plantel INICIAL de la academia (12 pibes) |
| `weeklyYouth()` | la camada de cada 12 semanas |
| `nuevasCamadas()` (`_JUV_FN`/`_JUV_LN`) | los pibes que debutan en los **611 clubes del mercado** |

⚠️ **`_youthNames` no había que escribirla: ya existía y ya hacía lo correcto**
(pool sacado de los jugadores reales de la liga, cacheado). Lo que faltaba era
llamarla. Medido después, academia inicial por liga:

| liga | camada |
|---|---|
| Premier | Christian Burgess · Kyrell Wilson · Max Dean |
| Bélgica | Davy Roef · Kjell Peersman · Tom Vandenberghe |
| Alemania | Leonhard Unnerstall · Nicolò Tresoldi |
| Liga ARG | Lautaro Petruchi · César Rigamonti |

⚠️ **`natsLocales()` tuvo que aceptar la liga por argumento** (opcional, como el
tercer parámetro de `isForeign`), por dos razones distintas:
- `buildYouth()` corre **dentro del literal que crea `G`**, así que `ligaMia()`
  todavía devuelve `'Liga ARG'`. Es la misma trampa que `squadFromDB`, `P()` y
  `anioBase()`; el accesor nuevo es `_ligaActual()`.
- `nuevasCamadas()` genera pibes para clubes de **otras** ligas, así que el
  nombre tiene que salir de la liga de SU club y no de la tuya. Verificado: el
  que debuta en el Flamengo se llama Mateus Evangelista y el del Ajax, Espen
  Oosting.

## Fase 60: la IA también se cansa — pero la superficie es chica

`arSimPair` miraba sólo `clubPower`, así que el desgaste castigaba únicamente
al jugador. Ahora el club que juega dos veces en la misma semana pierde fuerza,
y lo leen **las dos varas**: la IA contra la IA (`arSimPair`) y el rival que
enfrentás vos (`matchStrengths`), que es donde de verdad se siente.

⚠️ **No se guarda nada.** La congestión se **deriva** del fixture (`G.arFix`,
`G.calendar`, `G.intGrp.fix`), que es donde ya está la verdad. Un contador en
`G` sería la sexta vez que este proyecto se hace el mismo daño (`G.members`,
`G.captainId`, `_DIL_LOCK`, `DT_ARCHETYPES`, `G.approval`, `sellOnPct`), y de
paso es retro-compatible sin migrar: un save viejo ya trae los tres arrays.

### ⚠️ El "−7%" del pedido, aplicado a `clubPower`, habría sido brutal

`clubPower` devuelve ~70, así que un 7% son **4,9 puntos** sobre un clamp total
de ±8 — más de medio rango. En este motor **1 punto de `clubPower` mueve el xG
un 7%** (`d=(pa−pb)/26`, `xg=1.35+d*2.6`), que es lo que el pedido quería
decir. Por eso `CONGEST_PEN` es **1 punto**, que además es del orden de lo que
sufre el jugador (su fuerza cae 2,6% viniendo al 75% de físico).

### ⚠️ Y el primer número delató un bug: 30 de 55 rivales "cansados"

Tu partido de liga vive en `G.calendar` **y** espejado en `G.arFix`, así que
sin deduplicar **todo** rival que te enfrentaba contaba dos partidos y llegaba
fundido. Con la deduplicación por `(semana, local, visitante)`:

| | antes de deduplicar | real |
|---|---|---|
| partidos de liga con un lado cansado | 40 de 450 (8,9%) | **14 de 450 (3,1%)** |
| clubes afectados | 18 | **4** |
| rivales míos marcados | 30 de 55 | 0 en esa temporada |

⚠️ **Conviene no venderlo como el arreglo de balance que parece.** En este
juego sólo juegan entre semana **tu club y los 0-2 de tu liga que caen en el
grupo continental** — el resto de los 30 tiene una fecha por semana y nada
más. El mecanismo es correcto y está blindado, pero toca el 3% de los partidos.
Para que pesara de verdad habría que modelar las copas de los otros clubes, que
es un motor nuevo y no un parámetro.

## Fase 61: los córners por rebote — medido, negativo, y con la causa

El pedido: que el remate bloqueado salga propulsado a la línea de fondo para
que se cobre el córner que falta.

⚠️ **El mecanismo ya existía entero**: al bloquear, si el defensor está a menos
del 20% del ancho de cancha de su arco, `fmMandarAfuera` la manda al córner con
80% de probabilidad — y esa función ya está calibrada para cruzar la línea el
100% de las veces (cubre el trayecto por el aire). Lo único que se podía tocar
era **la zona**, que es geometría, la categoría que en este motor sí funciona.

Se probó abrirla de 0,20 a 0,38. **450 minutos por escenario, dos corridas de
cada uno:**

| zonaBloq | córner /90 | cBloq /90 | blocks /90 |
|---|---|---|---|
| 0,20 | 1,8 · 2,8 | **0,2** | 1,2 · 0,4 |
| 0,38 | 1,4 · 2,8 | **0,2** | 1,2 · 1,0 |

**`cBloq` da 0,2 por 90 con las dos zonas.** El cuello de botella no es dónde
se bloquea: es que **se bloquea 1 vez por partido** (en el fútbol real son
6-8). Con un bloqueo por partido ningún parámetro de zona puede producir los 7
córners que faltan.

**REVERTIDO a 0,20**, o sea idéntico a como estaba. Es el quinto intento
documentado de comprar córners con una constante, y el primero que además deja
anotada **cuál es la variable que falta**: la cantidad de remates que llegan a
tener un defensor en la trayectoria. La constante queda extraída en `FM59` para
que el próximo arnés pueda medirla sin volver a tocar el motor.

⚠️ **Y una lección del método, no del juego**: la primera tanda de esta
medición salió toda torcida (pases 202-420, goles 3,2-6,5) porque **edité
`director-tecnico.html` mientras las corridas 3 y 4 lo cargaban**. El arnés lee
el archivo en cada `page.goto`. Si vas a medir, no toques el archivo hasta que
termine.

## Fase 62: el naming del estadio vale lo que vale la cancha

Las dos marcas de `cat:'Naming Estadio'` tenían un `income` fijo, así que un
recién ascendido con 10.000 localidades cobraba por el nombre de su estadio
**exactamente lo mismo** que un club con 80.000.

`namingFactor(cap)` ancla en **40.000 = ×1,00**:

| capacidad | 500 | 10.000 | 40.000 | 80.000 | 400.000 |
|---|---|---|---|---|---|
| factor | 0,35 (piso) | **0,35** | **1,00** | **1,74** | 1,80 (techo) |

- ⚠️ **Sublineal a propósito** (exponente 0,80): duplicar la cancha no duplica
  el contrato — una marca paga por alcance, y el alcance crece más despacio que
  el hormigón. Con exponente 1 el Bernabéu sacaba ×2,03 y las ampliaciones se
  pagaban solas.
- ⚠️ **Acotado por los dos lados**, por la misma razón que `escalaEstructura`
  tiene tope: sin piso un club de 7.000 cobraría 0,03 y la categoría quedaría
  muerta (filtrar sin rellenar, el error que este archivo ya documenta tres
  veces); sin techo, cuatro bandejas rompen la economía.
- ⚠️ **Un solo portero, `sponIncome(s)`.** El `income` lo leían **cuatro**
  lugares por separado (la oferta semanal, la prima, el bonus por título y
  `signSponsor`): aplicarlo en uno solo dejaba la prima calculada sobre otro
  número. Es la regla de las cuatro vías de la Fase 16.
- ⚠️ Y el contrato firmado guarda el `income` **ya escalado** (`{...sp,
  income:_inc}`, el override DESPUÉS del spread): `G.sponsors` es una COPIA y es
  lo que cobra el balance semanal, así que si no, el naming se firmaría
  escalado y se cobraría plano.

## Fase 63: el Mánager y el Centro de Delegación

### El club arranca con Director Deportivo

La Junta dependía de que volviera un ídolo, y eso tarda **dos temporadas
después** de que la leyenda deje el plantel (Fase 37): en una partida nueva
`G.board` quedaba vacío y con él todo el Centro de Delegación. Ahora
`juntaManagerInicial()` mete un DD de carrera desde el día uno, desde
`initGame`.

| reputación | 35 | 62 | 78 | 92 |
|---|---|---|---|---|
| nivel del Mánager | 52 | 66 | **74** | 81 |

- El nombre sale de **`_youthName(_ligaActual())`**, o sea del pool real de tu
  liga: un Director Deportivo llamado "Thiago González" dirigiendo en Bélgica
  es justo el bug que acaba de arreglar la Fase 59.
- ⚠️ **Va marcado `generico:true` y el ídolo le SACA el cargo.** Sin eso, con
  un DD puesto desde el arranque, el primer ídolo que volviera sería Vocal
  para siempre y la Fase 37 quedaba sin sentido. Ahora `juntaTick` lo pasa a
  Vocal y avisa. Verificado.

### ⚠️ `G.delegation` NO es un campo nuevo al lado del que ya había

`G.delegaRenov` existía y lo leían **tres** lugares. Crear `G.delegation.renov`
al lado sería la **séptima** vez que este proyecto duplica un estado
(`G.members`, `G.captainId`, `_DIL_LOCK`, `DT_ARCHETYPES`, `G.approval`,
`sellOnPct`, el contador de congestión de la Fase 60).

Hay **un solo portero**, `delegado(k)`, y los tres lectores pasan por él. El
campo viejo queda como **fallback de LECTURA** para los saves que ya lo traen
— la regla de siempre: no se migra el save, se pone el default en el punto de
lectura. Verificado con un save al que se le borra `G.delegation`.

`delegado(k)` devuelve false sin Director Deportivo: **sin Mánager no se
delega nada**.

### El paragolpes de prensa

Con `G.delegation.press`, la conferencia por hito **no se encola**.

⚠️ **Se corta en `prensaHito`, no en `prensaFrena`.** La conferencia frena el
club por las cinco puertas del tiempo y el candado se deriva del DOM (Fase 35):
si dejáramos la conferencia encolada y sólo apagáramos el freno, un save
recargado la encontraría pendiente y volvería a trabar la pantalla.

⚠️ **Y el cooldown se toca igual** (`G._confUltima`): si no, la primera
conferencia después de sacar la delegación saldría con el reloj de hace veinte
fechas.

Medido: no encola, `prensaFrena()` da false, sale la noticia en `G.news`, y
**la aprobación y la moral quedan exactamente iguales** — que es el trato. Sin
delegar sigue frenando.

### El paragolpes del DT

Con `G.delegation.dt`, la queja por dejar al capitán afuera la absorbe el
Mánager. Medido, el mismo escenario con y sin delegación:

| | `dtRel` | moral |
|---|---|---|
| delegado | 65 → **65** | 72 → **72** |
| sin delegar | 65 → **51** | 72 → **66** |

⚠️ **La marca de semana (`G._capQuejaSem`) se pone IGUAL antes de salir**: si
no, la queja se re-evaluaría en cada render de la misma semana y el Mánager
mandaría el mismo mensaje veinte veces.

### ⚠️ Dos trampas del instrumento, las dos costaron una medición

- **`G.dtRel` se crea perezosamente** (65 recién en el primer `setDtRel`), así
  que el primer assert comparaba `undefined` contra `undefined` y daba verde
  **sin probar nada** — el octavo pase vacío de este proyecto, atrapado antes
  de shippear.
- **`capitanTrasOnce` REASIGNA la cinta al terminar**, así que en la segunda
  llamada el "capitán anterior" ya era el que sí está en el once y la queja no
  podía dispararse: el caso "sin delegar" daba 0 de castigo y parecía que el
  producto estaba roto. El escenario hay que rearmarlo entero antes de cada
  llamada.

## Fase 64: la Carpeta — el Mánager cierra, el Presidente firma

Delegar dejaba de ser una decisión: el Mánager gastaba la plata y vos te
enterabas después. Ahora `weeklyJunta` **propone** y la firma la das vos.

`G.boardApprovals` son objetos planos (0 funciones en `G`, verificado) de dos
tipos, `k:'renov'` y `k:'obra'`. Retro-compatible sin migrar: `aprobaciones()`
lee `G.boardApprovals||[]`, que en un save viejo es "no hay nada para firmar".

| | |
|---|---|
| dónde se ve | pestaña **🗂️ Carpeta** del celular, con contador en la solapa |
| botones | **✍️ Firmar Acuerdo** · **❌ Rechazar** |
| la plata | sale **al firmar**, no al proponer |
| vencen | `APROB_VENCE` = 6 semanas |

- **Renovaciones**: el Mánager calcula el sueldo con la misma cuenta de
  siempre (`renovPiso` + el recargo del mercenario), deja la carpeta y te
  manda el mensaje. Firmar aplica contrato, sueldo y moral; rechazar no cobra
  nada y **marca al jugador** (`_delegNo`) — si no, te lo volvía a proponer
  todos los meses para siempre.
- **Obras**: si la caja supera en un **30%** (`APROB_OBRA_MARGEN`) el costo de
  una mejora disponible, la recomienda. Una por vez: una carpeta con seis
  obras no es una recomendación. Firmar cobra y llama a `obraIniciar`, **el
  mismo embudo que el botón de la pestaña** — la obra queda EN MARCHA, no
  construida; eso sigue siendo cosa de `weeklyObras`.

⚠️ **Las obras las recomienda cualquier Director Deportivo, las renovaciones
siguen atadas a su switch.** No hay "delegar obras" y una recomendación no
compromete plata: la firma sí, y la firma la das vos.

⚠️ **`juntaRenovFin` (el barrido del cierre de temporada) NO se tocó.** Ahí los
contratos se vencen en el mismo salto, así que convertirlo en carpeta sería
dejar la carpeta sin tiempo de firmarse.

### ⚠️ El bug que destapó la medición: cuatro carpetas con el MISMO id

`_aprobPush` armaba el `aid` con `Date.now()`. Las cuatro carpetas de una misma
corrida de `weeklyJunta` se crean **dentro del mismo milisegundo**, así que
salían todas con el mismo id y `findIndex` devolvía siempre la primera:
**firmar una renovación ejecutaba la OBRA y cobraba 120M en vez de 0,5M.**
Medido. Ahora el id sale de un contador entero en `G` (`G._aprobSeq`), que
sobrevive al guardado y arranca en 0 en un save viejo.

### Lo que se revalida al firmar

Entre que el Mánager cierra y vos firmás pasan semanas, así que `aprobFirmar`
comprueba de nuevo: que haya caja, que el jugador siga en el plantel, y que la
obra no esté ya construida o en marcha. Si algo cambió, la carpeta se descarta
con un aviso en vez de aplicar un acuerdo viejo.

### ⚠️ Y el check `staff` daba 0% — pero no estaba roto

Medía "cuántos contratos CIERRA el Director por nivel", y ahora no cierra
ninguno: propone. Se mide lo mismo sobre las PROPUESTAS, que es la parte que
sigue siendo suya, y la monotonía se mantiene:

| nivel del Director | acuerdos alcanzados | sueldo mediano |
|---|---|---|
| 90 | **85-95%** | **36k** |
| 40 | 45-47% | 50k |

Y su assert de UI apagaba `G.delegaRenov` para probar que el switch prende;
desde la Fase 63 el estado vive en `G.delegation`, así que el switch se
dibujaba en ON y el toggle lo apagaba. Es el mismo patrón de siempre: **el
check falla por el vecino, no por el producto.**

## Fase 65: encargarle un fichaje al Consejo

Botón **🤝 Encargar fichaje al Consejo** arriba del Mercado. Elegís puesto y
tope, el Mánager sale a buscar, y lo que encuentra cae en la Carpeta de la
Fase 64 para que lo firmes vos.

`G.marketRequest` es un objeto plano `{pos,tope,desde}` — 0 funciones en `G`,
y un save viejo no lo trae, que es exactamente "no encargaste nada".

### ⚠️ El nivel sale del PRESTIGIO del club, no del presupuesto

Es la decisión de diseño que evita que esto sea la quinta vía que esquiva las
reglas. Con plata prestada un club de nivel 60 podría encargar un 88, y eso
saltea `jerarquiaBloquea` (Fase 16), que es el portero de las cuatro vías.
`encargoBanda()` usa la misma ventana que `pickBuyer`: `nivelClub−14` a
`nivelClub+4`. Verificado: con Boca la banda es **58-76** y el Mánager trae un
DFC de 73.

El Consejo respeta además los porteros de siempre: el clásico, la jerarquía y
el cupo. Y el tope se compara contra el **total** (ficha + contrato), no contra
la ficha sola.

El nivel del Director manda en dos cosas: **a quién ve** (uno flojo no siempre
elige al mejor de la lista) y **cuánto descuento saca** sobre `askingPrice`.

### ⚠️ Firmar pasa por `firmaProgramar`, no por `G.squad.push`

El pedido decía "el jugador pasa a `G.squad`". En este juego **ninguna firma es
instantánea**: el embudo lo saca del mercado, revalida plantel y plata el día
de la firma, cobra en `firmasTick` y deja el movimiento en `G.movs`. Meterlo a
mano en `G.squad` sería el décimo camino que esquiva el embudo. Verificado:
al firmar queda encolado y sale del mercado, **la plata no se mueve todavía**,
y a los pocos días entra al plantel y se cobra.

### ⚠️ Dos cosas que sólo aparecieron midiendo

- **La caducidad quedaba detrás del portón mensual.** La búsqueda vive dentro
  de `weeklyJunta`, que arranca con `week % DELEG_SEMANAS`, así que un encargo
  podía seguir vivo tres semanas después de vencido (medido: en la semana 11
  seguía abierto uno que venía de la 1). `encargoVencer()` corre **todas las
  semanas**, al lado de `aprobLimpiar()`.
- **La Carpeta mostraba 1,7 y salían 1,6.** Primero por sumar y redondear una
  sola vez donde `firmasTick` redondea el sueldo aparte — eso se arregló. Lo
  que queda es que **`firmasTick` redondea el PRESUPUESTO**
  (`Math.round((budget−price−wageCost)*10)/10`), así que con una ficha de 1,65
  sobre una caja de 60 el movimiento es 1,6 contra los 1,7 del contrato. Eso
  pasa en **todos** los fichajes del juego desde siempre; tocar ese redondeo
  sería mover el camino de la plata de cada fichaje para arreglar un centavo
  de presentación. El check lo tolera y lo dice.

⚠️ Y el tope del modal es un **`nPair`** (slider + campo), no un slider pelado:
con un rango de 0 a 400 el slider obliga a cazar el pixel, y la regla de la
Fase 45 es que todo monto negociable se pueda escribir. Se lee con `nRead`.

## Fase 66: el amontonamiento de la captura — medido, y no era lo que parecía

El usuario mandó una captura de Juventus-Real Madrid al minuto 22: **18 de los
20 jugadores de campo apilados en un tercio** y la mitad derecha vacía salvo
el arquero. "El mismo error de siempre."

### ⚠️ La medición vieja que decía "no hay amontonamiento" medía lo que SÍ funcionaba

Está anotado desde la Fase 25: *"177px al compañero más cercano, no hay
amontonamiento"*. Es cierto — y es irrelevante. **Esa métrica mira
compañeros**, y la separación del motor también:

```js
for(const q of players){ ... }     // `players` es TU equipo
```

Los 22 se separan de los suyos y se meten encima de los otros. Medido con una
sonda dentro de `fmTick`, 27.000 ticks de juego:

| | medido |
|---|---|
| distancia al COMPAÑERO más cercano | **288px** (sana) |
| cluster más grande contando los DOS equipos | **8 jugadores dentro de 120px** |
| ticks con un cluster de 8+ | **52%** |
| jugadores en el mismo tercio que la pelota (de 20) | **mediana 12-13** |
| ticks en que el que ataca no tiene NADIE en campo rival | **19%** |

O sea: la captura es real y reproducible, y la medición que la desmentía
estaba mirando al lado.

### La separación entre rivales: escrita, medida y APAGADA

Se agregó el bucle que faltaba (`FM66`, radio más chico y **sin la disputa** —
el que va a la pelota tiene que poder llegar o no habría ni quites ni marca).
Ablación, 3 partidos por escenario, dos veces cada uno:

| | cluster 8+ | pases |
|---|---|---|
| apagado | **5,8% · 30,6%** | 434 · 374 |
| encendido | 23,6% · 25,8% | **318 · 292** |

**El baseline salta 5× entre corridas idénticas**, así que la métrica no
resuelve nada a este tamaño de muestra — la misma trampa de la Fase 32. Lo
único consistente en las cuatro corridas es que **cuesta un 20% de los pases**
(los cuatro valores ordenados). Pagar eso por algo que no se puede demostrar
es exactamente lo que este archivo prohíbe. Queda en `FM66.sepRiv=0`; con 62
se enciende sin tocar una línea.

⚠️ Se probó también que fuera cosa de la pelota parada (ahí no corre `fmAI` ni
la separación). **No lo es**: el cluster mediano es 6 en juego y 6 parado.

### Lo que SÍ apareció, y es el hallazgo grande

Contando ticks por fase: **27.000 de juego contra 17.000-23.000 de pelota
parada**. El partido estaba **congelado el 38-43% del tiempo**, con los 22
plantados. Con ~25 tiros libres por 90' a 230 ticks cada uno, las faltas solas
se comían el 21% del partido.

Eso explica la captura mejor que cualquier teoría del amontonamiento: hay casi
un 40% de probabilidad de que cualquier frame que mires sea uno congelado.

`SETPIECE_T` pasa de `{goalkick:150, corner:260, freekick:230}` a
`{goalkick:80, corner:140, freekick:120}`. Medido, dos corridas por escenario:

| | parado | pases | remates | goles |
|---|---|---|---|---|
| antes | **42,7% · 37,6%** | 467 · 546 | 25,5 · 29,5 | 4,0 · 1,5 |
| ahora | **21,8% · 27,7%** | 427 · 734 | 22,5 · 22,5 | 2,5 · 4,0 |

**Los dos rangos no se superponen** (37,6-42,7 contra 21,8-27,7), que es el
mismo estándar con el que se aceptó el saque de arco en la Fase 57. Y el
partido no pierde juego: los pases no bajan y los goles siguen en rango.

⚠️ `throw` queda en **45** (ya estaba calibrado: bajó de 80 por este mismo
motivo) y el **penal en 150**, que es el único momento donde la espera ES la
gracia.

### Lo que queda abierto, con nombre

El amontonamiento **existe** y ahora está cuantificado, pero **no se puede
arreglar con este arnés**: ninguna métrica de aglomeración resiste dos
corridas. Si se retoma, lo primero no es tocar el motor sino lo que la Fase 32
dejó escrito — **fijar la semilla del `Math.random` del motor y comparar el
mismo partido tick a tick**. Hasta entonces, `FM66` está listo y apagado.

✅ **Resuelto en la Fase 67**: se construyó ese arnés y el amontonamiento se
arregló. Lo de arriba queda como está porque describe correctamente el estado
de la Fase 66, pero **ya no es lo último que se sabe del tema**.

## Fase 67: el arnés determinista — y el amontonamiento, por fin

Diez fases venían diciendo lo mismo: "el baseline se mueve ±120px entre
corridas idénticas, así que cualquier resultado es una moneda". La Fase 32
cerró el tema con un 🛑 y dejó escrita la única salida: **fijar la semilla y
comparar el mismo partido tick a tick**. Eso es lo que se hizo, y el
amontonamiento cayó a la primera. **El problema nunca fue el motor: era el
instrumento.**

### Los cuatro bugs del arnés, y por qué invalidan mediciones viejas

Ninguno estaba en el juego. Los cuatro estaban en cómo se lo medía.

1. **⚠️ `FM` NO vive en `window`.** Está declarado `let FM=null;` en el tope de
   un `<script>` clásico, y un `let`/`const` de tope de script **no crea una
   propiedad de `window`** (a diferencia de `function` y `var`). Todo arnés que
   esperaba con `while(!window.FM)` **esperaba el timeout completo** — 1,5
   segundos de reloj de pared con los timers del juego corriendo y consumiendo
   números del PRNG entre la semilla y el primer tick. Lo mismo vale para
   `FM66`, `FM13`, `FM52`: `window.FM66.sepRiv=62` fallaba en silencio adentro
   de un `try/catch` y **la A/B corría dos veces el mismo escenario** (los seis
   partidos daban delta exactamente 0). Se lee y se escribe con **eval
   indirecto** (`(0,eval)('FM66.sepRiv=62')`), que sí ve el ámbito léxico
   global.
2. **⚠️ `FM.watch=false` congela el partido, y esto es lo gordo.** `fmTick`
   hace `f.my.forEach((p,i)=>{ if(f.watch||i!==f.ctrl) fmAI(...) })`: fuera del
   modo espectador, el jugador `f.ctrl` **no tiene IA porque lo maneja el
   humano**. Sin humano queda clavado, y cuando la pelota le muere al lado
   nadie la va a buscar. Reproducido determinista con la semilla 12345: la
   pelota **quieta 11.403 ticks seguidos —76 de los 90 minutos— con la fase en
   `play`**, los pases congelados en 40 desde el minuto 17 y el arquero propio
   a 15px de la pelota sin levantarla. Con el arnés arreglado el mismo partido
   da **516 pases**. Ésa es, casi seguro, la fuente del "factor 5 sobre el
   mismo código" que cerró el tema: unas corridas se trababan y otras no.
   `startFullMatch(true)` ya deja `watch=true`. **No lo toques.**
3. **El rAF hace falta síncrono.** `startFullMatch` arma `FM` adentro de un
   `requestAnimationFrame`, así que esperarlo obliga a un `await` y en ese
   hueco corren los timers del juego. Se reemplaza `requestAnimationFrame` por
   una ejecución en el acto **sólo durante el armado**: así la corrida entera
   —restaurar, armar, 20.000 ticks, cerrar— es un solo bloque síncrono y, como
   JS es de un hilo, no se puede colar nada.
4. **⚠️ La semilla hay que anclarla EN LA ENTRADA de `fmInit`.** Entre
   `loadGame()` y `fmInit` el juego gasta ~88.000 números del PRNG (renders,
   mercado, tabla) y dos corridas del MISMO save gastaban **88.278 y 88.277**:
   uno de diferencia. Con eso el once RIVAL —que `fmInit` sortea— salía
   distinto (Ruiz 63 contra Ruiz 70). Se envuelve `fmInit` y se re-siembra ahí.
   Lo mismo con la CARRERA: `initGame` sortea el fixture y `preseasonSaltear`
   los amistosos, los dos sin semilla, así que cada proceso jugaba otro partido
   (el mismo brazo A daba 429 pases en un proceso y 511 en otro).

Con los cuatro arreglados, `scratchpad/det.js` da **hash idéntico sobre 20.000
ticks y entre procesos distintos**, y una A/B con A=B devuelve **exactamente 0
en las doce métricas**. Eso último es la prueba de que la máquina de comparar
no aporta ruido propio.

⚠️ **El pareado por semilla NO elimina la varianza**, y conviene saberlo: un
cambio de comportamiento hace divergir las trayectorias a los pocos ticks, así
que los pases de un partido igual se mueven ±200. Lo que el arnés compra es que
**el brazo A sea exactamente el mismo partido en los dos escenarios**, y con
eso el **signo** del delta partido por partido pasa a ser una medida honesta:
20 partidos pareados y 19 en la misma dirección no es una moneda.

### El amontonamiento, cuantificado

Con el arnés sano, la captura del presidente se vuelve un número. De los **20
jugadores de campo**, cuántos están en el MISMO tercio que la pelota:

| | baseline |
|---|---|
| media | **12,7 de 20** |
| % del partido con 15 o más | **38%** |
| % con 17 o más | 15% |
| largo de cancha ocupado (`span`) | 36% |

### Lo que lo arregla es `lon`, y es una palanca de DECISIÓN

La causa ya estaba escrita desde la Fase 32: el bloque se ancla a la pelota
(`bCen=b.x+…`) y **la profundidad de cada jugador también**. `FM67.lon` hace
que el que está LEJOS de la pelota ancle su profundidad al **dibujo** (`p.hx`)
en vez de a la pelota. `_libre=(myRank-2)/4` vale 0 para los tres más cercanos
y 1 del séptimo en adelante: o sea que **no cambia quién va a la pelota**, sólo
qué hace el resto. Es un cambio de decisión, que es la única categoría que
alguna vez funcionó en este motor.

Barrido de `lon`, 16 partidos pareados por valor, misma base
(tercio 12,65 · t15 37,0 · span 36,0 · pases 443 · goles 2,63):

| `lon` | tercio | t15 | span | pases | goles |
|---|---|---|---|---|---|
| 0,20 | 12,30 | 31,5 | 38,9 | 407 | 1,63 |
| 0,30 | 12,03 | 29,2 | 43,7 | 369 | 1,88 |
| 0,40 | 11,74 | 29,5 | 45,0 | 376 | 2,00 |
| **0,50** | **11,28** | **23,6** | **46,6** | 314 | 1,81 |

**Monótono en las tres columnas de la izquierda** — el primer resultado
posicional monótono en la historia de este motor. Y el costo en goles es casi
CONSTANTE (~−0,7) en los cuatro valores: si se paga igual, conviene pagar por
el máximo.

### El gol se recupera adelantando el bloque que ataca

`lon` solo dejaba los goles en 1,90. Subiendo `bCenAtq` de 0,12 a 0,24 vuelven,
y los remates entran en el rango real. **Van juntas: separadas, cada una es
peor.** Elegido sobre 20 partidos pareados contra el mismo baseline:

| config | tercio | t15 | span | pases | remates | goles |
|---|---|---|---|---|---|---|
| base | 12,72 | 37,9% | 35,7 | 473 | 18,4 | 2,45 |
| `lon` ,50 solo | 11,31 (1↑19↓) | 24,6 | 46,7 (20↑0↓) | 311 | 22,5 | **1,90 (6↑11↓)** |
| ,50 + atq ,18 | 11,87 | 32,5 | 46,5 | 355 | **14,9** | 2,70 |
| **,50 + atq ,24** | **11,35 (0↑20↓)** | **23,9 (2↑18↓)** | **46,0 (20↑0↓)** | 360 | **21,3 (12↑8↓)** | **2,15 (10↑10↓)** |
| ,35 + atq ,20 | 11,95 | 30,0 | 42,9 | 393 | 23,6 | 1,75 |
| ,45 + atq ,22 | 11,84 | 32,2 | 45,7 | 347 | 18,1 | 2,10 |

Shippeado **`lon:0.50` + `bCenAtq:0.24`**: el tercio baja en **los 20 partidos**
y el span sube en **los 20**, los remates van de 18,4 a 21,3 (el rango real es
22-26) y los goles quedan **empatados, 10↑ 10↓**.

⚠️ **El precio son los pases: 473 → 360 (7↑ 13↓), un 24%.** Es real y no se
compensó con nada. El motor ya estaba lejos de los 800-900 reales y ahora está
más lejos. Si algún día hay que recuperarlos, el lugar es `lon` — pero perdés
la separación en la misma proporción, que es lo que muestra la tabla del
barrido.

### Las dos perillas que se midieron y quedaron apagadas

- **⚠️ `lat` va AL REVÉS de lo que pedía la intuición.** Cortarle el arrastre
  LATERAL hacia la pelota al que está lejos (0,7) **empeora** el
  amontonamiento: `t17` sube 5,5 puntos en **13 de 16** partidos. Queda en 0.
  Era exactamente la mitad del `FM_FASE` que la Fase 32 probó y descartó: la
  parte lateral estaba bien descartada, la longitudinal no.
- **⚠️ `bCenDef`** (replegar al bloque que NO tiene la pelota, 0,09 → 0,20)
  mueve `span` (13↑ 3↓) pero **no mueve `tercio`** (5↑ 11↓, dentro del ruido) y
  cuesta goles (2,63 → 1,25, 2↑ 9↓). Queda como estaba. Tiene sentido: separar
  los centros de los dos bloques 11% de la cancha es menos que un tercio.
- **`FM66.sepRiv`** (la repulsión entre rivales de la Fase 66) se volvió a
  medir con el arnés bueno, 20 partidos: `tercio` −0,11 (10↑ 9↓). **No hace
  nada**, ahora medido en serio. Sigue en 0.

### Cómo se usa el arnés

```
node det.js <ticks> <partidos>                         → prueba que sea determinista
node det.js 20000 20 FM67.lon 0 0.5                    → A/B pareado
node det.js 20000 20 FM67.lon,FM67.bCenAtq 0,0.12 0.5,0.24   → dos perillas a la vez
```

- **20.000 ticks** es un partido entero (`tpm:150`, y el minuto llega a 90).
- Antes de creerle a un resultado, mirá la línea **"¿ES DETERMINISTA?"**: si
  el hash no es idéntico, algo del arnés se rompió y el A/B no vale nada.
- Y antes de creerle a un efecto, mirá el **conteo de signos**, no el promedio:
  con 20 partidos, `(20↑ 0↓)` es p≈1e-6 y `(11↑ 9↓)` es una moneda.
- ⚠️ **No edites `director-tecnico.html` mientras corre un arnés**: cada
  corrida hace `page.goto` del archivo y se llevaría una versión a medias.

## Fase 68: las temporadas se cargan a demanda (y el histórico de las 25 ligas)

El pedido era el fútbol de cada año de **cada liga cargada**, no sólo la
argentina. La parte sorprendente: **el juego ya lo soportaba** y lo que había
que arreglar era el arranque.

### El juego no tenía nada que cambiar, y se midió antes de tocar

Se fabricó un año con **7 ligas** (España, Premier, Italia, Alemania, Brasil,
Liga ARG, Primera Nacional) y se enchufó. **Cero líneas tocadas:**

| | |
|---|---|
| ligas jugables | **7**, el selector las muestra solas |
| Real Madrid en ese año | 27 fichas, **0 inventadas**, Santiago Bernabéu |
| calendario | LaLiga 38 + Champions (grupos + octavos) + Copa del Rey R32→Final |
| temporada completa | **54 partidos**, 0 errores de página |

La razón es la Fase 40: `ligasJugables()` cuenta las etiquetas de la base
CARGADA y `clubesDeCategoria` saca los clubes de ahí, así que un
`players-hist-2012.js` con la Premier adentro la hace aparecer sola. Los
metadatos (`LIGA_TAM`, `LIGA_NAT`, `CUPO_LIGA`, `COPA_NAC`, `INT_COPAS`,
`LIGA_PAIS`) ya tienen entrada para las 25.

### ⚠️ Lo que NO se podía es cargarlas: 43 MB en cada apertura

El `document.write` escribía **35 etiquetas (1992-2026) y las 35 se bajaban al
arrancar**. Con las 26 temporadas argentinas eso ya son **4,24 MB y 44.400
filas** antes de ver la pantalla. Medido lo que costaría el objetivo:

| | medido |
|---|---|
| un año con las 24 ligas (sólo primeras) | **1,26 MB** |
| un año con las segundas, como la base de hoy | 1,67 MB |
| **26 años** | **33-43 MB** |
| filas en memoria si se cargan todas | **452.088** |

⚠️ El heap no se pudo medir: `performance.memory` vuelve **cuantizado** en
headless y dio delta 0 con 452k filas adentro, que es imposible. El peso de
archivo sí es medición directa.

### El manifiesto: 1.978 bytes es todo lo que se carga al arrancar

`players-hist-index.js` declara `window.PLAYERS_DB_HIST_IDX={año:{j,lg}}` —
cuántos jugadores y cuántos clubes por liga— y es **lo único** que el juego
abre al arrancar. El archivo del año se baja cuando elegís esa temporada.

| | antes | ahora |
|---|---|---|
| bytes de histórico al arrancar | 4,24 MB | **2 KB** |
| años cargados al arrancar | 26 | **0** |
| `domContentLoaded` (mediana de 7) | 519 ms | **406 ms** |
| elegir un año | instantáneo (ya estaba) | **45 ms** |

⚠️ **`appendChild` SÍ anda bajo `file://`** — la razón documentada del
`document.write` era el ORDEN de arranque, no CORS. Verificado: 781 filas en
14 ms, `onload` con el año ya adentro, `onerror` limpio en un año que no está
en la carpeta.

### ⚠️ Tres cosas que la carga perezosa rompía, y cómo se tapan

1. **`temporadasDB()` no puede salir de lo cargado.** Si saliera, el selector
   mostraría **un** año (el de tu partida) y el resto no existiría. Sale del
   manifiesto, unido con lo cargado para el modo viejo y para un año inyectado
   por un arnés.
2. **`loadGame()` es SÍNCRONO** y llama a `aplicarTemporada(saved.dbSeason)`:
   si el año no está cargado, esa función **cae a la base moderna** y la
   partida de 2015 vuelve con los planteles de hoy — el bug de
   `_LIGA_ELEGIDA` un escalón más abajo. Un año a demanda no llega a tiempo.
   Por eso el año de la partida se decide **en pleno parseo**, leyendo
   `localStorage['dtg_v7']` y escribiendo UN `document.write`. Verificado que
   el orden se cumple: el manifiesto pedido por un `<script>` inline **ya está
   visible en el script siguiente**, así que la decisión se puede tomar ahí.
   ⚠️ Por eso son **dos bloques `<script>` separados** y no uno.
3. **Importar una partida de un año que no está cargado.** Ese camino
   (`loadGame()` directo, post-parseo) tenía el mismo problema y no se puede
   arreglar igual. El save ya quedó escrito en `localStorage`, así que hace
   `location.reload()` y lo levanta el bloque de arranque.

⚠️ **Y el modo viejo sigue vivo**: una carpeta con los `players-hist-AÑO.js` de
una extracción anterior y **sin** manifiesto carga las 35 como antes. Es el
default en el punto de lectura de siempre, sólo que acá el "save viejo" es la
carpeta del usuario. Verificado escondiendo el índice.

### Elegir una temporada ahora es asíncrono, y el botón lo dice

`⏳` mientras baja, botones desactivados para que no se pisen dos cargas, y si
el archivo no está **se dice en rojo** con el nombre del archivo que falta —
porque `aplicarTemporada` sola se quedaría jugando 2026 en silencio.

### El extractor: 24 ligas con su ID de competición

`HIST_LIGAS` reemplaza los dos campos a mano (`AR1N`/`ARG2`). La grilla de
checkboxes sale de la tabla, no del HTML. Cada fila trae el ID de 1ª y el de
2ª editables, y el contador dice **cuántos pedidos y cuántos minutos** antes
de apretar: las 24 ligas × 26 años son **~20.900 pedidos (~3 h)**, sólo las
primeras divisiones ~12.300.

⚠️ **8 de los 24 IDs NO se pudieron verificar** (Colombia, Chile, Perú,
Uruguay, Paraguay, Ecuador, Bolivia, Venezuela): el proxy de desarrollo
devuelve **403 en el CONNECT** para transfermarkt.com. Van marcados con `?` y
para eso existe **`🔎 Probar los IDs`**, que hace UN pedido por liga y nombra
los que vuelven con 0 clubes — el mismo principio del preflight de la Fase 41:
*un fallo de configuración se detecta una vez y se dice, no 12.000 pedidos
después*.

- **La 2ª división comparte la etiqueta del país** (`HIST_LIGA2` sólo tiene el
  caso argentino, que es una liga jugable aparte), igual que en
  `players-db.js`: Premier 44 = 20 + 24.
- **`yaBajado` es por AÑO y compartido por todas las ligas**, no por
  competición: si no, un club que sale en dos competiciones —o un ID mal
  puesto— duplicaría su plantel. Es el bug de las 77 filas repetidas.
- **El id de competición va en el log** (`Premier 2016 [GB1]` / `[GB2]`): sin
  él las dos líneas se leen igual y no se sabe cuál falló.
- **El encabezado del archivo dice qué ligas trae.** Decía "fútbol argentino"
  fijo, y con 25 ligas eso es mentira.
- **Se avisa qué liga no va a ser jugable**: el juego exige 10 clubes con 15+
  fichas (`LIGA_MIN_CLUBES`), así que sin ese aviso bajás el año, lo elegís y
  la liga no está, sin explicación.

### ⚠️ El nombre del club NO se puede resolver solo, y el número lo dice

Con 25 ligas, `HIST_CLUB_NOM` pasa de 98 entradas a ~600 y la tentación es
automatizarlo. Se escribió el resolutor (normalizar, sacar afijos de TIPO de
club —nunca "Real"—, match EXACTO contra la base, y negarse si hay ambigüedad)
y se midió **contra los 98 slugs reales que ya están resueltos a mano**, que
son la respuesta correcta:

| | |
|---|---|
| acertó | **35 (36%)** |
| no contestó | 62 (63%) |
| **se equivocó** | **1** |

El que erró es el que importa: `club atletico union` → **Union SG** (el belga)
cuando es **Unión Santa Fe**. Un club fusionado con otro no es un escudo que
falta: es **un plantel entero en el club equivocado**, el mismo fallo que ya
tuvo el emparejador de "defensores de belgrano" → Belgrano.

**El valor lo sigue poniendo la tabla a mano.** El resolutor quedó como
**sugerencia en el reporte**: imprime la línea lista para pegar con el
candidato al lado, marcado `// ← sugerido, verificalo`, y donde la base tiene
dos clubes con la misma clave (San Lorenzo / CS San Lorenzo, Barcelona /
Barcelona SC, Racing Club / Racing, Liverpool / Liverpool FC) **no sugiere
nada** — elegir uno sería el bug, no contestar es la respuesta.

### El índice se ACUMULA, no se reescribe

Bajar 2015-2016 y después 2017 tiene que dar un índice con los **tres** años.
Si cada corrida lo reescribiera con lo suyo, la segunda borraría del selector
las temporadas de la primera y el usuario vería desaparecer archivos que
siguen en su carpeta. Se acumula en `localStorage` del extractor, mismo
criterio que la fusión de `dts-db.js`.

⚠️ Y porque ese `localStorage` se puede perder o quedar desfasado de la
carpeta, hay **`🔧 Reconstruirlo desde mis archivos`**: elegís los
`players-hist-*.js` que tenés y el índice sale exacto, sin depender de ningún
estado.

### Lo que falta y es del usuario

**La extracción.** No se puede correr desde acá: `transfermarkt.com`,
`.es`, `transfermarkt-api.fly.dev` y `api.sportdb.dev` devuelven **403 en el
CONNECT**. Son ~12.300 pedidos (primeras divisiones, 26 años), 2-4 horas de
navegador abierto, **sin costo de créditos** (`tmkader`/`tmclubs` bajan HTML
server-rendered). El camino es: 🔎 Probar los IDs → una temporada de prueba →
la corrida larga.

⚠️ **Dos cosas van a venir torcidas, por lo que ya pasó con Argentina:**
- **La lista de clubes del año.** En ARG 2011-2013, TM devolvió la lista de
  HOY (28/28 en común con 2025) porque `AR1N` es la Superliga, creada en 2017.
  Los IDs europeos (`GB1`, `ES1`, `IT1`, `L1`, `FR1`) son viejos y estables,
  así que **debería salir mejor que Argentina** — pero eso es inferencia, no
  medición.
- **`INFL_TABLA` está anclada en la liga argentina.** Con la Premier adentro
  hay que volver a medir el ancla: los valores europeos crecieron distinto.

### ⚠️ La verificación de esta fase está EN EL REPO

`tests/hist-lazy.js`, **23 checks en verde**. Es la primera vez: la regresión
grande (84 checks) vivía sólo en el scratchpad del contenedor y **se perdió
dos veces** con un reinicio, sin poder reconstruirse. Un verificador que no
está commiteado es un verificador que no existe — y el resto (`reg.js`,
`det.js`, `m11.js`, `corner.js`…) **sigue sin estar**.

⚠️ Trampa del arnés que costó una medición: **`browser.newPage()` abre un
CONTEXTO nuevo**, así que el `localStorage` no viaja entre páginas y el check
de "la partida guardada vuelve con su año" daba falso negativo (el precargado
salía vacío). Hay que usar un `browser.newContext()` compartido.

## Fase 69: el histórico de 21 ligas, y el bug de valor que la Fase 43 dejó a medias

El presidente corrió la extracción multiliga de la Fase 68 y trajo **26
temporadas (2000-2025) con 21 ligas y 549.143 fichas** — 50 MB, contra los
4,24 MB de las 26 argentinas. El pipeline funcionó: **0 nombres sacados del
slug crudo, 0 posiciones UNK, 8 nacionalidades UNK sobre 549.143 (0,001%), 0
`nat2` basura, 0 filas repetidas, 0 clubes en dos ligas el mismo año.**

| | medido |
|---|---|
| ligas presentes | **21** de las 24 pedidas |
| faltan | **Bolivia, Ecuador, Paraguay, Venezuela** — los 4 IDs que no se pudieron verificar |
| ligas jugables por año | 16 (2000) a **21** (2010 en adelante) |
| clubes por año | 514 (2000) → 612 (2025) |
| planteles | mediana 31-38 fichas, 0 clubes bajo 15 de 2020 en adelante |

Las cuatro que faltan son justo las que el preflight marcaba con `?`, así
que el mecanismo de la Fase 68 hizo lo que tenía que hacer: avisó.

### ⚠️ El bug del valor: la Fase 43 arregló la función y dejó la CAPTURA

120 filas venían infladas **×1000** — Gianluca Curci, 17 años, a **€500M**.
La causa no era `valorEnMillones`, que la Fase 43 dejó leyendo la unidad
entera. Era el regex que la **alimenta**, una línea más arriba:

```js
f.match(/(€\s*[\d.,]+\s*(?:bn|m|k|mil|th)?)/i)    // ← la alternancia
```

Una alternancia de regex es leftmost-first: contra `€500 mil` prueba `bn`
(no), prueba `m` (**sí**, la `m` de `mil`) y captura `€500 m`. O sea que
`valorEnMillones` recibía la palabra **ya truncada** y leía 500 millones por
los 0,5 que eran. Verificado contra la función real del Worker:

| celda de TM | se capturaba | daba | correcto |
|---|---|---|---|
| `€500 mil` | `€500 m` | **500** | 0,5 |
| `€75 mil` | `€75 m` | **75** | 0,075 |
| `€500 Tsd.` | `€500` | **0,001** | 0,5 |
| `€500,000` | `€500,000` | 0,5 ✓ | 0,5 |

⚠️ **Y la segunda cara es INVISIBLE**: `Tsd.` no estaba en la lista, así que
se perdía la unidad entera y el valor quedaba 500× **abajo**. Un número
chico se confunde con el fallback de €0,1M y no se puede detectar en el dato.

Arreglado capturando la unidad con `[a-zäöü.]*`, que es lo que
`valorEnMillones` ya sabía leer. 15 formatos de TM verificados.

⚠️ **Por qué no apareció antes**: el Worker pide `.com` y cae a `.es`, y es
el `.es` el que escribe "mil". Las 26 temporadas argentinas resolvían por
`.com` casi siempre; con 21 ligas el fallback se usa mucho más.

### Las 120 filas ya bajadas: corregidas con dos criterios derivados

Re-bajar son 3 horas, así que se corrigieron en el archivo. **No se estima
nada: se divide por 1000, que es exactamente lo que el bug multiplicó.** Lo
que había que resolver es a QUIÉN, y las bandas lo dicen:

| banda | filas | veredicto |
|---|---|---|
| **≥250M** | **113** | **todas falsas** — el techo histórico de TM es Neymar 222 |
| 200-250M | 8 | **todas reales** (Neymar ×6, Yamal ×2) |
| 150-200M | 15 | reales (Messi 180, Mbappé 180, Kane 150) |
| 100-150M | 107 | mezcladas |

Los dos criterios: **≥250M** (113 filas), y **vale más de 10× el SEGUNDO de
su propio club** ese año (7 más) — un €100M en un Genoa donde nadie pasa de
3M es parseo, Messi en el Barcelona de Xavi e Iniesta no. Medido: **0 falsos
positivos** sobre los cracks conocidos. Quedan 120 corregidas, 0 filas ≥250M
y el máximo por año en 49,5-222.

⚠️ **La prueba del "mismo jugador en otro año" NO sirve** y conviene saberlo:
el misparseo es consistente (Curci es 500 en cinco temporadas seguidas), así
que de 243 filas sospechosas sólo delata 16.

### Los nombres de club: 1.180, de los que 106 coincidían

El histórico trajo `Fc Barcelona`, `Ac Mailand`, `Gremio Porto Alegre`,
`As Rom` — el title-case del slug, porque `HIST_CLUB_NOM` sólo tenía las 98
entradas argentinas. No es cosmético: el juego indexa por NOMBRE, así que
sólo **13 de las 135 claves de `STADIUMS_DB`** enganchaban.

| | |
|---|---|
| a mano (verificadas) | **295** |
| automáticas (clave exacta en la MISMA liga) | 74 |
| **total renombrados** | **369** |
| cobertura ponderada por fichas | **62,9%** |
| claves de `STADIUMS_DB` enganchadas | **13 → 87** de 135 |

⚠️ **El resolutor automático NO decide, y los números dicen por qué.** Se
midió cada variante:

- **clave exacta dentro de la misma liga**: 328 resueltos, pero **3 fusiones
  MAL** — `Atletico Nacional`→`Nacional`, `Rc Mechelen`→`KV Mechelen`,
  `Atletico De San Luis`→`San Luis`. Son clubes distintos.
- **subconjunto de palabras** (para los brasileños con la ciudad al final):
  54% de cobertura pero **81 colisiones**, incluido `Real Saragossa`,
  `Real Jaen` y `Real Murcia` **todos a Real Sociedad** — porque `sociedad`
  estaba en la lista de afijos y la dejaba en `real`. Descartado.

Lo que se shippea es: **tabla a mano** + clave exacta dentro de la liga +
**rechazo de TODA colisión** (dos nombres históricos al mismo destino, o un
destino que ya es otro club del histórico). Con eso quedan 0 fusiones.

⚠️ **El verificador de la tabla a mano atrapó 58 errores míos**: 57 claves
que escribí de memoria y no existen en la extracción (`Ac Cesena` es
`Cesena Fc`, `Spartak Moscow` es `Spartak Moskau`, `Al Ahli Sfc` es
`Al Ahli Dschidda`) y **una fusión mal**: `Cd Guadalajara` está en **España**,
no en México — mapearlo a Chivas habría mudado un plantel español a la Liga
MX. Es el bug de `STADIUMS_DB` otra vez: **una clave mal escrita no dispara
nunca**. Si agregás entradas, verificá que la clave exista en la extracción y
que el destino exista **y esté en la misma liga**.

⚠️ **Tres quedan sin resolver a propósito**: `Arsenal Fc`, `Club Nacional` y
`Cd Nacional`. El destino ya es el nombre de OTRO club del histórico (Arsenal
de Sarandí, el Nacional uruguayo) y renombrarlos fusionaría dos clubes
distintos en la misma temporada. Es el problema de los nombres repetidos entre
ligas que `STADIUMS_DB` resuelve con la clave `Liga|Nombre`.

Las 369 van a **`HIST_CLUB_NOM` del extractor** (467 entradas en total), así
que la próxima extracción sale con los nombres buenos de una.

### ⚠️ `INFL_TABLA` ahora SÍ se puede derivar, y la de la Fase 50 corregía de menos

La Fase 50 escribió la tabla a mano porque el ancla derivada medía la
**cobertura** de TM en la liga argentina, no el mercado. Con 21 ligas por año
la vara pasa a ser la correcta: la **mediana de los 100 valores más altos de
las big-5 europeas** de ese año contra la de 2026 (**€75M**).

Sale limpio: **monótona con 1 ruptura de 25** (2002 contra 2001, €17,6M vs
€18M — ruido), de ×4,69 a ×1,12, sin un solo acantilado. Contra la tabla
escrita a mano:

| tramo | la tabla a mano |
|---|---|
| 2000-2008 | acertaba, ±7% |
| 2010-2016 | **corregía DE MENOS un 15-40%** |
| 2017-2025 | de menos un 12-25% |

⚠️ **`getYearInflation` cortaba en 2024** (`year>=2024 → 1.0`), así que 2024
y 2025 quedaban 12-15% abajo. Ahora corta en 2026, que es la base moderna.

Medido después, con el único invariante que importa — la mediana de la base
contra 2026:

| año | 2000 | 2005 | 2010 | 2015 | 2020 | 2025 | **2026** |
|---|---|---|---|---|---|---|---|
| factor | 4,69 | 3,75 | 2,76 | 2,14 | 1,25 | 1,12 | 1,00 |
| mediana | 64 | 64 | 67 | 66 | 64 | 65 | **66** |

⚠️ **Lo que el factor NO explica, y no se tocó**: los años viejos tienen
**44-63 jugadores de 90+ contra los 17 de 2026**. Antes de llamarlo bug se
miró QUIÉNES son, y son los cracks de verdad: Zidane, Shevchenko, Henry,
Nedved, Totti, Buffon, Nesta, Puyol, Ronaldinho / Messi, CR7, Kaká, Iniesta,
Xavi, Casillas, Drogba. La diferencia está en la EDAD: **47 de los 63 de 2005
tienen 30+** contra 3 de 17 en 2026, y `ageAdj` le da **+5 al de 30-34 y +8
al de 35+**. El artefacto visible es Filippo Inzaghi a los 37 rateando 90+.
**`ageAdj` no se toca**: son los seis números del Excel del presidente
(Fase 55) y moverlos cambia el balance del juego entero.

⚠️ Y del mismo tipo: **Van der Sar (€8,8M) ratea 91 y Trezeguet (€23,24M)
88**, porque el arquero suma `ratPosMod` +3 y la edad +5. Es de siempre y
pega igual en 2026; no lo trajo esta fase.

### Verificado jugando, 12 ligas y 12 años

| año | liga | club | plantel | inventados | estadio | competencias |
|---|---|---|---|---|---|---|
| 2000 | Italia | Juventus | 30 | **0** | Allianz Stadium | Serie A + Champions + Coppa Italia |
| 2005 | Premier | Chelsea | 30 | **0** | Stamford Bridge | Premier + Champions + FA Cup |
| 2008 | España | Barcelona | 30 | **0** | Spotify Camp Nou | LaLiga + Champions + Copa del Rey |
| 2012 | Alemania | Dortmund | 30 | **0** | Signal Iduna Park | Bundesliga + Champions + DFB-Pokal |
| 2016 | Francia | Monaco | 30 | **0** | Stade Louis II | Ligue 1 + Champions + Copa de Francia |
| 2019 | Brasil | Flamengo | 30 | **0** | Maracanã | Brasileirão + Sudamericana + Copa do Brasil |
| 2022 | Liga MX | América | 30 | **0** | Estadio Azteca | Liga MX + Concachampions + Copa MX |
| 2024 | Portugal | Benfica | 30 | **0** | Estádio da Luz | Primeira + Champions + Taça |
| 2010 | Holanda | Ajax | 30 | **0** | Johan Cruijff ArenA | Eredivisie + Europa League + KNVB |
| 2003 | Turquía | Galatasaray | 30 | **0** | Rams Park | Süper Lig + Europa League + Copa |
| 2020 | Chile | Colo-Colo | 30 | **0** | Monumental | Primera + Sudamericana + Copa Chile |
| 2015 | Liga ARG | Boca | 30 | **0** | La Bombonera | Liga Prof. + Libertadores + Copa ARG |

Y temporadas completas: **Juventus 2000** 54 partidos (Serie A 38 + Champions
8 + Coppa 5), 5º con 77 puntos, 1 título; **Flamengo 2010** campeón con 104
puntos en 59 partidos. Las dos pasan de temporada sin errores de página.

⚠️ **Los estadios son los de HOY**, no los del año: Juventus 2000 juega en el
Allianz Stadium (abrió en 2011) y no en el Delle Alpi. `STADIUMS_DB` es un
diccionario actual y arreglarlo sería otra extracción.

### ⚠️ Y dos checks de la regresión se pusieron rojos por números congelados

`tests/hist-lazy.js` se escribió cuando el histórico era argentino solo, así
que tenía `filas > 200 && ligas <= 2` y `filas < 15000` escritos a mano. Con
22.417 filas y 21 ligas los dos dieron rojo **sin que nada estuviera mal** —
es exactamente la trampa del hash congelado de la Fase 58. Ahora los dos
afirman **contra el índice** (`PLAYERS_DB_HIST_IDX[y].j` y el conteo de ligas
del archivo), que es lo que no envejece. 23 checks en verde.

## Fase 70: las 4 ligas que faltan, y si el juego puede tener 3D

### Bolivia, Ecuador, Paraguay y Venezuela: el ID se elige de una lista

Las cuatro volvieron con 0 clubes porque sus IDs de TM (`PRMP`, `EUA1`,
`BOLP`, `VZ1P`) estaban mal, y desde acá el sitio sigue dando **403 en el
CONNECT**, así que no hay forma de verificar el bueno. En vez de cambiar un
ID adivinado por otro, el campo acepta **candidatos separados por `|`**
(`PR1A|PRAP|PR1C|PAR1`, `EL1S|ECU1|EC1A`, `BO1A|BOL1|BOLP`, `VZ1L|VZ1A|VEN1`)
y `histResolverID` se queda con el primero que devuelve clubes.

- Se resuelve **una sola vez por corrida**, contra el año más nuevo, y el que
  anduvo queda escrito en el campo. Resolverlo por año multiplicaría los
  pedidos por cada candidato que falla.
- **La liga cuyo ID no aparece se SACA de la corrida y se nombra**, en vez de
  bajar 26 años vacíos.
- Los candidatos son memoria, no medición: si ninguno anda, el log manda a
  copiar el ID de la URL de TM (`/wettbewerb/ESTO/…`).

### ⚠️ Bajar 4 ligas sueltas PISABA las 21 que ya estaban

El archivo de cada año trae sólo las ligas marcadas, y se llama igual que el
que ya está en la carpeta (`players-hist-2015.js`). Copiarlo encima habría
borrado las otras 21. **➕ Sumar a mis archivos** carga los `players-hist-*.js`
actuales y `histFusionar` arma cada año con lo viejo + lo nuevo, y el índice
sale del archivo fusionado.

⚠️ **Se reemplaza por LIGA, no por club**: hay nombres repetidos entre países
('Nacional' en Uruguay y Paraguay, 'Racing Club' en Argentina y Uruguay) y
borrar por nombre se llevaría al del otro país. Sin archivos cargados la
corrida **lo avisa antes de bajar nada**.

Verificado con TM simulado en `tests/extractor-sumar.js` (8 checks): elige el
candidato bueno, deja afuera la liga sin ID, conserva Uruguay y Argentina,
reemplaza la Bolivia vieja y el índice coincide con el archivo fusionado.

### 3D: se puede, y el prototipo lee el partido de verdad

`prototipos/estadio3d.js` (no está enchufado al juego) arma un estadio con
three.js **desde los datos de la partida**:

| | sale de |
|---|---|
| forma | `G.stadium.capacity`: <15k dos laterales, 15-40k cuatro tribunas, >40k bowl con bandejas |
| filas y bandejas | la capacidad, a ~0,5 m por butaca |
| colores de la tribuna | el color del club |
| techo | la mejora `roof` construida (o >60k) |
| gente | asistencia, muestreada hasta 14.000 (una sola `InstancedMesh`) |
| los 22 y la pelota | **`FM.my` / `FM.opp` / `FM.ball` del 11v11**, con el kit de `kitFor` |

Medido en Chromium headless (WebGL 2 por SwiftShader, o sea sin GPU): **armado
255-330 ms, ~190.000 triángulos, 0 errores**. El rendimiento en un celular NO
se midió.

⚠️ **three.js tiene que ir LOCAL** (`three.min.js`, 670 KB, se define como
`window.THREE`), igual que `players-db.js`: el juego no pide nada por red y
anda con `file://`. Nada de CDN.

⚠️ **El kit de Boca trae `c2:'var(--gold)'`** y WebGL no resuelve variables
CSS, igual que el canvas: el prototipo las lee con `getComputedStyle` (la
misma trampa que `GOLD()`).

⚠️ Lo barato es la **cámara de TV sobre el 11v11 que ya existe**: el motor no
cambia, sólo cambia cómo se dibuja. Hacer jugable el partido en 3D es otro
juego: los controles, la cámara y la IA están pensados en 2D cenital.

## Fase 71: la interfaz estilo FIFA, el 3D y tres funciones de gestión

El presidente mandó una captura del menú de carrera del FIFA 14 y pidió "que
todo sea 3D" y más funciones de mánager/presidente.

### ⚠️ Las 15 pestañas NO se reescribieron

Son los mismos `.tc`, los mismos ids y los mismos renders de `_TAB_R`. Lo que
cambió es cómo se llega: la barra de 14 botones pasó a **cinco secciones**
(Central · Plantel · Mercado · Oficina · Temporada) con un tablero de
tarjetas cada una (`HUBS`, `rHub`, `#tab-hub`). Central es la portada de
siempre, con el partido en la tarjeta grande. Reescribir 28.000 líneas de
pantallas para cambiarles la piel habría sido romper cosas medidas.

- **`TAB_SEC` dice a qué sección pertenece cada pestaña** y `fUISync` (lo llama
  `gTab`) resalta la sección y arma la miga de pan. ⚠️ Si agregás una pestaña,
  va en `TAB_SEC`, `TAB_NOM` y en una tarjeta de `HUBS`: `tests/ui-fifa.js`
  falla si alguna de las 15 queda sin tarjeta (el bug de la Fase 49 por otro
  camino).
- **La cabecera nueva conserva TODOS los ids de la barra vieja** (`bTop`,
  `wTop`, `rTop`, `sPts`, `repTop`, `mktStatusTop`…): `updateUI` los sigue
  llenando sin enterarse.
- `TAB_EXTRA` repite lo que el botón viejo llamaba además de `gTab`
  (`rTacticaTab`, `rDtTab`…). Ojo: hay código que hacía
  `querySelectorAll('.nb')[12]` para resaltar un botón; ahora da `undefined` y
  `gTab` lo ignora — el resaltado sale de `TAB_SEC`.
- Los numeritos rojos de la navegación (`fPendientes`) salen del estado:
  Carpeta + ofertas de sponsor en Oficina, ofertas recibidas en Mercado,
  mensajes sin leer en Central, alertas graves del informe en Plantel.

### El 3D

**three.js r160 va LOCAL** (`three.min.js`) y se carga con `appendChild`
recién cuando hace falta (`e3dCargar`): son 670 KB que no tienen por qué
frenar el arranque. `e3dEstadio(o)` arma el estadio desde los datos (la forma
sale de la capacidad, los colores del club, el techo de la mejora `roof`, la
gente de la asistencia) y lo usan los cuatro lugares:

| | dónde |
|---|---|
| fondo del menú | `#bg3d`, tu estadio girando despacio; desenfocado dentro de una página |
| recorrer el estadio | Oficina → Presidencia (`abrirEstadio3D`), arrastrar y pellizcar |
| sala de trofeos | Oficina (`abrirTrofeos3D`), cuenta igual que `rVitrina` |
| el partido | botón **3D** del 11v11 (`fm3DToggle`), cámara de TV o detrás de la jugada |

- ⚠️ **El partido en 3D NO es un motor nuevo**: es otra forma de dibujar el
  mismo `FM`. La capa WebGL va DESPUÉS del canvas en el DOM con
  `pointer-events:none`, así el joystick y los botones siguen encima. Con el
  3D puesto `fmLoop` deja de dibujar el canvas 2D oculto.
- ⚠️ **El fondo es adaptativo**: 15 fps, pausa de 500 ms en cada cambio de
  pestaña, y si los cuadros llegan tarde baja solo a 4 fps. Adentro de una
  página no renderiza (0 fps) y con el partido o el visor abiertos tampoco.
  El 🎥 de la cabecera lo apaga, y esa preferencia vive en `localStorage`
  (`dt_fondo3d`), no en `G`: es del navegador, no de la partida.
- 🛑 **El rendimiento en un celular NO se midió.** En Chromium sin placa de
  video (WebGL por software) el partido en 3D va a ~9 fps contra 60 en 2D, y
  como el motor avanza por cuadro, el partido se juega más lento. Con GPU de
  verdad debería ir bien, pero eso es inferencia.
- ⚠️ **No midas la interfaz con `--use-angle=swiftshader`.** Con esa bandera
  Chromium compone la página entera por software y las animaciones de CSS se
  congelan: la pestaña queda en opacidad 0 y parece que la interfaz está rota.
  Pasa igual con la versión ANTERIOR del juego. Costó media hora descubrirlo.
- `FM.ticks` **es monótono desde la Fase 77** (antes volvía a cero cada
  minuto). El minuto se cuenta aparte en `FM._minT`.

### Tres funciones nuevas (las tarjetas de la captura del FIFA)

- **🩺 Informe del plantel** (`informePlantel`) — puesto por puesto contra el
  dibujo que usa HOY el técnico: puestos sin recambio, titular de 33+ sin
  reemplazo joven, suplente muy por debajo, la línea más floja, contratos que
  se van. **Todo derivado, no guarda nada.**
- **🎽 Dorsales** — `G.numsRetirados` YA existía (lo llena el retiro de un
  ídolo) pero **nadie lo hacía cumplir**. Ahora un número retirado no se puede
  usar, los duplicados (un fichaje trae el número de su club anterior) se
  detectan y se resuelven solos, y el presidente puede retirar el número de
  una leyenda que ya se fue (+4 de humor, una vez).
- **⭐ Lista de seguimiento** — `G.shortlist` guarda `{id,club,m}` planos y
  `weeklySeguimiento` avisa al celular si al jugador lo compra otro club, si
  queda libre o si entra en zona de precontrato. Retro-compatible: un save
  viejo no lo trae y eso es "no seguís a nadie". Tope 30.

Verificado en `tests/ui-fifa.js` (24 checks): ninguna pestaña huérfana, cada
una entra con contenido, el informe detecta un DFI sin recambio fabricado a
propósito, dorsales, seguimiento sobrevive al guardado, 0 funciones en `G`,
three.js local, los visores abren y cierran, el 11v11 sigue corriendo con el
3D encima, y diez partidos simulados sin un error.

## Fase 72: el partido jugable en 3D, la tienda, la TV y la reunión con la CD

### El 11v11 jugable arranca en 3D

Es la misma capa de la Fase 71 (otra forma de dibujar `FM`, el motor no se
toca), con lo que le faltaba para jugarse y no sólo mirarse:

- **Arranca prendido** (`fm3DAuto`, al final del armado de `startFullMatch`).
  El botón 2D/3D guarda la preferencia en `localStorage` (`dt_fm3d`), igual
  que el fondo: es del navegador, no de la partida.
- **Lo dibuja `fmLoop`**, una vez por cuadro, en lugar de `fmDraw` — antes
  tenía su propio `requestAnimationFrame`.
- **Muñecos articulados** (`e3dJugadores`): cadera → rodilla → botín y hombro →
  mano, la misma zancada que `drawP3`, miran hacia donde corren (o a la
  pelota si están quietos), el arquero abre los brazos, la barrida y la
  estirada los tiran al piso, sombra por jugador. 9 geometrías compartidas y
  materiales cacheados por color. Van **×1,25 del tamaño real** (`E3_ESC`):
  en una toma de 105 m un tipo de 1,8 m es un fósforo.
- **Tres cámaras** (🎥): `cerca` (la de juego, sigue a TU jugador con la
  pelota en cuadro, default), `tv` (la de la Fase 71) y `detras`.
  ⚠️ `cerca` y `tv` miran desde la platea, así que arriba en la pantalla es
  −y en el motor, igual que en 2D: el joystick no cambia. **`detras` da vuelta
  los ejes**, y `fmCtrl` rota la entrada con `fm3DEntrada` (arriba = hacia el
  arco rival, de los dos lados de la cancha según `FM.myAttRight`).
- **HUD propio en HTML** (`fm3DHud`): marcador tipo transmisión, barra de
  potencia proyectada sobre la cabeza de tu jugador (`Vector3.project`), chip
  con su nombre, minimapa y el velo de pelota parada. El del canvas 2D se apaga
  con el canvas. Aro amarillo en el tuyo y celeste en el próximo a controlar.
- **Clima**: lluvia en trazos que acompañan a la cámara (como puntos se veían
  cuadraditos) y barro pintado en el círculo central y las áreas.
- **Resolución adaptativa**: si los cuadros llegan tarde baja el
  `pixelRatio` hasta 0,5 (lo caro es pintar píxeles) y sólo con la mínima
  avisa "tocá 2D".

⚠️ **`_kickT` y `_diveT` los descontaba `drawP3` al dibujar.** Con el 2D
apagado nadie los bajaba y el arquero quedaba tirado para siempre. El 3D los
descuenta igual, una vez por cuadro.

⚠️ **three.js usa `Math.random()` para el uuid de cada objeto**
(`MathUtils.generateUUID`). Medido: armar el estadio eran **1.064 llamadas**,
y el 3D se arma DESPUÉS de `fmInit`, o sea que prenderlo le corría el hilo de
azar al partido entero (el mismo bug del desfasaje de la animación de
`drawP3`). Todo lo que construye o renderiza escena durante el partido pasa
por `_e3dSinAzar(fn)`, que presta un azar propio; la gente del estadio usa
`_e3dRng(seed)`. La regresión cuenta **0 llamadas** armando y dibujando.

🛑 **El rendimiento en un celular sigue sin medirse.** En Chromium sin placa
de video va a ~5 fps (8 con la resolución al mínimo), y como `fmLoop` topea
el cuadro en 100 ms, el motor corre a media velocidad. Con GPU debería ir
bien, pero es inferencia.

### 👕 Tienda oficial

`G.merch` = `{precio, alt}`. Ganancia = camisetas × (precio − costo), cobrada
en el **balance mensual** (rubro nuevo `merch`). La demanda sale de los
socios, del humor y de los jugadores de 82+.

- **El óptimo es el precio de lista (90 €) por construcción**: con
  elasticidad `e` y costo `c`, `p* = e·c/(e−1)`; con e=3 y c=2/3 da 1.
  ⚠️ **Con elasticidad 2 el techo era chato**: medido, entre 81 € y 108 € se
  ganaba lo mismo (0,27M/mes) y el precio no era una decisión. Con 3, cobrar
  un 20% de menos cuesta 22% de la ganancia y un 20% de más, 6%.
- El precio **también se paga en humor**: arriba de 1,15× resta hasta 5 por
  mes, abajo de 0,85× suma. Abajo de 60 € se vende a pérdida.
- ⚠️ **`finAnota` guarda el valor ABSOLUTO**: una tienda a pérdida se anota
  como `otros_out`, si no se leería como ingreso.
- **Camiseta alternativa**: una por temporada, cuesta 0,4M × rep/78, la
  demanda arranca +80% y se apaga en 16 semanas.
- Medido en una temporada de Boca: **4-5M**. El primer valor daba 7,3M —
  demasiado para un rubro nuevo en una economía calibrada— y se bajó.
  ⚠️ No se tocaron las mejoras `store`/`megastore` del estadio, que ya pagan
  un `inc` plano por "tienda, hotel e instalaciones".

### 📺 Derechos de TV

El cobro era `(1,15 + rep×0,017)` por mes. Ése es el contrato **mixto** y es
el default: sin reunión se cobra **exactamente** lo de antes (verificado en 5
reputaciones). Los otros dos son riesgo, no plata gratis:

| contrato | cuánto |
|---|---|
| ⚖️ mixto | la cuenta de siempre, con la rep de cada mes |
| 📄 fijo | congela la rep del día de la firma y cobra 0,95× |
| 📈 por rendimiento | 0,70× a 1,30× según el puesto en la tabla |

⚠️ El variable arrancó en 0,65-1,35 y con Boca primero cobraba **51,9M contra
38,6M** del mixto: demasiado premio. El contrato dura UNA temporada
(`G.tvDeal.season`).

### 🏛️ Reunión de pretemporada

`setBoardTarget` fijaba el objetivo solo. Ahora `reunionAbrir()` (en
`initGame` y `nextSeason`, después del objetivo) deja una reunión pendiente en
la Oficina (tarjeta **Directiva**, cuenta en el numerito de la sección):

| ambición | objetivo | plata | al cerrar la temporada |
|---|---|---|---|
| 🛡️ prudente | 3 puestos más abajo | — | +2 / −8 de confianza |
| 🤝 lo acordado | el de la CD | — | nada nuevo |
| 🔥 ambiciosa | 2 puestos más arriba | (rep−30)×0,13 M, ya | +10 / −12 |

- ⚠️ **NO frena el club.** Al arrancar la temporada ya caen la gira, los
  dilemas y la conferencia; un cuarto modal bloqueante sería peaje. Si para la
  semana 5 (`REUNION_VENCE`) no fuiste, la CD decide lo de siempre (−2 de
  confianza) y eso no se cobra al cierre.
- ⚠️ **El aporte escala con el club**: con un piso de 2M, un club de rep 39
  DUPLICABA su caja de 3M de un saque. Boca recibe 6,2M.
- `reunionCierre(pos)` corre en `nextSeason` **antes** de `checkFired`: pedir
  plata y no cumplir te acerca al despido, que es el punto. Se cobra una sola
  vez (`cerrada`).
- El estado del modal vive en `window._reu`, fuera de `G`.

Retro-compatible sin migrar: un save sin `merch`/`tvDeal`/`reunion` carga,
cobra la TV de siempre, vende a precio de lista y no tiene reunión pendiente.
Verificado borrando los tres campos del JSON guardado.

`tests/fase72.js`, **33 checks**. 🔶 En ~10 corridas dio **un** rojo que no se
volvió a reproducir; el candidato era la ventana de 1,5 s de "el partido
corre" (a 5 fps un tiro libre puede durar más de 2 s quieto), que pasó a 4 s
acá y en `ui-fifa`. Si lo ves rojo, corré de nuevo antes de creerle.

## Fase 73: el botón JUGAR, la mesa de negociación y las copas como en la realidad

### ⚠️ El 11v11 jugable no tenía botón

**▶ JUGAR PARTIDO** abría las jugadas clave (`playMatch`), y el único acceso
al 11v11 era **📺 SIM TÁCTICA**, que es el modo espectador. El partido donde
manejás a un jugador (`startFullMatch(false)`) no lo llamaba ningún botón: la
Fase 72 lo probó por código y por eso no se vio. Ahora JUGAR abre el 11v11
jugable (en 3D por defecto), y las jugadas clave quedan como **🎯 JUGADAS
CLAVE** al lado de **📺 MIRAR 11v11**.

### El 3D se reproduce más lento — y por qué no es "arreglar el amontonamiento"

Medido con un hook en `fmTick` (`scratchpad/vel.js`): con el reloj normal los
jugadores corren a **5,4 m/s de mediana y 7,5 el 10% más rápido** (un sprint
todo el partido; real ~2 m/s) y la pelota a 11,6 m/s. Desde arriba en 2D no
se nota; en 3D a escala real se ve frenético. `FM3_TIEMPO=0.55` escala el
acumulador de `fmLoop` sólo con el 3D prendido: quedan en **3,0 y 4,1 m/s**.
Cada paso del motor es el mismo, así que el partido sale idéntico — sólo
tarda ~3,8 minutos en vez de 2.

⚠️ **El amontonamiento NO se tocó.** El arnés determinista de la Fase 67
(`det.js`) se perdió con el contenedor y sin él cualquier cambio a la IA es
inverificable (la Fase 32 lo dejó escrito). Lo que sí cambia lo que se VE:
mirando, la cámara arranca en la de **TV** (cancha entera) y no en la de
juego, que de cerca llena la pantalla con el montón alrededor de la pelota.
La cámara se recuerda aparte jugando (`dt_fm3dcam`) y mirando (`dt_fm3dcamW`).

Tres bugs del 3D de la Fase 72 que salieron al probarlo de verdad:
- **Un error en `fm3DFrame` mataba el partido**: tiraba antes del
  `requestAnimationFrame` de `fmLoop` y el partido quedaba congelado sin
  aviso. Ahora va en `try/catch` y vuelve al 2D.
- **El 3D no se apagaba al terminar el partido**: el siguiente heredaba la
  escena (rival, cancha, cámara) y `fm3DAuto` no la rearmaba. Se apaga en
  `fmClean` y al entrar a `startFullMatch`.
- **Un amistoso jugado en el 11v11 caía en `applyMatchResult`** como si fuera
  de liga. Ahora se cierra con `_amisCerrar`, el mismo que usa el simulado.

### ⚠️ Los 22 se vestían igual

`kitFor` conocía 28 clubes (casi todos argentinos) y al resto le daba la misma
roja: Real Madrid–Celta o City–Arsenal salían con los dos equipos iguales, en
2D y en 3D. Ahora `KITS_MUNDO` tiene las camisetas de ~60 grandes (con los
nombres de la base: `Man Utd`, `Atlético`, `Leverkusen`, `Atl. Nacional`…),
después el color del club en `TEAMS` y si no un color estable por nombre. Y
`kitFor(rival)` compara contra TU camiseta: si se parecen (`_kitDist<110`)
usa la alternativa. ⚠️ Los clubes generados traen el color en `hsl(...)`:
`_kitRGB` lo lee; sin eso todo daba gris y el choque no se detectaba. Medido
en 4 ligas: **0 choques y 0 con la roja vieja**.

### El estadio apoya en el suelo y las copas son las de verdad

- Fuera de la cancha había **cielo**: desde la cámara del fondo el estadio
  flotaba y las torres de luz colgaban en el vacío. Ahora hay terreno hasta el
  horizonte, explanada (su tamaño sale de `offMax`, por eso va DESPUÉS de las
  tribunas), estacionamientos y una ciudad baja sorteada con `_e3dRng`.
- Las copas eran 4 formas genéricas y **todas doradas**; casi todas las reales
  son de plata. `_copaForma` las reconoce por nombre: orejona (Champions),
  Libertadores (base de madera y jugador arriba), Sudamericana, Recopa
  (pelota), Mundial de Clubes (la única dorada), Europa League (jarrón), Premier
  (corona), Bundesliga (Meisterschale, un plato), copas nacionales y ligas. Se
  apoyan en el pedestal por su `Box3`, no a una altura fija.

### La oferta que te llega se negocia en tres modalidades

"🎚️ Negociar precio" dejaba mover un número: no había forma de contestar una
oferta de compra con un préstamo o un canje. `openNegSell` es ahora una mesa
con **💰 venta** (precio, cuotas, % de reventa) · **📤 préstamo** (cargo,
parte del sueldo, media temporada o una, opción u obligación de compra) ·
**🔄 canje** (un jugador DEL club comprador + plata en cualquier sentido).

- El club tiene un **techo oculto** (`o._techo`) sorteado una vez por oferta y
  guardado como número: no se puede tantear abriendo y cerrando. `negRatio`
  convierte cada paquete a "veces su techo" y sale la misma escalera de
  siempre (acepta / contraoferta en la MISMA modalidad / se levanta). Dos
  pedidos abusivos y se van.
- Aceptar pasa por `accOff`: en una venta o canje **el jugador igual tiene que
  querer irse**.
- ⚠️ El canje de la IA traía un jugador de **cualquier club argentino**
  (`q.lg==='Liga ARG'`), también dirigiendo en la Premier. Ahora sale del club
  comprador. Y el que llegaba quedaba con `lg='Liga ARG'`: el **sexto** valor
  argentino escrito a mano en un camino que corre en las 24 ligas.
- ⚠️ **Un préstamo firmado tarde nunca volvía**: `returnWeek=G.week+26` y la
  semana vuelve a 1 al cambiar de temporada, así que una cesión de la semana
  40 esperaba la 66, que no existe. `nextSeason` descuenta lo que ya corrió.
- Una contraoferta en canje puede quedar con plata a favor del otro club: se
  anota como `fichajes`, no como `ventas` (`finAnota` guarda el absoluto).

### ⚠️ Las copas se jugaban al final de la temporada

`_intSemana` busca primero una semana SIN partidos, y en una liga de 38 fechas
corridas la primera es la que sigue a la última fecha: octavos, cuartos, semis
y final caían todos al final, en fila. Ahora `_intSemanaKO` ubica cada ronda
en una FRACCIÓN del largo de la liga (`KO_FRAC`: playoff 50%, octavos 58%,
cuartos 70%, semis 82%, final 95%) y comparte semana con la fecha de liga,
saltando las semanas reservadas a los playoffs del Apertura/Clausura. Medido:
Real Madrid octavos 25/27, cuartos 30/31, semis 34/35, final 39 (liga hasta la
41); Boca octavos 24/25, cuartos 29/30, semis 33/34, final 37.

### La Champions nueva, desde la temporada 2025

`uclFormatoLiga()` (`G.season>=2025`): **fase liga de 36**, una sola tabla,
8 partidos contra 8 rivales distintos (2 por bombo, uno de local y otro de
visitante). 1º-8º a octavos, 9º-24º al **playoff** ida y vuelta (el 9-16 cruza
con uno del 17-24), 25º para abajo afuera. Tus 8 partidos van al calendario y
los otros 136 a `G.intGrp.fix` (`liga:true`, `comp:'Champions League - Fase
liga'`, `fechas:8`), que juega `intGrpPlay` como siempre. Verificado: los 36
terminan con 8 PJ y sin rival repetido.

- `intFaseComp(copa)` / `esFaseInt(comp)` reemplazan el `' - Grupos'` escrito
  en cinco lugares (la tabla, el fin de la fase, el sorteo de la ronda
  siguiente, la tarjeta de posiciones). Un save viejo sin `g.comp` cae a
  `' - Grupos'`.
- ⚠️ **En la primera temporada `clubRank()` está vacío** (`buildCal` corre
  dentro del literal de `G` y el ranking lee `G.market`), así que no había con
  qué armar los 36 y caía al grupo de cuatro. `uclAsegurarFormato()` lo rearma
  desde `initGame` apenas existe la partida.
- La Europa League también cambió en 2024-25 en la realidad; acá sigue con el
  grupo de cuatro porque el pedido fue la Champions.

### Los amistosos, sólo en el fixture

`rFriendlies` dibujaba la lista de la gira en la portada, debajo del botón de
jugar: un segundo lugar para lo que ya está en el calendario desde la Fase 43.
Ahora deja el contenedor vacío y los amistosos se juegan con el botón de
siempre.

`tests/fase73.js`, **22 checks**.

## Fase 74: a Boca 2000 le faltaban Riquelme y Palermo

El archivo los tenía: Boca 2000 trae **50 fichas**, con Riquelme, Palermo,
Delgado, Takahara, Pandolfi y Gaitán. El juego los tiraba al armar el plantel.

### El corte a 30 desempataba por el orden del archivo

`squadFromDB` se quedaba con "2 arqueros + los 28 más valiosos". En 2000, **41
de las 50 fichas valen €0,1M** —el relleno del extractor para "TM no lo tasó",
no un precio—, así que entre los 41 empatados decidía el orden del archivo, que
viene **por puesto**: quedaban 4 arqueros y 15 defensores (casi todos pibes de
18-20) y se caían los delanteros y los enganches. Y los descartados **quedaban
en el mercado como jugadores de Boca**: Riquelme a la venta en tu propio club.

`_filasPlantel(rows)`: 3 arqueros como mucho, un mínimo por línea
(`PLANTEL_DB_MIN` = 9 DEF · 9 MED · 5 DEL) y, entre empatados, gana la edad de
primera (el de 26 antes que el de 18). Los que quedan afuera del tope **salen del
mercado** (`p.club!==tc.name` en el literal de `G`).

⚠️ **En 2026 también se mueve, y poco**: cambia ~1 jugador en 86 de 132 clubes
con más de 30 fichas, casi siempre un tercer arquero que entra por el 30º de
campo.

### El que TM no tasó recibe la tasación de otro año

Aun adentro del plantel, Riquelme valía lo mismo que un juvenil que no volvió a
aparecer nunca (media 63). Pero el mismo Riquelme está tasado en **11M en el
Barcelona 2002**, y Palermo en **7,6M en el Villarreal del mismo 2000**.

- **El extractor deja el DATO** (`histRefValores`): para cada fila sin tasar,
  la tasación real más cercana del mismo jugador —mismo año en otro club,
  después hasta 4 años adelante, después hasta 3 atrás— en dos columnas al
  final: **`r[17]` = valor, `r[18]` = año**. La edad tiene que ser coherente con
  el salto de años, así no se mezclan homónimos. Corre sola en cada año de una
  extracción y hay un botón **🧮 Completar tasaciones** que cruza todos los
  archivos cargados con ➕ (es lo que hay que correr al final de una corrida
  larga: mientras se baja el 2000, el 2002 todavía no existe).
- **El juego estima** (`valDeFila(r)`, el único lugar donde se lee el valor de
  una fila, vía `_filaAJugador` para plantel y mercado): lleva esa tasación a la
  plata del año con `getYearInflation` y la corrige por edad — una tasación
  FUTURA de un pibe es proyección (×0,60 por año hasta los 20, ×0,80 a los
  21-22, ×0,92 hasta los 27), una PASADA de un veterano ya bajó (×0,85 por año
  desde los 29).
- ⚠️ **Sólo reemplaza el relleno (≤0,1).** Un precio real de TM no se toca y
  `r[7]` queda intacto en el archivo (verificado por suma en los 26 años). Una
  base sin las columnas nuevas devuelve `r[7]` tal cual: 2026 tiene 0 valores
  estimados. Esto matiza la regla de la Fase 50 ("`p.val` no se modifica"): el
  relleno no es un precio, es la ausencia de uno.
- `p.valRef` guarda el año de la tasación y la ficha dice **"Valor estimado"**.

Cobertura sobre los 26 archivos: **88.462 de 226.083 fichas sin tasar** (39%)
reciben referencia; en 2000 son el 22%, y son justo las que importan —el que
después jugó en Europa—. El pibe que nunca más apareció tasado se queda en 0,1,
que es lo que corresponde.

| | antes | ahora |
|---|---|---|
| Boca 2000 | 4 ARQ · 15 DEF, sin Riquelme/Palermo/Delgado | 3 · 11 · 9 · 7, los tres titulares |
| Riquelme | fuera del plantel (63 en el mercado) | **84**, ~€8,3M por su tasación de 2002 |
| mediana de la base 2000 / 2010 / 2026 | 64 / 67 / 66 | 65 / 67 / 66 |

⚠️ **Palermo hace 33 goles en 20 partidos** simulando. No es de esta fase: el
70% de los goles va a los delanteros del ONCE, y el técnico de Boca 2000 juega
con un solo punta. Con el Boca de hoy se reparten entre tres.

⚠️ **Palermo sigue figurando también en el Villarreal 2000** (TM lo lista en los
dos clubes porque se fue en enero de 2001). En tu partida no se duplica —el
mercado descarta los nombres de tu plantel—, pero si dirigís otro club, el
Palermo del mercado es el del Villarreal.

`tests/fase74.js`, **22 checks**.

## Fase 75: plantel de 50, el técnico con cinco atributos y la media que mueve la cancha

### `PLANTEL_MAX` = 50

Era 45. ⚠️ El plantel con el que ARRANCÁS sigue cortado en 30
(`PLANTEL_DB_TOPE`, Fase 74): subir eso mete hasta 20 sueldos más en una
economía calibrada. El tope de 50 es hasta dónde podés llegar fichando.

### El DT tiene cinco números

Antes era un solo `rat` que pesaba 13% en la fuerza del once y no se movía
nunca. Ahora (`DT_ATTRS`, `dtAttrs(dt)`):

| atributo | qué mueve | dónde |
|---|---|---|
| 🧠 Táctica (`tac`) | la parte del DT en la fuerza (50%) y cuánto se le saca al planteo (×0,75-1,25 sobre `tFit`) | `dtFuerza` · `dtTacMult` en `matchStrengths` |
| 🔄 Lectura (`lec`) | el 2º tiempo: perdiendo al entretiempo genera hasta ±12% más; ganando, el rival genera menos | `dtLecturaMult` en `simMatch` |
| 🔥 Motivación (`mot`) | ±0,25 de moral por semana a cada jugador | `dtMotDelta` en `weeklyPlayerDt` |
| 💪 Preparación física (`fis`) | `defCansada` ×0,70-1,30 | `dtFisMult` en `matchStrengths` |
| 🌱 Juveniles (`jov`) | crecimiento de los de ≤21 ×0,65-1,40 | `dtJovMult` en `weeklyTraining` |

- ⚠️ **Se DERIVAN** de `rat` + el rasgo (`DT_ATTR_SESGO`) + un hash del nombre,
  y se re-centran para que **el promedio dé el `rat` de siempre** (medido: peor
  desvío 0,40 sobre 75 DTs). Cargar la fase no mueve el balance. Recién cuando
  cambian se guardan en `G.dt.attrs` (5 números planos).
- La media del DT es el promedio de los cinco (`dtRecalc`).
- ⚠️ **`fis` multiplica `defCansada`**: arriba del 70% de energía el cansancio
  sigue siendo exactamente cero (verificado), como manda la regla del partido
  en dos tiempos.
- ⚠️ **La Lectura sólo existe en la simulación de texto.** El 11v11 no la mira.
- `xgDeS(S)` es la cuenta de goles esperados que antes vivía adentro de
  `simMatch`: ahora la usan la simulación **y** la valoración del DT. Dos
  copias se desincronizan.
- Contratar copia los atributos (`Object.assign` dejaba la misma referencia y
  lo aprendido se habría escrito también en la ficha del pool). De paso: el
  contrato del DT vencía en `2026+años` fijo; ahora es `G.season+años`.

### La valoración del DT se mueve

`dtEvaluarPartido` (en `applyMatchResult`, partidos oficiales) compara los
puntos que sacó contra los **esperados** con ese plantel ante ese rival
(`puntosEsperados` sobre `xgDeS(G._S)`). Cada `DT_PASO` = 2 puntos de
diferencia acumulada mueve un atributo un punto (táctica y lectura más que
motivación y física).

- ⚠️ **La vara es lo esperado, no la tabla**, y por eso hizo falta el balance
  de temporada: medido, Boca 30-5-2 dejó al DT exactamente en 74, porque con
  ese plantel ganar era lo esperado. `dtTemporadaDt()` (en `nextSeason`) suma
  +2 atributos por título (hasta 3 títulos), −1 a tac/lec/mot terminando en
  zona de descenso, un punto de oficio al DT joven (<48) y −1 al muy veterano
  (68+), y +1 de cantera si subieron 2+ pibes.
- Medido en el test: perder 10 siendo favorito 74 → 71; ganar 10 siendo el
  débil 74 → 77.
- `dtGuardarEnPool`: el DT que renuncia o despedís se lleva sus números al pool.

### Si le va muy mal, pone el cargo a disposición

`weeklyDtRachaRenuncia`: con **6 puntos o menos en los últimos 8 oficiales
y por debajo de lo esperado**, 55% por semana de que pida una reunión. Llega
como dilema `_dtren` que **frena el club** (`bloquea:true`): ✅ aceptar la
renuncia (sin indemnización, sin castigo a la CD ni al vestuario: la racha
ya se cobró sola) o 🤝 ratificarlo (`dtRel` +15, moral +4, CD −4, hinchada
−3). Ratificado, si la racha sigue esa temporada **se va sin preguntar**. El
DT propio y el interino no renuncian. `dilemaFx` lo reconstruye al recargar.

### La media del jugador la mueve la cancha, no la edad

Antes la media bajaba por edad en TRES lugares, aunque el tipo fuera la figura:
el bloque de cada 4 partidos (`ageFac<0`), el declive semanal desde los 31
(0,6-1,5 por semana) y el salto de temporada (65% de −1 pasado el pico, otro
más desde los 36). Ahora:

- ⚠️ **La Fase 76 reemplazó esta regla por ventanas de 8 y 15 partidos** (ver
  abajo). Lo de este bloque queda como historia.
- **Cada 4 partidos manda la NOTA** (`calcNotas`): promedio de **6,9+** sube
  (`JUG_SUBE`), **6,0 o menos** baja (`JUG_BAJA`), en el medio se sostiene. Si
  rinde por encima de su techo, el techo se corre (`p.pot=p.rat`), con
  `JUG_TOPE`=91 de la escala.
- ⚠️ **La nota se centra contra el promedio del once en ese partido** (lo
  colectivo pesa 30%): con notas crudas, medido, el equipo que ganaba todo
  subía entero y el que perdía bajaba entero —una bola de nieve—. Con 40% el
  colista seguía hundiéndose (11 de 30 bajaron en San Martín SJ).
- **La edad gasta las piernas, no la media**: desde los 33, VEL y FIS bajan
  ~3 por temporada (~5 desde los 36), que es lo que se nota en el planteo.
- **El salto de temporada** pasado el pico decide por la temporada: 8+
  partidos con promedio ≥6,2 se sostiene, peor que eso baja uno, y el que
  casi no jugó tiene 45% de perder ritmo.
- `topeBajaAnual` pasó a **3 fijo** (era 2/3/4 según la edad).
- ⚠️ **El entrenamiento también mira la nota** (`rf += (notaProm−6,5)·0,25`, y
  con nota ≤6,0 no progresa): si no, las notas lo bajaban y el entrenamiento
  lo devolvía a su potencial la semana siguiente (medido: 77 → 74 → 77).
- El mercado (sin notas) baja menos por edad: el arrastre semanal de 32-34
  pasó de −0,030 a −0,012 y de 35+ de −0,055 a −0,025; al cambiar de temporada
  el de 35+ pierde 1 con 50% (antes 1 o 2 seguro). Los cedidos que jugaban
  10+ partidos no pierden nada por la edad.
- La ficha muestra el **📊 promedio de notas** y los umbrales.

Medido, dos temporadas de Boca desde el mismo arranque:

| | antes | ahora |
|---|---|---|
| veteranos (30+) que juegan | −1,0 | **+1,0** |
| veteranos que casi no juegan | −5,4 | −5,0 |
| 24-29 | −0,1 | +1,6 |
| juveniles | +6,5 | +6,0 |

⚠️ **El que no juega igual se oxida** (`badSpell`, no se tocó): es "cómo está
jugando" también. Y ⚠️ el plantel termina un poco MEJOR con los años que antes
(los 24-29 +1,6): si la dificultad se va al piso en carreras largas, el lugar
es `JUG_SUBE`.

`tests/fase75.js`, **27 checks**.

## Fase 76: la media por ventanas de notas, el 11v11 sin teletransportes, más mesa de negociación y las jugadas clave en 3D

### La regla de la media es la del presidente, tal cual

`NOTA_REGLAS` + `notaVentana(p,n)`: cada titular mete su nota CRUDA del
partido en `p._nVent` (las últimas 15, números planos).

| ventana | sube | baja | cuánto |
|---|---|---|---|
| últimos 8 | promedio **más de 8,5** | **menos de 4** | **±3** |
| últimos 15 | **7 o más** | **5,5 o menos** | ±1 |
| en el medio | — | — | nada |

- La de 8 manda sobre la de 15, y al moverse **la ventana se vacía**: para el
  siguiente salto hay que volver a juntar 8 o 15 partidos.
- `notaAplicar` mueve media, potencial (si la pasa), valor y los atributos más
  altos (o más bajos); el ±3 avisa al celular.
- ⚠️ **La nota ya no se centra contra el once** (Fase 75 lo hacía): la regla
  pide la nota del partido, y con umbrales de 8,5 y 4 la bola de nieve no
  aparece — son muy difíciles de sostener. Medido en una temporada: Boca 11
  suben / 10 bajan / 9 igual; San Martín (SJ) 7 / 8 / 15.
- ⚠️ **"Los del medio ni suben ni bajan" también vale para el entrenamiento y
  el salto de temporada**: arriba de 23 años `weeklyTraining` no suma nada
  (`gain=0`) y `nextSeason` no mueve la media; sólo los ≤23 siguen creciendo
  por potencial. Si no, el entrenamiento los subía igual y la regla era
  decorativa. El que no juega se sigue oxidando por `badSpell`.
- La ficha muestra cómo viene en las dos ventanas (`notaVentanaTxt`).

### El 11v11: el arco era el doble, la pelota se teletransportaba y se cobraba falta por todo

`FM76={GM, pegarPaso, gkLerp, restLerp, restPaso, faltaQuite, alcance}`.

- **El arco del motor medía ±180 px (~15 m) y el 3D dibuja 7,32 m (±86).** Los
  goles que entraban "por afuera" eran goles dentro del arco viejo. `FM.GM=86`
  es ahora la boca de verdad para cobrar, apuntar, el arquero y los dos
  dibujos 2D. El alcance del arquero se escala por `GM/GH` para no cambiar el
  porcentaje de atajadas.
- **Tres teletransportes, los tres medidos:** el `_pegar` del gambeteo plantaba
  la pelota en el pie (ahora se mueve como mucho `pegarPaso` por tick); el
  arquero la "embolsaba" desde 390 px (`_llego`: tiene que llegarle) y la
  ponía en las manos de un salto (ahora se desliza, `gkLerp`); y las pelotas
  paradas la mudaban al punto de reanudación (ahora se desliza, `restLerp`).
- ⚠️ **La retención del arquero se suelta si la pelota se ALEJA de las manos**
  (`dPrev`): si alguien se la sacaba antes de que llegara, la retención la
  traía de vuelta de un tirón — medido **549 px en un tick**. Con eso los
  deslizamientos largos bajan de 4,9 a 0,4 por partido.
- **Faltas**: se borraron las dos faltas por CERCANÍA (0,025 por tick a todo el
  que se arrimaba en modo espectador, 0,005 al tuyo). Ahora hay falta cuando
  un quite **falla** (`faltaQuite`, con la agresividad del perfil y la
  diferencia de nivel) y en la barrida según el ángulo: de atrás 85%, de
  costado 50%, de frente 25%.

Medido con el mismo arnés (8 partidos, viejo → nuevo):

| | antes | ahora |
|---|---|---|
| goles fuera de la boca real | 5 | **0** |
| saltos de la pelota en juego | 46 | **0** |
| saltos en pelota parada | 10,5 | **0** |
| faltas por 90 | 12,5 | 12-13 |
| goles por 90 | 2,9 | 2,3-2,9 |
| pases por 90 | 418 | 495-534 |

⚠️ **Ocho partidos no alcanzan para leer faltas ni goles**: la MISMA versión
dio 6,8 y 13 faltas por 90 en dos corridas seguidas. Lo que sí es
determinista son los saltos y los goles fuera del arco, y esos son 0.

### La mesa de negociación: representante, primas, promesas y contraoferta

Todo entra por `openPlayerTerms` (las cuatro vías + la negociación larga, que
ahora delega: `negStep3` → `negStep3Cierre`; el cuerpo viejo quedó como
`negStep3Viejo`, sin uso).

- 🕴️ **Comisión del representante** (`PT_COMIS` 0/5/10/15% de la operación, o
  del 60% del valor si llega libre). Espera 5%, o 10% si es mercenario o 84+
  (`ptComisEspera`). Pagar menos le baja el puntaje, más lo sube.
- 🎯 **Primas por rendimiento** (`ptPrimaTipo`: por gol los de campo, por
  valla invicta DEF/ARQ). Suman más al que confía en sí mismo
  (`ptConfia`: 76+ o ≤27). Se cobran en cada partido (`primasPartido`, rubro
  sueldos).
- 🤝 **La promesa de rol se cumple** (`ROL_MIN`, `weeklyPromesas` cada 4
  semanas): si juega menos de lo prometido (con 20 puntos de tolerancia), −10
  de moral y un mensaje; dos veces en la temporada y **pide salir**.
- 💬 **Contraoferta**: si te dice que no, `ptContra` dice con qué sueldo firma
  seguro y un botón lo iguala (`ptAceptarContra`).
- ⚠️ Lo pactado viaja en `p._pacto` (números planos) y **se cobra recién
  cuando entra al plantel** (`pactoActivar` en `negClose` y `firmasTick`): si
  la operación se cae, no se paga comisión.
- ⚠️ **La comisión cuesta plata por defecto** (arranca en lo que espera el
  representante): todo fichaje sale un 5-10% más caro que antes.
- Y el séptimo `'Liga ARG'` escrito a mano, en `negClose`. Ahora `ligaMia()`.

### Las jugadas clave en 3D

Las cinco (penal, tiro libre, centro, ataque, defensa) se dibujan con
three.js. **La jugada no cambia**: lógica, toques y reglas siguen en su
`update`. Una capa WebGL va DETRÁS de `#lmCanvas` (`#lmS3`), que queda
transparente y dibuja sólo el HUD.

- **Del mundo de la jugada al estadio** (`sit3DConfig`): las vistas pseudo-3D
  mapean lateral = wx·(3,66/GOAL_HW), profundidad = 52,5−(1−wz)·D y altura =
  wy·(2,44/BAR), con D sacada de la distancia real (penal 11 m, tiro libre
  `dist`). Las cenitales usan 3,66/gh metros por píxel.
- **El HUD proyecta con la cámara de verdad**: el `proj` de cada jugada pasa
  por `s._pj` y las cenitales por `s._g2s`, así la mira, la trayectoria y el
  "⚡ TACKLE!" caen sobre la escena. Los `sitDraw*` no dibujan nada en 3D.
- **La cámara se encuadra sola** (`_s3Encuadre`): resuelve la inclinación y el
  lente para que la pelota quede abajo y el travesaño arriba, y después abre
  el lente hasta que entren los dos palos. ⚠️ Sin ese segundo paso, en un
  celular vertical los palos quedaban afuera de la pantalla.
- La cámara mira hacia el arco, así que **el joystick y el arrastre no
  cambian**.
- `e3dFab(S,esc)` es la fábrica de muñecos que ahora comparten el 11v11 y las
  jugadas (`posar` es la misma zancada). En las vistas de arriba los muñecos
  van ×1,35.
- El arquero se tira de verdad hacia el palo que adivinó, la barrera salta
  con los brazos arriba y el cabezazo despega.
- Botón **2D/3D** en la esquina; la preferencia es del navegador
  (`dt_sit3d`). Si el 3D tira un error en un cuadro, la jugada sigue en 2D.
- ⚠️ **Todo lo de three.js pasa por `_e3dSinAzar`**: el test cuenta **0
  `Math.random()`** del 3D, así no cambia el azar de la jugada.

🛑 **El rendimiento en un celular no se midió**, igual que el 11v11 en 3D.

`tests/fase76.js`, **54 checks**. ⚠️ El test fija `matchWeather='soleado'`
para mirar el HUD: la lluvia pinta un velo con alfa 14 encima de todo.

## Fase 77: el montón de jugadores de la captura — era el reloj

El presidente mandó una captura de Inter–Monza: **los diez jugadores de campo
del Inter pegados en un punto**, en pleno juego. No era el amontonamiento de
la Fase 67 (ése ya estaba arreglado): eran dos bugs juntos.

### Medido antes de tocar

Sonda tick a tick, "8+ jugadores de campo de UN equipo a menos de 170 px":

| | ticks con 8+ | máximo juntos |
|---|---|---|
| Boca, 4 partidos | 141 (0,2%) | 8 |
| **Inter, 6 partidos** | **1.597 (1,4%)** | **10** |

Siempre con el equipo en posesión y la pelota suelta, a veces a 25 metros de
la pelota. Anotando desde qué línea de `fmAI` se movía cada uno del montón,
el 66% salía de la rama **"el que va a recibir, va a buscarla"** (`_voyYo`).

### Bug 1: `f.ticks` volvía a cero cada minuto

`f.ticks-=f.tpm` en el cambio de minuto. Y **todo lo que se mide con él son
duraciones**: `_recvTick`, `_giveGo`, `_gkHold.until`, `_gkPass`, `_transT`,
`_carryLong`, `_despT`, `b._beat`. Al dar la vuelta, las marcas viejas
revivían: cada jugador que alguna vez fue destino de un pase volvía a creer,
en la misma ventanita de cada minuto, que el pase era para él.

Ahora `f.ticks` es **monótono** y el minuto se cuenta en `f._minT`. Los usos
con módulo (`%12`, `%20`, `%40`) y los senos del vaivén siguen andando igual.

### Bug 2: "voy a buscarla" no miraba si había un pase más nuevo

Dos pases seguidos en menos de 90 ticks dejaban a los dos receptores yendo a
la pelota. Ahora va sólo el destino del ÚLTIMO pase (el `_recvTick` más alto
del equipo; un 0 es "sin marca" y no cuenta).

Después de los dos arreglos, Inter 6 partidos: **0 ticks con 8+ y máximo 5
juntos**.

### ⚠️ El balance de remates estaba calibrado CON el bug

Con el reloj arreglado salían **60-77 remates por partido** (venían 24-43). La
causa: `_carryLong` (el arranque largo con la pelota) podía durar hasta un
minuto entero con el reloj roto, así que el portador seguía corriendo en vez
de patear. Con los tiempos bien, patea apenas pisa el área (la línea del
remate en el área pasó de 164 a 302 remates en 6 partidos).

`FM77.remArea` escala sólo ese remate. Medido a 10 partidos:

| ×remArea | remates | al arco | goles | pases |
|---|---|---|---|---|
| 1 (sin tocar) | 58-77 | 10-12 | 2,4-2,8 | 410-526 |
| 0,50 | 41 | 11,4 | 2,0 | 452 |
| 0,33 | 30 | 9,3 | 2,8 | 517 |
| 0,22 | 24 | 9,6 | 2,2 | 493 |
| **0,30 (shippeado)** | **26,6** | **9,3** | **2,1** | **497** |

⚠️ **Los goles quedan algo bajos (2,1 contra 2,5-3,0 reales)** y ocho-diez
partidos no alcanzan para leerlos fino (la misma versión da 2,0 a 2,8). Si hay
que subirlos, el lugar NO es `remArea` —que mueve sobre todo la cantidad de
remates— sino la calidad del remate.

⚠️ **Toda medición del 11v11 anterior a esta fase se hizo con el reloj roto.**
Las tablas viejas de este archivo siguen siendo válidas como historia, pero
si algo "dejó de dar" lo mismo que decía una tabla vieja, primero sospechá de
este cambio.

`tests/fase77.js`, **9 checks**: el reloj monótono, que sólo vaya el destino
del último pase (determinista, con `fmAI` aislado), dos partidos del Inter
sin un solo montón de 8+, remates en rango y 0 errores.

## Fase 78: ascenso, mercado de técnicos, lesiones, clásico y galería

Las cinco ideas que quedaron anotadas en la Fase 75, más tres bugs que
aparecieron al hacerlas.

### Ascenso y descenso de verdad

- **Descender ya no es siempre el final.** `checkFired` abre `descensoAsamblea`:
  con `aprobacion() >= ASAMBLEA_SIGUE` (30) podés quedarte y jugar la Primera
  Nacional (−8 de reputación, objetivo "ascender, Top 2"); con menos, o si el
  año no tiene Nacional jugable (antes de 2008), te piden la renuncia igual que
  antes. Desde la Nacional **suben los dos primeros** (`ASC_NAC`).
- Todo se apoya en lo que ya existía: `G.miLiga` dice la categoría
  (`buildCal`/`squadFromDB` ya lo leen) y **`G.arClubs`** los 30 de Primera
  (`clubesPrimera()` ya lo leía primero y no lo escribía nadie). La Nacional se
  deriva sola: los clubes argentinos de la base que no están en esa lista.
- El cambio se aplica en `aplicarCategoria()`, dentro de `nextSeason`, justo
  antes de `buildCal`. Lo anota `archiveSeason` en `G._catMov` y en la fila del
  historial (`descenso`/`ascenso`/`cat`).
- ⚠️ **`nextSeason` ahora se puede RETOMAR**: el botón "me quedo" la vuelve a
  llamar. `G._cierreHecho`/`G._cierrePos` saltean el cierre (historial, mercado,
  reunión) y `G._eleccionHecha` la elección: si no, la temporada se archivaba
  dos veces. La asamblea **no pone `G._fired`**: si cerrás el modal, "Iniciar
  temporada" la vuelve a mostrar.
- ⚠️ **Bug viejo: los ascensos de la IA se perdían al recargar.**
  `archiveSeason` escribía en `AR_CLUBS`, que es una constante del archivo y no
  se guarda. Ahora escribe `G.arClubs`.
- ⚠️ Salir 1º de la Nacional **no** te mete en la Libertadores (la Copa
  Argentina sí).

### ⚠️ Jugando la Primera Nacional, todos los rivales valían 66

La Nacional vive en la base bajo la etiqueta `Liga ARG` (`LIGA_DB`), y
`clubPower`, `creditScorers` y `isKnown` comparaban `p.lg===ligaMia()`, que da
falso para todos. Medido: los 19 rivales en 66 exacto, ningún goleador
acreditado y la niebla de guerra tapándote tu propia liga. `esLgMia(lg)` es el
portero nuevo (acepta la liga y su etiqueta en la base).

### Mercado de técnicos vivo

- En **tu liga**, cada 4 semanas (`DTM_CADA`), se echa al que va muy por
  debajo de su plantel: puesto real contra puesto esperado por `clubPower`
  (`dtCandidatoDespido`), con 40% de chance. Medido: ~4 por temporada.
- Afuera sigue el goteo al azar (`DTM_AFUERA` 6%/semana), y un tercio de las
  veces es un club más grande que el tuyo.
- **El que echa queda con la vacante** (`G.dtVacantes`, objetos planos) y la
  cubre con un libre de su nivel; a las 4 semanas se conforma con el que haya.
  ⚠️ Antes contrataba un club AL AZAR de la base, aunque ya tuviera técnico.
- ⚠️ **Hay homónimos entre ligas** (Racing Club, Independiente, tres
  'Nacional'): el DT de un club de tu liga se busca con `_dtDelClub` (club Y
  liga). Los "dobles" que se ven en el pool son eso, no un bug.
- **Si la vacante es de un club más grande** (`DTM_GRANDE` 3 puntos de nivel,
  nivel 68+) y tu DT viene bien (`dtVieneBien`: 70+ y saca lo esperado, o va
  en el tercio de arriba), 45% de que vayan por él: dilema `_dtofe` que frena
  el club — dejarlo ir y cobrar la cláusula (`dtCompensacion`, que sale de la
  cláusula que firmaste), mejorarle el contrato (+30%, 25% de que se vaya
  igual) o negarte (`dtRel` −15, motivación −3). Una oferta cada 12 semanas
  como mucho. Medido: 2 en 3 temporadas con Boca y con Lanús.
- ⚠️ La oferta (y la renuncia de la Fase 75) no sale con `G._dilemaAbierto`
  puesto, y **una indisciplina sin contestar en el celular lo deja tomado**. Un
  arnés que no contesta los dilemas no bloqueantes mide 0 ofertas.

### Lesiones con decisión

- Si un **titular** se lesiona 3+ semanas, `lesionDecision` abre un dilema
  `_lesion` que frena el club: 🔪 operar (×1,4, sin recaída) · ➖ normal ·
  💉 infiltrar (juega ya; cada partido infiltrado tiene 18% de romperse peor,
  ×1,6, hasta que pasen las semanas que le tocaban). Lo grave (9+) no se
  infiltra. Al suplente no se le pregunta.
- `p._infil` = `{sem,orig,tipo}`; lo descuenta `infiltradosSemana` y lo juega
  `infiltradosPartido` desde `applyMatchResult`.
- ⚠️ **Bug del plan de recuperación**: pasar de "acelerado" a "normal" dejaba
  las semanas recortadas y borraba el riesgo de recaída. `setRecovery` ahora
  deshace el plan anterior (`p._accelCut`).

### La semana del clásico

- `clasicoPrevia()` (bloque semanal y `advanceDay`) abre la previa del clásico
  de esta semana como dilema `_clasico`: 🔥 calentarla (moral, pesa ×1,6) ·
  🎟️ entradas del partido del año (borderó ×1,6 de local, pesa ×1,3) ·
  🤝 arreglar con la barra (plata y autoridad, sin incidentes). Una vez por
  partido (`G._clasPrevKey`).
- `clasicoResultado` mueve hinchada, CD y moral del plantel escalado por esa
  apuesta (y ×1,5 si es goleada), con chance de incidentes y multa. Va ENCIMA
  del "vale doble" de siempre (`dMul`).
- ⚠️ **La previa es sólo para el clásico de verdad (`esClasico`).** Con
  `DERBIES` —que cuenta "clásico histórico" a cualquier cruce entre los cinco
  grandes— salía 12 veces por temporada con Boca (medido).
- `derbyOf` ahora cae a `esClasico`: un Madrid–Barsa o un Inter–Milan no valían
  doble porque `DERBIES` es casi toda argentina.

### Galería de técnicos

- Tarjeta **👔 Galería de técnicos** en Presidente (`#presDtGal` →
  `rDtGaleria`). `G.dtHist` son filas planas `{name,desde,hasta,pj,g,e,p,tit,
  motivo,interino,propio}`, tope 40.
- No se engancha en cada lugar donde cambia el DT: `dtHistTick` (desde
  `updateUI`, no desde el dibujo) es un vigía que compara el DT de ahora con
  el último anotado, y atribuye las copas nuevas por el total de trofeos, igual
  que `sociosTitulos`. El motivo de salida lo dejan `G._dtSalida` en
  `confirmFireDT`, `dtRenuncia` y la oferta de otro club.
- Retro-compatible: un save viejo no trae `dtHist`, y en el primer tick se
  ancla sin atribuir las copas viejas al DT de hoy.

`tests/fase78.js`, **36 checks**.

⚠️ `fase72` ("el partido corre con el 3D") se puso rojo y **no era el
producto**: la versión anterior y la nueva hacen los mismos ticks en el saque
inicial, pero a 5 fps el saque tarda 3-6 s y la foto a los 4 s caía en el
borde. Ahora el check espera hasta 8 s a que algo se mueva.

⚠️ **Medido de paso y sin tocar**: con Boca y con Lanús, el arnés gana todo
(Boca 156-18-5 en tres temporadas). Es la dificultad del juego, no de esta
fase; si hay que mirarla, el lugar es `G.diff` y la fuerza del rival.

## Fase 79: jugar sin internet, y la interfaz del celular

### Sin internet

El juego no pedía nada por red para JUGAR (la partida vive en `localStorage`),
pero sí para **abrirse** desde el sitio, y además traía las tipografías de
Google: sin señal caía a Arial. Ahora:

- **Tipografías locales** en `fonts/` (32 woff2, 614 KB, sólo latin +
  latin-ext). Ya no queda un solo pedido a otro sitio.
- **`manifest.webmanifest`** + íconos: se instala en la pantalla de inicio
  ("Agregar a inicio" / "Instalar aplicación") y abre como app.
- **`sw.js`**: guarda el núcleo (juego, base, DTs, three.js, tipografías,
  íconos: ~4,9 MB) la primera vez que entrás con conexión. El HTML va **red
  primero** (con conexión siempre abre la versión nueva) y el resto **caché
  primero, actualizado por atrás**.
- Las **temporadas históricas** (51 MB los 26 años) **no se bajan solas**: se
  guardan al elegir el año, o todas con **⬇️ Descargar temporadas** de la
  tarjeta **📴 Sin internet** (Oficina). Su caché (`dt-hist`) **no se borra**
  al cambiar de versión: re-bajar 51 MB por un deploy sería un castigo.
- ⚠️ **Subí `DT_VER` en `sw.js` en cada deploy que toque el núcleo**: es lo que
  dispara la reinstalación y limpia el caché viejo. Sin eso igual se
  actualiza (por atrás), pero con una carga de demora.
- ⚠️ `netlify.toml` le pone `Cache-Control: no-cache` a `sw.js`: si el
  navegador lo cacheara, un deploy tardaría días en llegar al celular.
- Con **file://** no hay service worker (no existe ahí) y no hace falta: ya es
  local. La tarjeta lo explica en vez de mostrar un estado falso.
- El estado de la pantalla vive en `_OFF`, fuera de `G`: es del navegador, no
  de la partida.

⚠️ **`context.setOffline(true)` de Playwright NO corta la red del service
worker.** La primera versión del test "pasaba" porque el SW seguía bajando del
servidor una temporada que no estaba guardada. `tests/fase79.js` **apaga el
servidor** antes de recargar, y verifica que de verdad no responda.

Medido con el servidor apagado: el juego abre con las 17.388 fichas y sus
tipografías, se arranca una partida y se juegan 4 partidos, el 3D carga, la
temporada guardada carga y la que no avisa, y **0 pedidos** fuera del sitio.

### La interfaz del celular (≤600 px)

Medido a 360 px antes de tocar nada (`scratchpad/mob.js`):

| | antes | ahora |
|---|---|---|
| pantallas con algo que se sale por la derecha | **9 de 23** (filas del Mercado hasta 457 px) | **0** |
| barra de secciones | arriba, cortada ("Temporada" no se veía), botones de 29 px | **abajo, fija, 5 botones de 54 px** |
| cabecera | dos pastillas apiladas, ~200 px, flotando sobre el contenido | **una línea, 58 px, con fondo** |
| textos de menos de 10 px | ~3.000 | **0** en Plantel, Mercado, CT, Calendario y Juveniles |
| filtros del Mercado | una pantalla entera antes del primer jugador | **plegados**, con el conteo de los que están puestos |
| botones del partido | 8 de 22 px al lado del marcador | renglón propio, **46 px** |

- **La barra de abajo son los MISMOS botones** (`#fnav .fs`): sólo cambia
  dónde se dibujan, y el ícono sale del `data-sec` por CSS. No hay HTML
  duplicado que se desincronice.
- **El piso de letra va por atributo** (`[style*="font-size:8px"]` →10px,
  9px →10,5px): casi toda la letra chica son estilos en línea, y una hoja con
  `!important` le gana a un `style` sin él. ⚠️ Si agregás texto con
  `font-size` en línea de menos de 10px, en el celular se va a agrandar solo;
  está bien que pase.
- **La fila del Mercado** pasa de 7 columnas a dos renglones (media · nombre ·
  valor / liga · edad · potencial). Los botones de fichar se esconden: tocar
  la fila abre la ficha, que los tiene. ⚠️ Ese contenedor trae
  `display:flex` en línea: la regla que lo esconde necesita `!important`.
- Las grillas `.g4` (las cajitas de media/potencial/moral/contrato) pasan a
  2 columnas: desde los 680 px quedaban en una.
- **Acostado** (`max-height:500px`) se achican la cabecera y la barra.
- ⚠️ **En la compu no cambia nada**: el test lo verifica a 1280 px (barra
  arriba, filtros a la vista, fila de 7 columnas).

`tests/fase79.js`, **30 checks**.

🔶 `fase76` ("la pelota llega a las manos deslizándose") dio **un** rojo
(104 px en un tick) en una corrida y verde en las tres siguientes, sin tocar
el motor: depende del partido que salga. Si lo ves rojo, corré de nuevo
antes de creerle.

## Fase 80: tope salarial con la caja, simulación partido a partido, fechas reales, formato por época

### ⚠️ El tope salarial no miraba la caja

`G.wageCap` era 1,35× la masa salarial del primer día de la temporada y nada
más. Medido con Boca: 875k/sem de sueldos y tope 1.181k — **300k de margen con
28M en el banco y los mismos 300k con 200M**. Por eso "tengo 200 millones y no
me deja fichar".

`topeDetalle()` / `topeSalarial()`: tope = lo aprobado por la CD (`G.wageCap`,
que los saves ya traen) + una ampliación (`G.wageAmp`, una por temporada, la da
la CD según confianza y autoridad, +15%) + **lo que banca la caja**: la plata
arriba de una reserva de 12 semanas de sueldos paga sueldos extra durante dos
temporadas (`TOPE_SEMANAS_CAJA=100`), o sea **10M libres = 100k/sem más**. Con
200M el tope de Boca pasa de 1.356k a 3.076k; con la caja en rojo vale sólo lo
aprobado. `topeBloquea(sueldo)` es el único portero (las dos vías de fichaje lo
usan) y el mensaje dice de qué está hecho el tope. Tarjeta en Presidente
(`topeHTML`).

### Simulación continua: partido a partido o todo junto

`openContinuousSim` pregunta el modo (`_csModo`, en `localStorage`
`dt_csmodo`, no en `G`). **Partido a partido** (`csArrancar` → `csPaso` →
`csCarta`): juega uno, muestra el resultado con fecha, goleadores, figura,
posición y el próximo rival, con ▶ Siguiente, ▶▶ Auto (1,6 s), ⏩ el resto
juntos y ⏹ parar. Si salta un dilema o la prensa, la seguidilla espera y
**vuelve sola** al contestar (`_csEnganchar` envuelve `dilemaResolver` /
`prensaResolver` la primera vez que se usa, porque pueden vivir en otro
`<script>`). **Todo junto** es el de siempre; el resumen es `csResumen`.
`simMatch(true)` ahora deja `G._lastScorers` también en automático.

### Fechas de verdad y ventanas de pases

`fechaDe(semana,día)` / `fechaTxt` / `hoyTxt`: Sudamérica y la MLS juegan el
año calendario (la semana 1 es el primer lunes desde el 5 de enero); Europa,
México y Arabia de julio a mayo (desde el 14 de julio). En la Argentina depende
de la época: los torneos cortos y la Superliga arrancaban en agosto. El partido
es el domingo. La cabecera muestra la fecha (`wTop`).

`ventanasPases()`: la de pretemporada sigue en las semanas 1-5; la de mitad de
temporada era **24-28 fijo**, que en la Liga ARG caía encima del arranque del
Clausura. Ahora sale del calendario: en el hueco entre los dos torneos, y si no
hay fases, en enero (Europa) o a fines de junio (año calendario).
`isTransferWindowOpen` y `getWindowStatus` (que ahora dice "cierra el dom 21
jun (34 días)") la leen. ⚠️ En una partida en curso de la Liga ARG la ventana
de mitad de año se corre de 24-28 a 20-24.

`agendaTemporada()` / `agendaHTML()` (arriba del Calendario): pretemporada,
abre/cierra el mercado, primera y última fecha, fin de cada torneo, finales
(con fecha exacta si ya están sorteadas, **estimada** y marcada si no),
elecciones y la reunión con la CD.

### El formato de la Liga ARG depende de la época (`formatoARG()`)

| base | formato |
|---|---|
| ≤2013 | `cortos`: Apertura + Clausura de una rueda, campeón por puntos, 5 semanas de receso (`ARG_RECESO`) |
| 2014-2019 | `largo`: una rueda, el primero es campeón (desde 2016 con receso después de la fecha 18) |
| 2020-2024 | `ligacopa`: Copa de la Liga (zonas + fecha de clásicos + playoffs desde cuartos con 4 por zona) + Liga Profesional de una rueda |
| ≥2025 y 2026 | `zonas`, el de siempre |

- Antes un año histórico jugaba zonas si traía 30 clubes y, si no, **todos
  contra todos ida y vuelta**, que en la Argentina no existió nunca.
- El año es el de la BASE (`anioBase()`), no `G.season`.
- `arBuildEra` arma las tres eras viejas. Las fases nuevas llevan **`v:80`** y
  las cierra **`arChequearFases()`** (desde `applyMatchResult` y `updateUI`):
  `tipo:'tabla'` → `arCampeonTabla` (el primero de `arTablaFase`, que es la
  anual menos la foto del cierre del Apertura, `G.arSnap`); si no,
  `arStartPlayoff`. ⚠️ Una fase sin `v:80` (save viejo) sigue por el camino de
  antes: si no, el Apertura de una partida en curso podía volver a arrancar sus
  playoffs en pleno Clausura.
- `arChequearFases` también juega las fechas de la IA de semanas ya pasadas: con
  un número impar de clubes tu fecha libre podía ser la última y esa fecha no se
  jugaba nunca (sólo la dispara TU partido).
- `arStartPlayoff` / `arAdvancePlayoff` leen `clasif`, `rondas`, `label` y
  `trofeo` de la fase (`arFaseLabel`, `arFaseTrofeo`, `delFase` para "del
  Apertura" / "de la Copa de la Liga").
- **Descenso por promedios** en las tres eras viejas (`descPromedios`,
  `promediosTabla`, `promediosGuardar` → `G.promHist`, últimas 3 temporadas en
  Primera). Lo usan `arMovimientoCategorias` y `checkFired`, y el Calendario
  muestra la tabla de promedios. ⚠️ La franja roja por puesto se apaga.
- En el torneo largo la tabla da el título (`tablaDaTituloARG`).
- **Sin Copa Argentina antes de 2011** (`hayCopaArgentina`).

Medido con Boca: 2005 juega 45 partidos y sale campeón de los dos cortos;
2017, 27 fechas; 2022, Copa de la Liga + Liga, 60 partidos. ⚠️ Las copas
internacionales siguen con el formato de hoy salvo la Champions (Fase 73).

### Mercado interactivo y más gestión

- **La puja** (`negPujar`): cuando otro club oferta por tu objetivo aparece
  🔥 Pujar en 📋 Negociaciones (+6% sobre la oferta más alta). El rival tiene un
  techo oculto (`n.rivalTope`, sorteado una vez) y contesta en el acto: sube o
  se baja. Si al vencer el plazo tu oferta es la más alta, **no lo perdés**
  (antes era 55% de perderlo ofrecieras lo que ofrecieras).
- **🎯 Oportunidades de la semana** (`oportunidades`, arriba del Mercado): libre,
  contrato por vencer, el que quiere irse, ganga y joya. La ganga y la joya
  sólo de jugadores conocidos. ⚠️ **NO usa `jerarquiaBloquea`**: manda mensajes
  al celular; se usan `esClasico` y `jugadorTeAtiende`.
- **El Director Deportivo propone ventas** (`juntaVentas`, una por mes, Carpeta
  `k:'venta'`): el que pidió irse, el veterano caro que no rinde, el que sobra en
  su línea. Firmar lo pone en venta; rechazar lo marca (`_ventaNo`).
- **📣 Campaña de socios** (`campanaSocios`, en la tarjeta de socios): una por
  temporada, cuesta ~1,2M por cada 100.000 socios y suma 1-8% según el humor.

Retro-compatible sin migrar: `wageAmp`, `campana`, `promHist`, `arSnap` y
`arCampeones` faltan en un save viejo y eso es "no pasó todavía". Verificado
borrándolos del JSON.

`tests/fase80.js`, **36 checks**.

## Fase 81: los jugadores se querían ir todos

El presidente: *"los jugadores se quieren ir todos, jueguen o no"*. Medido con
Boca, tres temporadas simuladas: **0 → 3 → 13 de 29** pidiendo salir, 17 de
los casos por la relación con el DT y 3 por "se plantó". Tres causas:

1. **`weeklyPlayerDt` bajaba la relación con el DT igual para TODO el que no
   era titular** (−0,8 a −1,85 por semana) y **no se reseteaba nunca**. Un
   plantel de 30 tiene 19 que no juegan: a la segunda temporada todo el banco
   llegaba al corte de 12 y pedía irse.
2. **"Se planta" sorteaba 6% por semana a cualquier figura de 80+** con la
   ventana abierta, aunque estuviera feliz (Villa con moral 97 pidiendo irse).
3. **`wantsOut` no se retiraba nunca**, aunque después jugara todo.

Arreglado:

- **`rolEsperado(p,xi)`**: por el ranking de media dentro de SU línea (sanos),
  el jugador es `titular` (entre los N de esa línea en el once, o le
  prometiste titular/titular habitual al firmar), `recambio` (el que sigue) o
  `suplente`. Sólo el titular relegado se calienta como antes. El recambio
  bueno y joven (75+, ≤29) −0,6; el resto −0,25. **El suplente se acomoda
  alrededor de 50.** Entrar desde el banco (`p.apps` subió) suma +0,4.
- **`pdRelTemporada()`** en `nextSeason`: la relación va la mitad del camino
  hacia 60.
- **La figura se planta sólo con moral < 55** (el 6% sigue, pero hace falta
  estar mal).
- **Se arrepiente**: con moral ≥65 y relación ≥58 cuatro semanas seguidas
  (`p._woSem`), 35% por semana de retirar el pedido, con mensaje al celular.

Medido después, tres temporadas: **Boca 0, Lanús 1, Real Madrid 3** (Arda
Güler 92 en el banco y Cucurella, los dos casos lógicos; uno se arrepintió).
⚠️ Boca da 0 porque gana todo y el vestuario está contento; el que juega poco
y es bueno igual se queja por las otras vías (reclamo de minutos, promesas,
rechazar una oferta grande).

`tests/fase81.js`, **11 checks**.

## Fase 82: "gano todo" — tus partidos con la misma vara que los de la IA

Medido con puntos ESPERADOS (sin el ruido del Poisson) contra lo que sacaría un
club de la IA con tu mismo plantel ante el mismo rival (la fórmula de
`arSimPair`): Boca sacaba **2,47 puntos por partido** donde la IA saca 1,93
(xG 2,47 a favor y 0,39 en contra: 10 goles recibidos en 30 fechas), y San
Martín (SJ) 0,40 donde la IA sacaría 0,57. O sea: tus partidos eran más
extremos que los de la IA **para los dos lados**. Tres causas:

1. **Dos varas distintas**: tu lado era la media del ONCE (`avgR`) y el rival
   `clubPower`, la media de sus 15 mejores. Al grande le regalaba ~3 puntos.
2. **La diferencia de plantel entraba dos veces** (`myS−oppS` y `_gapCal`).
3. **`tacMod` estaba siempre en el techo** (+0,045 en Boca, Lanús y San
   Martín): un bonus permanente.
4. Y destapada al medir: **`avgR` trae la RACHA adentro** (`ratNow`), así que
   el que gana sube y gana más (City +1,6 puntos sobre sus 11 mejores, San
   Martín −2,1). La IA no tiene racha.

`xgDeS` ahora es **la cuenta de `arSimPair`** (+2 de localía, techo ±8,
2,6/2,5) con tu fuerza en la escala de la IA: `myRatEq` (en `matchStrengths`)
= media de tus 15 mejores + (once de hoy − tus 11 mejores) + la mitad de la
racha, multiplicado por la **raíz** de `modF` (física, puesto, química,
capitán, clima, relación, moral y DT contra uno de 70, todo junto). El planteo
suma `(tacMod − TAC_CENTRO)·TAC_PUNTOS` y la dificultad `diffMod·DIF_PUNTOS`
(±3,2 puntos, más los ±7 del rival que ya había). Una `G._S` vieja sin
`myRatEq` sigue con la cuenta de antes.

⚠️ **`modF` va a media potencia a propósito**: entero, la moral del que gana lo
hacía más fuerte (el grande +0,17 puntos esperados sobre la IA, el mediano
−0,24). Con la raíz queda Boca **2,12 contra 2,13** de la IA y San Martín 0,52
contra 0,67: el chico sigue un poco abajo porque perdiendo se le cae la moral
y el DT se devalúa (71 → 61 medido), que es gestión de verdad.

⚠️ **Sólo la simulación de texto.** Las jugadas clave (`pWin`) y el 11v11 no
usan `xgDeS`.

- La pantalla de inicio marcaba **FÁCIL** aunque sin tocar nada arrancabas en
  NORMAL: ahora marca NORMAL.
- La dificultad se cambia en la partida (`setDiffPartida`, tarjeta en
  Presidente → `difHTML`).

`tests/fase82.js`, **11 checks**: la cuenta da EXACTO lo de la IA con gestión
neutra (local y visitante), el techo, el planteo, una S vieja, una temporada
de Boca y una de San Martín contra la vara de la IA, y fácil > normal >
difícil.

## Fase 83: modo DT, socios de verdad, campaña, retirados, eventos de leyendas

### Los socios se hacen con historia, no con hormigón

El objetivo de `updateFans` era `cap×(0,9+rep×3,6)×humor`: **ampliar la cancha
multiplicaba la masa societaria**. Medido: Boca con las cuatro tribunas pasaba
de 190 mil a **670 mil en cuatro años**, y un estadio grande llegaba al millón.

Ahora sale de `sociosObjetivo()`, anclado en `G._socAncla` (la masa con la que
arrancó la carrera, `sociosBase()` en `initGame`) y `G._repAncla`:

| factor | rango |
|---|---|
| reputación ganada desde que llegaste | ±0,9% por punto (0,70-1,35) |
| humor | 0,85 en rebeldía · 1,00 normal · 1,12 eufórica |
| títulos | +2% cada uno, hasta +25% |
| cancha | raíz quinta: duplicarla da +15% |
| tope | **1,8×** el ancla |

Y se acerca de a `SOC_PASO`=2% por partido (era 8%). Los empujones de
`SOC_EVENTOS` bajaron: título 15% → **4%**, figura 5% → **2%**. Medido en cinco
temporadas: Boca con las cuatro tribunas **190 → 308 mil** (antes 670), Real
Madrid 319 → 360-440 mil, Lanús 132 → 153 mil.

⚠️ **Un save viejo no trae el ancla** y sus socios pueden venir inflados: se
reconstruye con la cancha ORIGINAL (`_capOriginal()` resta las ampliaciones
construidas) y la `initRep` del club, nunca con `G.socios`.

⚠️ La elección usaba `sociosBase()` como vara del crecimiento (`crec` en
`votoEstimado`); ahora usa `sociosAncla()`, si no todo club que crece en
reputación "perdía socios" para el votante.

### Modo DT / modo presidente

En la pantalla de inicio se elige el rol (`setModo`, `_modoSel`, recordado en
`localStorage` `dt_modo`; `G.modo` es `'dt'` o `'pres'` y **un save viejo sin el
campo es presidente**).

- **Modo presidente**: el de siempre. Nuevo: **imponerle un jugador al DT**
  (`dtReaccionFichaje`, en `firmasTick`). Si el refuerzo es de un puesto que él
  quería o mejora la línea en 3+, lo recibe bien (+2); si no, `dtRel` −5,
  autoridad +2, `p._impuesto` y un mensaje "no lo pedí".
- **Modo DT**: `modoDTArmar()` te pone de técnico (`G.dt` con `customProf`, así
  que `dtIsMine()` da true y manejás once, táctica y entrenamiento, con la idea
  de juego del DT que estaba) y crea `G.presIA` (nombre del pool real de la
  liga y un perfil de `PRES_PERFILES`: ambicioso, austero, populista,
  equilibrado — cuánto gasta, cuánto pide para vender, cuánto te dice que sí).

⚠️ **Los bloqueos están en UN solo lugar**: `MODO_SOLO_PRES` + `modoInstalar()`
envuelven ~35 funciones (compra, venta, renovación, plata, contratar DT). Siendo
DT, tocar "fichar" abre `pedidoModal`. El presidente de la IA usa las originales
(`_MODO_ORIG`) para no rebotar contra su propio portero. Además se envuelven
`genDtRequest`, `weeklyJunta`, `juntaRenovFin` (en modo DT no hacen nada),
`weeklyDilema`/`clasicoPrevia` (los dilemas del club los resuelve él:
`presDecideDilemas`; la indisciplina y las lesiones quedan para vos),
`expireContracts` (antes, `presRenovar(true)`), `correrEleccion`
(`presEleccion`: si la pierde llega otro presidente) y `weeklyAprobacion`
(siendo DT no te destituye la asamblea: la bronca baja la relación).

`weeklyPresIA()` (bloque semanal): contesta los pedidos (`G.pedidosDT`, planos:
jugador · puesto · vender · renovar · proteger) a la semana o dos, decide las
ofertas por tus jugadores (`presOfertasTick`: pide `val×venta`, +25% por
titular, +40% por top 3, dos titulares por temporada como mucho, y el
"protegido" sólo sale con 2,2× — ahí la última palabra es suya), firma sponsors,
renueva cada mes desde la semana 18 al que juega o vale, y a veces **te trae un
jugador que no pediste** (`presImponeTick`). La relación (`presRel`) sube y baja
**contra lo esperado** (`puntosEsperados` del partido, como la valoración del
DT): con −1,6 fijo por derrota, el DT de Lanús llegaba a 15 en una temporada.
En **12 te echa** (`destituir('presDT')`). Medido: Lanús 47 partidos, relación 58.

⚠️ `topeBloquea` hace `flash`: el presidente pregunta con `_topeOk(w)`, que lee
`topeDetalle()` en silencio.

### Elecciones con campaña y promesas

En el año de la elección, desde la semana `CAMP_DESDE`=20, la pestaña
Presidente abre la campaña (`campanaHTML`): hasta 3 promesas de `PROMESAS`
(título +5, ampliar el estadio +4, una figura 82+ +4, 3 pibes de la cantera +3,
entradas populares +3, sin deuda +3, no vender al capitán +2), dos actos
(plata por +2) y un debate (±4 según autoridad y humor). Todo suma en
`votoEstimado` vía `campanaVotos()`. Al ganar, `promesasAsumir()` las pasa a
`G.promesas` (planas, con la foto de partida en `base`). `promesasTick`
(semanal) cumple o rompe las que se deciden en el acto; `promesasVencer` (en
`nextSeason`, antes de la elección) juzga las que vencen. Cumplida: humor +4.
Rota: humor −8, CD −4 y **−4 votos en la elección siguiente**
(`promesasRotasVoto`).

### El que se retira elige

`retiroCamino(p,t)` (determinista por nombre): técnico (al pool, como antes),
**representante** (`G.agentes`: a sus clientes —~22% del mercado por hash,
`agenteDe(p)`— les cobra 5 puntos menos de comisión y a veces te acerca uno),
**staff de la presidencia** (`G.staffPres`: ojeador que revela jugadores,
coordinador de inferiores con +3 de techo en `youthPotTecho`, embajador con
sponsors ×1,04, entrenador de arqueros) o su casa. La leyenda sigue yendo a la
Junta. Tarjeta en Presidente (`staffPresHTML`).

### Más técnicos, y una media que dice algo

`dtDesdeBase` daba `64 + fuerza de liga + hash`: un 65-80 sin relación con el
club. Ahora `dtRatDerivado` sale de `nivelClub` (70 + (nivel−63)×0,6 ± 4): el
DT del PSG ronda 88, el de un club chico 64-73. Los curados no se tocan.
`dtPoolMejorar()` (una vez por partida, `G._dtPoolV`) re-valora y completa
hasta **140 libres** (antes 87) con técnicos recién recibidos de cada liga;
`dtPoolTemporada()` suma 4-8 por temporada.

⚠️ El DT inicial de tu club sale de `dtDeClub` DENTRO del literal de `G`, cuando
`clubRank()` todavía está vacío: ése conserva la media vieja (por hash).

### Negociaciones con contexto

`negFactores(p)` reemplaza la lista de 9 clubes a mano (con 'Man. City', que
nunca matcheaba) y se **muestra** en la ficha ("📋 Lo que pesa"): club grande
+15% / chico −7%, top 3 de su plantel +20%, fuera de los 18 −15%, contrato ≤12
meses −18%, pibe con proyección +15%, veterano −10%, cierre de ventana +10%, le
sobran en el puesto −7%. El ruido de `_negDemand` ahora es un hash de jugador y
semana: abrir y cerrar no cambia el precio.

- **Paciencia**: una oferta de menos del 60% ofende y el club corta 3 semanas
  (`negCortar`, `G._negCortes`, semana absoluta por club); rechazar en la última
  ronda, 2.
- **El jugador** (`negWageFactores`, dentro de `_negWageExpect`): dejar su país
  +8%, venir a ser suplente +10%, venir de titular −5%.
- **Préstamos** (`loanRefusal`): si en tu club no va a jugar, +18% de rechazo.
- **Ofertas que te llegan** (`o._techo`): si el jugador pidió irse, el comprador
  estira menos; si se cierra la ventana o viene jugando bárbaro, más.

### Eventos especiales: ligas de leyendas

En el paso 1 del wizard (`eventosHTML`, si hay temporadas en la carpeta):
**los mejores Bocas**, **los mejores Rivers** y **leyendas argentinas** (el
mejor año de cada club). `eventoArmar` carga los años de a uno, mide cada
plantel por la media de los 15 mejores valores **en plata de hoy**
(`_evFilaHoy`: `valDeFila` con `_DB_SEASON` del año × `getYearInflation`) y arma
una **base sintética** con la liga `'Leyendas'` y los clubes renombrados
("Boca Juniors 2000"). Todo el juego sale de `PLAYERS_DB`, así que la liga
aparece sola; corre con año 2026 (factor 1).

- ⚠️ **Se guarda en `localStorage` aparte** (`dt_evento_db`): `loadGame` es
  síncrono y no puede bajar 26 temporadas. `G.dbSeason='LEY'` es la marca y
  `aplicarTemporada('LEY')` / `temporadaCargada('LEY')` la leen de ahí. Un
  export de esa partida a otro aparato no lleva la base del evento.
- ⚠️ **`_slugTeam` corta a 14 letras**: "bocajuniors200" juntaba 2000-2009 en un
  solo id y el wizard mostraba 3 clubes de 20. En el evento el id es el slug
  entero.
- ⚠️ **El mercado filtraba por NOMBRE** a los de tu plantel: con Riquelme en
  Boca 2000 y 2001, elegir uno vaciaba al otro. En el evento se filtra por club.
- `_leyBase(nombre)` saca el año: estadio (`stadiumDe`), colores
  (`clubColors`) y camiseta (`_kitBase`) son los del club de verdad.
- Medido: los mejores Bocas salen 2006, 2000, 2007, 2003… (los años 2003-2008
  pesan más por la inflación de la tabla); leyendas argentinas, River 2000,
  Independiente 2007, San Lorenzo 2007. Temporada entera de 38 fechas, guardar
  y cargar.

### Las copas pagan, los sponsors viven y el presidente tiene más herramientas

- **Premios** (`copaPremio` en `applyMatchResult`, `premiosTitulos` como
  vigía sobre `G.trophies`): Champions 1,5M por triunfo y 12M el título;
  Libertadores 0,5 / 10; Sudamericana 0,2 / 4; Europa League 0,6 / 5; copa
  nacional 0,1 por ronda ganada y 1,2 el título; Mundial de Clubes 8. Antes
  jugar una copa no daba un peso. Rubro `premios`.
- **Sponsors** (`weeklySponsorsVida`): 4 semanas antes de vencer la marca
  propone renovar (semanal ajustado por reputación y `sponsorMood`; firmar
  reemplaza el contrato); con la gente en rebeldía, 3% semanal de que una use
  la cláusula de salida; y el contrato de campeón paga 30% por terminar entre
  los 4 (`sponsorsBonoTop4`).
- **Herramientas** (`accionesPresHTML`): prima por el próximo partido (moral
  ya, se paga si ganan), escuelas en el exterior (hasta 3: rep +1 y una cuota
  semanal) y plan de seguridad por temporada (corta el arreglo con la barra,
  incidentes del clásico ×0,4, autoridad +4).

⚠️ **El código que se dibuja al ABRIR la página corre antes de que el parseo
llegue al final del script.** El `PAGE INIT` (`tsIr(1)`) llama a `tsRender`, y
`eventosHTML` leía variables declaradas con `let` más abajo: zona muerta, el
`try` se lo comía en silencio y **la pantalla de inicio quedaba en blanco**. Lo
agarró `fase79` (faltaba la tipografía Chakra Petch porque no se dibujaba nada
que la usara). Por eso esas variables son `var`, `eventosHTML` sale vacío sin
la tabla, y el bloque del evento redibuja el paso 1 al terminar de declararse.
Si agregás algo que dibuje el inicio, ojo con esto.

`tests/fase83.js`, **60 checks**.

## Fase 84: modo DT completo, retiros reales, 15 eventos, la economía de los grandes

### Modo DT: la pantalla dice de quién es cada cosa, y hay carrera

- `openDtTalk` (la charla presidente → DT) entró en `MODO_SOLO_PRES`: siendo
  DT, el que pide es vos.
- `modoUI()` (envuelve `updateUI`) pone `body.modo-dt` y un cartel en
  Patrocinadores y Estadio; el CSS apaga los botones del presidente ahí, en el
  banco y en las herramientas. Se ven, no se tocan.
- **Carrera** (`dtCarreraOfertas`, `dtCarreraHTML`): si te va bien (relación
  con el presidente ≥58 o un título) te buscan clubes de tu nivel −2 a +4
  (+6 con título); si te echan (`destituir` envuelto), llegan 3 ofertas de
  clubes de tu nivel −12 a −1, y el cartel de destitución las muestra.
  `acceptCareerOffer` busca el club por nombre Y liga (arma los `TEAMS` de
  esa liga si hace falta) y **te lleva con tu técnico**: nombre, media y
  atributos (`_dtAnt`).

### Los veteranos se retiran (y el mercado también envejece)

`seRetira` (41 años, o 35+ con media <60) casi no disparaba: medido, 3
retiros en 6 temporadas y **ninguno en el mercado**. `retiroAzar(p)` suma un
dado por edad (`RETIRO_PROB`: 6% a los 34, 32% a los 36, 75% a los 39, 88% a
los 40), menor para la figura (×0,45 con 82+) y para el que jugó 20+ partidos
(`p._appsUlt`, que se guarda antes de resetear `apps` en `nextSeason`). Corre
en el plantel y en el mercado; los del mercado de 74+ salen en las noticias
(`retiroMercadoNoticias`, los 3 mejores) y el 40% entra al pool de técnicos.
Medido con Boca: 5 retiros en 3 temporadas y el pool de DTs crece ~20 por año.

### 15 eventos, y uno armado a mano

`EVENTOS` son DATOS (`clubs`, `ligas`, `porClub`, `desde`/`hasta`, `hoy`) y
`eventoArmar` es un solo motor para los quince: los mejores Bocas, Rivers,
Madrid · leyendas argentinas · los cinco grandes · Superclásico eterno (10 y
10) · El Clásico eterno · Europa · Premier · Calcio · Libertadores ·
Brasileirão · Mundial de clubes · la década del 2000 · la del 2010.

- Mientras recorre los años se queda **sólo con los `porClub` mejores de cada
  club** y suelta el año (`_evSoltar`): no se retienen las 550.000 filas.
- ⚠️ **Agrupa por LIGA + nombre** (`_evClubes`): hay homónimos entre países
  (Arsenal, tres 'Nacional'). Y para "uno por club" usa `_evClave`, que saca
  `Fc`/`Cf`/`Ac`: el histórico trae `Arsenal Fc` donde hoy dice `Arsenal`, y
  sin eso el Arsenal entraba dos veces.
- `eventoConstruir(lista,nombre,tipo)` es la cocina común: recorta cada
  plantel a los 40 de más valor (~60-80 KB en `localStorage`) y guarda
  `{nombre, n, nat}`; `_evMeta` pone `LIGA_TAM`, `LIGA_NOMBRE` y `LIGA_NAT` del
  evento desde ahí (también al recargar).
- **Armado a mano** (`_evMan`, fuera de `G`): año → liga → club, de 10 a 24
  equipos, mezclando años y países, con nombre propio. `evManArmar` carga los
  años que hagan falta y llama a `eventoConstruir`.
- ⚠️ **Salir del evento**: después de armar uno, la base cargada es la de las
  leyendas y el inicio ofrecía sólo 'Leyendas' hasta recargar.
  `_salirDelEvento` (en `setLigaSel`, `tsIr(1)` y `startGame`) vuelve a la de
  hoy.
- ⚠️ Pesa: el primer evento baja todas las temporadas de la carpeta (51 MB);
  en el celular tarda. El armado a mano baja sólo los años que elegís.

### La economía de los grandes: tres fugas, ninguna era la obvia

Medido con Real Madrid, firmando todo lo que llega: **374 → 2.497M en cuatro
temporadas**. Las causas, de mayor a menor:

1. **La "oferta irrechazable" del dilema pagaba 2,1× el valor sin techo**:
   433M por Bellingham, el doble del récord mundial. `OFERTAZA_TOPE=240`
   (arriba paga 1,25×).
2. **Renovar un sponsor componía el contrato.** `weeklySponsorsVida`
   multiplicaba `s.income` por un `f` que, como `spnFirmar` no guardaba
   `_rep0`, se calculaba contra el `reqRep` de la marca y daba siempre el tope
   ×1,35. Sponsors de Boca: 60 → 208 → 379M por temporada. Ahora la
   renovación sale del **catálogo** con el margen de una oferta nueva
   (`SPN_RENOV_TOPE`) y el contrato guarda `_rep0`.
3. **El bono por victoria era 3,5 semanas de contrato**: con 45 victorias,
   ~160 semanas extra. `SPN_WIN_BONUS=0.5`, aplicado al LEER
   (`spnWinBonus`), así un contrato viejo cobra igual que uno nuevo.
4. **En un grande el mismo jugador cobra más**: `granClubPrima(wages)` paga
   una prima sobre la masa salarial arriba de rep 78 (`GRAN_K=3,0` a rep 92,
   1,5 a rep 85, **0 en Boca y para abajo**).

Medido después, Real Madrid: **374 → 440M en cuatro temporadas**, ganando dos
Champions, con 205-250M de sueldos. ⚠️ Boca ganándolo todo sigue en +35 a
+65M por temporada (llega a rep 84-88 y empieza a pagar la prima); no se
recalibró el club chico ni el mediano.

### La Supercopa

`armarSupercopa()` (en `nextSeason`, junto a la Recopa): si la temporada
pasada saliste campeón de liga o de la copa nacional (`supercopaTitulos`), se
juega a partido único y neutral contra uno de los 3 más fuertes de tu liga.
Nombre real por liga (`SUPERCOPA`: Supercopa Argentina, Supercopa de España,
Community Shield, Supercoppa, DFL-Supercup, Trophée des Champions…). Se
resuelve en `resolveCopaCorta` (`esSuper`), va a la vitrina y paga 1M
(`PREMIO_TROFEO`). No hay en la Primera Nacional ni en un evento.

### La roja cambia el partido (simulación de texto)

La expulsión salía en `cards()` DESPUÉS del resultado: suspendía, pero no
tocaba el marcador. Ahora `simRojas(m)` la sortea ANTES, con minuto y la misma
frecuencia (1,2% por jugador × lo picante del DT y del partido; medido 11,6%
mía, 13,3% del rival), y `rojaMult` hace que el que se queda con diez genere
un **30% menos** y reciba un **35% más** el resto del partido (proporcional a
lo que queda de cada tiempo). `G._rojaSim` le dice a `cards()` que la tarjeta
ya está: elige a quién (peso 1,6 a defensores) y no tira el dado. Desde las
jugadas clave o el 11v11 sigue el dado de siempre. El resumen y la crónica
cuentan el minuto (`G._tiempos.rojaMia` / `rojaRival`).

### ⚠️ Dos cachés que sobrevivían de una partida a otra

`_ligaMap()` y `clubRank()` cachean por TEMPORADA y se arman con `G.market`:
arrancar otra partida del mismo año (o salir de un evento) reusaba el mapa
club → liga de la anterior. Lo destapó la Supercopa (no encontraba rivales).
`initGame` los limpia y `aplicarTemporada` limpia `_aiLigaMap`.

`tests/fase84.js`, **42 checks**. ⚠️ El check de la frecuencia de rojas
usa un partido común (`simRojas(null)`): tomaba el próximo del calendario y,
cuando era un clásico, la frecuencia sube a propósito a ~18% y se salía del
rango (1 rojo cada ~8 corridas).

## Fase 85: el canterano nace local y sube local

⚠️ **El pedido venía numerado "Fase 58" y ese número ya estaba usado**
(los checks de la regresión). Va como 85.

⚠️ **La mitad del pedido ya estaba hecha desde la Fase 59**: `weeklyYouth`
no tenía arreglos `fn`/`ln` escritos a mano: los nombres ya salían de
`_youthNames(ligaMia())`, que arma el pool con los jugadores de `PLAYERS_DB`
cuya nacionalidad está en `natsLocales()`. No hubo nada que reemplazar.

Lo que sí faltaba era la **nacionalidad**. El juvenil de la cantera no tenía
`nat` y `promOne` le asignaba `natLocalPrincipal()` recién al subirlo al
plantel: en la práctica salía local, pero el dato vivía en un solo lugar del
camino y la cantera no sabía de dónde era su propio pibe.

- **El juvenil nace con `nat`** en los TRES lugares donde se crea: la camada
  de `weeklyYouth` (`(natsLocales()||['ARG'])[0]`), la academia inicial de
  `buildYouth` (con `natsLocales(_ligaActual())`, porque corre DENTRO del
  literal de `G` y `ligaMia()` todavía daría 'Liga ARG') y el reemplazo que
  deja `promOne`. La camada anual (`generateYouthIntake`) ya la tenía.
- **`promOne` sube con `yp.nat`**, con una guarda: si esa nacionalidad NO es
  local en la liga que dirigís hoy, sube con la local. Cubre dos casos
  reales: la academia que viajó con vos a otra liga (`acceptCareerOffer`
  conserva `G` en una de sus ramas) y el save viejo, cuyos juveniles no traen
  `nat`. Un canterano nunca ocupa cupo de extranjero en su propio club.
- No existe ningún generador de juveniles extranjeros (la mejora `yi`,
  "Scouting internacional", es sólo texto), así que la guarda no le pisa la
  nacionalidad a ninguna "perla de afuera".

Retro-compatible sin migrar: el juvenil sin `nat` de un save viejo sube local,
que es exactamente lo que hacía antes.

`tests/fase85.js`, **40 checks**, en Real Madrid, Man City, Porto y Boca:
academia inicial local, camada con nombres sacados de jugadores locales de la
base y `nat` explícita, sube con la nat de la cantera y el cupo no se mueve,
el reemplazo también es local, las dos guardas (un `BRA` en España y un
juvenil sin `nat`) y que la nacionalidad sobreviva al guardado.

🔶 **`fase80` es FLAKY y viene de antes**: da un rojo distinto cada tanto
("todo junto juega los 4 de una", "2005: salen los dos campeones").
Verificado sobre la versión ANTERIOR a esta fase con `git stash`: 1 rojo en 3
corridas, igual que con la nueva. Si lo ves rojo, corré de nuevo antes de
creerle.

## Fase 86: los filtros del Mercado salen del mercado de ESTA partida

El pedido: "los `<select>` del mercado (`mkLg`, `mkNat`, `mkTeam`) no muestran
todas las opciones porque no se inicializan bien al abrir la pestaña".

⚠️ **Medido, el primer armado andaba**: en la primera partida de la sesión, al
abrir el Mercado salían las 25 ligas y los 613 clubes. El bug era que **no se
volvían a armar nunca**: `renderMktSafe` los llenaba sólo si el `<select>` de
ligas estaba vacío. Medido:

| escenario | antes |
|---|---|
| Real Madrid 2015 arrancado después de una partida de 2026 | **4 ligas que ese año no existen** (Bolivia, Ecuador, Venezuela, Paraguay) y **254 clubes fantasma** |
| segunda partida en la misma sesión | clubes de la partida anterior |
| pases de la IA, libres del cierre de temporada | la lista de equipos no se enteraba |
| naciones | **40 de 145** (40 de 165 en 2015) |

- **`mktFiltrosFirma()`** dice qué mercado es éste: una marca de la partida
  (`G._mkTok`, **no enumerable**, así no viaja al save y cada
  `loadGame`/`initGame` trae una nueva), `_DB_SEASON`, la temporada, la semana
  y el largo de `G.market`. `mktFiltrosAsegurar()` rearma si cambió. Lo llaman
  **`gTab('mkt')`** (aunque la pestaña esté limpia) y `renderMktSafe`.
- Rearmar cuesta ~10 ms y pasa una vez por semana como mucho. `_fillSel` ya
  conservaba la opción elegida si sigue existiendo.
- **Naciones: van todas**, ordenadas por cantidad.
- **`mktLeagues()` ya devolvía la etiqueta exacta** (`'Premier'`, `'España'`):
  no había bug de mayúsculas, y el test lo blinda (ninguna etiqueta difiere de
  otra sólo en el caso, todas existen tal cual en `G.market`). Lo que cambió es
  el TEXTO de la opción (`mktLigaTxt`: bandera + `LIGA_NOMBRE`, "🆓 Libres"
  para `lg:'Libre'`). ⚠️ El VALOR sigue siendo la etiqueta: `renderMkt`
  compara con `===`.
- ⚠️ La Premier del filtro tiene **43 clubes**: la base trae la Championship
  bajo la misma etiqueta (las segundas divisiones son clubes de mercado).

`tests/fase86.js`, **24 checks**.

## Fase 87: camarillas del vestuario

El plantel se parte en **cuatro grupos excluyentes**, derivados al vuelo
(`camarillas()` / `camarillaDe(p)` / `camarillaInfo(k)`): **no hay un campo
nuevo en el jugador**. Cada uno cae en el PRIMERO que le corresponde:

| grupo | quién |
|---|---|
| 🎖️ Referentes | 30+, el capitán (`G.roles.captain`) o una leyenda (`G.legends`) |
| 🌱 Los Pibes | ≤22 **y** (de la cantera, o con más de 2 temporadas en el club) |
| 🌎 Extranjeros | `pIsForeign(p)` |
| 👥 El resto | los demás |

- ⚠️ **Extranjeros usa la regla del CUPO** (lo pidió el presidente): en
  España/Italia/Francia es extracomunitario, así que un francés en el Real
  Madrid cae en el Resto. El grupo social viejo ("Los de afuera") miraba la
  nacionalidad local pura; ése se fue.
- ⚠️ **Los Pibes arranca VACÍO en casi todos los clubes**: el plantel inicial
  no trae canteranos marcados y `antiguedadInicial` le da 1-2 temporadas a un
  sub-22. Se llena subiendo pibes. Medido al arranque: Boca 0, Real Madrid 0,
  San Martín 0, Man City 3. La tarjeta vacía lo explica.
- `p.canterano` **ya existía** (lo ponía `intakeFirmar`); ahora también lo pone
  `promOne`. Es el mismo campo, en los pocos que suben.
- `vestGrupos()` devuelve ahora las camarillas (menos el Resto, que no tiene
  cabecilla), así que el contagio semanal de `weeklyVestuario` corre sobre
  ellas. Se fueron "Los de la casa" y "Los que no juegan".

### Lo que mueve la moral de un grupo

| hecho | efecto | dónde |
|---|---|---|
| multar / vender a un Referente | Referentes −20, Pibes −10 | `camarillaCastigo` |
| promover, firmar en las pruebas o hacer debutar a un canterano | Pibes +15 | `camarillaCantera` |
| ☕ café con los líderes de un grupo con moral <40 | ese grupo +15 | `camCafe` |

- ⚠️ **La bronca solidaria tiene PISO en 50** (`CAM_PISO`): sobre un grupo
  sano el −20 pega entero (70 → 50), pero un segundo castigo no se apila
  abajo. Sin piso se armaba un círculo vicioso, medido: la indisciplina
  mensual elige ×2,2 a los de moral <50, así que el próximo multado era casi
  siempre otro Referente, caía abajo de 32 con su propio −20 y el "se plantó"
  (moral <32) lo hacía pedir salir. `fase81` dio **8 · 10 · 15 de 26** pidiendo
  irse sin piso, y **5 de 8 corridas en rojo** con piso 35.
- El castigo se engancha en las **cuatro multas** (indisciplina mensual, la
  misma reconstruida en `dilemaFx` al recargar, el boliche y la fiesta) y en
  `sacarDelPlantel` con `tipo==='sale'` y plata — una rescisión no cuenta.
  ⚠️ Va **antes** de sacar al jugador: la camarilla se mide con él adentro.
- ⚠️ **Se cobra UNA vez por hecho**: la fiesta multa a 3-4 de una y eso son −20,
  no −60. El castigado no se cobra su propio −20 de grupo (ya tiene el de la
  multa).
- **El debut** es el primer partido oficial de la CARRERA (`careerTotals(p).apps
  === 1`): `p.apps` vuelve a 0 cada temporada y si no "debutaría" todos los años.
- **El café**: uno por semana en total (`G._cafeSem`, una primitiva; un save
  viejo sin el campo = libre).

⚠️ **`fase81` era flaky por OTRA cosa, y se aisló.** Contestando "sí" a todos
los dilemas la caja cae a rojo y el **embargo** (moral de todos a 0) saca al
plantel entero: la versión ANTERIOR a esta fase falla **2 de 8** corridas así
(19 y 5 pidiendo irse, con 8 y 1 embargos). Ese check mide la regla de la
Fase 81, no la economía, así que ahora no deja la caja en rojo. Con eso:
**8 de 9 en verde** (una justo en el tope, 4) y **1 en 5 de 26**. 🔶 Ese rojo
SÍ es de esta fase y no se escondió subiendo el tope: el arnés multa en TODAS
las indisciplinas (~16 en dos temporadas) y castigar a los Referentes todo el
tiempo tiene precio — el multado parte de 50 y no de ~80, así que su propio
−20 lo deja abajo de 32. Queda un resto de espiral porque la multa además le
resta −1 al azar al 50% del plantel, y 49 ya entra en el ×2,2 de la
indisciplina. Si hay que aflojarlo, el lugar es `CAM_CASTIGO_REF`.

Medido en dos temporadas simuladas (multando siempre): castigos a Referentes
**Boca 6, Real Madrid 2, Man City 2, San Martín 0**, y la moral media de los
Referentes toca piso entre **46 y 58** antes de recuperarse. Pega pero no hunde.

### UI

`#vestBox` (pestaña Plantel, `rVestuario`) pasó a **🧑‍🤝‍🧑 Camarillas del
vestuario**: el clima de siempre arriba y una grilla 2×2 (`.camgrid`, una
columna en el celular) con cada grupo en un `.mpanel` — vidrio en la `.card`,
**sin blur en las cuatro de adentro**. Cada una: cuántos son, los 2 líderes
(media + 2×temporadas, el capitán desempata), la moral promedio con 🟢 Feliz
(≥65) / 🟡 Neutral / 🔴 Enojado (<40) y el borde del color del estado.

`tests/fase87.js`, **41 checks**.

## Fase 88: la base de jugadores entra y sale en JSON

Es la Fase 1 del plan de Google Play que trajo el presidente (el PDF "Plan
Estratégico y Técnico"): que la base se pueda sacar a un archivo y entrar desde
un archivo o una URL, para que se armen y compartan bases. Botón **🗃️ Base de
jugadores** en la pantalla de inicio, con su propio overlay (`#baseOv`,
z-index 10000: `#modOv` está en 200 y la pantalla de inicio en 9999, así que
el modal del juego quedaba tapado).

Formato (`BASE_FMT`, ejemplo en `parches/ejemplo-parche.json`):

```
{ formato:'dt-base', version:1, nombre, modo:'reemplazar'|'parche',
  jugadores:[ las 17 columnas de players-db.js ], dts:[ [nombre,edad,nac,club,liga] ],
  bajas:[ [nombre,club] ] }          // bajas sólo en un parche
```

Un array pelado (lo que trae `players-db.js`) se lee como base completa.

- **Validación por fila** (`baseValidarFila`): puesto de `BASE_POS`, edad 14-50,
  valor 0-300M (arriba es el bug ×1000 de la Fase 69), club y liga. Lo que no
  entra se cuenta y se muestra por motivo. Una fila corta se completa a 17.
  ⚠️ El pie es `ambi` en la base de hoy y `amb` en las históricas: valen los
  dos. Con sólo `amb`, 439 jugadores volvían diestros.
- ⚠️ **Los textos terminan en `innerHTML`**: se les sacan los menor/mayor, las comillas dobles,
  el acento grave, la barra invertida y los caracteres de control (`_baseTxt`). El apóstrofo se queda (157 en la base).
- **Parche** (`baseAplicar`, pura): primero las bajas; después, mismo nombre +
  club = cambio; mismo nombre + nacionalidad con edad ±1 y uno solo = cambio
  de club (no se duplica); si no, alta. Los DTs se pisan por nombre.
- **Vista previa obligatoria** (`basePrevia`): altas, cambios, cambios de club,
  bajas, descartadas y ligas jugables después. Sin ninguna liga jugable (las
  reglas de `ligasJugables`) no se ofrece aplicar.
- ⚠️ **NO renombra clubes.** El nombre del club es la clave de ~40 tablas
  escritas a mano (estadios, clásicos, camisetas, `AR_CLUBS`, bombos, TEAMS
  curados, `replace` de abreviaturas): un parche que cambiara "Boca Juniors"
  dejaría todo eso colgado sin avisar. Un club NUEVO sí entra y se arma solo.
  Para la idea del PDF de una base con nombres ficticios hay que reescribir
  esas tablas, no la base.
- ⚠️ **Va a IndexedDB, no a localStorage**: la partida ya ocupa ~3 MB ahí y la
  base son 1,6 MB más, contra un límite de 5. En localStorage queda sólo una
  ficha (`BASE_META`) para que el arranque sepa, **síncrono**, que tiene que
  esperar: tapa la pantalla (`#baseCarga`) hasta que la base entra. Sin ficha
  no hay nada asíncrono y el juego arranca como siempre. Una ficha sin base en
  IndexedDB se limpia sola.
- **Se guardan los ARCHIVOS, no la base resultante**, y `baseInstalar` los
  aplica en orden sobre la original al arrancar. Una actualización del juego
  más un parche viejo dan la base nueva parchada; una base completa descarta
  los anteriores; ↩️ "volver a la original" es borrar la lista. Importar
  recarga la página: es el mismo camino que el arranque.
- ⚠️ **La base se cambia en el MISMO array** (`D.length=0` + push): así
  `_PDB_ACTUAL` sigue siendo la base de hoy y `esHistorica()` no se rompe.
- Los cachés derivados de la base salieron de `aplicarTemporada` a
  **`basePurgar()`**, que usan los dos. Si agregás un caché, va ahí.
- **La URL es lo único del juego que sale a la red**, sólo cuando la tocás, y
  sólo `http(s)`. Desde `file://` anda si el sitio manda CORS (GitHub raw sí);
  si no, el mensaje manda a bajar el archivo.
- Exporta la base de hoy (no las históricas) con los DTs: 1,6 MB. Ida y vuelta
  da la misma base fila por fila.
- La partida guardada no se toca: una hecha con la base importada carga igual
  después de volver a la original (el club pierde lo que no exista, como los
  renombres de la Fase de septiembre).

### Lo del PDF que no se hizo, y por qué

- **Anuncios, compra in-app, Firebase y sincronización**: chocan con dos cosas
  que este archivo dice desde el principio — es un proyecto personal, no
  comercial, y el juego **no pide nada por red** (Fase 79). Además necesitan
  cuentas de AdMob, Firebase y Play Console que se crean afuera.
- **Capacitor, Android Studio y el `.aab`**: el contenedor no tiene el SDK de
  Android ni salida a esos servicios. El juego ya se instala como app desde el
  sitio (manifest + service worker, Fase 79).
- **Orientación "portrait"**: el PDF también pide la cancha horizontal; el
  11v11 y las jugadas clave usan el ancho. Es una decisión, no un parámetro.
- **Nombres ficticios** (La Ribera, Núñez…) y "nombres fonéticamente
  modificados": ver arriba, son las ~40 tablas. Y los datos reales vienen de
  Transfermarkt vía el extractor.

`tests/fase88.js`, **36 checks**.

🔶 **`fase82` dio un rojo en la regresión de esta fase** (San Martín (SJ) 0,56
puntos esperados contra 0,82 de la vara de la IA, con tolerancia ±0,25).
Corrido aparte, la versión nueva dio **4 de 4 en verde** y la anterior
(64cb494) también **4 de 4**: es 1 rojo en 5 corridas, y esta fase no toca
nada de lo que mide (sin base importada, la base es la misma fila por fila).
La medida es una temporada simulada del club chico, que tiene varianza. Si lo
ves rojo, corré de nuevo antes de creerle.

## Fase 89: ☕ Apoyar el proyecto

El presidente pensó en comercializar el juego. La charla dejó claro que lo que
lo frena no es cómo cobrar sino los datos: nombres reales de jugadores, clubes
y camisetas, y valores sacados de Transfermarkt, cuyas condiciones prohíben el
uso comercial. Por eso el primer paso es una **donación**, no una venta.

- Botón **☕ Apoyar el proyecto** en la pantalla de inicio (`#apoyoBtn` →
  `apoyoModal()`, en el overlay `#baseOv` de la Fase 88). Links a Cafecito
  (pesos) y/o Ko-fi (dólares), en otra pestaña con `noopener noreferrer`.
- **No desbloquea nada** y el modal lo dice. Nada se guarda en `G` ni en
  `localStorage`, y no hay ningún pedido a la red hasta que se toca el link.
- ⚠️ **Se configura con el USUARIO, no con la URL**: `APOYO={cafecito,kofi}`.
  La dirección la arma `apoyoLinks()` con el dominio fijo, y un valor que no
  sea `[A-Za-z0-9_.-]{2,40}` no arma link (ni HTML ni una URL entera).
- ⚠️ **Con los dos vacíos el botón no aparece**: un botón que no lleva a
  ningún lado se lee como un bug. Así quedó deployado hasta que el presidente
  pase su usuario.

`tests/fase89.js`, **13 checks**.

## Fase 90: fundá tu club y armá el plantel negociando

En el paso 3 del inicio (los clubes de la liga) hay una tarjeta **🏗️ Fundá tu
club**: nombre, sigla y dos colores (`fundarModal` → `fundarCrear`). El club
ocupa la plaza del último de la lista de la liga (`buildCalOtra` y
`arBuildZones` ya metían a un club que no está en la base y sacaban al último;
no hubo que tocarlos): **San Martín (SJ)** en la Liga ARG, **Alavés** en España.
Los jugadores del club que cede la plaza **quedan libres** en el mercado.

| | |
|---|---|
| presupuesto | **90% del valor del club mediano de la liga** (`FUNDAR_PRESU`): ARG 25,5M · España 118M · Premier 462M |
| reputación | 3 menos que el club de menor reputación de la liga (piso 30) |
| plantel | 18 pibes de la cantera, 16-19 años, **media 40-51** (`FUNDAR_RAT`), locales |
| academia | nivel 1, pibes de 38-48 |
| estadio | `stadCapDeOvr(media del club mediano − 4)` |
| tope salarial | la masa salarial del club mediano de la liga (de 18 pibes daba cero) |
| copa continental | **ninguna el primer año**; después, la que se gane en la tabla |

### El armado: 10 semanas sin partidos con el mercado abierto

`G.armado={dia,total,cerrado}` (`ARMADO_DIAS=70`). Mientras está abierto:

- **`advanceDay` corre un día del armado** (`armadoDia` → `dailyTick`: las
  negociaciones y las firmas avanzan igual que siempre) y las otras cuatro
  puertas del tiempo (`simMatch`, `playMatch`, `startFullMatch`,
  `runContinuousSim`) rebotan con `armadoFrena()`. El reloj de la temporada
  (`G.week`, `G.day`) no se mueve.
- **`isTransferWindowOpen()` da true** y `getWindowStatus` lo dice.
- La gira de pretemporada (`offerPreseason`) se ofrece **al cerrar**.
- La tarjeta (`armadoHTML`, en `.armadoBox` de Central y Mercado, `rArmado` en
  `_TAB_R`) muestra el día, la caja, cuántos hay por línea, las negociaciones y
  las firmas, con ⏩ pasar una semana y 🏁 cerrar. `body.armando` esconde los
  botones de jugar.
- **Se cierra solo al día 70** o con el botón. Lo que falte para 18 jugadores
  y 2 arqueros (`FUNDAR_MIN`) se completa con pibes de la cantera.
- ⚠️ **No se cobran sueldos durante el armado**: el balance vive en el bloque
  semanal de `simMatch`, que no corre. Las fichas sí se cobran al firmar.
- Se juega como **presidente** (`fundarInit` pone `G.modo='pres'`): en modo DT
  los fichajes los decide el presidente de la IA en su tick semanal, que
  durante el armado no corre.

### ⚠️ Diez semanas juntos son una pretemporada larga

Con el once entero recién llegado, `chemEstructural` resta 3,4 por cabeza y la
química quedaba en **15-20 toda la temporada** (la antigüedad sube recién al
cambiar de año). Al cerrar el armado, el que llegó con **21+ días de
anticipación** (`ARMADO_JUNTOS`) pasa a `seasonsAtClub=1`. Premia fichar
temprano. El día de llegada (`p._armDia`) se borra al cerrar.

### Medido

Con un comprador de prueba que gasta todo en el mejor nivel por plata (16
refuerzos), dos temporadas por liga:

| presupuesto | Liga ARG (de 30) | España (de 20) |
|---|---|---|
| 60% del club mediano | **29º · 30º** | 17º · 16º |
| **90%** | **23º · 7º** | **9º · 7º** |

Con el 60% el plantel quedaba de nivel mediano (fuerza ~70 contra ~70 de los
rivales), y al perder la moral caía de 80 a 30: último y asamblea por descenso
el primer año. Con el 90% es un desafío, no una condena.

### Al cargar

`buildAllTeams` no conoce al club (no está en la base): `loadGame` lo rearma
con `fundarRestaurar(saved.fundado, …)`, colores incluidos (`CLUB_COLORS`).
`G.fundado` y `G.armado` son planos.

`tests/fase90.js`, **46 checks**.

## Fase 91: tres jugadas clave nuevas

Al ▶ partido de jugadas clave (`playMatch`) se le suman **⚡ mano a mano**
(`sitSetupMano`), **🏃 contraataque 3 contra 2** (`sitSetupContra`) y **🛡️
córner en contra** (`sitSetupCornerDef`). Las tres son cenitales (arco arriba,
como el ataque y la defensa): misma cancha, misma cámara 3D, mismos controles.

| ocasión propia | antes | ahora |
|---|---|---|
| penal | 9% | 9% |
| centro (córner) | 35% | 29% |
| tiro libre | 14% | 12% |
| **contraataque** | — | **12%** |
| **mano a mano** | — | **10%** |
| ataque | 42% | 28% |

Las del rival: penal 12% · **córner en contra 26%** · defensa el resto.

- **Mano a mano**: te vas solo con un defensor que te corre de atrás y el
  arquero que sale a achicar. Z patea al palo contrario del arquero; X amaga
  cuando lo tenés encima (`0,36 + (REG−oR)×0,012`). Meterse con pelota y todo
  sólo vale con el arquero vencido.
- **Contraataque**: llevás la pelota con dos compañeros que pican al área; un
  defensor sale al portador y el otro tapa la línea de pase. X pasa al más libre
  (se marca "LIBRE"), y un pase que pasa cerca de un defensor se corta.
- **Córner en contra**: aparece dónde cae la pelota; hay que llegar antes que
  el cabezeador rival y **saltar (Z) en los últimos 14 cuadros**. Saltar antes
  te deja en el piso. El cabezazo va al palo contrario del arquero y el
  arquero reacciona tarde.
- **Se juegan tocando la cancha**, también en 3D: tocar el arco patea ahí,
  tocar un compañero le pasa, tocar el pasto te lleva. `s.onTap` lo reciben
  los listeners del canvas; en 3D `s._s2g` (en `sit3DConfig`) pasa de la
  pantalla al pasto con la cámara, ida y vuelta a 0 px.
- **3D genérico**: `_s3Escena` lee `s.figs3d()` / `s.aro3d()` si la jugada los
  define, así una jugada cenital nueva no necesita tocar el renderizador. La
  altura de la pelota es `b.h`. Dibujar no gasta azar (0 llamadas medidas).
- El nivel entra igual que en las otras cinco: atributos del ejecutante (TIR,
  VEL, REG, PAS, DEF, FIS) contra la media del rival (`_s91Alcance` del arquero
  14 px con 60, 19 con 80).

### Medido con un robot, 120-200 jugadas por estrategia

| jugada | jugando bien | jugando mal |
|---|---|---|
| mano a mano | 50% gol (patear al palo lejano) · 59-63% (amagar) | 0% (quedarse quieto) |
| contraataque | 42-44% gol (tocar) | 20-30% (ir solo; te la sacan el 49-53%) |
| córner en contra | te hacen 10-19% | 33-62% sin hacer nada · 31% sin saltar |

⚠️ **Los porcentajes se mueven con el rival** (cada corrida juega contra el
próximo del fixture): el mismo robot de córner da 33% o 62% de goles en contra
según el `oR`. El test afirma la DIFERENCIA entre jugar bien y mal, no el número.

⚠️ Primera versión del córner: sin hacer NADA te hacían **1%** de goles (el
cabezazo iba al medio y el arquero llegaba siempre). Y el mano a mano dejaba
entrar caminando al que no tocaba nada (24% de goles quedándose quieto).

`tests/fase91.js`, **19 checks** (5 de 5 corridas en verde).

## Fase 92: la pantalla de inicio, rediseñada con la guía de frontend-design

El presidente agregó el plugin **frontend-design** (una guía de diseño, no una
librería: vive en `/mnt/skills/public/frontend-design/SKILL.md`). Se usó en la
pantalla de inicio, que es lo primero que ve cualquiera. Pide un plan antes de
construir, revisarlo contra lo genérico y criticar con capturas.

**El plan.** Qué es: el inicio de un juego de gestión de fútbol argentino que
se juega con amigos, casi siempre en el celular. Su trabajo: elegir rol,
dificultad y club (o fundar uno), o seguir la partida, en pocos toques.

| | |
|---|---|
| lo memorable (una sola cosa) | el título como **marcador de chapa**: cada letra en una placa crema sobre una tabla verde con remaches (`.tablero`, `.placa`) |
| colores | fondo noche `#0b0e14` y el acento del club, como el resto del juego; el tablero suma chapa `#173226`, placa `#ece4cf`, tinta `#16191a` |
| tipografía | Chakra Petch en las placas, Rajdhani en los títulos, Plus Jakarta en el texto (las mismas, locales) |
| distribución | compu: panel de 330 px a la izquierda (tablero, seguir, rol, dificultad, enlaces) y el selector a la derecha; celular: apilado. Todo alineado a la izquierda |
| movimiento | uno solo: las placas caen en fila al abrir (`@keyframes placa`), apagado con `prefers-reduced-motion` |

**Lo que se sacó por genérico** (la lista de "tics de plantilla" de la guía):
los rótulos en MAYÚSCULAS espaciadas ("¿CÓMO ARRANCÁS?", "DIFICULTAD", "EVENTOS
ESPECIALES"), el párrafo gris que explicaba los roles (ahora cada botón dice qué
hace), el salto de las tarjetas del selector al pasar el mouse, la letra de 8-9
px de los eventos, y los puntos medios en la tarjeta de fundar club.

- ⚠️ **El fondo oscuro con un acento es uno de los "defaults" que la guía
  señala, y se mantuvo a propósito**: son los tokens de las 15 pantallas del
  juego (ver "Sistema de diseño"). Cambiarlos sólo en el inicio partiría la
  identidad.
- ⚠️ **Los ids y clases que usa el juego son los de siempre**: `.modo-btn`
  (con `data-m`), `.diff-btn` + `#diff-0..2`, `.diff-sel`, `#tsWizard`,
  `#continueSaveBtn`/`#continueSaveLbl`, `#apoyoBtn`, `#impSave`. `setDiff`
  desmarca sólo `.diff-btn:not(.modo-btn)`.
- Los eventos especiales van **debajo** de los países: el trabajo del paso 1 es
  elegir país. `fase83` buscaba "EVENTOS ESPECIALES" en mayúsculas; ahora sin
  distinguir mayúsculas.
- La placa chica del tablero (`#tsTempPlaca`) dice la temporada cargada (o
  "Leyendas"); la escribe `tsRender`.
- Foco del teclado visible (`:focus-visible`, 2 px del acento) en los botones nuevos.
- Lo de adentro del juego **no se tocó**: está calibrado y medido (vidrio,
  contraste, letra mínima) y la guía pide gastar la audacia en un solo lugar.

`tests/fase92.js`, **19 checks**.

## Fase 93: el córner con zonas y marcas, y el penal por punto de contacto

El presidente: *"el que patea el córner es el mismo que cabecea, van todos al
mismo lugar, no podés controlar otros jugadores, los defensores no defienden"*
y *"quería que el penal se pateara dependiendo de en qué parte le pegás a la
pelota"*. Las dos jugadas se reescribieron (`sitSetupCorner`,
`sitSetupPenalty`).

### Córner

- **El que patea no cabecea.** Patea el designado (`roleTaker('ck')`) y suben
  2-4 (`sitMent`) sin él; `s.scorer` es siempre el que ganó la pelota.
- **Cada uno a su zona**: arrancan en la medialuna y corren al punto penal, 2º
  palo, 1er palo y área chica (el mejor cabeceador al punto penal).
- **Manejás al que va a cabecear**, en los dos ejes (arriba = hacia el arco; la
  mira del centro también: antes ↓ la acercaba al arco). **X cambia** al
  siguiente más cerca de donde cae; tocar a un compañero lo elige; tocar la
  cancha lleva al tuyo (`s.aPasto` busca el punto del pasto que proyecta ahí:
  anda igual en 2D y en 3D, ≤0,05 m).
- **Defienden**: cada atacante tiene su marca, del lado del arco, con su `def`
  y `vel` (nivel del rival ±6); los dos de zona atacan la pelota si cae a menos
  de 5 m; el arquero **sale** si el centro va al área chica.
- **La pelota se pelea donde baja** (a menos de 2,2 m de donde cae; antes pasa
  por arriba de las cabezas) y después como volea. `disputa()`: gana el mejor
  `cab + cercanía + azar`; el cabezazo es `_s93Cab` (altura, FIS y TIR, se ve
  en pantalla). Ganó la marca o un central → despeje; el arquero → `gk_claim`
  (salida nueva del relato). El compañero de la IA va a medias (−12): el que
  decide sos vos.
- Saltar fuera de la ventana gasta el salto (30 cuadros).

Medido con robots (rival de 70, 160 córners cada uno):

| | gol |
|---|---|
| antes, bien jugado | **78%** |
| esperarla en donde cae | 29-37% |
| ir a buscarla y cabecear lejos del arquero | 40-48% |
| no hacer nada | 1-2% |
| mismos jugadores con cabezazo 92 / 45 | 57% / 0% |

⚠️ Bajó mucho del 78% a propósito: antes no defendía nadie.

### Penal

Se elige el **punto de la pelota** (pelota grande abajo a la derecha: tocás y
mantenés para la fuerza, o ← → ↑ ↓ + Z). `penContactoBlanco`: del lado
izquierdo sale a la derecha, abajo la levanta, arriba va rasante; la fuerza
también la levanta. `penError`: el botín se corre del punto según el TIR
(0,02 con 95, 0,13 con 65), la fuerza de más y la moral baja; la mancha roja
en la pelota y la amarilla en el arco muestran cuánto. Pegarle al borde es
errarla (`s.shank`). `s._fire(ax,ay,pw)` sigue para los tests viejos.

| | gol | afuera |
|---|---|---|
| al ángulo, TIR 90 | 75-79% | 0% |
| al ángulo, TIR 65 | 61-67% | 12-15% |
| al medio | 30% | — |

(Antes: 58% al ángulo con cualquiera.)

### Las habilidades se ven

`sitDrawFicha`: arriba a la izquierda, los atributos que pesan en ESA jugada
(`SIT_FICHA`); en el córner, los del que manejás y su cabezazo.

`tests/fase93.js`, **32 checks**.

## Fase 94: charlas que salen del club (y el bug del modo DT)

El presidente: *"cuando soy DT, en el celular le escribo al DT, que soy yo, y
él me dice qué jugador quiere"*. Era así: la pestaña "Chat DT" hablaba con
`G.dt`, que en modo DT sos vos (`name:'Vos'`), y `weeklyDtVoice` te mandaba
pedidos de refuerzo firmados por vos mismo.

- **Modo DT**: la pestaña es **🏛️ Presidente** (`rPhonePres`, hilo
  `G.chats.pres`, plano). Le pedís un refuerzo (deja un pedido formal con
  `_pedPush`, el mismo circuito de siempre), le preguntás cómo ve tu trabajo o
  si hay plata, y con botones según el plantel: no vender a la figura, renovar
  al que se le vence, vender al que se quiere ir. `weeklyDtVoice` en modo DT
  es `weeklyPresVoz`: te escribe el presidente (racha, caja, ventana, clásico).
  Los jugadores te dicen **"profe"** (`_tratoTxt`, al dibujar: el texto
  guardado no cambia). Hablarle del contrato a un jugador le pide la
  renovación al presidente. Las ofertas de representantes: "📨 Pedírselo al
  presidente".
- **El DT de la IA pide lo que hace falta**: `necesidadPlantel()` (sobre
  `informePlantel`: puesto sin gente, titular 5+ abajo del once, sin recambio,
  veterano sin heredero, suplente muy lejos) y `candidatosPara(n)`: del puesto,
  conocidos (`isKnown`), que alcancen con el 60% de la caja, que mejoren (o
  sirvan de recambio) y ordenados por lo que le gusta a su idea (`dtGusto`,
  sale de `dtProfile`: línea alta → VEL en defensa, juego corto → PAS/REG…).
  Lo usan la charla, `weeklyDtVoice` y `genDtRequest` (antes elegía con
  `wantedPos` fijo y motivos genéricos como "Brey necesita competencia").
- **Más charlas**: botones que aparecen según el momento (DT: por qué no juega
  el mejor del banco, qué pasó el último partido, el clásico, los pibes, cómo
  va a jugar; jugador: la lesión, el gol del domingo, el contrato, por qué se
  quiere ir, su puesto, el clásico) y **se puede escribir**: `chatIntencion`
  lee el tema con expresiones (refuerzo, plata, contrato, minutos, lesión,
  táctica, clásico, partido, venta, pibes, felicitar, exigir, ánimo, trabajo)
  y contesta con datos. ⚠️ El texto se escapa con `_esc` antes de mostrarlo.

`tests/fase94.js`, **23 checks**.

## Fase 95: el predio se ve, y los jugadores parecen personas

### Lo que construís aparece

`PREDIO` (id de mejora → forma, cartel, ángulo y distancia **fijos**: el predio
no cambia de lugar entre visitas) y `predioObras()` (las construidas del
estadio y de la academia —estas con prefijo `y:`— más las de
`G.activeConstructions`). `e3dPredio(E,o)` las levanta alrededor del estadio
desde `e3dEstadio` cuando recibe `o.predio`: tienda, megatienda, museo, hotel,
restaurante, fan zone, clínica (con la cruz), centro de entrenamiento y de alto
rendimiento (canchas con arcos), academia F7, paneles solares, cochera,
molinetes, y de las inferiores canchas juveniles, pensionado, gimnasio,
colegio y oficinas. Lo que está **en obra** lleva andamio y grúa, y las
pantallas HD se ven en las cabeceras.

- En el visor (🏟️ Recorrer el estadio, y el botón **🏗️ Ver el predio en 3D**
  que se sumó arriba de las mejoras en Estadio y en Juveniles) cada edificio
  tiene su cartel (sprite). El fondo del menú también lo muestra, sin carteles,
  y `fondo3DKey` incluye el predio para rearmarse al construir.
- Todo son cajas y cilindros sin azar: el test cuenta 0 `Math.random()`.

### Jugadores

- **3D** (`e3dFab`): cápsulas en vez de cajas (muslo, pierna, brazo,
  antebrazo), torso más ancho de hombros, cuello, manos, cinco tonos de piel,
  pelo largo en uno de cada tres y el **número en la espalda** (textura por
  número y color, cacheada). Los codos (`hom.userData.codo`) se doblan al
  correr. La estructura `J` es la misma, así que `posar` y los dos motores no
  cambiaron.
- **2D** (`sitDrawFigure`): la cabeza pasó de 2/5 del alto a ~1/8; cadera →
  rodilla → tobillo y hombro → codo → mano articulados, medias, short con
  forma, mangas.

`tests/fase95.js`, **13 checks**.

## Fase 96: toda la interfaz con el idioma del inicio (el club de chapa)

El presidente: *"cambiá toda la interfaz"*. Se extendió el lenguaje de la
Fase 92 (el marcador de chapa) a todo el juego con un bloque CSS al final del
`<head>` ("FASE 96"), **sin tocar las 15 pestañas ni sus ids**.

**El plan** (guía frontend-design): lo memorable es UNO — la **cabecera es el
marcador de chapa**: las dos pastillas claras tipo FIFA pasan a ser tablas
verdes con remaches y los números (fecha, G-E-P, puntos, aprobación, plata,
reputación) van en **placas crema con tinta** en Chakra Petch. Todo lo demás
se calla:

- La sección activa de la navegación es una placa (en la compu; en el celular
  la barra sigue abajo, fija, de 60 px, sólo cambia a chapa).
- El tablero de cada sección deja de ser la "tarjeta blanca brillante con
  clip-art": tablas de chapa con el título en crema y el ícono chico.
- **Sin mayúsculas forzadas** en navegación, títulos (`.ctitle`, `.stitle`),
  botones, pestañas, tablas, el celular y la cabecera; los botones del partido
  dicen lo que hacen ("Jugar el partido", "Pasar el día", "Simular hasta el día
  del partido").
- Tokens nuevos: `--chapa #173226`, `--chapa-2`, `--chapa-3`, `--placa #ece4cf`,
  `--placa-2`, `--tinta #16191a`.
- Se mantienen las reglas medidas: `--dark` igual para todos, el vidrio en los
  contenedores (`.card` sigue con `backdrop-filter`), el club sólo cambia el
  acento, y el piso de letra del celular.

De paso: **la barra de reputación de la cabecera mostraba el número corrido
afuera** ("78 | REP /100") porque `.fr-bar span{position:absolute}` también
agarraba el `#repTop`. Ahora dice "Rep. 78/100" adentro.

⚠️ Quedan rótulos en mayúscula escritos en estilos en línea dentro de algunas
pantallas (por ejemplo los encabezados de la tabla de posiciones, "ZONA A"):
no los toca la hoja y se van cambiando cuando se toque cada pantalla.

`tests/fase96.js`, **14 checks**.

## Fase 97: lo que pide es lo que firma

El presidente, con un club fundado en pleno armado: *"no es normal que me
rechacen por esto"* — el celular decía **"42k/sem no me sirve. Pretendo cerca
de 42k"**. La respuesta del jugador en `weeklyNegotiations` (etapa
`esperando_jugador`, la del botón 🤝 Fichar) era una tirada:
`acc=(oferta/pide−0,72)×1,5 + (rep−55)/200 + 0,06 por 3 años`. Ofreciendo
EXACTAMENTE la pretensión que mostraba la pantalla (y que el slider traía por
defecto) aceptaba **~38% con rep 36** (club fundado) y **~60% con Boca**. Y el
mensaje imprimía la misma pretensión que acababa de rechazar.

- **`negPretension(p)`** es el único número que pide: `_negWageExpect` ×1,15 si
  es 82+ × **`negRepPide()`** (1 + (55−rep)×0,005, entre 1 y 1,15). La
  reputación va ADENTRO del número —un club chico paga más para convencerlo—
  en vez de ser un dado escondido. De rep 55 para arriba no cambia nada.
- **`negPiso(p,años)`**: piso oculto, estable por nombre, entre el 86% y el 98%
  de lo que pide (×0,96 con rep 75+, ×0,98 con 3+ años). Llegás al piso,
  firma; no llegás, no. **Ofrecer lo que pide firma siempre**; regatear puede
  salir bien o no. Es determinista: reabrir no cambia la respuesta.
- El rechazo dice **con cuánto firma** ("Con 37k firmo (pedía 39k)").
- La pantalla de términos explica el recargo por reputación y que con lo que
  pide, firma.
- ⚠️ Sólo esta vía. Los términos de `openPlayerTerms` (cláusula, canje,
  préstamo, libre) tienen su propio puntaje (`ptScore`) y ya contestaban con
  una contraoferta que firma seguro (`ptContra`, Fase 76).
- Retro-compatible: una negociación guardada en `esperando_jugador` se decide
  con la regla nueva.

`tests/fase97.js`, **13 checks**: club fundado (120 jugadores) y Boca (60),
firma con lo que pide, firma en el piso, no firma un peso abajo, y el rechazo
dice un número mayor que lo ofrecido.

## Fase 98: el informe de bugs jugando Boca 2026 (dos PDFs)

El presidente jugó una temporada de Boca como presidente en Normal y anotó
todo lo que vio. Los ALTO, y casi todos los MEDIO/MENOR, se arreglaron; los
de diseño quedan abajo con el motivo.

### El reloj iba una semana adelantado, y de ahí salían cuatro bugs

`simMatch` tenía la regla de la Fase 15 (la semana avanza cuando la fecha
terminó), pero **las jugadas clave y el 11v11 cerraban el partido por otro
camino** que hacía `G.week++` a secas. Jugando a mano dos partidos en la misma
semana (la gira de Asia trae dos amistosos en la semana 1) el reloj quedaba
una semana corrido para siempre. Medido: los partidos se jugaban con el reloj
marcando la semana siguiente, el **balance del mes se cobraba dos veces** en
las semanas 12 y 24, y el **Clausura arrancaba antes de las semis del
Apertura**. La regla vive ahora en `relojTrasPartido(m)` y la usan los tres
caminos. Medido después: 0 partidos desfasados, un balance por mes.

- ⚠️ **El bloque semanal de `applyMatchResult` corre UNA vez por semana**
  (`G._semBloque`), aunque se jueguen dos partidos. Entrenamiento, lesiones
  curadas, rubros semanales y balance van adentro; el descanso de la física,
  el dado de lesión del partido y las negociaciones corren en cada partido.
  El balance mensual tiene su propio candado (`G._balMes`).
- **La tabla de zona del Clausura arranca de cero**: `arZoneTable` resta la
  foto del cierre del Apertura (`G.arSnap`) en cuanto hay un partido del
  Clausura jugado. Antes la zona acumulaba el año entero.

### Lo demás que se arregló

| bug | arreglo |
|---|---|
| eliminatoria a partido único empatada pasaba sin penales | `tandaPenales(m)`: siempre hay ganador, queda en `m.pens`/`m.penGana` (copas y playoffs) |
| la vuelta no mostraba el global | `llaveTxt(m)` en el resumen: "Global 1-2 — ❌ quedamos afuera". Busca la ida con el MISMO rival |
| Stats: "Puntos" clavado en 0 | `statsLiga()`: puntos, línea y goles de la liga |
| "Top 4" cumplido en la fecha 12 | `top4` y `sign80` de `BOARD_OBJ` se juzgan al cierre / con el fichaje de verdad |
| salarios incoherentes | se muestran por mes (`fv(...)+'/mes'`) |
| mezcla de `$` y `€` | todo en `€` / `fv()` |
| la gira cobraba dos veces y el amistoso salía al revés | los amistosos de la gira son neutrales y sin taquilla; el texto va "local marcador visitante" |
| "Por tiempo" siempre 1-1 / 0-0 en las jugadas clave | `tiemposDeGoles()` en `lmFinish` |
| `Cannot read properties of null (reading 'myName')` | `sitLoop` sale si `LM` ya no existe; `lmAutoFinish` cierra la jugada abierta |
| la jugada del rival se resolvía sola en 1,8 s | espera 3 s con cuenta regresiva (`SIT._espera`) o hasta que toques algo (`s._toco`) |
| el penal en contra lo atajaba un jugador de campo | el ejecutante del lado tuyo es el arquero |
| FIN del 11v11 terminaba el partido en el acto | "⏩ Resto" simula lo que falta (`fmSimularResto`) |
| las stats del 11v11 no contaban al humano | remates y pases propios suman (`fmStat`) |
| las jugadas clave con otro once que la Previa | `showPreMatch` llama a `dtPicksXI()` antes de dibujar |
| la formación del rival en la Previa no era la suya | `dtDelRival()` / `formacionRival()` |
| el DT metía un arquero por un lateral | `fmCoachSubs` no mete un ARQ en un puesto de campo |
| camiseta verde sobre el pasto | `kitFor` descarta la alternativa que se parece al pasto (`KIT_PASTO`) |
| "Fichar" con el mercado cerrado no hacía nada | abre un aviso con la fecha en que abre |
| la Carpeta mostraba €0K en una venta | muestra lo que piden |
| conferencia doble | la optativa se esconde si hay una por hito pendiente |
| las pruebas de inferiores tapaban el resumen | esperan a que se cierre el modal |
| "Vas 6º" sin haber jugado | "Sin partidos todavía" |
| Primera Nacional: "el más caro" vacío | `tsLigas` lee la etiqueta de la base (`ligaDB`) |
| "Plantel › Plantel", "offside", el título, el ícono doble del aviso | miga sin duplicado, "posición adelantada", "Director Técnico", `flash` no repite emoji |

### Lo que NO se tocó, y por qué

- **Controles distintos entre jugadas clave y 11v11**, la cantidad de texto de
  ayuda, el contador del celular: son diseño, no bugs.
- **El valor del plantel que salta**: es `calcVal` moviéndose con la media
  (Fase 76), correcto aunque brusco.
- **Posesión del 11v11 que no suma 100 / nombres cortados**: cosméticos del
  HUD, quedan anotados.
- **"Liga Profesional 1843 jugadores" y "150 libres vs 145"**: los dos
  números son ciertos (la base trae el ascenso bajo la misma etiqueta; 5
  libres ya firmaron con alguien al abrir el filtro).
- **Técnicos de la base** (nombres, edades): es dato del extractor.

`tests/fase98.js`, **30 checks**.

## Fase 99: el celular con "versión para computadoras", y el árbitro del 11v11

### ⚠️ El juego se veía chiquito porque el navegador pedía la versión de compu

La captura del presidente (Plantel en el celular, todo diminuto) coincide
**píxel a píxel con un render a 980 px**: es la **"Versión para computadoras"
de Chrome** prendida. Con eso el navegador ignora el `<meta viewport>`, arma la
página a 980 px y la achica a la pantalla. Ninguna regla del celular
(`max-width:600px`, Fase 79) se aplicaba.

El script **"FASE 99 · VISTA CELULAR"** (en el `<head>`, antes de cualquier
dibujo) lo detecta y lo corrige:

| | |
|---|---|
| detección | pantalla táctil **y** pantalla de teléfono (lado corto ≤600) **y** página de más de 640 px **y** página ≥1,3× la pantalla |
| corrección | `zoom` en la raíz = ancho de la página / ancho real (≈2,4 en un teléfono de 412) |
| media queries | se reescriben ×zoom (se evalúan contra los 980 px, no contra el ancho con zoom); el original se guarda en un `WeakMap` |
| `vw` / `vh` | con zoom, un `100vw` mide 2,4 pantallas: las 15 que usaba el juego pasan por `--vw` / `--vh` |
| a mano | botón **📱 Vista** del inicio: automática · celular · compu (`dt_vista` en `localStorage`, es del navegador) |

- ⚠️ **Con zoom, `getBoundingClientRect` y `clientX` vienen en píxeles de
  PANTALLA y los `style` en píxeles de PÁGINA**: hay que dividir por
  `celFactor()`. Está hecho en el joystick del 11v11 (`FM._joyC` guarda el
  zoom), el gráfico de patrimonio y el arrastre del 3D. Para el tamaño de la
  ventana en unidades de página están `vpW()` / `vpH()` (las jugadas clave
  las usan). Si agregás algo que lea la posición del dedo, ojo con esto.
- Un `<style>` que se agregue después también se escala (un
  `MutationObserver`, sólo con zoom puesto).
- En un teléfono normal y en la compu **no cambia nada** (zoom 1, el test lo
  verifica en los dos).

Y tres cosas del celular que tapaban la cancha o la lista: el **botón del
celular** pasó adentro de la barra de abajo, el **minimapa del 3D** arriba a
la derecha (tapaba el botón B) y los **chips del DT** de la barra del modo
mirar se esconden (pisaban el relato y los botones de velocidad).

🛑 **No está probado en un teléfono de verdad**: la emulación usa el mismo
ancho (980), la misma escala y el mismo tacto que la captura, pero eso es
emulación.

### Hay árbitro, y cada falta se juzga

Antes la tarjeta era **un dado por falta** (18% amarilla, 0,9% roja), no se
anotaba a quién, dos amarillas no daban roja y daba igual cómo había sido la
falta. No había árbitro en la cancha ni lesiones en el partido.

- **El árbitro** (`fmRef`): nombre del pool real de la liga, rigor
  permisivo ×0,80 / equilibrado ×1,00 / estricto ×1,22, todo por **hash del
  partido** (`_h99`) y no por `Math.random`: prenderlo no le corre el azar al
  partido. Se mueve cerca de la jugada, del lado de adentro y un poco atrás
  (`fmRefTick`), y la ropa sale de 5 opciones la que más se distingue de las
  dos camisetas (con negro se confundía con Boca; nunca verde). Dos
  asistentes siguen al penúltimo defensor sobre su línea y **levantan la
  bandera** en el fuera de juego (`fmBandera`). Se dibujan en 2D y en 3D.
- **`fmJuzgar`** mira la falta: de atrás, barrida, a toda velocidad
  (`sev`); **último hombre** (lanzado con la pelota, cerca del arco, por el
  medio y sin nadie en el medio) → roja 85%, salvo en el área yendo a la
  pelota, que es amarilla (la regla de 2016); **cortar un ataque
  prometedor** o un contraataque → amarilla táctica; tercera falta del mismo
  → reiteración. Con una amarilla encima, una falta común o la reiteración
  quedan en **advertencia**; la segunda amarilla de verdad es roja y el
  jugador sale (`fmTarjeta`).
- **Ventaja** (`fmVentajaPosible` / `fmVentajaTick`): si el que la recibió o
  un compañero sigue con la pelota en campo rival y no es de roja, se sigue
  jugando `FM99.ventaja` ticks; si la pelota se pierde, **se vuelve a la
  falta**. La tarjeta va igual.
- **En el área no hay tiro libre**: es penal (30-88% según la gravedad, más
  si era gol cantado) o **¡siga!**.
- **Lesiones** (`fmLesion`): una falta fuerte puede lesionar
  (`lesBase + sev·lesSev`), y con las piernas abajo de 62 hay una chance
  mínima sin contacto. El golpeado queda en el piso (`_tiradoT`) y el
  lesionado de verdad corre menos (`_lesSpd`); el grave **sale en la
  próxima pelota parada y entra uno del banco** (`fmSacarLesionados`), sin
  heredar tarjeta ni lesión. Sin cambios, el equipo queda con diez.
- **Pasa a la temporada** (`fmEnd` → `G._fmRes` / `G._fmLes`): las tarjetas y
  lesiones de TU plantel en el 11v11 reemplazan al dado de
  `applyMatchResult` (la quinta amarilla, la suspensión, las semanas afuera:
  leve 1-2, media 2-6, grave 4+). El que entró del banco también puede ver
  tarjeta (`_deBanco`). Un amistoso no cuenta, como siempre.
- La planilla del partido suma 🟨 amarillas, 🟥 rojas y 🚑 lesionados.

Medido en partidos mirados (4-16 por corrida): **amarillas 2,5-4,0 por
partido** (real 3-5), **rojas 0-0,25** (real ~0,2), **lesionados 0,1-0,3**.
⚠️ La primera versión daba **0,8 rojas y 3,4 lesionados por partido**: el
último hombre era demasiado amplio, la segunda amarilla salía por cualquier
cosa y la lesión sin contacto estaba 50 veces arriba. El amonestado ahora va
con cuidado (×0,45 de chance de cometer falta), que es lo que pasa en la
cancha.

### El córner arma la jugada antes de patear

Antes los jugadores iban a cualquier lado y el centro salía "a la nada".
Ahora (`fmSetPieceShape`, rama `corner`):

- **Patea el de mejor pase** que no está entre los cuatro mejores
  cabeceadores. Los demás van **a su zona**: punto penal, segundo palo, primer
  palo, área chica y la medialuna para el rebote; los dos más rápidos se
  quedan atrás por la contra.
- El orden es por juego aéreo **menos la distancia** (`lejos`): a 60 metros un
  central no llega a tiempo y el córner se quedaba esperando.
- **La defensa**: cada cabeceador con su marca (el mejor defensor al mejor
  cabeceador), uno en el primer palo, dos en zona sobre el área chica, uno
  arriba para la contra y el arquero en la línea.
- **El centro no sale hasta que llegaron** (`_listo`: 3 de los 4 de adentro a
  menos de 48 px), con un tope de 260 ticks.
- **El centro va a uno de los que subieron** (`f._cornerPlan`) y la fuerza se
  calcula para que **llegue a la altura de la cabeza** (`air` 2-13 donde está
  él), con error según el pase.

Medido: remate después del córner **42% → 53%**. Los goles de córner no
subieron (~5% → ~4%, dentro del ruido): ahora defienden.

### El saque de arco y el offside de la pelota parada

- **Saque de arco corto o largo**: largo con un DT directo o si el rival
  presiona arriba (`pLargo` 10-75%). Corto: los centrales se abren a los
  lados del área. Largo: el de más arriba va a la mitad a pelearla. Los
  rivales esperan afuera del área hasta que se patea.
- ⚠️ **No hay fuera de juego en el primer pase de un lateral, un saque de
  arco o un córner** (regla 11). `f._sinOffside` lo marca en `fmDoRestart` y
  `fmTeamPass` lo respeta y lo borra.

### Lo que NO se tocó, y por qué

- **Movimientos y física de los jugadores**: no se cambió el motor de
  movimiento. Las palancas de posición fallaron ocho veces documentadas
  (Fases 25-32) y el amontonamiento ya se arregló con el arnés determinista
  (Fase 67); medido de nuevo, la métrica del tercio no se movió con esta fase.
  El arnés de la Fase 67 se perdió con un contenedor y sin él no se puede
  afirmar un cambio de comportamiento.
- **"Emular el FIFA"**: lo que se tomó es lo que se puede verificar — árbitro,
  ventaja, tarjetas y lesiones que se ven, pelota parada armada.
- **Pases y goles** quedan dentro del ruido del motor (pases ~470-550 contra
  ~510 antes; goles ~2,5 contra ~2,8). Puede haber un poco menos de goles
  porque desaparecieron los tiros libres dentro del área.

`tests/fase99.js`, **33 checks**.

⚠️ **`fase98` se puso rojo en la regresión de esta fase y era el test**: el
bucle de la temporada corta en la semana 30 sin contestar lo que dejó la
última fecha, y un dilema o una conferencia abiertos frenan `playMatch` (las
jugadas clave nunca arrancaban: 5 rojos juntos). La versión anterior
(279ece6) caía igual en una de dos corridas. Ahora drena antes de jugar:
3 de 3 en verde.

## Fase 100: el 11v11 que se entiende, los técnicos de cada año y el recién fichado

El presidente: *"no se entiende nada, el arquero hace mal los saques de arco,
se cobra falta o offside a cualquier cosa, se amontonan todos, no hay regates
ni tiros de lejos; en el 2000 me sale Guardiola para dirigir; contrato un
jugador y al toque me llega una oferta de un club mejor, y si no la acepto se
enoja"*.

### El arnés está en el repo

`tools/arnes11.js` es el arnés determinista de la Fase 67, que se había
perdido con un contenedor: siembra el azar antes de `startFullMatch` y en la
entrada de `fmInit`, arma el partido con el rAF síncrono, juega con
`watch=true` y cuenta reanudaciones, faltas, fuera de juego, remates por zona
(área / borde / lejos), gambetas, saques del arquero (¿la conservó 150 ticks
después? ¿la perdió en su propio tercio?), el tercio, los montones de 8+ y un
hash cada 500 ticks. `--det` corre todo dos veces y compara el hash;
`--vs=otra.json` compara partido a partido y cuenta signos.

### ⚠️ Dos tercios de los "pases" eran el mismo jugador pateando de nuevo

`iHave` (`f.poss===p`) seguía siendo verdad el tick siguiente al pase, porque
la pelota todavía estaba a menos de 46 px del pie: el pasador "la tenía" y
volvía a decidir, y muchas veces volvía a patear. Medido con un contador en
`fmTeamPass`: **~250 re-toques por partido** sobre ~400 pases. Inflaba pases,
remates, fuera de juego (cada re-toque al adelantado era un offside) y el
"amontonamiento" visual. Ahora el que acaba de soltar (`p._solto`, puesto en
los pases, los tres remates y el centro) no la tiene mientras la pelota se
aleja rápido. Re-toques: **1,2 por partido**.

⚠️ **Todas las cuentas de pases y remates del 11v11 anteriores a esta fase
están infladas** por este bug. Los ~150 pases de ahora son los de siempre; lo
que se fue es la duplicación.

### El arquero saca, una vez y bien

Antes el arquero con la pelota en las manos salía de la retención y la
reventaba al frente (`sacaPeligro` 27%: la perdía en su tercio). Un primer
arreglo lo hizo patear **217 veces por partido**: `fmBodyBall` le renovaba
`_gkHold` en cada tick y la falta del rival que llegaba se cobraba en cadena
(73 faltas). Ahora:

- La retención tiene **pausa** (`t0`/`pausa`: 16 ticks atrapando, 34 después
  de una atajada) y no se renueva si ya la tiene; al sacar suelta la retención
  y pone `_gkPass`.
- `fmArqueroSaca` elige: **corto** a un compañero libre en campo propio
  (sin rival a 165 px y con la línea limpia, la misma proyección que
  `fmTeamPass`) o **largo** a uno adelantado, con preferencia por la banda.
  La chance de corto sale del perfil del DT (`direct`) y de la presión rival;
  después de un saque de arco corto (`_saqueCorto`) es casi seguro.

| saque del arquero | antes | ahora |
|---|---|---|
| la conservó | 68% | **87%** |
| la perdió en su tercio | 27% | **8%** |
| saques por partido | — | 13 |

### El fuera de juego se cobra cuando juega el adelantado

Se cobraba en el frame del pase: el asistente levantaba la bandera aunque la
pelota la cortara un rival o la agarrara un compañero habilitado. Ahora el
pase al adelantado se patea igual y queda `f._offPend`; `fmOffsideTick` (en
`fm99Tick`) lo resuelve: se anula si la toca un rival, si la controla un
compañero habilitado o a los 160 ticks; se cobra si la toca el adelantado, si
llega a 36 px, o si **queda claro** que es para él (el más cercano a donde
se va a frenar la pelota). Con eso sale el relato "🚩 Fuera de juego de X:
estaba adelantado cuando salió el pase".

Medido: **0,3 por partido** (2 pases a adelantados: 0,9 los corta un rival,
0,6 se vencen). ⚠️ Es **poco** contra los 4-5 reales; antes eran 4,9 pero la
mitad eran re-toques. Si hay que subirlo, el lugar es el radio de "claro" o el
`0.66` de "el pasador ve el offside", no la validación.

### Faltas, remates de lejos y gambetas

- `FM76.faltaQuite` 0,12 → **0,07**, `FM99.pAmaComun` 0,05 → 0,12.
  ⚠️ **El partido va comprimido**: 90 minutos son ~3,75 minutos reales, así
  que 20 faltas "reales" serían una cada 11 segundos de pantalla. Lo que se
  ve es la densidad, no el número por 90. Medido: 10,4 → **6,9 por partido**.
- `FM100={lejos:2.5, media:1.8, gamb:2.2}` multiplica el remate de afuera, el
  de media distancia y el atrevimiento del gambeteador; `FM77.remArea` vuelve
  a **1,0** (el 0,30 de la Fase 77 compensaba remates que ahora no existen).
- El relato los cuenta: cada gambeta ("se saca a uno de encima"), cada remate
  de lejos y cada falta con cómo fue (barrida, de atrás, fuerte, tarde).

⚠️ **Los remates tienen techo geométrico** (~12 por partido): subir los
multiplicadores más allá no los mueve. Es la ley de la Fase 30 otra vez.

Medido con el arnés, 16-20 partidos de Boca mirados:

| | antes | ahora |
|---|---|---|
| goles | 2,69 (mediana 3) | 1,85 (mediana 2) |
| remates | 27,3 | 11,7 |
| remates de lejos | 10,5 | 7,0 |
| gambetas | 34,6 | 32,5 |
| faltas | 10,4 | 6,9 |
| fuera de juego | 4,9 | 0,3 |
| parado | 25% | 19% |
| montones de 8+ | 0 | 0 |

⚠️ **Los goles quedaron abajo** (1,85 contra 2,5-3,0) y no se compensó: con
±0,4 de ruido a 20 partidos, subirlos a ojo es lo que este archivo prohíbe.

### El amontonamiento era la cámara

Medido: 0% de ticks con 8+ de un equipo juntos, el tercio en 10,7. Lo que
mostraba la captura es el celular **parado**: la cámara de TV con 38° de
vertical son ~19° de horizontal, una franja de 17 metros. Ahora:

- Con `aspect<1` el lente se abre hasta 44° de horizontal (`fit`).
- La cámara de TV con el celular parado (`_fm3Vertical`) mira **desde atrás y
  arriba** de la jugada (el largo de la cancha va a lo alto de la pantalla) y
  `fm3DEntrada` rota el joystick igual que en la cámara `detras`.
- La de juego (`cerca`) sube y se aleja.
- Si la pelota salta más de 18 m (pelota parada) la cámara la sigue al 22% y
  no al 8%: arrancaba la jugada fuera de cuadro.
- El cartel grande (`#fm-msg`) bajó de 35% a 24% (20% en el celular) y se
  borra al reanudar (`fmMsgFinRestart`): quedaba encima de la jugada.

🛑 El modo JUGAR (con `watch=false`) no se midió: el arnés mira.

### Los técnicos de cada año

Jugando 2000 el mercado ofrecía a Guardiola (era el cinco del Barcelona) y el
Atlético arrancaba con Simeone (jugaba en la Lazio). Dos fuentes:

- **`dts-anios.js`**, generado por `tools/dts-anios.js`: para cada técnico de
  `dts-db.js` y de la lista curada, el año de nacimiento y el último año en que
  figura como JUGADOR en las temporadas de la carpeta. **323 de 700.** Los
  homónimos se agrupan por año de nacimiento y gana el grupo que coincide con
  la nacionalidad y la edad curada (que está corrida 1-3 años en varios:
  Battaglia figura con 43 y nació en 1980); si quedan dos, no se anota nada.
- **`DT_EPOCA`**: 35 técnicos con sus clubes por temporada (Ferguson en el
  United 1986-2012, Wenger en el Arsenal, Bianchi en Boca 2000-01 y 2003, Del
  Bosque en el Madrid 1999-2002, Guardiola, Klopp, Simeone, Mourinho,
  Ancelotti, Gallardo…). ⚠️ Es memoria, no un dato extraído; los CLUBES están
  verificados contra las 26 temporadas (los nombres son los de la base:
  `'Arsenal Fc'`, `'Man Utd'`, `'Sevilla FC'`, `'Leicester City'`).

`dtPoolAnio()` (desde `ensureDtPool`, una vez por año del mundo, que es
`G.season` en una partida histórica) saca del pool al que ese año jugaba o
tenía menos de `DT_EDAD_MIN`=34 (a `G.dtEspera`, de donde vuelve el año que
se retira), pone a cada técnico de época en su club de ese año, cubre los
clubes de tu liga que quedaron sin técnico con un libre de su nivel y
completa el mercado con recién recibidos hasta `DT_LIBRES_ANIO`. En una
partida **nueva** tu club arranca con el técnico de ese año: Boca 2000 con
Bianchi, Real Madrid con Del Bosque, Man Utd con Ferguson, Barcelona 2008 con
Guardiola, Atlético 2012 con Simeone, River 2015 con Gallardo. Tu técnico no
se toca después.

- ⚠️ **Sin dato de edad** se usa la que ya le sorteaba `dtDesdeBase` (45-64
  en 2026). Un técnico joven que nunca jugó en primera puede colarse en un año
  viejo: los tres conocidos están en `DT_NAC_EXTRA` (Farioli dirigía el Porto
  en 2000).
- `dtDelRival` y `dtDelClubAnio` buscan por club **y liga** (el Racing de 2000
  salía con el técnico del Racing uruguayo) y le asignan un técnico al club de
  afuera la primera vez que te lo cruzás. Con la base de hoy no cambia nada.
- Los clubes que no están en `DT_EPOCA` conservan el técnico de 2026 si ese
  año podía dirigir (Barros Schelotto en Vélez 2015): no hay de dónde sacar
  los técnicos reales de cada año. El arreglo de verdad sería extraer
  `/mitarbeiterhistorie/verein/{id}` de TM, una página por club; no se pudo
  ni probar (el proxy da 403).

### El recién fichado no se vende

`movAnota('entra')` —el embudo de todo lo que entra— le pone `_llegoS` /
`_llegoW` al jugador; `recienFichado(p)` dice si lleva menos de
`FICHADO_GRACIA`=20 semanas. Mientras tanto no hay ofertas espontáneas
(`genOffers`, `weeklyOffers`), ni cláusula depositada, ni "oferta
irrechazable", ni el Director Deportivo lo propone para vender, y **rechazar
una oferta no lo rebela** (`rejOff`). Si lo ponés vos en venta, las ofertas
llegan igual. Medido: 0 ofertas en 600 sorteos y 0 rebeliones en 30 rechazos
de un grande; a la semana 22, 20 de 30.

`tests/fase100.js`, **68 checks** (corre el arnés: tarda ~3 minutos).

⚠️ **Tres tests viejos tenían el bug adentro del umbral**: `fase76` pedía más
de 200 pases por 90, `fase77` más de 250 y `fase99` más de 280 — los tres
contaban los re-toques. Ahora piden más de 100. `fase76` (faltas ≥1) y
`fase77` (remates ≥6) se aflojaron por la calibración nueva: dos partidos
sueltos dan 2 faltas o 10 remates. 🔶 `fase76` ("a las manos deslizándose",
104 px en un tick) sigue siendo el flaky de la Fase 79: 1 de 3 corridas, el
mismo número exacto, y no se reproduce en 6 partidos sueltos.

## Fase 101: el vestuario se recupera (y tres cosas que el presidente vio en el United 2014)

El presidente, a mitad de temporada con el Man Utd 2014: **"hay 33 jugadores
entrenando de mala gana"** (nombrando a De Gea, Valdés y Lindegaard), Di María y
Fellaini que se plantan, van Gaal recomendando a Kieran Gibbs en el chat y
diciendo "a Gibbs no lo pedí" cuando lo fichó, y Barcelona ofreciendo **€52M
por Michael Carrick con 33 años**.

### La moral se acumulaba entera: no había un bug, había una cuenta sin vuelta

Se buscó primero el golpe grande y no estaba: con la caja en €39,6M no era el
embargo (que sí lo reproduce, 32 de 32 en cero), y ninguna función sola lo
explica. Instrumentando la moral media función por función (`scratchpad/mor/`),
el cuadro es otro: hay muchos golpes **a todo el plantel** —el conflictivo que
no juega (−6, mensual), cada goleada (−5), la conferencia de "faltó actitud"
(−10), el clásico perdido (−3 a −7), los sueldos atrasados (−16)— y la moral de
cada jugador **no tenía cómo volver**: +0,4 por semana con buena relación con el
DT, −0,9 con mala, y **ganar partidos no le subía la moral a nadie** (sólo al
medidor del club, `G.morale`). Medio año de golpes quedaba entero.

`moralFondo(p)` es a dónde vuelve cada uno, de a **10% por semana**
(`MORAL_VUELTA`):

```
fondo = 66 + (pts por partido de los últimos 6 oficiales − 1,4) × 7 + (dtRel − 60) × 0,25
```

con techo 30 para el que pidió irse (25 colgado) y entre 20 y 88. Un golpe se va
a la mitad en ~6-7 semanas, y una racha buena levanta al vestuario.

Medido con el **modelo aislado** (la comparación con temporadas simuladas no
sirve: cada corrida pierde partidos distintos y recibe otros golpes), la misma
media temporada de golpes para las dos cuentas (−80 en total, un caso extremo):

| forma del equipo | antes: bajo 35 | ahora | media antes → ahora |
|---|---|---|---|
| perdiendo (0,8 pts/p) | 33 de 33 | 30 | 16 → 31 |
| mitad de tabla (1,4) | 33 de 33 | 18 | 16 → 35 |
| ganando (2,2) | 33 de 33 | 2 | 16 → 39 |

Antes daba **lo mismo ganar o perder** (14-18 todos). Un plantel hundido en 20
llega a ~53 en 10 semanas tranquilas, y el que estaba en 99 ya no queda clavado
ahí: baja a su fondo (~75).

- ⚠️ **Reemplaza a la salida del pozo** (la de los embargos, `(35−m)×0,10`) y al
  +0,4 / −0,9: los dos son casos de la misma vuelta al fondo.
- `dtMotDelta` (Fase 75) se sigue sumando encima.
- ⚠️ **Un plantel que gana termina más bajo que antes** (~75-80 en vez de
  trepar a 99 de a +0,4). Es a propósito: 99 no era "contento", era "nunca bajó".

### El aviso dice por qué

`moralGolpe(motivo,d)` anota los golpes a todo el plantel en `G._golpesMoral`
(planos, los últimos 8, de las últimas 10 semanas): el conflictivo, la goleada,
la conferencia, el clásico perdido, los sueldos, el micro y el embargo. El aviso
de `vidaDeClub` nombra a **los más caídos** (antes a los tres primeros del
plantel, que son los arqueros) y dice **lo que más pesó**.

### El DT se acuerda de a quién recomendó

`dtReaccionFichaje` miraba sólo el pedido formal (`G.dtRequests`) y `wantedPos`,
y el chat ("me gustan Gibbs, Baines y Filipe Luís") no dejaba nada. Ahora
`dtRecomAnota` guarda los recomendados (`G._dtRecom`, ids planos, 26 semanas)
desde la charla y la voz semanal, y antes de quejarse mira `dtLoRecomendo(p)` y
`dtTapaNecesidad(p)` (¿tapa el puesto que hoy le falta? se mide el plantel SIN
él). Un jugador que no pidió y no le sirve sigue siendo una imposición.

### Nadie paga el doble por un jugador de 33

La oferta no solicitada pagaba 1,7-2,1× el valor **por media**, y la media del
veterano viene inflada por la curva de edad del Excel (+5 de 30 a 34): Carrick
salía 91, el mejor del plantel. `ofertaEdadFactor` achica la prima con la edad
(1 hasta 27 · 0,92 · 0,85 · 0,78 · 0,68 · 0,58 desde 33): **1,10× en vez de
1,9×**. Y el club grande va por el que más VALE (`figurasCodiciadas`, por valor
de mercado y con preferencia por los de 31 o menos), no por el de más media.

⚠️ **Las ofertas no solicitadas corrían también todos los días**:
`dailyTick` llama a `weeklyOffers` con 18% por día, además del bloque semanal.
Eran ~13 por temporada. Ahora la llamada diaria (`weeklyOffers(true)`) sólo trae
ofertas por los que pusiste en venta o a préstamo.

`tests/fase101.js`, **26 checks**.

🔶 **Dos chequeos viejos son inestables y se midieron en esta fase**, sin
relación con la moral:
- `fase84` "se retiran veteranos del plantel" pide 2 de 4 veteranos forzados con
  ~50% cada uno: falla solo una de cada 4-10 veces. Comparado en paralelo, 4
  corridas con la versión anterior y 4 con la nueva: **8 de 8 en verde**
  (3·6·3·3 contra 4·2·3·5 retirados).
- `fase76` "el 2D queda de HUD (transparente)" en el tiro libre dio alfa 78, 32
  y 0 en corridas del mismo código (y verde con la versión anterior). Esta fase
  no toca nada de dibujo.

## Fase 102: la auditoría — diez escenarios jugados de punta a punta

El presidente pidió analizar el juego entero, simulando todas las funciones.
`tools/auditoria.js` juega temporadas completas **como un usuario**: día por
día hasta el partido, aceptando o rechazando ofertas, firmando la Carpeta y los
sponsors, construyendo, subiendo pibes, contestando dilemas y conferencias. En
cada fecha revisa invariantes (plantel, once, tabla, medidores, pestañas) y al
cerrar la temporada guarda, carga y busca funciones en `G`. Además cuadra la
**caja**: anota quién mueve `G.budget` y si lo anotó en Finanzas.

Se corrieron Boca, Real Madrid, Man City, Flamengo, Lanús en modo DT, San
Martín (SJ) en difícil, Boca 2005, River 2018, Almirante Brown en la Nacional y
un club fundado en la Premier. **Cero errores de página, cero NaN, cero textos
rotos, la tabla siempre consistente y el guardado siempre carga (3,1-3,9 MB).**
Lo que sí apareció:

### Modo DT: se jugaba con lesionados, suspendidos y hasta con 7

Con el DT tuyo (modo DT o DT personalizado), `dtPicksXI` no tocaba el once: el
que se lesionaba o se ganaba una suspensión seguía anotado y el partido se
jugaba con él. Medido con Lanús: **80 partidos con menos de 11 disponibles (a
veces 7), 69 con un suspendido y 46 con un lesionado en cancha.**
`cubrirIndisponibles()` (desde `dtPicksXI` y `startFullMatch`) cambia SÓLO al
que no puede jugar por el mejor del banco para ese puesto (`taparHueco`, con el
cupo) y avisa una vez por partido ("📋 Profe, armé el once con lo que hay…").
Después: 0, 0 y 0. El resto del once sigue siendo tuyo.

Dos cosas más del mismo tipo:
- **Sin arquero sano el arco quedaba vacío** y se jugaba con diez (`autoFill`
  y `taparHueco` no ponen a uno de campo en el arco). `arqDeEmergencia()`:
  ataja el de campo de menor nivel que esté libre.
- El 11v11 rellenaba los huecos con un **"Suplente" inventado de media 68** (a
  un club chico le regalaba nivel). Ahora entra uno de verdad del banco.

### El último de la tabla jugaba la copa internacional

`_tierCont` devolvía 1 (la grande) o 2 (la chica), nunca "nada". San Martín
(SJ) salió **30º de 30 y jugó la Sudamericana**; en LaLiga el 20º jugaba la
Europa League. `CUPOS_CONT` da los cupos reales por liga ([a la grande, a la
chica]: Liga ARG 4+6, Brasil 6+6, España/Premier/Italia/Alemania 4+2, Francia
3+2, Portugal/Holanda/Bélgica/Turquía/Grecia 2+2, Liga MX/MLS 4+0, Arabia 3+0,
resto de Sudamérica 4+4) y `tierPorPuesto` decide. `archiveSeason` escribe
**`G.tierCont`** (1/2/0) además de `G.qualifiedLib`.
- La copa nacional da la grande en Sudamérica y la chica en Europa; un torneo
  argentino (Apertura/Clausura/Copa de la Liga) o una copa continental, la
  grande.
- **La primera temporada** sale del lugar del club en su liga por reputación
  (`tierInicial`), respetando el `initRep>=72` de siempre.
- Retro-compatible: un save sin `tierCont` sigue con `qualifiedLib` (1 o 2).
- `acceptCareerOffer` (rama que conserva `G`) borra la clasificación: la copa
  que ganaste con el club anterior no viaja con vos.

### La plata que se iba sin anotarse: las obras

Cuadrando la caja, en Boca faltaban ~98M en un año y en el Madrid ~390M que
salían de `G.budget` sin aparecer en ningún rubro de Finanzas. Eran **las
obras**: el rubro `obras` existía y **no lo escribía nadie**. Las tres puertas
(estadio, academia y la Carpeta del Director Deportivo) cobran y llaman a
`obraIniciar`, que ahora anota. También el cuerpo técnico (`upgradeStaff`) y el
entrenamiento individual. Después, en las cinco carreras: **lo anotado coincide
con lo que se movió, ±1,5M de redondeo**.

⚠️ Un Director Deportivo con caja recomienda obras seguido: en el Madrid,
firmando el 70% de la Carpeta, fueron 355M en una temporada. Es decisión del
presidente y ahora se ve.

### El cupo de las negociaciones era un 5 fijo

`negExecDeal` comparaba `foreignCount(plantel)>=5`. **El Man City (cupo 99,
16 extranjeros) no podía cerrar ninguna negociación por un extranjero**: "cupo
lleno (5/5)" y se caía. Ahora `cupoExt()`, y los tres mensajes dicen el cupo
real ("10/9"). ⚠️ La regla de bloquear el fichaje con el PLANTEL lleno (Fase
14) no se tocó: Flamengo (10/9) y Boca (6/6) siguen sin poder sumar
extranjeros hasta liberar una plaza.

### Renovar al suplente era carísimo y a la figura, gratis

La pretensión de renovación era `rat*0.55`, LINEAL, en cuatro lugares
(`openContract`, `juntaRenovFin`, `weeklyJunta`, `presRenovarUno`), con el
sueldo del plantel y los fichajes en curvas convexas. Un pibe de 50 que cobra
12k pedía 28k (2,3×) y una figura de 90 que cobra 47k pedía 50k (1,05×).
`renovPretension(p)` usa la curva de `_negWageExpect` con lo que es del jugador
(ambición a medias, momento de la carrera, mercenario) y sin lo del mercado, y
no renueva por menos de lo que cobra salvo el veterano pasado de su pico.
Medido sobre los planteles enteros: **Boca 1.343k → 1.342k** (igual), Real
Madrid +16% (sus figuras), San Martín −21% (sus suplentes).

### Préstamos entrantes

- Quedaban con `p.lg='Liga ARG'` fijo (el octavo valor argentino escrito a
  mano). Ahora `ligaMia()`, y al volver recupera su liga (`p.loanOrigLg`).
- **Una cesión que cruzaba la temporada no volvía nunca**: `loanUntil` es una
  semana y la semana vuelve a 1. `nextSeason` le descuenta lo que corrió (como
  ya hacía con `G.loaned[].returnWeek`) y corrige `loanApps0`, porque `p.apps`
  vuelve a 0 y la obligación de compra contaba sólo la temporada nueva.

### El resumen de fin de temporada

- **Abrirlo dos veces sumaba +25 de confianza dos veces** (se abre desde "Ver
  resumen" y desde cada intento de jugar sin partidos): una vez por temporada
  (`G._resumenTemp`).
- Decía "¡CAMPEÓN DE LA LIGA!" al 1º de la tabla anual argentina, que no da
  título: ahora "1º de la tabla anual" (salvo el torneo largo).
- "Puntos liga" sumaba TODOS los partidos (`G.wins`); ahora `statsLiga()`.
- "Salarios año" mostraba lo de UNA semana; ahora lo pagado (Finanzas).
- Los recuadros tenían "🇦🇷 Liga" y "🥈 Sud." fijos.

### Textos argentinos en las otras 24 ligas

- El embargo lo hacía **"la AFA"** también en la Premier: `FEDERACION` /
  `federacion()` (LaLiga, la Premier League, la CBF…).
- La prensa y las redes citaban a **Olé, TyC Sports y "Transfermarkt ARG"** y
  la tendencia era **#TorneoArgentino**: `MEDIOS_LIGA` / `mediosLiga()` tiene
  los medios reales de cada país, y el hashtag sale de `ligaComp()`.
- La pestaña Estadísticas decía **"🇦🇷 Liga Profesional"** en las 25 ligas y
  contaba con `G.tourney.liga`, que agarraba sólo las competencias con "Liga"
  en el nombre: **la Premier y el Brasileirão daban 0 partidos**. Ahora
  `statsLiga()` con la bandera y el nombre de la liga, y `G.tourney` separa la
  liga por `ligaComp()`.
- Dos montos se escribían con **`$`** (la venta y la oferta): `€`.

### Nombres repetidos

Los nombres de la cantera se arman con nombres y apellidos REALES de la liga, y
a veces sale uno que existe: **dos "Fernando Alarcón" en el plantel de Boca**
(el otro juega en Instituto). `_youthName` prueba otro si ya está en el
plantel, la cantera o el mercado (conjunto armado una vez por semana).

### Lo que se miró y NO es un bug

- **La Primera Nacional y el club fundado terminan el ciclo al descender** (no
  hay Federal A ni segunda división fuera de la Argentina): correcto.
- El Madrid que pasa de 374M a 807M en un año vendió figuras por oferta (el
  arnés acepta el 30%): ventas de verdad, no una fuga.
- Los Bocas que llegan a 84-88 en dos años son juveniles con potencial (la
  regla de la Fase 76 los deja crecer hasta los 23).

`tests/fase102.js`, **41 checks**.

🔶 **Cuatro tests fallan si se corren de a cuatro en paralelo y pasan solos**:
`fase90` (espera 700 ms la gira), `fase94` (1,7 s la respuesta del DT),
`ui-fifa` (el 11v11 en 3D a pocos fps) y `fase91`, cuyo "20-40% de jugadas
nuevas" es un sorteo que dio 19, 21 y 25 en tres corridas del mismo código.
Con la máquina cargada las esperas fijas no alcanzan. Si los ves rojos,
corrélos solos antes de creerles.

## Fase 103: las valoraciones de cada año — y el traspaso que se guardaba como valor

El presidente: *"año 2014, Enzo Pérez tiene mejor valoración que Messi"*. Era
cierto: los dos daban 91. Había tres causas, y la grande no estaba en la cuenta
sino en los datos.

### ⚠️ Los históricos traían lo que SE PAGÓ, no lo que VALÍA

El parser del Worker (`parseKader`) tomaba el **primer "€" de la fila** del
plantel, y en la vista detallada de Transfermarkt el primero es el traspaso,
escondido en el `title` del escudo de "Llegó de" ("Manchester United: Ablöse
€94.00m"). El valor de mercado es la última celda. Todo el que llegó a su club
por plata quedaba con el traspaso **en todas las temporadas que jugó ahí**:

| | archivo | de verdad |
|---|---|---|
| Cristiano, Real Madrid 2009-2017 | **94** los nueve años | su valor de cada año |
| Nedved, Juventus 2008 (36 años) | **45** (lo de 2001) | ~4 |
| Enzo Pérez, Valencia 2014 | **25** (lo que pagó el Valencia) | ~12-20 |
| Lukaku, Chelsea 2011 (19 años) | **113** (¡el pase de 2021!) | — |

Medido sobre las 26 temporadas: **de las 13.913 filas de €10M o más, 9.702
(el 70%) eran un traspaso**. De ahí salían los veteranos en 91 en todos los
años viejos (Fase 69 lo atribuyó a la edad, y era esto), los 32 empatados en
91 en 2014 y los 40 de 2008, contra 8 en 2026. Messi tenía sus €120M de verdad
porque salió de La Masía: no hay traspaso que tapar.

⚠️ **El traspaso puede ser del FUTURO.** TM pone en "Llegó de" el ÚLTIMO pase
del jugador a ese club, también en las temporadas de antes: Pogba en el United
2010 trae los €105M de 2016. r[9] —que en los históricos es la fecha de
llegada, no el vencimiento— lo delata cuando es mayor que el año.

### El arreglo del dato: `tools/hist-valores.js`

No se puede volver a bajar (Transfermarkt da 403 desde acá), así que se
**reconstruye**, y se verifica contra la única verdad que hay: los traspasos
del archivo 2025 contra el valor real de 2026 de `players-db.js` (SportDB, otra
fuente), **sin usar 2026 para estimar**.

1. **El tramo**: mismo jugador (nombre + año de nacimiento ±1), mismo CLUB (no
   club+liga: el que asciende cambia de etiqueta), temporadas contiguas, y las
   tasadas —2 o más— todas iguales. Un valor de mercado real cambia casi siempre.
2. **Dos fuentes, pesadas por su error medido**: el traspaso (llevado a la
   plata y a la edad de cada temporada, encogido hacia la media si fue caro) y
   los valores REALES del mismo jugador en otros años y otros clubes —o en
   2026— proyectados con la misma curva. Haaland 2025 sale de sus €220M de
   2026, no de los €60M que pagó el City.
3. **El traspaso del futuro** queda sin tasar (r[20]=2) y lo completa la
   tasación de otro año (r[17]/r[18], Fase 74), que se recalcula entera.
4. El traspaso queda en **r[19]** y **r[20]=1** marca "r[7] es una
   estimación". Volver a correrla parte de r[19]: **idempotente** (el test
   corre la herramienta sobre lo commiteado y exige el mismo archivo).

| contra el valor real de 2026 (2.565 casos) | sesgo | \|error\| (log) |
|---|---|---|
| el traspaso crudo, como estaba | +0,05 | 0,57 (**1,26 a los 8 años de llegado**) |
| sólo el traspaso, con la curva | −0,08 | 0,54 |
| **traspaso + valores reales** | −0,12 | **0,45** |

⚠️ **Tres decisiones medidas, para no repetirlas:**
- **La curva de los pibes se dejó en +6% por año, no en el +13% que daba el
  ajuste.** La muestra son tramos que siguen abiertos en 2025, o sea los que
  anduvieron; en los históricos están los fracasos y con +13% Martial (€60M a
  los 19) terminaba en €122M y 91 de media en 2022.
- **Lo caro vuelve a la media (`B`=0,85).** Sin eso, los traspasos de €20M+
  quedaban 46% arriba del valor de 2026 (Maguire 87 → 8, Casemiro 70 → 6).
  ⚠️ Es estadística: Cristiano 2014 sale ~€69M contra los €120M que tenía.
  Su media no cambia (está en el techo), pero su precio en el mercado sí.
- **El sesgo de la proyección NO se corrige.** Medido, la proyección de un
  valor real se pasa 10-70%; corregirlo dejaba todo −0,21 abajo de 2026. La
  población de la que sale (canteranos, libres) no es la de los fichajes.

⚠️ **Lo que no se puede reparar**: un jugador que estuvo UNA sola temporada en
el club (no hay tramo que delate el traspaso) y los préstamos (la "Leihgebühr"
de un préstamo es mucho menor que el valor). **El arreglo de verdad es volver a
extraer con el Worker nuevo**: separa valor y traspaso, y con eso r[7] es el
valor de Transfermarkt y r[19] lo que se pagó.

### El Worker y el extractor

- `parseKader`: **valor = el último "€" del texto visible** de la fila (el
  traspaso vive sólo en un atributo); **traspaso = el "€" de un `title`**.
  Verificado sobre filas armadas como las de TM (los dos formatos de unidad).
  🛑 **No verificado contra el TM de verdad** (403 desde acá).
- `WORKER_VERSION` 2026.11-valor, `?api=ping` contesta `valorDeMercado:true` y
  el extractor **avisa** si el Worker no lo tiene ("va a guardar el traspaso
  como valor").
- ⚠️ **El caché de `tmkader` lleva la versión del parser en la clave**
  (`KADER_PARSER`): con la clave de antes, actualizar el Worker no habría
  cambiado nada durante 30 días — el KV devolvía los planteles parseados mal.
- `histFila` guarda el traspaso en r[19]; `histRefValores` ya **no corta la
  fila en 17** (borraba r[19]).

### Las tres cosas de la cuenta

1. **`PERF_ADJ` es de HOY.** Los +5 de Enzo Pérez están medidos contra su
   valor de 2026 (40 años, Dep. Maipú). Aplicados en 2014 lo llevaban a 91, y
   como la tabla es por NOMBRE, también a dos uruguayos de 24 años. Ahora sólo
   en la base de hoy (ni años viejos ni eventos) y para el de 28+.
2. **La curva de edad sin escalones.** De 29 a 30 saltaba **cuatro puntos**
   (+1 → +5). Ahora sube de a un punto (`AGE_ADJ`): −5 a los 17 … +1 de 25 a 28,
   +2, +3, +4, +5, +5,5, +6, +7 y +8 desde los 36. Conserva el promedio de cada
   tramo del Excel. Los pares en que el más barato (3×) queda arriba bajan a
   la mitad: **2014 122 → 59, 2026 89 → 48**.
3. **El arquero envejece tres años más tarde** (`ageAdjPos`): al +3 del puesto
   se le sumaba el +8 de los 35 y Chilavert, Lehmann y Cañizares llegaban a 91
   arriba de Kaká y de Henry. `ratToVal` usa la misma función: sigue siendo la
   inversa (verificado ±0).

Y **a igual media, el Mercado ordena por valor**: con el techo en 91 el orden
lo decidía el archivo y Messi podía salir abajo de Thiago Silva.

⚠️ **La tabla de inflación NO se re-derivó**, aunque los datos cambiaron. Con
el método de la Fase 69 sobre los valores reparados da más alto (2014 ×3,49
contra ×2,38) porque el arreglo encoge a los cracks comprados, y con esa tabla
**2000 tenía 67 jugadores en 91**. Con la tabla de siempre cada año queda
cerca de 2026 (mediana 64-68 contra 66).

### Medido, antes y después

| año | en 91 | 88+ | arriba |
|---|---|---|---|
| 2000 | 25 → **8** | 122 → 62 | Figo, Crespo, Batistuta, Verón, Nesta |
| 2008 | 40 → **16** | 124 → 55 | Cristiano, Kaká, Gerrard, Xavi, Iniesta (Messi 90, a los 22) |
| 2014 | 32 → **8** | 116 → 40 | Messi, Di María, Cristiano, Müller, Iniesta |
| 2026 | 8 → **8** | 71 → 66 | Haaland, Mbappé, Bellingham, Pedri |

Enzo Pérez 2014: **91 → 85** (€12M estimado, "llegó por €25M"); Messi 91.
En 2026 Boca pasa de 76,7 a 76,3 de top-15: el balance del juego casi no se
movió.

- La ficha dice **"Valor estimado"** y **"Llegó al club por €X"**
  (`p.traspaso`, `p.valRec`); el traspaso del futuro no se muestra.
- `VALORACIONES.md` está actualizado con todo esto.

- ⚠️ El traspaso es a SU club (`p.trClub`): si el jugador se muda, la ficha
  deja de decir "Llegó al club por".
- `tests/fase101.js` dependía de UN candidato del mercado real (Florentín, 30
  años, que con la curva nueva bajó de 76 a 74): ahora arma uno si no hay.

`tests/fase103.js`, **33 checks**.

## Fase 104: el modo JUGAR, el arquero y la fluidez

El presidente preguntó si el juego estaba listo para publicar y pidió medir el
modo JUGAR, las jugadas clave y el 11v11, y buscar dónde se traba. El modo
JUGAR (el 11v11 donde manejás a un jugador, el del botón grande desde la Fase
73) **nunca se había medido**: todos los arneses miran.

### El bot que juega

`FM.keys` y `FM.joyVec` se pueden escribir desde afuera como haría el dedo, así
que un bot (en el scratchpad) juega con `startFullMatch(false)`: va a la
pelota, la lleva al arco, patea cerca del área, pasa si lo apuran y barre si
el rival está encima. Tres variantes: **quieto** (no toca nada), **bot**
(barre a lo loco) y **botsin** (presiona con B en vez de barrer).

⚠️ `startFullMatch(false)` arranca en la pantalla de controles (`phase:'help'`):
sin `fmCloseHelp()` el partido no empieza y `f.possT` queda sin crear.

### Lo que estaba roto (medido con el bot, 6-8 partidos por variante)

| | antes |
|---|---|
| goles del bot en 18 partidos | **0** |
| remates al arco del bot | **0 de 31** |
| faltas sobre el jugador que manejás | 11-14 por partido (en modo mirar son 7 entre los dos) |
| amarillas por partido | 9 |
| sin tocar nada | 6 derrotas de 6, 0-4,5 |

Siete causas, una por una:

1. **Los DTs no dirigían en el modo JUGAR.** `f.myProf` / `f.oppProf` sólo se
   cargaban en `fmSetupWatch`. Jugando, `fmUpdateTactics` salía en la primera
   línea y los 21 de la IA jugaban con el perfil neutro de 0,5: ni el
   arquetipo del rival, ni tus instrucciones. Ahora `fmPerfiles(f)` corre en
   los dos modos.
2. **Tu remate no era un remate.** `fmCtrl` no ponía `b.isShot`, así que el
   arquero lo tomaba por la rama de "pelota suelta" y lo embolsaba siempre.
3. **Y apuntaba al arquero.** Sin joystick salía al medio del arco, y con el
   joystick para donde corrías. Ahora el joystick elige el palo (arriba/abajo
   en la pantalla) y sin tocarlo apunta como la IA (`fmAim`, al lado que dejó
   libre el arquero). Cargar a fondo pega más y abre la dispersión.
4. **El toque corto era un pase al arquero.** `0,42+0,58·carga` daba 5-7 de
   velocidad; con eso el arquero se acomoda a cualquier cosa (medido: 0 goles
   de 120 desde 11 m). Ahora `0,82+0,18·carga`: el toque ya pega como la IA.
5. **El tironeo.** El rival te sacaba la pelota y la conducción de `fmCtrl` la
   volvía a pegar al pie en el cuadro siguiente: el rival tiraba otro quite, y
   cada quite fallido podía ser falta. `b._quiteDe`/`b._quiteT` (16 ticks).
6. **Llevás la pelota un cuarto del partido** (la IA la suelta enseguida), así
   que con la misma chance por duelo te hacían 11-14 faltas. `FM104.faltaHumano`
   (0,4) sobre el quite al que manejás, y el árbitro deja seguir **en cualquier
   mitad** si seguís con la pelota (`fmVentajaPosible`).
7. **Sin tocar nada jugabas con diez.** El que manejás no tiene IA. Ahora hay
   **piloto automático**: a `FM104.autoIdle` (70) ticks sin ningún toque —un
   poco más de un segundo— lo maneja la IA, y con `activeAI` el equipo entero
   pasa a la IA completa del modo mirar (jugando, tus compañeros usan una IA
   más simple: se acomodan y la pelota la juega el que manejás). Cartel
   `#fm-auto` arriba; cualquier toque devuelve el control.

⚠️ Y los pases y despejes tuyos no marcaban `p._solto` (Fase 100): el que
pasaba recibía IA al instante (el control salta al receptor) y podía volver a
patear la pelota que acababa de soltar.

Medido después, 8 partidos cada uno:

| | resultado | goles | faltas | amarillas | rojas |
|---|---|---|---|---|---|
| quieto (piloto automático) | G2 E4 P2 | 1,38-1,25 | 3,9 | 1,4 | 0 |
| botsin | G2 E3 P3 | 1,5-1,75 | 7,5 | 3,3 | 0,13 |
| bot (barre a lo loco) | G2 E2 P4 | 1,25-1,75 | 12,3 | 5,6 | **1,6** |
| mirar (control) | G4 E1 P3 | 1,63-0,88 | 7,1 | 2,0 | 0 |

⚠️ **Las rojas del bot que barre son el castigo de barrer de atrás** y no se
tocaron: la barrida que toca al rival sin llegar a la pelota de atrás es falta
el 85% de las veces, y si iba solo al arco es el último hombre. La pantalla de
controles ahora lo dice.

Y el remate aislado (120 por caso, sólo contra el arquero): **11 m 24-34%**,
16 m 19-26%, 20 m 16%, 25 m 12%. Antes, 0 en todos.

### El arquero: dos errores que se compensaban

Midiendo el remate tuyo apareció que en el 11v11 **mirado** también había dos
errores, y que el balance de goles estaba calibrado con los dos adentro:

- **La IA apuntaba siempre al mismo palo.** Los tres remates de `fmAI` le
  pasaban `0` como centro del arco a `fmAim`, así que `gk.y-0` daba siempre
  positivo y `lado` era siempre −1. Ahora le pasan `mid` (`FM104.aimMid`).
- **El arquero adelantado se estiraba hasta la línea.** La estirada se medía
  hasta donde la pelota cruzaría la línea del arco, no hasta donde le pasa A
  ÉL. Con el arquero achicando 5-6 m adelante, se le pedía llegar a un punto
  que la pelota todavía no alcanzó: **salir a achicar lo hacía peor arquero**.
  Medido: en casi todos los goles el arquero estaba a 140-160 px de su línea y
  ni la tocó. `FM104.cruceGK`.
- **Y el arquero vencido despejaba con los pies.** La guarda `_gkPass` estaba
  en las manos (`fmBodyBall`) y no en la rama de `fmAI` que llama a
  `fmArqueroSaca`: la pelota que le ganaba pasaba a menos de `p.r+20` y la
  sacaba igual al cuadro siguiente. Medido: de 1,63 veces por partido que el
  remate le ganaba al arquero, **sólo 0,25 terminaban en gol**. `FM104.pies`.

Las tres apagadas reproducen la versión anterior **hash por hash** (16
partidos, `--vs`), así que lo que movieron es de ellas. Prendidas sin más, los
goles iban de 2,25 a 3,7: el arquero estaba calibrado con los errores. Se
recalibró la atajada (`FM104.llega`, que suma a `llega` en `fmBodyBall`):

| `llega` | 0 | 0,10 | 0,12 | 0,20 |
|---|---|---|---|---|
| goles (2 semillas × 16) | 3,1-3,8 | 2,38-3,25 | **2,25-3,19** | 2,06-2,69 |

Final, 32 partidos mirados contra la versión anterior:

| | antes | ahora | real |
|---|---|---|---|
| goles | 2,47 | 2,72 | 2,5-3,0 |
| al arco | 6,7 | **8,8** | 8-9 |
| goles / al arco | 37% | **31%** | 31% |
| pases | 166 | 158 | — |
| faltas | 8,5 | 7,7 | — |

⚠️ **El alcance del arquero (`FM76.alcance`) no era la perilla**: con la
puntería arreglada, de 1 a 1,24 los goles casi no se movían (3,69 → 3,56). Lo
que pasaba era la geometría de la estirada, no el tamaño.

⚠️ **Dos semillas dan 0,9 goles de diferencia** sobre el mismo código (3,19
contra 2,25). Con 16 partidos no se puede calibrar: hacen falta las dos.

### Las jugadas clave: el penal y el tiro libre esperaban para siempre

Medido en tiempo real sin tocar nada: el penal y el tiro libre a favor
**esperaban el toque indefinidamente** — el partido quedó clavado 4 minutos.
Las demás jugadas se resuelven solas a los 4-8 segundos. Ahora, a
`S104.DECIDE` (540 ticks, ~9 s) sin patear, patea solo, con "Patea solo en N"
desde `S104.AVISO`. Y en el penal **tocar el arco patea ahí** (antes sólo
servía tocar la pelota chica de abajo a la derecha, y tocar el arco no hacía
nada).

Medido después: los partidos de jugadas clave duran **35-67 segundos** sin
tocar nada o tocando al azar, 0 errores. Con las jugadas en 3D y sin placa de
video tardan 2-3 veces más: `sitLoop` topea el paso en 2,5 (24 fps) y abajo de
eso la jugada se hace lenta. 🛑 Con GPU no se midió.

### Fluidez

Medido con la CPU ×4 (`Emulation.setCPUThrottlingRate`, un celular de gama
media):

| | antes | ahora |
|---|---|---|
| simular un partido de liga | 0,6-1,0 s | 0,13-0,47 s |
| simular 40 partidos seguidos | 32 s | **12 s** |
| entrar al Mercado (hasta pintar) | 467 ms | ~150-230 ms |
| entrar a Cuerpo Técnico | 255-300 ms | ~40-240 ms |
| abrir el juego | 1,0 s | 1,0 s |
| 11v11 en 2D | 57 fps | 60 fps |

Cuatro causas:

1. **Guardar era el 75% de simular un partido** (3,2 MB, 100 ms; 400 con la CPU
   lenta). El fin de partido hacía `saveFlush()`. Ahora pide `saveSoon(400)`:
   el resumen aparece primero, y la seguidilla —un bucle síncrono— junta los
   40 guardados en uno. `saveSoon(ms)` acepta un plazo más corto, nunca lo
   alarga.
   ⚠️ **En el celular `beforeunload` casi nunca llega.** Se guarda lo pendiente
   en `pagehide` y en `visibilitychange` a `hidden`, que es lo que sí llega
   cuando cerrás la app o cambiás de pestaña. Antes el agrupado de 900 ms
   dependía de un evento que en el teléfono no existe.
2. **`fUISync` forzaba el reacomodo de toda la página** leyendo
   `scrollWidth`/`offsetLeft` de la barra justo después de redibujar la
   pestaña: el perfilador lo marcó como el 75% de entrar al Mercado. Va en el
   cuadro siguiente.
3. **`irTab` volvía el scroll arriba DESPUÉS de redibujar**, que obliga a
   reacomodar la pestaña nueva para saber hasta dónde se puede scrollear. Va
   antes.
4. **El Mercado dibujaba 150 filas y la lista de técnicos 40 `.card` con vidrio
   real.** El Mercado va de a 50 (`MK_PAGINA`, botón "Mostrar más", cambiar un
   filtro vuelve a la primera página; estado fuera de `G`) y cinco listas que
   tenían `.card` por fila (técnicos, juveniles, ofertas, ojeadores,
   negociaciones) pasaron a `.mpanel` — la regla de siempre: el vidrio va en
   los contenedores, no en las filas.

⚠️ **Medir una pestaña hasta el cuadro pintado, no sólo el JS.** Con la CPU
lenta, el mismo cambio daba 3 ms de JS y 300 de pintar. Y es ruidoso: dos
corridas del mismo código dan 145 y 228 ms en el Mercado.

### Lo que se midió y está bien

- **Frenos obligatorios por temporada** (dilemas, prensa, lesiones, clásico):
  1-3 en ~55 partidos (Boca, River, Racing).
- **El 11v11 no se traba**: 0 tramos de 300+ ticks con la pelota quieta en
  juego, en los tres modos.
- **El cambio automático de jugador** salta ~330-400 veces por partido (cada
  ~1 s): es el más cercano a la pelota, como en cualquier juego de fútbol.

`tests/fase104.js`, **26 checks**.

## Fase 105: el pase hacia donde apuntás, la repetición del gol y la cancha 3D

El presidente: *"¿podemos mejorar los gráficos y la jugabilidad? Hacerlo más
parecido al PES 6"*. Se tomó lo que hace que un juego de fútbol de consola se
sienta así —el pase hacia donde apuntás, un botón para el filtrado, la
repetición del gol, la cancha de transmisión— y **no** su aspecto, sus nombres
ni sus menús.

### El pase va hacia donde apuntás

`fmPass` mandaba **siempre** el pase al compañero más cercano adelantado,
apuntaras donde apuntaras: no se podía abrir a la banda, tocar para atrás ni
elegir a quién. Ahora `fmPaseDir` lee el joystick y `fmReceptor` elige del
cono de 66° (cos ≥ 0,40) hacia donde apuntás.

- ⚠️ **Manda el ÁNGULO, no la distancia.** Con `d·(1+(1−cos)·2,4)`, apuntándole
  derecho a uno a 30 m ganaba el que estaba a 8 m y 60° corrido: medido, **36 de
  90** pases iban al apuntado. Con `d·0,4 + 12 por grado`, los que no van al
  apuntado van a uno que está casi en la misma línea (≤15°) y más cerca, o sea
  en el camino. Una línea con un rival adentro suma 160 (`fmLineaTapada`).
- Para atrás anda (si no hay nadie en el cono, se abre a 90° y entra el
  arquero con cos ≥ 0,6). Al arquero, sólo apuntándole (cos ≥ 0,85).
- ⚠️ **Sin joystick, el pase de siempre.** Restringir el pase sin apuntar al
  cono de "hacia donde corrés" daba, con el bot, **0 victorias en 8** contra
  G2 E3 P3; con la dirección apagada daba exactamente lo de antes, partido por
  partido. Por eso la dirección sólo manda cuando `dir.dado`.
- El **elevado** (C) también: apuntando lejos del área elige por dirección y
  alcance, y apuntando para atrás o al otro costado es un cambio de frente,
  no un centro.
- **F = pase filtrado** (tecla V, botón nuevo al lado de B): al que pica en
  la dirección del joystick, a la pelota al espacio delante de él. Mantener B
  sigue siendo filtrado, como antes.
- **F sin pelota = doble presión** (`fmDoblePresion`): mientras lo mantenés, el
  compañero más cercano a la pelota va al portador. ⚠️ Corre después de la IA y
  toca **sólo la velocidad**: llamar a `fmMove` lo movía dos veces por tick y
  corría al doble.

Medido con el bot del modo JUGAR (8 partidos por versión). El resultado queda
dentro del ruido (G1 E3 P4 contra G2 E3 P3 tocando sin apuntar; G2 E3 P3 contra
G3 E1 P4 apuntando), y los **pases completados suben**: 157 contra 92 (20%
contra 12%) y 109 contra 57 (17% contra 10%), contando el primero que la toca a
menos de 24 px.
⚠️ El bot "sin apuntar" en realidad suelta B con el joystick hacia el arco (el
tick en que suelta ya está corriendo), así que mide el pase con dirección; fue
lo que confundió la primera medición.

### La repetición del gol

`fmRpGrabar` (al final de `fmTick`) guarda cada tick de juego —posición,
velocidad y postura de los 22 y la pelota— en un buffer circular de
`Float32Array` (284 ticks). Al gol, a `RP.desde` (55) ticks de festejo, `fmLoop`
deja de avanzar el partido y dibuja lo grabado: `RP.tick` (260) ticks a 0,9× y
los últimos `RP.lenta` (95) en cámara lenta, con franjas de cine y el cartel
**REPETICIÓN**. En 3D tiene su propia cámara, baja y de tres cuartos desde
atrás del que hizo el gol.

- El estado vivo se **guarda, se pisa con el cuadro grabado, se dibuja y se
  restaura** en el mismo cuadro (`fmRpPoner` / `fmRpSacar`, también la fase,
  así no sale el velo de pelota parada). Verificado: el reloj del partido no
  se mueve y el estado vivo queda idéntico mientras dura.
- ⚠️ **No cambia el partido.** No usa azar y el arnés (que llama a `fmTick`
  sin `fmLoop`) da el mismo hash con y sin grabación; `tools/arnes11.js` contra
  la versión anterior: **0↑ 0↓ en las 11 métricas**.
- No cruza una pelota parada ni el saque del medio (`_rpCorte`). ⚠️ El corte no
  se toma en la fase del festejo: la primera versión lo hacía y no quedaba nada
  que repetir.
- Sólo a ×1 y con `dt_replay` prendido (del navegador; interruptor en la
  ayuda). Se saltea tocando la pantalla o cualquier tecla. `fmSimularResto` y
  `fmClean` la cortan.

### La cancha 3D

- ⚠️ **Todo lo dibujado en un canvas salía lavado.** Las texturas de canvas se
  cargaban sin espacio de color, o sea como lineales, y la salida las
  codificaba a sRGB: el verde `#3a9a44` del pasto se veía verde pastel. Los
  materiales de color liso venían bien, por eso los jugadores no se notaban.
  Ahora todas pasan por `_e3dTex` (sRGB; la sombra, que es sólo alfa, no). Las
  luces subieron un poco (hemisférica 1,12, sol 1,7) porque la escena "clara"
  de antes era el error.
- **El pasto** (`_e3dCanchaTex`): 2048 px (antes 1024), filtrado anisotrópico,
  grano, desgaste frente a los arcos y **todas** las líneas (faltaban los
  puntos penales, las medialunas y los arcos de córner).
- **Los arcos** (`_e3dArcos`): palos redondos y red de verdad (costados, techo y
  fondo con una malla transparente), en vez de una caja blanca al 25%.
- **Banderines** y **carteles LED** alrededor de la cancha (`_e3dCarteles`),
  que corren despacio. ⚠️ Sin marcas reales: el club local, "DIRECTOR
  TÉCNICO", la liga y la temporada.
- **Cielo** con degradé (`_e3dCielo`), una esfera de 820 m sin niebla.
- **La gente se mueve** (en la GPU: `onBeforeCompile` del material de la
  `InstancedMesh`, la fase sale de la posición de cada uno) y **salta con el
  gol de la casa**, también en la repetición. Las bandejas sin el color del
  club pasaron de blanco a gris oscuro: el blanco con la gente encima se leía
  como ruido.
- **El nombre del que manejás va arriba de su cabeza**, con su energía abajo
  (antes era un cartel fijo al pie que pisaba el radar).
- **Celular acostado** (`max-height:500px`): el radar va arriba a la derecha y
  más chico, en 3D y en 2D. Abajo al medio tapaba la jugada.
- Lo aprovechan las tres escenas: el 11v11, las jugadas clave y el visor del
  estadio.

Medido en Chromium sin placa de video: dibujar un cuadro cuesta lo mismo que
antes (2 ms de mediana, mismas llamadas de dibujo, ~100.000 triángulos) y
**0 llamadas a `Math.random`** al dibujar.
🛑 Sigue sin medirse en un celular de verdad.

### Lo que no se hizo

- **Camisetas con rayas o bandas**: los kits son dos colores (`c1`, `c2`) y no
  hay un dato de diseño por club. Sería una tabla nueva a mano.
- **Sprint con botón en el celular**: ya existe (joystick al borde = sprint).
- **Patear por arriba del travesaño cargando de más**: tocaría la calibración
  de goles de la Fase 104, que costó dos semillas de 16 partidos.

`tests/fase105.js`, **25 checks**.

## Fase 106: el arquero que vuela, el lateral con las manos y el movimiento sin tirones

El presidente: *"mejorar las físicas, algo parecido al PES: ver al arquero volar
de palo a palo, gráficos de pases, tacos, chilenas, todo más fluido, el arquero
que achique, el lateral con la mano, los cabezazos"*. Casi todo es DIBUJO de lo
que el motor ya hacía; lo único que cambia el partido es el achique, y se midió.

### Un observador del motor que no toca el partido

Todo lo nuevo sale de `fm106Post(f)`, que corre al final de cada tick de juego
(y al principio, por los toques de la pelota parada). **No usa azar y sólo
escribe campos que lee el dibujo** (`_toqK`, `_toqT`, `_dvT0`, `_dvTc`, `_dvY`,
`_dvH`, `b._air0`, `b._mano`). Medido con el arnés contra la versión anterior:
**0↑ 0↓ en las 11 métricas, partido por partido** (con el achique apagado).

- **Cada patada pasa por `fmPatea(p)`**: las 19 líneas que hacían
  `p._kickT=9` ahora lo llaman, y eso encola el toque. Si agregás una patada
  nueva, usá `fmPatea`, no `_kickT=9`.
- **El toque se clasifica** (`fmToqueClasif`) con la altura de la pelota ANTES
  del tick (`f._bAirIni`) y con hacia dónde salió contra hacia dónde corría:
  cabeza (≥1,45 m), chilena (0,7-1,45 m, remate, de espaldas: cos < −0,45),
  volea, pecho (la baja sin rematar, `fmToqueAereo` desde `fmBodyBall`), taco
  y pie. El lateral es el primer toque del que lo saca (`f._lat106`, lo pone
  `fmDoRestart`).
- ⚠️ **El taco salía 15 veces por partido** con cos < −0,72 y 1,0 de velocidad:
  el motor no frena para pasar para atrás. Con −0,94 y 2,0 quedan **1,6-1,9**;
  el resto se dibuja como un giro (el que la toca mira para donde la manda).
- Medido por partido: pie ~165, lateral con las manos ~7, cabezazo 3-5, pecho
  ~1, taco ~1,7, volea 0,1-0,4. **Chilenas casi nunca**: salen solas cuando se
  da la geometría, no se fuerzan.
- Relato nuevo: «🚲 ¡De chilena!», «💥 De volea», «🗣️ Cabezazo de…», «👠 De
  taco». Uno cada 45 ticks como mucho (la chilena siempre).

### La altura de la pelota estaba mal desde siempre

`b.air` son los ticks que le quedan de vuelo, y el 3D dibujaba
`sin(min(1,air/60)·π)·5`: **un centro de 200 ticks se veía RODANDO por el piso
140 ticks** y recién al final subía y bajaba (en 2D igual, con 52 px). Ahora
`fmAlturaM(air, air0)` es una parábola sobre el vuelo entero (`b._air0`, con
cuánto salió) y la altura de la comba es la que hace falta para que **a 13
ticks del final esté a 2,2 m**, que es exactamente lo que supone el motor
(`b.air<=13` se disputa de cabeza). Un pelotazo largo pasa a 9 m por el medio.
`fmAlturaPelota(f)` suma el lateral que sale de las manos y la que tiene
agarrada el arquero.

### El arquero vuela

Al salir un remate, `fmEstiradaArmar` calcula **con la misma proyección que
`fmBodyBall`** cuándo y dónde le pasa la pelota al arquero y hasta dónde le da
el alcance (`reachG`). `fmAnim106` arma la curva: arranca 24 ticks antes del
contacto, se estira, cae al piso y se levanta (34 ticks después). Tres tipos
según cuánto se tiene que correr: **frente** (<16 px: se agacha con las manos
adelante), **paso** y **vuelo** (de costado, los brazos por encima de la
cabeza, levantado hasta la altura de la pelota).

- En 3D el cuerpo hace el alcance: los pies se corren poco y la mano llega a la
  pelota (como una estirada de verdad); si la agarró, la pelota se dibuja en
  sus manos (`J._manos`).
- No se tira a un remate que se va lejos, y si la desvían antes de que arranque
  cancela (la pelota cambió de sentido o perdió fuerza: `g._dvV`).
- ⚠️ `_dvT0=0` quiere decir "no se está tirando": con `f.ticks` en 0 se guarda
  0,001.

### El achique: el único cambio de motor, medido

`FM106.achique`: un rival con la pelota de frente al arco, a 0,8-1,6 del largo
del área y **sin ningún compañero entre él y el arco** → el arquero sale sobre
la línea pelota–centro del arco a `0,3·D` (tope 0,42 del área, ~8 m) y se
planta. `FM106.angulo`: fuera de eso se para sobre esa misma línea en vez de
pegarse al palo del lado de la pelota (con la pelota abierta a 30 m quedaba en
el primer palo y el cruzado entraba solo).

⚠️ **Un arquero mejor ubicado ataja más, y hubo que recalibrar.** Arnés, 2
semillas × 16 partidos contra la versión anterior:

| | goles | al arco | pareado |
|---|---|---|---|
| antes | 2,75 | 9,0 | — |
| achique + ángulo, `llega` 0,12 | 2,10 | 9,4 | 10↑ 18↓ |
| `llega` 0,06 | 2,50 | 9,5 | 13↑ 16↓ |
| **`llega` 0,02** | **2,85** | **9,9** | **15↑ 14↓** |

`FM104.llega` (la suma a la chance de llegar del arquero) bajó de **0,12 a
0,02**: es la misma calibración de la Fase 104 con un arquero que ahora está
donde tiene que estar. Achica 7-9 veces por partido; el resto de las métricas,
dentro del ruido.

Modo JUGAR, el bot que encara (Fase 104), 3 semillas × 8: **goles a favor 1,21
antes y 1,21 ahora**, en contra 2,25 → 1,71. La primera semilla sola daba la
mitad de goles: era ruido. Hacen falta las tres.

### El movimiento, interpolado

El motor avanza a pasos fijos de 9,3 ms y el cuadro cae cuando cae: en 2D hay
cuadros de 1 paso y de 2, y en 3D (×0,55) de 0 y de 2. `fmLoop` guarda dónde
estaba cada uno antes de los últimos pasos (`fmInterpGuardar`) y dibuja entre
eso y el estado actual según lo que sobra del acumulador (`fmInterpPoner` /
`fmInterpSacar`, el mismo truco de guardar-pisar-restaurar de la repetición).
Un paso de demora (9 ms). Un salto de más de 70 px (pelota parada) no se
interpola, y la repetición se dibuja entre dos cuadros grabados.

Medido simulando cuadros de 60 fps (cuánto cambia el paso de un cuadro al
siguiente, sobre los 22 y la pelota):

| | sin | con |
|---|---|---|
| 2D, cuadros parejos | 0,28 | **0,04** |
| 3D, cuadros parejos | 0,054 | **0,021** |
| 2D, reloj irregular (±2,5 ms) | 0,27 | 0,13 |
| 3D, reloj irregular | 0,17 | 0,12 |

⚠️ **No lo midas en el navegador sin placa de video**: ahí el 3D va a 8
cuadros por segundo (7 pasos por cuadro) y la interpolación no se nota. Hay
que emular los cuadros de 60 fps llamando a `fmLoop(ts)` con el reloj fijo.

### Pases y la pelota

- **El receptor del pase se marca mientras cargás B** (aro verde y una línea en
  el pasto, en 3D y en 2D). Sale de `fmPaseQuien`, que es la elección de
  `fmPass` separada en una función pura (sin azar): lo que se marca es
  exactamente a quién va. Verificado: 140 de 140.
- **Estela** de la pelota cuando va rápida o alta (3D: 9 esferas que se achican).
- El 2D usa la misma altura (10,4 px por metro).

### Poses (3D en `e3dFab.anim`, 2D en `drawP3`)

La animación va ENCIMA de la pose de correr. Cabezazo (salta, se arquea y
cabecea), chilena (sube, se acuesta de espaldas en el aire, la pierna pasa por
arriba de la cabeza, cae), volea (de costado, la pierna alta), pecho, taco (la
pierna para atrás), lateral (la pelota arriba de la cabeza con las dos manos,
mirando a la cancha, y el envío) y la que el arquero agarra alta (salta con los
brazos arriba) o baja (se agacha).

- `posar` acepta `o.yaw` para fijar hacia dónde mira: la chilena mira para el
  lado contrario de donde sale la pelota y el arquero sigue mirando al que
  remató mientras vuela.
- La repetición guarda los toques y la estirada como EDAD, no como tick
  (`_RP_POR` = 14): durante la repetición el reloj está quieto.
- Costo: el cuadro 3D pasa de 2,1 a 2,4-2,6 ms de mediana. **0 Math.random al
  dibujar.**

### Lo que no se hizo

- **Chilenas forzadas**: salen cuando el motor las da (de espaldas, la pelota a
  la cintura, remate). Forzarlas sería inventar un toque que no pasó.
- **El lateral sigue siendo un pase del motor** (con el pie, por dentro): lo que
  cambia es el dibujo. ~1,5 por partido el que lo saca se la lleva caminando en
  vez de pasarla, y ahí no hay envío con las manos que mostrar.
- 🛑 Igual que siempre: **sin medir en un celular de verdad**.

`tests/fase106.js`, **45 checks** (corre el arnés con `--det`).

## Fase 107: presidente y DT a la vez, estrategias que cambian el partido, entrenamiento con techo, "noche de partido"

El presidente mandó capturas de un juego de mánager y pidió: interfaz en ese
estilo (no igual), letra más profesional, paneles, mejores colores, más cosas
para hacer, **ser presidente y DT a la vez**, más variables de táctica y
mejoras en el entrenamiento. Se tomó el GÉNERO (tablero de paneles, botón
Continuar, tarjetas de estrategia con barra defensa–ataque) con identidad
propia; no se copió el aspecto de ese juego.

### El rol "Presidente y DT" no es un tercer modo: se deriva

Ya existía escondido: el **DT personalizado** (`customProf`) en modo
presidente, con el botón "🎯 Ponerme de DT" de Táctica. Lo nuevo:

- Tercer botón en el inicio (`data-m="ambos"`, `_modoSel`/`dt_modo` aceptan
  `'ambos'`). `G.modo` sigue en `'pres'` y **`modoAmbos()` / `rolJuego()` se
  derivan** de `!modoDT() && dtIsMine()`: contratar un técnico de verdad te
  devuelve al rol de presidente solo, sin un campo que se desincronice.
- `modoAmbosArmar()` (desde `initGame`): DT "Vos" de **media 68** con la idea
  de juego del que estaba, como el modo DT. El técnico que estaba **vuelve al
  mercado** (`dtVuelveAlMercado`: si no estaba en `G.dtPool`, entra).
- Nadie te pide nada ni se pelea con vos: `genDtRequest` no corre, `setDtRel`
  no mueve nada, `openDtTalk` avisa que el técnico sos vos, y en el celular la
  pestaña del DT es el **🧢 Ayudante de campo** (`rPhoneAyudante`,
  `ayudanteInforme`): qué nos falta, el físico, quién viene bien, cómo juega
  el rival (con la estrategia que mejor le calza) y los pibes. Todo con datos.
  `weeklyDtVoice` pasa a `weeklyAyudanteVoz`.
- ⚠️ **Ponerte de DT ya no es gratis** si hay un técnico con contrato:
  `confirmCustomDT` cobra su cláusula (`_cdtClausula`, la cuenta de `fireDT`)
  y el que estaba vuelve al mercado. Antes desaparecía sin cobrar. Y el DT
  propio nuevo arranca en **68** (antes 75 de regalo); editándolo conserva
  media y atributos.
- La cabecera dice "Presidente y DT". De paso: el chat decía **"le faltan true
  semanas"** (`p.injWeeks||p.injured`, y `injured` es booleano). Ahora
  `injuredWeeks`.

### ⚠️ La táctica no cambiaba la simulación: el tope se la comía

Medido antes de tocar: `tacMod` (con techo ±0,045) quedaba **clavado en el
techo** en Boca y San Martín, porque la mentalidad Ofensiva sumaba +0,07 sola.
Ofensivo era un bono gratis, Defensivo una pérdida segura, y el planteo
(`tFit`) se sumaba adentro del mismo tope: elegir bien o mal no movía nada.

- **El plan va aparte**: `planFit(prof,xi,gap)` es la cuenta de la Fase 75
  sacada a una función (la usan `matchStrengths` y la pantalla), y entra como
  `S.planMod` (tope ±0,075) **fuera del tope de tacMod**, por `PLAN_PUNTOS=24`:
  al tope son **+0,18 goles esperados**. Presionar con piernas suma (+0,066 de
  tFit) y sin piernas resta (−0,057); la contra rinde más contra un rival mejor.
- **La mentalidad es un ida y vuelta** (`MENT_XG`, en `xgDeS`): Ofensiva ×1,13
  tus goles y ×1,17 los del rival; Defensiva ×0,84 y ×0,82. Con Poisson, el
  favorito saca +0,05 puntos por partido atacando (2,389 → 2,436) y el que
  corre de atrás +0,07 cerrándose (0,427 → 0,497). Equilibrada = lo de siempre.
- Se fueron los bonos sueltos `pressure==='Alta'` +0,02 y `tempo==='Rápido'`
  +0,02: eran sin condición, y su efecto de verdad está en el plan.
- **`TAC_CENTRO` 0,042 → 0,040**, medido: sin la mentalidad ni el plan adentro,
  el desvío medio que entra a `xgDeS` sobre los 30 clubes de la Liga ARG y los
  20 de LaLiga quedaba 0,1 puntos más abajo que antes. `fase82` sigue verde:
  Boca 2,16 contra 2,08 de la IA, San Martín 0,53 contra 0,67.
- Una `G._S` vieja no tiene `planMod` ni `ment` y da lo mismo que antes.

### Estrategias (`ESTRATEGIAS`, `rStyle`)

Siete juegos completos de perillas (`TAC_INSTR`) + mentalidad: Tener la
pelota, Presión alta, Contraataque, Por las bandas, Juego directo, Salir desde
atrás y Cerrar el arco; si tocás una perilla suelta, jugás **"Tu idea"**
(`'propia'`). `estrategiaActual()` se **deriva** de las perillas, no se guarda.
Cada tarjeta muestra la barra defensa–ataque (`estrategiaAtaque`, sólo
dibujo), **cuánto le calza a tu once contra el próximo rival** (misma cuenta
que la simulación, `estrategiasLectura`, que guarda y restaura `G._S` y
`G._tacFit` porque `matchStrengths` los escribe) y la familiaridad.

⚠️ **Los cinco "estilos" de antes (Posesión equilibrada, Ataque directo…)
guardaban un texto en `G.style` que no leía nadie.**

**Familiaridad** (`G.tacFamPor`, por estrategia, números planos): a 0% se le
saca el 40% al plan, a 100% el 100% (`tacFamMult`). Una nueva arranca en 40,
"tu idea" (la heredada) en 80; la que usás sube 5 por semana
(`tacFamSemana`, en el bloque semanal), las otras bajan 1,5 hasta 30, y la
sesión táctica suma 12. Con un DT de la IA vale 85 fijo (el plantel ya conoce
su idea). Sólo se eligen con DT propio (`tacBloqueada`).

### Entrenamiento

- ⚠️ **La sesión de la semana daba +2 a TODO el plantel, gratis y sin techo**:
  en una temporada llevaba la velocidad del plantel entero a 99. Ahora
  (`SESIONES`, `doTrain`) sube +1 (+2 a los de 21 o menos) sólo hasta el techo
  de cada uno (`techoAttr`: media+8, o potencial+4 en los de 23 o menos), y
  velocidad y físico cansan (−3 / −4). Nuevas: **Pases**, **Táctica**
  (familiaridad +12; con DT de la IA, química +3) y **Recuperación** (físico
  +8, moral +2).
- ⚠️ **La clase particular le subía la MEDIA**: +3 al atributo y si el
  promedio pasaba la media, media+1. Dos clases = un punto: con €2M un 70
  llegaba a 80, salteando las notas de la Fase 76. Ahora +2 al atributo, una
  por jugador cada 4 semanas (`IND_CADA`), con techo, y la media no se toca.
- **Foco individual** (`p._foco`, gratis): ~1 punto cada 4 semanas en un pibe,
  6 en uno de 24-29 y 10 en un veterano, hasta su techo (`focoSemana`, desde
  `weeklyTraining`). El acumulador se redondea: `0,1×20` daba 1,9999 y el
  segundo punto no llegaba nunca.

### La interfaz: "noche de partido"

Bloque CSS al final del `<head>`, que pisa a la Fase 96 sin tocar ids ni
pestañas. Lo memorable es UNO: la **barra de mando** con la fecha y el botón
**Continuar** (`continuar()` / `continuarQue()` / `rContinuar()`), que lleva
el juego al próximo momento desde cualquier pantalla: lo que te frena
(destitución, dilema, prensa), el día del armado, la previa el día del partido
(se marca, y vos elegís jugarlo o simularlo; **no juega nada solo**), pasar
una semana vacía, o hasta el día del partido.

- Letra: **Archivo variable** (`fonts/ArchivoVar-*.woff2`, 176 KB, SIL OFL,
  bajada de Google Fonts una vez y guardada local; `sw.js` la cachea sola
  porque lee `fonts.css`) para títulos, botones, navegación y números
  (`font-stretch` 84-90%, `tabular-nums`); el texto sigue en Plus Jakarta
  Sans. Las plantillas con `font-family:'Rajdhani'` o `'Chakra Petch'` en
  línea se pisan por selector de atributo, sin tocar cada una.
- Paneles: cada `.card` con `.ctitle` arriba tiene una franja de cabecera con
  el tic del acento. Contraste medido: el gris más claro (`--t3`) da 5,2:1
  sobre el panel más claro; todo pasa AA.
- **Central**: las cuatro tarjetas con dibujos (Celular, Noticias, Tabla,
  Redes) son ahora paneles con datos (`rOvTiles`): Bandeja (últimos
  mensajes), Tu equipo (estrategia, familiaridad, lesionados, suspendidos,
  cansados), el que viene en racha (por las notas) y Mercado (ventana,
  ofertas, negociaciones, firmas). En el celular van a lo ancho.
- Las tarjetas de estrategia, de sesión y del foco individual **no llevan
  `backdrop-filter`** (son filas): el test lo verifica.
- El tablero de chapa del inicio se queda: es la tapa.

### Lo que se pidió y no se hizo

- **Jugar el partido en Dream League Soccer**: DLS no tiene cómo importar
  planteles ni devolver el resultado. Meterle los nuestros es descompilar y
  modificar el APK (contra sus condiciones; el presidente tiene además una
  copia bajada de internet). No se hace. La alternativa propuesta para la
  fase siguiente: planilla del partido + camisetas para la opción oficial de
  DLS de cargar kits por URL + cargar el resultado a mano. La altura, el pie,
  la nacionalidad y las estadísticas **ya están en la base**.
- El ±0,18 de un plan perfecto es modesto a propósito: un buen planteo no
  reemplaza tener mejores jugadores (la regla de la Fase 82). La diferencia
  típica entre estrategias con un plantel parejo es 0,03-0,06 goles por
  partido, y crece con un plantel extremo (muy rápido, muy técnico, muy lento).
- 🛑 Como siempre: **sin medir en un celular de verdad**.

### Los tests viejos que hubo que tocar, y por qué

- `fase83` y `fase92` contaban **exactamente dos** botones de rol: ahora son tres.
- `fase96` verificaba la chapa (cabecera verde, números en placas crema), que
  esta fase reemplaza a propósito. Los chequeos de lo que la chapa resolvía
  (cabecera que se lee, números legibles, sección activa marcada, sin
  mayúsculas forzadas, vidrio en las tarjetas) siguen, contra lo nuevo.
- `fase94` armaba al lesionado con `injured=3` / `injWeeks=3`, campos que el
  juego no usa (pone `injured=true` e `injuredWeeks`): el test pasaba con un
  dato que el juego nunca produce, y el juego real decía "le faltan true
  semanas". Y su "el DT contesta" esperaba 1,7 s fijos: ahora espera la
  respuesta con tope de 5 s (era el flaky anotado en la Fase 102).
- `fase79` agarró un problema real: con la letra nueva, las cinco pestañas del
  Mercado quedaban 15 px más anchas que un celular de 360. Achicadas, y la
  fila scrollea si hace falta.

`tests/fase107.js`, **61 checks**. Regresión: 39 de 39 en verde.

## Fase 108: jugarlo en otro juego (planilla, camisetas por URL y el resultado a mano)

El presidente quería jugar los partidos en Dream League Soccer y que todo lo
demás pasara acá, primero "saltando a un APK" y después metiéndole los
planteles con archivos de datos editados (`profile.dat` / `obb`) como los que
circulan. **Eso no se hizo y no se va a hacer**: es descifrar el formato
privado de DLS y fabricar archivos que se hagan pasar por suyos, sobre una
copia bajada de internet, y además no se puede probar desde acá. DLS tampoco
tiene cómo importar planteles ni devolver un resultado. Lo que sí se hizo usa
sólo lo que el otro juego ya ofrece:

- **Planilla** (`ojPlanilla`, botón 🎮 en la portada y en la previa): los dos
  onces con dorsal, puesto, altura, pie y media, para armar el equipo lo más
  parecido posible. El tuyo es el que va a jugar (`dtPicksXI`, como la previa);
  el del rival sale de sus jugadores de verdad con el dibujo de su técnico
  (`ojOnceRival`). ⚠️ La base trae **dorsales genéricos por puesto** (tres "4"
  en una defensa): en la planilla cada uno lleva uno distinto. ⚠️ Hay
  homónimos entre ligas: gana la liga del partido. Se copia como texto.
- **Camisetas y escudo por dirección web** (`netlify/functions/kit.js`, sin
  dependencias: el PNG se arma a mano con `zlib`). DLS tiene la opción oficial
  de bajarlos desde una URL. `/kit/<c1>-<c2>-<liso|franja|rayas|mitad|arquero>.png`
  y `/kit/<c1>-<c2>-escudo-<LETRAS>.png` (letras de 5×7 dibujadas a mano).
  **El molde de DLS se midió** sobre una camiseta que mandó el presidente: el
  FRENTE va al medio (x 160-352, y 180-376), la ESPALDA arriba y dada vuelta
  (x 180-346, y 0-180), mangas a los costados y pantalón abajo; los dibujos van
  en frente y espalda. La del arquero elige el color que más se separa de las
  dos camisetas. Una dirección mal escrita da 400 (antes "nada" se leía como el
  color `ada`). Desde `file://` las direcciones apuntan al sitio publicado
  (`OJ_SITIO`). ⚠️ Las imágenes sólo existen en el sitio de Netlify (la función
  no corre en local ni en el Worker).
- **El resultado a mano** (`ojResultado` / `ojAplicar`): marcador, quién hizo
  cada gol (el once, el banco o **en contra**) y el minuto, los minutos del
  rival, las tarjetas de tu equipo y la tanda si fue empate. Entra por **el
  mismo camino que el 11v11**: `G._fmRes` para las tarjetas, `providedScorers`
  para los goles, `tiemposDeGoles` para el desglose y `applyMatchResult` +
  `showMatchSummary`; el amistoso por `_amisCerrar`. Queda `m.via='otro'`.
  - ⚠️ **El gol en contra** va como `{og:true}`: no suma a ningún jugador ni a
    la tabla de goleadores (ni la de la liga ni la del torneo).
  - ⚠️ **La tanda cargada** pasa por `G._penManual`, que `tandaPenales` usa una
    vez y borra: el resto de las eliminatorias siguen sorteándose.
  - Sin goleador en algún gol, avisa y no carga nada. El formulario vive en
    `_oj`, fuera de `G`.
- Lo único que viaja al otro juego son las imágenes. **No se lee ni se escribe
  ningún archivo de DLS.**

`tests/fase108.js`, **31 checks** (decodifica los PNG y mira los píxeles).

## Fase 109: el jugador que manejás tiene inercia, toca la pelota y el pase llega

El presidente: *"quiero que la jugabilidad sea lo más parecida a DLS, con los
mismos movimientos y físicas"*. Se tomó la SENSACIÓN de juego (peso del
jugador, la pelota que se toca, el remate con efecto, la pelota que pica, la
cámara que mira adelante) y **no** el aspecto ni nada de DLS. **Todo es del
jugador que manejás o es dibujo**: el 11v11 mirado da el mismo partido, métrica
por métrica (arnés pareado, `0↑ 0↓` en las 11).

Medido antes, con fmCtrl + fmBall aislados (`scratchpad/p109/control.js`):
daba la vuelta a fondo en **7 ticks** y la pelota iba clavada a **24,0-24,7 px**
del centro, y al darse vuelta **saltaba 180° alrededor del cuerpo en un tick**.

### Inercia (`FM109`, `fmMoverHumano`)

| | antes | ahora |
|---|---|---|
| 90% de la velocidad desde parado | 14 ticks | **26** |
| media vuelta a fondo | 7 ticks | **26** (frena, planta y sale; se pasa ~14 px) |
| giro de 90° a fondo | 22 ticks | 16-19 (doblar fuerte cuesta velocidad) |
| velocidad máxima | — | **la misma** (`fmVelTope` es la terminal de fmMove) |

- La IA sigue con `fmMove`: su balance está medido con el arnés. Sólo el que
  manejás tiene la rampa, el giro con tope (`wStop`→`wTop`) y el frenado.
- El rumbo se guarda en `p._hd109` con el tick; si recién agarrás a un jugador,
  sale de su velocidad.

### La pelota: toques a fondo, pegada al trote (`fmConduceHumano`)

- **A fondo la toca adelante y la corre**: 22-34 px, un toque cada ~43 ticks,
  y la pierna se ve en el dibujo. El empujón sale de **cuánto tiene que
  adelantarse** (`toqGan` px, con el rozamiento de fmBall), no de un múltiplo
  de la velocidad: con `v·1,30` un jugador rápido (2,35) la mandaba a 42 px,
  fuera de alcance.
- **Al trote, frenando, preparando un pase o un remate, o doblando fuerte**, va
  pegada y **rodea el cuerpo** (≤9° por tick): nunca lo atraviesa.
- **Soltando el joystick la pisa.** Antes el jugador frenaba, la pelota seguía
  de largo y se cancelaba el remate que estabas cargando (al arco 3,0 → 1,9 por
  partido con el bot, sólo con la inercia).
- Si **un rival está más cerca de la pelota**, la perdiste: no se la vuelve a
  pegar. Es la misma regla de la IA (`f.poss`).
- ⚠️ **Los toques largos son SÓLO a fondo.** Tocarla larga también al trote
  costaba el 17% de la posesión (la IA se la queda apenas no está pegada).

### ⚠️ El pase del que manejás moría a 2,3 de velocidad (bug viejo)

Lo destapó el check de esta fase, y estaba desde siempre: después del pase el
control saltaba al receptor, pero el tick siguiente **el cambio automático te
devolvía al que pasó** (es el más cercano a la pelota los primeros ticks) y la
conducción vieja **le volvía a pegar la pelota al pie con tope de velocidad**.
Medido con un pase de 12 m moviendo el joystick (lo normal en el celular):

| | llegan | velocidad en los primeros 15 ticks |
|---|---|---|
| antes | **0 de 20** | 26% de la salida |
| ahora | **20 de 20** | 86% |

Tres arreglos: mientras viaja tu pase manejás al receptor (`f._pase109`, como
en DLS); recién soltada la pelota no se conduce (`trasPatear`); y el primer
toque amortigua sólo la pelota que **viene** hacia vos (amortiguaba también tu
remate de toque). Con el bot: pases propios completos **17-22% → 33-45%**, y
los cambios de jugador de **~320 a ~120** por partido.

### Bot, 3 semillas × 8 partidos

| bot | antes | ahora |
|---|---|---|
| conduce al trote | 1,21-1,71 · G4 E6 P14 | 1,50-1,54 · G9 E9 P6 |
| conduce a fondo | 1,58-1,29 · G9 E9 P6 | 1,75-1,46 · G9 E9 P6 |

El que corre a fondo con la pelota rinde parecido (pierde algo de posesión por
los toques, que es el riesgo de DLS); el del trote mejora porque los pases ya
no se mueren. No quedó un humano invencible.

### Comba (`fmComba109`, `fmCombaCruce`)

Hasta `combaVent` ticks después de patear, el joystick de costado le da efecto.
⚠️ **La comba no cambia adónde va el remate**: la pelota sale un poco abierta y
vuelve a la línea por la que iba (se resuelve simulando la física de fmBall, en
3 pasos). Sin compensar, efecto para adentro la mandaba al arquero y para
afuera, afuera: no servía y desarmaba la puntería calibrada en la Fase 104.
Panza medida: 8 px a 11 m, ~26 px a 20 m, hasta 48 desde un costado.
⚠️ En el barro el remate se frena antes de la línea: ahí apunta a donde se
frenaba (la primera versión se rendía y no daba efecto).
⚠️ **No se pudo medir si cambia los goles**: en un mano a mano aislado el
arquero achica (Fase 106) y ataja todo desde 11 m, también en la versión vieja.

### Dibujo (no tocan el partido)

- **El pique** (`fmBote109` en `fm106Post` → `b._hB`): al caer de un pelotazo
  pica con la gravedad de su propio vuelo (`g = 8H/T²`), perdiendo dos tercios
  de la altura por pique (1,02 → 0,33 → 0,10 m). Se corta si alguien la toca.
  ⚠️ **La repetición graba un campo más de la pelota** (`st = n·14+8`): el
  check de `fase106` que contaba 7 se actualizó.
- **La pelota pegada del que la lleva** (la IA, o vos al trote) va y viene al
  ritmo del paso (`toqueVis`): en el motor sigue pegada.
- **La cámara se adelanta** hacia donde va la pelota (`camAdel`, tope `camMax`
  7 m), suave, y nada en la pelota parada ni en la repetición.
- 0 `Math.random` al dibujar.

### Lo que no se hizo

- **Los gráficos de DLS**: no se copian. Y la animación de un juego nativo con
  captura de movimiento no se iguala con un 3D de navegador.
- **La IA con inercia**: cambiaría el balance entero del 11v11 (está medido con
  el arnés). Si se hace, es una fase propia con su A/B.

`tests/fase109.js`, **39 checks** (corre el arnés dos veces: ~2 minutos).

## Fase 110: la lista "Para DLS" — a quién buscar y a quién crear

El presidente mandó un video de cómo se arma una "plantilla" en DLS 19: se
crean a mano los jugadores que faltan (Traspasos → **Crear jugador**: nombre,
apellido, puesto, apariencia, pelo, barba, dorsal, pie y nacionalidad) y
después se copia la carpeta `Android/data/<paquete>/files`, que es el
guardado entero. Nadie fabrica el archivo desde afuera. Su pregunta: *¿por qué
faltan tantos jugadores, y cómo sé a quién tengo que crear?*

- ⚠️ **El video usa una versión modificada.** Hay dos "Dream League"
  instaladas (`com.firsttouchgames.dls3` y `dls3cp`), la del video tiene
  16.777.216 monedas y dice "Liga BBVA", y el botón "Crear jugador" sale de
  ahí. Lo de siempre (Fase 108): **no se lee ni se escribe ningún archivo de
  DLS**. El presidente pidió además "crear un paquete y que vos lo modifiques":
  eso es descifrar el formato del guardado y escribir encima, y no se hace.
- **Por qué faltan**: la base del DLS 19 es de 2018 ("©2018 First Touch") y
  trae sólo los jugadores licenciados (la pantalla lo dice: FIFPro), casi
  todo de Europa. En el video hubo que crear a Armani y Lux, que en 2018
  jugaban en River. Y el buscador del DLS tiene "Mostrar no disponibles: No" y
  un valor máximo, que esconden a una parte de los que sí están.

### La lista (`dlsLista` / `dlsRender`)

Se abre desde el **Plantel** (`#btnDls`) y desde la **planilla** (Fase 108),
y no necesita que sea el día del partido. Por jugador: nombre y apellido
separados (`dlsNombre`, con las partículas: Di María, van der Sar; una sola
palabra va al apellido), la sigla de DLS (`DLS_POS`), dorsal, pie (`D`/`I`/`A`),
el país con nombre (`DLS_PAIS`, los ~110 códigos de la base) y la media de tu
partida. Ordenada: primero lo que hay que crear, por línea y por media.

- **Las siglas salen de las tarjetas del video**: PO, LD, LI, CN, MC, MO, MD,
  EX (Cristiano), DC. El volante central defensivo no tiene sigla propia ahí
  (va a MC) y los extremos de los dos lados son EX.
- **La estimación** (`dlsEstima`) carga `players-hist-2018.js` a demanda
  (`cargarTemporada`) y busca el mismo nombre (sin tildes) con el año de
  nacimiento ±1: no figura → **🆕 Crealo**; jugaba en una liga europea
  (`DLS_EUROPA`) → **🔎 Buscalo**; jugaba en otro lado → **probablemente haya
  que crearlo**. Medido con Boca 2026: 13 para crear, 3 para buscar (Paredes,
  Ascacíbar, Battaglia) y 14 probablemente para crear. ⚠️ Es una estimación:
  no tenemos la lista de DLS. Sin la temporada 2018 (sin internet y sin
  guardarla) dice "¿?" en vez de inventar.
- **Las casillas** ("ya lo creé o lo fiché") viven en el navegador
  (`localStorage['dt_dls_creados']`, `{club: [nombres normalizados]}`), **por
  club y no por partida**: otra carrera con el mismo club los conserva tachados
  y un fichaje nuevo aparece pendiente. Es la respuesta a "voy a tener que
  crear todo cada vez": se crea una vez por club y después sólo los nuevos.
  No va a `G` porque es del otro juego, no de la partida. El filtro de la
  pantalla (`_dls`) también está fuera de `G`.
- **📋 Copiar lo que falta**: una línea por jugador con `[CREAR]`/`[BUSCAR]`.
- ⚠️ En el DLS los rivales son los suyos: no hay forma (legítima) de cargarle
  el plantel de cada rival. La lista es para TU equipo.
- Las filas son `.dls-f` **sin `backdrop-filter`** (viven en un modal con
  vidrio) y la casilla mide 30 px para el dedo.
- ⚠️ Los dorsales salen de `p.num`, que en la base son genéricos por puesto
  (un arquero puede tener el 2). Es dato de la base, no de esta fase.

`tests/fase110.js`, **32 checks**.

🔶 **`fase79` ("la tarjeta dice el estado real") también falla con la máquina
cargada**: dio rojo en la regresión y en una corrida suelta mientras seguían
los otros tests, y verde tres veces seguidas corrido solo (y con la versión
anterior). Se suma a `fase80`, `fase90`, `fase94` y `ui-fifa`: si lo ves
rojo, corrélo solo antes de creerle.

## Fase 111: la lista "Para DLS" sigue la temporada

El presidente: *"¿y los fichajes que vas haciendo durante la temporada, y las
subidas o bajadas de valoración?"*. La lista de la Fase 110 sabía a quién
crear; ahora también sabe qué cambió desde que lo cargaste.

- **Al tachar se anota la media** (`dt_dls_creados` pasó de
  `{club:[nombres]}` a `{club:{nombre:{n,r}}}`). `dlsEstado()` compara contra
  el plantel de hoy y devuelve tres cosas:
  - **📈 Cambió la media** (`cambios`): tachado y con otra media que la
    anotada. Dice "79 → 81" y, si subió, "mejoralo en DLS hasta estos
    números"; si bajó, que lo decidís vos (no sabemos si el DLS deja bajarlo).
    **✓ Ya lo actualicé** (`dlsActualizado`) anota la media de hoy.
  - **👋 Ya no están** (`salidos`): tachado y fuera del plantel (vendido,
    cedido, libre, retirado). **✓ Ya lo saqué** (`dlsSalioListo`) lo borra.
  - las filas de siempre; un fichaje nuevo aparece pendiente.
- ⚠️ **La lista vieja (nombres sin media) se lee igual**: `_dlsClub` la
  convierte y la media se anota sola la primera vez que se abre, **sin
  avisar un cambio** que no se puede saber.
- **Los diez números de la tarjeta de DLS** (`dlsStats`, las siglas del
  video: VEL ACE FON CON POT · ENT PAS CEN DIS CAB) salen de los seis de acá:
  VEL, ACE (2 VEL + REG), FON (FIS), CON (REG), POT (FIS + la altura), ENT
  (DEF), PAS, CEN (2 PAS + REG), DIS (TIR) y CAB (`_s93Cab`, el cabezazo del
  córner). ⚠️ Son una guía para mejorarlo, no una conversión exacta. El
  arquero no lleva: sus atributos (ATA/REF/POS/SAQ) no tienen equivalente.
- **📋 Copiar** suma `[MEJORAR]` (con la media de antes y la de ahora) y
  `[SACAR]` a los `[CREAR]`/`[BUSCAR]`.
- La media se mueve por las notas (Fase 76: ±1 o ±3) y por el crecimiento
  de los pibes, así que en una temporada aparecen cambios seguido: la lista
  muestra sólo lo que cambió.

`tests/fase110.js` pasa a **42 checks** (los mismos de la Fase 110 más los de
esta).

⚠️ **`fase106` "mano a mano: sale de la línea" era flaky por el CLIMA**, no
por la carga: el partido de la escena sortea el clima y con barro (15%) se
corre un 20% menos. Medido: en 60 ticks el arquero salía **125 px con sol,
125 con lluvia y 104 con barro**, contra un umbral de 121. El arquero salía
bien en los tres; el chequeo no esperaba lo suficiente. Ahora fija el clima de
la escena en soleado y le da 100 ticks. Si escribís un chequeo que mide
DISTANCIAS en el 11v11, fijá `window.matchWeather`.

## Fase 112: el Excel con todos los jugadores, de todas las temporadas

El presidente prefirió armar los planteles en DLS con una planilla: un Excel
por temporada (2000-2026, ~566.000 jugadores, ~3-5 MB cada uno) con las hojas
**Cómo usar**, **Jugadores** (una fila por jugador, con filtro) y **Clubes**
(cuántos hay, para crear, para buscar, hechos y faltan, con fórmulas COUNTIFS
sobre Jugadores). La única columna para completar es **Hecho** (una X).

- **Los datos salen del juego, no de una cuenta aparte**: `tools/excel-dls.js`
  abre el juego, carga cada año con `cargarTemporada` + `aplicarTemporada` y
  pasa cada fila por `_filaAJugador` (media con la inflación del año, valor
  estimado de la Fase 74) y por las funciones de la lista Para DLS
  (`dlsNombre`, `DLS_POS`, `DLS_PIE`, `dlsPais`, `dlsStats`).
- ⚠️ **Los atributos van SIN el ±4,5 al azar de `genA`**: son la base. Cada
  partida nueva los sortea, así que en una carrera pueden diferir hasta ±4.
- ⚠️ **La estimación "En DLS 19" calcula el año de nacimiento con el año del
  ARCHIVO** (`año − edad`), no con `G.season` como `dlsEstima`: con un año viejo
  `dlsEstima` daría el nacimiento mal. Misma regla: nombre + edad ±1 en 2018.
- ⚠️ **Categoría**: el ascenso argentino viene como `Liga ARG` en la base de
  hoy y como `Primera Nacional` en las históricas; las dos salen "Ascenso". Las
  segundas divisiones del resto salen "2ª división" (son clubes de mercado).
- La hoja Clubes cuenta por **club + país + categoría**: hay homónimos entre
  países (Racing Club, tres "Nacional") y un club puede estar en dos categorías
  el mismo año.
- Verificado en las 27: los clubes suman exactamente las filas de Jugadores y
  cada club da jugadores = crear + probablemente + buscar.

## Fase 113: el modo Draft (cartas de 2000 a 2026)

Un mini-juego aparte de la carrera, desde **🃏 Draft de leyendas** en el inicio
("Otros modos"): elegís la formación (una de 5), el capitán (uno de 5, de 87 o
más) y después, puesto por puesto, uno de cinco jugadores. Con el once armado
se juegan cuatro partidos seguidos (octavos, cuartos, semi y final); si ganás
los cuatro, la copa va a la vitrina del modo.

- **No toca `G`.** El draft en curso vive en `localStorage['dt_draft']` (`DR`) y
  la vitrina en `dt_draft_vit`. Se puede abrir sin haber empezado una carrera y
  cerrar vuelve al inicio.
- **Las cartas son `draft-cartas.js`** (580 KB, se carga recién al entrar, como
  three.js; está en el núcleo de `sw.js` para jugar sin internet). Lo genera
  `tools/draft-cartas.js` pasando cada fila por `_filaAJugador`: la media es la
  del juego en ese año. Media 80+, hasta 3 versiones por jugador (nombre + año de
  nacimiento) separadas por 3 años, las de mejor media primero.
  ⚠️ **El mismo jugador puede venir con la edad corrida hasta DOS años** entre
  temporadas y hasta en la misma (Messi 2022: 36 en el PSG y 34 en el Inter
  Miami). La clave agrupa por nombre con 2 años de tolerancia (columna 11 de
  la carta, `v:2`); con la clave exacta salían 941 jugadores partidos en dos y
  podías tener dos Messi en el mismo once.
  ⚠️ **Un draft guardado guarda ÍNDICES de cartas** (`DR.cv` = versión del
  archivo): si se regenera `draft-cartas.js` con otra `v`, el draft en curso se
  descarta en vez de apuntar a otras cartas. Subí la `v` cada vez que cambien.
  ⚠️ **Se excluye toda carta con `valRef`** (la tasación prestada de otro año u
  otro club, Fase 74): trae homónimos — "Kaká" del Brasiliense 2008 con los 55M
  del de Milan, "Ronaldo" del Paysandu, "Emerson" de la Portuguesa, todos en 91.
  Medido sobre las 80+: el 5-30% según el año tiene `valRef`. Las de valor
  reconstruido por un traspaso real (`valRec`, Fase 103) se quedan: son la mitad.
  ⚠️ Quedan veteranos con un valor real de TM que la curva de edad sube a 90+
  (Mangone en el Parma 2001, Siviglia 2005): es la media que da el juego.
- **Todo el azar sale de la semilla del draft** (`drRng` = mulberry32, `drH`):
  las formaciones, las ofertas, los rivales y los partidos. Recargar no
  re-sortea nada (las ofertas de un puesto se guardan la primera vez que se
  abren) y el test cuenta **0 `Math.random`**. Es la base de la Fase 115: dos
  jugadores con la misma semilla ven el mismo partido.
- **El puesto** (`DR_FIT`): natural 1 (MI y EI son el mismo), cercano 0,86-0,95,
  otro 0,72 y un arquero de campo (o al revés) 0,35. Fuera de puesto la media
  efectiva baja `(1−fit)×55`.
- **La química** (`drLinks`, `drLazo`, `drQuimica`): los lazos salen de las
  posiciones del dibujo (los 2 vecinos más cercanos + los que están a 25 o
  menos). Compañeros del mismo club Y año = 3; país + liga, o país + club = 2
  (verde); una sola cosa = 1 (amarillo); nada = 0. La química de cada jugador
  (0-10) sale del promedio de sus lazos y de su puesto; el capitán suma 1; el
  equipo suma hasta 100. Cada punto de química de un jugador sobre 6 vale
  `DR_QPESO`=0,6 de media.
  ⚠️ **Con cinco ofertas al azar la química no era una decisión**: de 21 ligas y
  27 años casi nunca había lazos (medido: elegir por química daba 55 contra 48 y
  el mismo 27% de copas). Ahora **dos de las cinco ofertas** (`DR_OF_LAZO`) se
  conectan con un vecino que ya está en la cancha (`drPoolLazos`).
- **El partido** (`drPartido`): fuerza de ataque y de defensa ponderada por
  puesto (`DR_ATK`/`DR_DEF`), goles esperados `1,35·e^((ataque−defensa)/8)`,
  Poisson en dos tiempos (45/55), goleador sorteado con peso por puesto y media,
  alargue y penales en eliminación. Trabaja sobre un equipo GENÉRICO
  (`drEquipo` → `{jug:[{n,r,sp,fit,q}]}`): el Mundial lo va a usar igual.
- **Los rivales** (`drRival`) son temáticos —un país, una liga o un club "de
  todas las épocas"—, que les da química sola (91-96), con la media de su
  ronda (`DR_RONDAS`: 82,5 / 84 / 85,5 / 87) y temas distintos.

Medido (150-200 drafts por estrategia):

| cómo se arma | copas | partidos ganados | media | química |
|---|---|---|---|---|
| media + química | **30%** | 2,3 | 88,9 | 70 |
| sólo la media más alta | 27% | — | 89,0 | 59 |
| al azar | 0-3% | 1,0 | 85,5 | 55 |
| lo peor de cada oferta | 0% | — | 82,2 | 53 |

`tests/fase113.js`, **39 checks**.

## Fase 114: el Mundial de selecciones

**🌍 Mundial de selecciones** en "Otros modos" del inicio: elegís un año (2002,
2006, 2010, 2014, 2018, 2022 o 2026), una de las 32 selecciones y jugás los
siete partidos: tres de grupo, octavos, cuartos, semi y final. Los otros 56
partidos se simulan con el mismo motor.

- **Las selecciones salen de los jugadores de ESE año** (`mdSelecciones`):
  `mdArmarAnio` carga la temporada, pasa cada fila por `_filaAJugador` (la media
  del juego ese año) y **deja la base como estaba** (`PLAYERS_DB` y
  `_DB_SEASON`), así la pantalla de inicio sigue en su temporada.
  Cada país convoca 23 (`mdConvocar`: 3 arqueros, 8 defensores, 7 volantes, 5
  de arriba, y completa con los mejores que queden); el once lo arma `mdOnce`
  llenando primero los puestos con menos candidatos, como `autoFill`.
- **Cupos por confederación** (`MD_CUPOS`: UEFA 13, Conmebol 6, CAF 5, AFC 4,
  Concacaf 4; `MD_CONF` mapea los códigos de la BASE). Si una confederación no
  tiene selecciones completas, el lugar va a la mejor que quede.
  ⚠️ **Sólo hay jugadores de las ligas que trae el juego**: una selección con
  la mitad del plantel en ligas que no bajamos (Japón, Corea, varias africanas)
  queda incompleta o afuera. En 2006 la AFC sólo completa 2 y entran 16 europeas.
- ⚠️ **El mismo jugador dos veces**: un homónimo con la tasación prestada
  (`valRef`, Fase 74) o el mismo listado en dos clubes con la edad corrida (Messi
  2022). Se deduplica por nombre + país con 2 años de tolerancia, ganando el
  valor propio.
- **El sorteo** (`mdSorteo`): cuatro bombos por fuerza, ningún grupo con dos de
  la misma confederación salvo UEFA (hasta 2). Los cruces de octavos son los
  del Mundial (1A-2B…) y la llave separa a los primeros de grupo.
- **El motor es el del Draft** (`drEquipo`, `drPartido`), que ahora acepta un
  plantel que no son cartas (`drXI`: `st.plantel` + índices) y un `K` propio:
  `MD_K`=12, más suave que el 8 del Draft, porque entre selecciones las
  diferencias son más grandes. Con 8 España 2006 ganaba el 41% de los Mundiales.
- **El planteo** (`DR_MENT`, también en el Draft): ofensivo ×1,13 lo tuyo y
  ×1,17 lo del rival; defensivo ×0,84 y ×0,82 — los números de `MENT_XG` de la
  carrera (Fase 107).
- **Tu selección**: formación, el once de los 23 (tocás un puesto y elegís; si
  el elegido ya era titular, se cambian) y el planteo de cada partido.
- No toca `G`: `localStorage['dt_mundial']` (~90 KB) y la vitrina en
  `dt_mundial_vit`, que anota el Mundial UNA vez (cuando te eliminan o cuando
  termina).

Medido (160 Mundiales de 2006): los 8 más fuertes ganan el 90%, el favorito el
31% y los 8 más flojos nunca. España 2006 33%, Inglaterra 19%, Argentina 12%.

⚠️ **Un test que recarga tiene que esperar antes**: Chromium guarda el
`localStorage` en segundo plano y una recarga en el mismo instante en que se
escribe pierde la última escritura (medido: 1 de cada 2 recargas inmediatas
volvía con el Mundial vacío; con 1 segundo de espera, 5 de 5 bien). Con un
usuario no pasa: nadie recarga en el mismo milisegundo en que toca un botón.

`tests/fase114.js`, **32 checks**.

## Fase 115: jugar contra un amigo con un código

En el Draft, **⚔️ Jugar contra un amigo**: cada uno manda el código de un
equipo armado en el Draft (por WhatsApp, con **📤 Mandar el código**) y pega el
del otro. Se juega una serie al mejor de tres y **los dos ven exactamente los
mismos resultados**, sin servidor.

- ⚠️ **El código NO lista las cartas: lleva el draft entero.**
  `DT1-<versión de cartas>-<semilla>-<formación><capitán>-<eventos>-<planteo>-<nombre>-<control>`.
  Los eventos son lo que pasó, en orden: `o`+puesto (se sortearon las ofertas de
  ese puesto), `p`+puesto+opción (se eligió la carta N de esas ofertas) y
  `x`+puesto+puesto (se cambiaron de lugar). `drLeerCodigo` **vuelve a jugar el
  draft** con esa semilla y comprueba que cada carta salió de verdad en las
  ofertas: no se puede escribir a mano un once de 91. Mide ~85 caracteres.
  ⚠️ **Por qué hacen falta las aperturas**: las ofertas se congelan la primera
  vez que se abre un puesto y dependen de los vecinos que ya estaban en la
  cancha en ESE momento (Fase 113, las dos que se conectan). Sin registrar
  cuándo se abrió cada puesto, el draft no se puede repetir igual.
- `DR.ev` (los eventos), `DR.fi` y `DR.ci` (qué formación y qué capitán de las
  ofertas) se registran en `drOfertas`, `drElegirCarta`, `drTocar`,
  `drElegirForma` y `drElegirCapitan`. Un draft empezado antes de esta fase no
  los tiene y no da código.
- **La semilla de cada partido sale de los DOS códigos ordenados**
  (`drSerie`): desde el otro lado se ve la misma serie con los marcadores dados
  vuelta. El nombre (`dt_apodo`, sin tildes ni símbolos) va en el código, así
  que cambiarlo cambia la serie: los dos tienen que usar los códigos que se
  mandaron.
- **"Mis equipos"** (`dt_draft_eqs`, los últimos 12): cada once completo del
  Draft queda guardado al guardar el draft, con su código.
- **El link `#dt=<código>`** abre el juego directo en el desafío con el código
  del rival puesto (también con el juego ya abierto: `hashchange`). Desde
  `file://` no hay link para mandar, sólo el código.
- Un código cortado, con una letra cambiada (dígito de control), de otra
  versión de las cartas o que no sale de un draft real se rechaza con un
  mensaje que dice cuál de esas cosas pasó.

`tests/fase115.js`, **21 checks**.

## Fase 116: salas de torneos online

En el desafío del Draft, **🌐 Torneo online con amigos**: alguien crea una sala
de 4, 8 o 16 equipos, comparte el código de seis letras (o el link
`#sala=ABC123&w=<worker>`), cada uno entra con un equipo de "Mis equipos" y,
cuando se llena (o el creador cierra la inscripción con 2 o más), se juega un
cuadro de eliminación. **Todos ven el mismo cuadro y el mismo campeón.**

- **El servidor es el Worker del usuario** (`cloudflare-worker/sportdb-cache.js`,
  `api=sala`, el mismo KV `CACHE` del extractor) y **sólo guarda los códigos**:
  `crear`, `unirse`, `ver`, `cerrar` (con la clave del creador). No tiene las
  cartas: cada celular verifica cada código rearmando el draft (`drLeerCodigo`,
  Fase 115) y calcula el cuadro (`drSalaCuadro`): orden por llegada hasta el
  cupo, un código que no se puede rearmar queda afuera, el orden del cuadro y
  cada partido salen de una semilla de la sala y de los códigos. Los libres se
  reparten para que nadie juegue contra un hueco dos veces.
- ⚠️ **Hay que actualizar el Worker en Cloudflare** (pegar el archivo nuevo):
  `?api=ping` contesta `salas:true` y `version:'2026.12-salas'`. Con el Worker
  viejo, el preflight sólo permite GET y **el navegador corta el POST antes de
  mandarlo**: parecía "sin conexión". El juego le pregunta la versión
  (`?api=ping`) y dice "actualizalo".
- ⚠️ **Una sola clave por sala** (leer-modificar-escribir), sin `list()`: el KV
  gratis da 1.000 `list` por día y la sala se actualiza cada 20 segundos
  mientras la mirás. Dos que se suman en el mismo segundo se pueden pisar: al
  actualizar, el que quedó afuera **se vuelve a sumar solo** (`drSalaRefrescar`).
  Y el KV tarda hasta un minuto en verse igual en todo el mundo.
- Límites en el Worker: pedido de 4 KB, nombre de 30 caracteres sin `<>"&`,
  código `DT1-` de 10-200 caracteres, sala de 14 días, cupo 4/8/16.
- **Es lo único del juego que habla con internet** además de importar una base,
  y sólo al crear, entrar o actualizar una sala. Abrir el juego no pide nada.
- El Worker de la sala sale de `dt_worker`, o del `cf_worker` que guarda el
  extractor (mismo sitio), o del link. "Mis salas" en `dt_salas`.
- `tools/worker-local.js` corre el archivo REAL del Worker en la compu con un KV
  en memoria (`OPTIONS` devuelve `Access-Control-Allow-Private-Network`, que
  hace falta para que una página `file://` le hable a `localhost`).

⚠️ **Navegar a otra página en el Chromium de prueba a veces pierde el
`localStorage` entero de la pestaña** (medido: 1 de 3 corridas sin el equipo
guardado). Los amigos 2-4 del test usan el link cambiando el `#` (el
`hashchange`, que es el otro camino real) y la carga completa del link la
prueba la Fase 115.

`tests/fase116.js`, **30 checks**: el Worker real con cuatro navegadores
separados.

## Fase 117: el Draft, el Mundial y los desafíos con la cara del juego

El presidente: *"¿podés mejorar la interfaz de esto último? Que se vea más
parecido al juego"*. Los cuatro modos de las Fases 113-116 tenían un diseño
propio (cartas estilo FUT, una cancha rayada aparte, paneles planos) y se
sentían otro juego. Ahora usan **las piezas de la partida** (Fase 107), sin
tocar ninguna regla, ningún id que lean los tests ni la semilla:

| pieza | de dónde sale |
|---|---|
| barra de mando (`drBarra`) | la `.fhead`: escudo o ícono en el círculo dorado, título en Archivo, chapitas con media / química / formación, ✕ cerrar. Pegada arriba (`sticky`) |
| paneles (`.dr-panel`) | la `.card` con su franja de cabecera (tic del acento a la izquierda, ícono a la derecha) |
| la cancha (`drCanchaHTML`) | la de Táctica: lleva la clase `.pitch` y las 8 líneas de cal (`DR_CAL`) |
| las fichas (`drDiscoHTML`) | las mini-cards redondas de Táctica y el Plantel: la **media al centro** (color por nivel, `drRatCol`), el **aro y el número son la química** (0-10, como el aro de energía), el puesto en la chapita dorada (roja si está fuera de su puesto) y la C del capitán. El nombre va abajo |
| las opciones y elegir quién juega (`drFilaJug`, `drModal`) | las filas `.plc` del Plantel adentro del `.modal` del juego |
| el partido (`drMarcadorHTML`) | la tarjeta de Central: escudos, nombres, marcador grande, goles de cada lado, y la mentalidad con 🛡️ ⚖️ ⚔️ |
| los escudos (`drEscudo`) | el `clubCrest` del juego. Un rival "Barcelona histórico" lleva los colores del Barcelona; una selección, los suyos (`MD_COL`) y su código |

- **`clubCrest(name,size,o)`** acepta un tercer argumento opcional
  `{col:[c1,c2], ini}`. Con dos argumentos sale igual que siempre (el test lo
  compara). ⚠️ Las iniciales se limpian a mano (`<>&"`) y NO con `_esc`: esa
  función se declara treinta mil líneas más abajo y `clubCrest` puede correr
  antes.
- ⚠️ **El tamaño de la ficha sale de la formación** (`drDisco`): lo que da el
  ancho, y que no se pisen las de una misma línea. En un celular de 360 queda en
  51 px con cuatro atrás y en **43 con cinco** (5-3-2, 5-4-1); en la compu, 62.
  El test lo verifica en las diez formaciones y en los dos anchos.
- La altura (`drYv`) va de 9% a 85% para que el arquero entre con su nombre.
- Pasos del Draft (`drPasosHTML`): Formación · Capitán · El once · La copa.
- El Mundial muestra el **escudo de tu selección en la barra**, los grupos con
  escudos, el banco como fichas, los años con su sede (`MD_SEDE`, por CSS:
  `data-sede` en un `::after`, así el texto del botón sigue siendo el año que
  busca el test) y, al terminar, **el campeón primero**.
- Las llaves (Mundial y salas) van en `.md-llaves`: una columna en el celular
  (en dos se cortaban los nombres).
- ⚠️ **Ninguna ficha, fila ni panel lleva `backdrop-filter`**: el fondo del
  modo es liso y el vidrio no aporta nada (el test lo verifica).
- ⚠️ **Los botones dorados (`.dr-btn`) son los que tocan los tests**: el
  primero de cada pantalla tiene que ser la acción principal (empezar, al
  torneo, jugar), y en el inicio del Mundial los únicos son los siete años. Si
  agregás un botón dorado, que no sea el primero.

`tests/fase117.js`, **37 checks**; los de las Fases 113-116 siguen en verde
(39 + 32 + 21 + 30).

## Fase 118: el cambio del ayudante es provisorio

El presidente: *"cuando estoy en modo DT o Presidente y DT y simulo de corrido,
los cambios que hace la máquina por necesidad tendrían que volver apenas el
titular puede jugar en ese puesto, salvo que el que entró la esté rompiendo
toda: 3/4 partidos con 7,8 u 8"*. Era así: el ayudante de la Fase 102 tapaba
al lesionado o al suspendido y **el reemplazo se quedaba para siempre**.
Medido con la versión anterior, una temporada simulada en el momento de jugar:
**3,7 (Lanús), 3,9 (Boca) y 3,8 (Real Madrid) titulares tuyos sanos sentados
en el banco por partido**, hasta 8. Ahora: **0** en esos tres, en River, City y
en ocho temporadas de Flamengo.

- `G.suplencias` (objetos planos `{tit,sup,k,motivo,desde,notas,re}`; un save
  viejo sin el campo es "no hay nada pendiente") anota cada cambio por
  necesidad: lesión, suspensión, colgado, la fecha FIFA (`suplPendiente`: el
  puesto queda vacío antes de saber quién lo tapa) y el reacomodo del arranque
  de temporada (`refillKeeping`).
- `suplRevisar()` devuelve al titular a donde está su reemplazo apenas
  `suplDisponible(p)` (sano, sin suspensión, no colgado, no en la selección).
  Corre en `cubrirIndisponibles` **antes** de tapar las bajas (si no, el que
  vuelve podía tapar el hueco de otro) y todos los días (`suplTick`, desde
  `dailyTick`), así Táctica muestra el equipo que va a jugar.
- **Se gana el puesto** (`suplSeGano`): promedio de `SUPL_NOTA`=7,8 en los
  últimos `SUPL_MIN`=3 **o** en los últimos `SUPL_VENT`=4 partidos de titular.
  Las notas van en la propia anotación (`suplNotas`, desde `applyMatchResult`
  después de `calcNotas`), no en `p._nVent`, que se vacía cada vez que la media
  se mueve. El ayudante avisa, el que se lo ganó suma 5 de moral y el titular
  ya no vuelve solo.
  ⚠️ **Es raro a propósito.** Medido: las notas de los reemplazos tienen
  mediana 6,0 y p90 7,6; en Lanús, Boca, Madrid y City, 23 tramos de 3+
  partidos y ninguno llegó (el mejor, 7,7). En Flamengo, que gana casi todo,
  pasa 0-2 veces por temporada. Si se quiere más seguido, el lugar es `SUPL_NOTA`.
- ⚠️ **Se sigue por JUGADOR, no por número de puesto**: cambiar la formación o
  el reacomodo de temporada mueven a los once de lugar.
- ⚠️ **Lo que tocás vos manda**: si sacás al reemplazo del once o ponés al
  titular en cualquier lado, se olvida la anotación. En Táctica (`#suplBox`,
  `suplenciasHTML`) se ven los cambios pendientes con las notas y un botón
  **"Que se quede"** (`suplConfirmar`); la ficha del reemplazo lleva 🔄.
- **Cadenas**: si se lesiona el reemplazo, el titular espera por el nuevo
  (`suplAnotar` reapunta). Si vuelven los dos, vuelve el dueño del puesto: al
  volver `t`, el anotado ANTES pasa a esperar por `t` y el anotado DESPUÉS se
  tira (`reapuntar` en `suplRevisar`). Si venden al reemplazo, `sacarDelPlantel`
  reapunta al que entró; si venden al titular, no queda nada.
- **El cupo de extranjeros manda**: si el que vuelve es extranjero y no entra,
  sigue esperando.
- ⚠️ El reacomodo de temporada mueve gente de línea (medido: un MCD pasó a
  central y el hueco quedó en un extremo), así que se empareja primero por
  línea y si no, con el que haya entrado, marcado `re:1`: cuando ese titular
  vuelve se llama a `refillKeeping()` para que cada uno vuelva al puesto que
  menos le cuesta.
- El aviso del ayudante se deduplica por CONTENIDO (`G._cubrioKey` = partido +
  quién entra + quién vuelve): antes era por partido y tapaba el "vuelve" si el
  titular se recuperaba antes del mismo partido.
- Con un técnico de la IA no se anota nada (arma él con `autoFill`) y la lista
  se vacía.

⚠️ **Al medir esto, el "sano" se calcula ANTES del partido.** La primera
medición daba picos de 6 titulares afuera en la fecha FIFA: los miraba después
del partido, cuando la selección ya los había devuelto, contra el once de
antes. Y el que perdió el puesto con el que la rompió no es deriva: es la regla
(lo cuenta `tests/fase118.js` aparte).

`tests/fase118.js`, **39 checks**.

🔶 En la regresión de esta fase (tres tests a la vez) `fase114` perdió el
Mundial al recargar 2 veces de 8: el `localStorage` que Chromium guarda en
segundo plano no llegaba en el segundo de espera. El Mundial no se tocó (y ese
test ni crea una partida); la espera antes de recargar pasó a **2 segundos** y
dio 3 de 3 corriendo de a tres. `fase80` y `fase109` dieron rojo sólo con la
máquina cargada y verde solos.

## Fase 119: dirigir desde el banco

El presidente: *"metele más cosas, tipo suplentes, tácticas, para que uno
pueda demostrar sus habilidades"*. Hasta acá, con el DT propio, el partido
simulado no tenía NI UN cambio: el once jugaba los 90 minutos y la táctica se
elegía antes. Ahora, con el DT tuyo (modo DT, Presidente y DT o "ponerme de
DT"), **🧢 Dirigir desde el banco** (portada, previa y la seguidilla partido a
partido) juega el partido en tres tramos —**0-45, 45-70 y 70-90**— y frena en
el entretiempo y en el 70':

| perilla | qué hace |
|---|---|
| 🔄 cambios (5) | del banco de convocados (`buildBenchPool`, el mismo del 11v11), con cupo de extranjeros |
| 🧭 actitud | colgarse ×0,58/×0,66 · cerrar = `MENT_XG.Defensivo` · como venimos · ir a buscarlo = `MENT_XG.Ofensivo` · todo al ataque ×1,32/×1,45 (tus goles / los del rival) |
| 🏃 presión | administrar (gasta 0,65) · normal · alta (gasta 1,5; con energía media 85+ da ×1,04/×0,95, con 65 o menos ×0,98/×1,06) |
| 🗣️ charla (sólo entretiempo) | tranquilizar, pegar un grito, hay que creer o nada: sirve según el marcador, quién llegó más y el ánimo |

### ⚠️ Sin tocar nada da EXACTAMENTE lo de `simMatch`

Los tres tramos se reparten los goles esperados 45 / 55·25/45 / 55·20/45, con
la misma lectura del DT (`dtLecturaMult`) después del primer tiempo, la misma
defensa fundida en el segundo y la misma roja directa con minuto (`simRojas`).
La suma de Poisson independientes es Poisson, así que el reparto del marcador
es idéntico; el test lo verifica tramo por tramo con tolerancia 1e-9. Lo que
decidís se mide **contra esa base** (`vivoDelta`): el que entra contra el que
habría seguido, con la energía de cada uno y el castigo por puesto de
`matchStrengths` (`posMod`). Así la calibración de la Fase 82 no se mueve para
el que no toca nada.

Lo único nuevo aunque no decidas nada: **la segunda amarilla** (el amonestado
tiene ×0,7 de chance de otra, y la segunda es roja) y que **la lesión del
partido le pasa a uno que está en la cancha** (la misma chance total,
`injProbPartido`, repartida minuto a minuto y ×3 para el fundido). El que se
resintió juega tocado (−9) hasta la ventana y ahí sale: si no lo cambiás vos,
lo cambia el ayudante. En el último tramo sale en el acto.

### Medido (Monte Carlo del motor, sin aplicar resultados)

| club | simMatch | sin tocar nada | dirigiendo bien | dirigiendo mal |
|---|---|---|---|---|
| Boca (2.000) | 2,35 | 2,32 | **2,47** | 2,26 |
| Lanús (3.000) | 1,59 | 1,62 | **1,75** | 1,58 |
| San Martín SJ (3.000) | 0,67 | 0,64 | **0,72** | 0,63 |

(puntos por partido; "bien" es un bot que cierra ganando, va con todo
perdiendo, da la charla que corresponde, aprieta con piernas y cambia
fundidos y amonestados de atrás). **Dirigir bien suma +0,06 a +0,16 por
partido, 3-4,5 puntos en un torneo de 30 fechas.** Por perilla (Lanús, 4.000
cada una, contra la base de la misma corrida): **actitud +0,06**, actitud +
charla +0,08, todo +0,11. **La presión y los cambios solos casi no mueven los
puntos del partido** (±0,02, ruido): lo que mueven es la energía con la que
terminan (el que apretó termina ~4 puntos más cansado y llega peor al
próximo), las lesiones (el fundido se rompe ×3) y las rojas. Un jugador es
1/11 del equipo; un cambio no gana un partido solo, y no se lo infló.

⚠️ **Las varas de cada corrida cambian mucho** (Lanús dio 1,39 a 1,71 de base
en corridas distintas, por el sorteo del plantel y de los rivales al arrancar
la partida): compará siempre contra la base de LA MISMA corrida.

⚠️ **Colgarse se gasta**: a los 25 minutos colgado, el rival pasa de ×0,66 a
×0,80. Calculado con Poisson: ganando 1-0 en el entretiempo, colgarse 25' y
cerrar los últimos 20 rinde más (+0,09) que colgarse los 45. Ninguna actitud
conviene siempre: ganando cerrarse es lo mejor e ir con todo lo peor, y
perdiendo al revés (el test lo afirma con la cuenta exacta).

### Cómo está armado

- **`G.vivo`** es el partido en curso, en datos planos (`ini`/`on` por puesto,
  `int` = minutos de cada uno, `e`/`e0`/`dr` energía, `ama`/`exp`/`les`,
  `gol`, `subs`, la `S` de `matchStrengths` sin `xi`). Se guarda en cada
  ventana: **recargar no vuelve a sortear el tramo jugado** y la ventana se
  abre sola (`loadGame`). El `G.slots` NO se toca: después del partido el
  once es el que armaste.
- **Las cinco puertas del tiempo, la planilla del otro juego, `continuar()` y
  `closeMod` lo respetan** (`vivoFrena`, `vivoEnPantalla` derivado del DOM,
  como el dilema y la prensa).
- Al terminar (`vivoTerminar`) entra por el embudo de siempre,
  `applyMatchResult`, con: `providedScorers` (goleadores elegidos entre los que
  estaban en cancha en ese minuto), `G._fmRes` (las tarjetas que pasaron),
  `G._fmLes` (la lesión con su tipo: `_FL` ahora acepta `l.tipo`) y el nuevo
  **`G._partic`** = los que jugaron + su energía final. Con eso
  `applyMatchResult` suma partido y nota al que entró, `applyFatigue(xi,en)`
  deja a cada uno con su energía, y la química sigue mirando el once que salió.
- `m.via='banco'` marca el partido. `G._tiempos.vivo` lleva actitudes por
  tramo, charla y cambios: el resumen los muestra ("🧢 Desde el banco") y la
  crónica cuenta el cambio que la metió.
- **`injProbPartido(n)`** es la chance de lesión del partido, sacada de
  `applyMatchResult` (la usan los dos caminos).
- La opción de la seguidilla (`dt_vivo_cs`) y el puesto que estás cambiando
  (`_vivoSel`) son del navegador / la pantalla, no de `G`.
- La ventana: marcador, lo que pasó, "peligro" (goles esperados de cada lado
  hasta acá), los avisos del ayudante (que describen, no te dicen qué hacer),
  actitud, presión, charla, los 11 con su energía (el puesto en rojo si juega
  fuera del suyo) y el botón fijo al pie. Filas sin `backdrop-filter`.
- **"⏩ Que lo termine el ayudante"** juega el resto sin parar: no decide nada
  (sólo saca al lesionado), así que da la base.

### Lo que NO se hizo

- **El rival no reacciona** (no se tira al ataque perdiendo ni hace cambios):
  movería la base de la Fase 82 y no se podría comparar.
- **Sin cambios en la simulación de siempre** (⚡ Simular y la seguidilla de
  una): ahí el once sigue jugando los 90, como antes.
- **Las jugadas clave y el 11v11 no cambian**: el 11v11 ya tenía sus 5 cambios.

`tests/fase119.js`, **39 checks**.

## Fase 120: la ficha DLS 19 (en la lista "Para DLS" y en la planilla)

El presidente quiere cargar planteles en DLS 19 desde el navegador del celular,
sin abrir los Excel de la Fase 112. La lista de las Fases 110-111 ya tenía casi
todo; lo que faltaba es una **ficha por jugador** pensada para tenerla al lado
del DLS en pantalla dividida.

- **Las cuentas son las del Excel, no una copia**: `tools/excel-dls.js` ya
  llamaba a las funciones del juego (`dlsNombre`, `DLS_POS`, `DLS_PIE`,
  `dlsPais`, `dlsStats`, `_dlsIdx`), así que no hubo que traer fórmulas: se
  reusan. El test lo verifica leyendo el archivo y, para la clasificación,
  copiando la regla del Excel (`nac = año − edad`) y comparándola con
  `dlsEstima` sobre el plantel y 3.000 jugadores del mercado: **0 diferencias**.
- **Nombre / Apellido**: la partícula va al apellido (Di María, van der Sar, De
  Bruyne, van Dijk) y el que usa un solo nombre (Ronaldo, Neymar) va en el
  apellido con el nombre vacío. En la ficha el nombre vacío dice "dejalo en
  blanco" y no tiene para copiar.
- **2º puesto** (`f.pos2`): sólo si da otra sigla (MCD y MC son los dos "MC").
- **Arquero**: `dlsStats` sigue en `null` para él y `dlsArq(p)` da las **4
  barras grises** (ATA, REF, POS, SAQ), que son las columnas "Juego ATA…SAQ" del
  Excel.
- **Dorsales sin repetir** (`dlsDorsales(lista)` → `Map id→número`): la base trae
  números genéricos por puesto (tres "4"). Se lo queda el de **más media**; al
  resto, uno libre de su línea (`DLS_NUM_PREF`), y si no hay, del 24 en
  adelante. **No toca `G.squad`** (verificado con tres "4" forzados). Lo usan la
  lista, la ficha y **las dos tablas de la planilla**: `ojOnceMio` y
  `ojOnceRival` toman el número del plantel entero, así el dorsal de la planilla
  es el mismo que el de la ficha. El bloque viejo de dorsales de
  `ojOnceRival` se fue.
- **`dlsRivalPlantel(m)`** sacó de `ojOnceRival` el plantel del rival (con la
  regla de la liga para los homónimos). Lo usan la planilla, la ficha y la lista.

### La ficha

`dlsFichaHTML(f)`: **nombre y apellido lado a lado, tocás y se copia**
(`dlsCopiar` → `ojCopiar`, el valor va en `data-v`, nunca dentro del
`onclick`); puesto (+ 2º), dorsal, pie, media, nacionalidad (+ 2ª) y altura; la
grilla de los **10 números verdes** (o las 4 barras del arquero) en
`var(--f-data)` con `tabular-nums`; y la estimación larga ("en 2018 jugaba
en…"). Medido: **~290 px de alto**, entra en pantalla dividida a 360×400.

- **En la lista**: cada fila (`.dls-f`) tiene un botón `.dls-tap` ("ficha ▾") y
  la ficha ya va adentro, escondida por CSS: abrir y cerrar sólo cambia la clase
  `abierta` (`dlsAbrir`), **sin redibujar**, así no salta el scroll. Abrir una
  cierra la otra. La fila muestra una chapita corta (🔎 Buscar / 🆕 Crear /
  🆕 Probablemente crear) y la explicación larga quedó en la ficha.
- **En la planilla**: tocar un jugador de cualquiera de las dos tablas abre la
  ficha suelta (`dlsFichaAbrir(lado,id)`, `lado` = `'m'` o `'r'`) en
  `#dlsFov`, un `.modal` arriba del modal de la planilla, con su casilla de
  hecho. Y hay dos accesos: **🧾 Para DLS: tu equipo** y **🧾 Para DLS: <rival>**,
  que abren la lista con un "◀ Planilla" para volver.
- `dlsRender` conserva el scroll del modal cuando se redibuja la misma lista
  (tachar ya no te manda arriba de todo).
- El contador: **Total · 🔎 Buscar · 🆕 Crear (N probablemente) · ✓ Hechos**,
  más los de siempre (cambió la media, se fueron). La explicación larga va en un
  `<details>` ("¿Cómo se usa?"): en pantalla dividida no hay lugar.
- La lista del **rival** (`_dls.rival`, `dlsCtx(lado)`) guarda sus casillas
  bajo el nombre del club rival, con la misma regla por club de siempre.

### La casilla: `dt_dls_hechos`

⚠️ **La clave cambió a `dt_dls_hechos`** (lo pidió el presidente). La de antes,
`dt_dls_creados`, **se lee si la nueva no existe** y se escribe sólo la nueva:
nadie pierde lo que ya tenía tachado. `tests/fase110.js` se actualizó a la clave
nueva, al contador nuevo y a que los números de un pendiente ahora están en su
ficha (antes iban en la fila). Nada va a `G`: el estado de la pantalla vive en
`_dls` (`rival`, `desde`, `abierto`).

- ⚠️ Sin `backdrop-filter` en `.dls-f` ni en nada de la ficha: el vidrio está
  sólo en el `.modal` de `#dlsFov`. El test lo recorre elemento por elemento.

`tests/fase120.js`, **43 checks**.

🔶 En la regresión de esta fase (de a tres) cayeron `fase76`, `fase90` y
`fase91`, y los tres pasan solos. `fase90` (la gira) y `fase91` (19% contra un
piso de 20%) ya estaban anotados. **`fase76` "0 goles fuera del arco real" dio
7 con la máquina cargada** y es nuevo en la lista: esta fase no toca una línea
del motor del 11v11 (verificado en el diff) y corrido otra vez con dos tests
pesados al lado dio 4 en el arco y verde. Si lo ves rojo, corrélo solo.

## Fase 121: más modos del Draft — del día, temático, la escalera y el duelo

El presidente pidió más modos "en el futdraft y esas cosas". Cuatro, todos con
las piezas de la Fase 113 (cartas, química, `drPartido`, la semilla) y **sin
tocar `G`**. Se entra desde **Más modos** en el inicio del Draft, y el duelo
también desde el inicio del juego (`#tsDueloBtn`).

⚠️ **Se armó como "Fase 120" y quedó 121**: el pedido de la ficha DLS llegó
después pidiendo explícitamente el número 120.

- **`DR.modo`** (`'dia'`, `'tema'`, `'esc'`; sin el campo es el draft de
  siempre) y `drNuevo(seed,o)`. `drPool(sp,minR,tema)`, `drOfertas`,
  `drPoolLazos` y `drCapitanes` reciben el tema por `st.tema`: **sin tema dan
  exactamente lo de antes**, así los códigos de la Fase 115 se siguen rearmando.
- Un equipo temático o de la escalera **no va a "Mis equipos"**: su código
  rearmaría un draft común con otras ofertas.

### 📅 El draft del día

La semilla sale de la fecha (`drDiaSeed`, con la versión de las cartas): **el
mismo draft para todos ese día**, con los mismos rivales. Una sola vez:
`dt_draft_dia` guarda el primero y no se pisa; tocar de nuevo muestra el
resultado. Descartarlo a medias cuenta como jugado. Al final, **📤 Compartir**:
"📅 Draft del día 30/11 · 🟩🟩🟩🟥 3 de 4 · media 89 · química 80 · capitán…".
La racha (`drDiaRacha`) cuenta días seguidos (uno descartado la corta). El
equipo del día **sí** sirve para desafiar con código: es un draft común.

### 🎯 El temático

65 temas: 3 épocas, 22 países, 16 ligas y 24 clubes (`drTemasDraft`). Se ofrece
uno si **cada puesto tiene 6 jugadores** naturales o de un puesto cercano (fit
0,88+). Con menos de 8 naturales del puesto, las ofertas suman los cercanos a
mitad de peso (rinden menos ahí). Los capitanes salen del tema.

⚠️ **Los rivales se ajustan a la fuerza del tema, para los dos lados.** Con
química 100, un tema de cracks ganaba la copa el **57%** (Barcelona, contra 29%
del draft común) y uno flojo el **8%** (México). La fuerza (`drBotFuerza`) es lo
que rinde —media, puesto y química, la cuenta del partido— un once armado por un
bot que elige bien, sobre 16 semillas fijas (3-17 ms por tema). El rival cambia
`(fuerza del tema − fuerza común) × 0,85`, entre −5 y +3. Medido, 80-100 drafts:

| | sin ajuste | con ajuste |
|---|---|---|
| común | 29% | 29-33% |
| Barcelona / Real Madrid / España | 57 / 58 / 52% | 36-41 / 38 / 33% |
| Argentina | 29% | 34% |
| Liga Profesional / Atalanta | 28 / 21% | 25 / 18% |
| México / Suiza | 8 / 9% | 18 / 16% |

⚠️ La primera vara (la media pesada de las ofertas) no servía: no ve la química
y daba a los clubes grandes **por encima** del draft común.

### 🪜 La escalera

Se arma un draft común y después: rivales cada vez más fuertes (media
`81,5 + 0,5 por escalón`, tope 91) **hasta que pierdas**. Cada triunfo abre un
**sobre** (`drEscSobre`): tres cartas de tres puestos distintos, de
`88 + escalón/3` (tope 90), que no tenés; **la primera es para el puesto que hoy
rinde menos**. Elegís una y a quién reemplaza (`drEscOpciones` muestra cuánto
rinde más, la química y si el equipo queda mejor) o seguís igual. Con el sobre
sin abrir no se juega. El récord va a `dt_draft_esc`.

⚠️ **Sin apuntar al puesto flojo, el sobre casi no servía**: el bot usaba 1,4
refuerzos por escalera y la mediana no se movía. Medido después, 200 escaleras:
**mediana 5 usando los sobres contra 4 sin usarlos** (promedio 5,3 contra 4,6),
máximo 17.

### 👥 El duelo de a dos

Dos jugadores en un celular (`DU`, `dt_duelo`, fuera de `DR`): el 2 elige el
dibujo (los dos juegan con el mismo) y el 1 el primer capitán; después, puesto
por puesto, **cinco cartas para los dos** (una conectada con los vecinos de cada
uno): elige uno y el otro elige de lo que queda. El que elige primero se alterna
y el que ya tiene ese puesto (el del capitán) no elige. Al mejor de tres, con el
**planteo elegido a escondidas**, de a uno, y recién con los dos se juega. La
cancha del que elige va primero. Revancha con los mismos nombres
(`dt_duelo_nom`); los duelos van a `dt_duelo_vit`.

- Todo sale de la semilla: el test cuenta **0 `Math.random`** en los cuatro.
- ⚠️ `DU` es `let`, no está en `window`: en un test, `DU` pelado (la misma
  trampa que `FM`).

`tests/fase121.js`, **54 checks**.

## Fase 122: Presidente de la liga

⚠️ **Desde la Fase 124 es un ROL, no un mini-juego**: se elige en «Tu rol»,
se juega fecha por fecha con «Continuar» y tiene siete secciones. Lo de esta
fase sigue valiendo (expedientes, asamblea, elecciones, escándalo), pero las
cuentas «por jornada» ahora son «por fecha × `lpK()`». Ver la Fase 124.

El presidente: *"que también puedas ser el presidente de la liga que elijas —
de la AFA o de la liga inglesa—, tomando decisiones, eligiendo árbitros,
manejando los ratings y los patrocinios, si querés ser corrupto, perjudicar
al club que te cae mal, y que los demás clubes te voten"*. Es un modo aparte
(**🏛️ Presidente de la liga** en "Otros modos" del inicio), como el Draft y el
Mundial: **no toca `G`**. Vive en `LP` (`localStorage['dt_liga_pres']`) y la
vitrina en `dt_liga_pres_vit`.

- **La liga sale de la base**: `clubesDeCategoria(lg)` y la fuerza de cada club
  (`lpPoder`: la media de sus 15 mejores con `_filaAJugador`, una sola vez al
  arrancar). Con 20 clubes o menos, ida y vuelta; con más (la Liga ARG), una
  rueda de 29 fechas. El ascenso sale de los clubes de la misma etiqueta que no
  juegan la categoría (la Nacional, la Championship). Descensos de `DESCENSOS`.
- **La temporada va de a jornadas** (~10, `LP_TURNOS`): antes de cada una
  resolvés los **expedientes** (`LP_EV`: el contrato de TV y el sponsor al
  arrancar; después sobornos, tribunal de disciplina, deudas, el grande que pide
  árbitro, el gobierno, el periodista que investiga y las apuestas raras), elegís
  los **árbitros** (sorteo · los mejores · **a dedo**: ayudar y/o perjudicar a un
  club, ±5 de fuerza en todos sus partidos de la jornada, ±2,5 con VAR) y podés
  mandar **una propuesta a la asamblea**.
- **Un club, un voto.** Cada uno tiene su afinidad con vos (0-100, 😊 😐 😡 en la
  tabla). Vota una propuesta según afinidad + lo que le conviene (`LP_PROPS[k].int`:
  a un grande le conviene el reparto por convocatoria y al chico el igualitario) +
  un ánimo propio por hash. Antes de votar ves sí / dudan / no por club. Cambiar
  el estatuto (playoff, descensos) pide dos tercios. **Repartir favores** compra
  hasta 8 dudosos con plata de la caja y sospecha.
- **Elecciones cada 2 temporadas** (`LP_ELEC`): más de la mitad de los clubes.
  En la temporada de la elección podés **prometer cargos** a los dudosos.
- **Las opciones sucias** (marcadas "sucio" en rojo) dan plata a **tu bolsillo**
  o compran apoyo, y suben la **sospecha**. Con sospecha arriba de 40 cada
  jornada puede estallar un **escándalo** (credibilidad −8 a −24); con la
  credibilidad abajo de 30 viene la **moción de censura**; con la sospecha en
  100, **la justicia**. Agarrar un sobre te obliga a ayudar a ese club en la
  jornada: si no, lo cuenta.
- La audiencia sale de la pelea por el título, los grandes arriba, el formato
  (playoff, fecha de clásicos, horario central) y la tele (abierta o cable); la
  plata de la tele de la temporada siguiente sale de la audiencia.
- Las afinidades vuelven 4% por jornada a 50 (los rencores se olvidan) y bajan
  3 por temporada (el desgaste del poder).
- **Todo el azar sale de la semilla** (`lpRng`): misma semilla y mismas
  decisiones dan lo mismo, y jugar no llama a `Math.random` (el test lo cuenta).

Medido con bots (10 gestiones por estrategia, Liga ARG, hasta 8 temporadas):

| cómo gobierna | temporadas | cómo termina | se llevó |
|---|---|---|---|
| limpio | 7,6 | 9 siguen, 1 elección perdida | €0 |
| sucio cuando nadie mira (sospecha < 30) | 2,4 | elecciones y censura | ~€9M |
| mitad y mitad | 1,3 | censura, justicia | ~€9M |
| sucio siempre | 0 | censura, justicia | ~€5M |

⚠️ **El primer balance mataba a todos**: el limpio perdía la segunda elección
siempre (cada decisión honesta enoja a alguien y no había cómo recuperar) y el
mixto caía en la primera temporada. Se agregaron la vuelta a 50 de la afinidad,
el premio por conseguirles más plata de la tele, y se aflojaron el escándalo
(desde sospecha 40) y la censura (credibilidad < 30). Gobernar limpio dura pero
no da plata; ensuciarse da plata y dura poco. El legado (`lpPuntaje`) premia
durar, la audiencia, la credibilidad y la caja; lo del bolsillo va aparte.

`tests/fase122.js`, **44 checks**.

## Fase 123: las sesiones de la Comisión Directiva

La segunda mitad del mismo pedido: *"en el modo presidente de club ahora te
tenés que sentar en las juntas directivas y según lo que hagas, podés ser
beneficiado o perjudicado"*. Cada `CD_CADA`=6 semanas hay sesión (`weeklyCD`,
en el bloque semanal), con tarjeta **🏛️ Comisión Directiva** en la pestaña
Presidente (`#presCdBox`, `cdHTML`), aviso al celular y cuenta en Oficina.

- **12 bancas** (`G.cd`: `ofi` / `ind` / `opo`, más `sosp`): tu propuesta sale
  con 7. El oficialismo te vota si la confianza de la CD pasa de 35; los
  independientes según confianza, autoridad, hinchada y lo que propongas; la
  oposición casi nunca. Cada banca tiene un ánimo por hash de la sesión, así la
  tarjeta dice **cuántos votos tenés antes de votar** y es lo que sale.
- **Tres temas por sesión** (`G.cdSesion`, planos): tu propuesta (`CD_PROPS`:
  subir la cuota social, auditoría externa, vender un terreno, abrir peñas), un
  favor o negocio (`CD_TEMAS`: el sobrino, el proveedor con sobreprecio, el viaje
  de la comisión, la plata en negro por los palcos, la barra) y, si la oposición
  tiene 2+ bancas, una moción (informe de gastos o interpelación) que podés
  bloquear con tus votos.
- **Aceptar un favor** te pasa directivos a tu lado y suma sospecha; rechazarlo
  manda al que lo pidió a la oposición. **Prometer un cargo** suma un voto (+5 de
  sospecha). Con la oposición en mayoría, confianza −1 por semana.
- **El escándalo**: con sospecha arriba de 45, chance semanal `(s−45)/200`:
  confianza −15, hinchada −12, autoridad −10, dos oficialistas a la oposición. Un
  informe presentado con sospecha alta o perdido en la votación también lo
  destapa. La **auditoría** limpia 25.
- ⚠️ **No frena el club.** Si no vas en `CD_VENCE`=3 semanas se vota sin vos: el
  favor se rechaza, la moción de la oposición sale y la CD −3.
- En **modo DT no hay sesiones** (el presidente es de la IA: `cdHay()`).
- Retro-compatible: un save sin `G.cd` arranca con una comisión 6/3/3 sin
  sospecha. La plata pasa por `finAnota` (`otros` / `otros_out`).

`tests/fase123.js`, **19 checks**.

🔶 En la regresión de estas dos fases (de a tres) cayeron `fase121` (se perdió
el `localStorage` al recargar), `fase93` ("ir a buscarla rinde más que
esperarla": 34% contra 36%, un sorteo) y `fase122`; los tres pasan solos.
⚠️ **La recarga de `fase122` pierde el `localStorage` entero también corriendo
sola** (después de recargar sólo quedan las dos claves que escribe el
`addInitScript`): es el navegador de prueba, no el juego. Por eso el test
verifica el guardado tirando `LP` de memoria y releyéndolo, y la recarga de
verdad, si vuelve vacía, se informa con 🔶 en vez de dar rojo.

## Fase 124: Presidente de la liga, como rol

El presidente: *"yo me refería a que sea como el modo DT o presidente, que se
pueda jugar así: tu comité de árbitros, cómo se negocian los campeonatos, los
premios, la TV, los patrocinadores, las reglas… como un modo de juego, no un
mini juego aparte"*. El bloque de la Fase 122 se reescribió (mismo lugar, mismas
funciones públicas) y `LP` pasó a **`v:2`**.

- **Es un rol**: el botón `#tsLigaBtn` está en **«Tu rol»** (con
  `.ts-rol-liga`, **sin `.modo-btn`**: los tests 83/92/107 cuentan tres roles
  de club) y debajo de «Seguir la partida» hay **`#lpSeguir`** («▶ Seguir tu
  gestión en la liga», con federación, temporada y fecha), que pinta
  `lpSeguirPinta()` al cargar, al guardar y al cerrar.
- **Fecha por fecha**: `lpJugar()` juega UNA fecha. Arriba va el mando
  (`.lp-mando`: «Fecha X de N» y el **Continuar** con la clase `.fcont` de la
  carrera) y siete secciones (`LP_TABS`, `lpTab`, estado de pantalla en
  `_lpTab`, fuera de `LP`): 🏛️ Despacho · 📅 Fechas · 🟨 Árbitros · 🏆 Torneo ·
  📺 Comercial · 🏟️ Clubes · 🗳️ Asamblea. **`lpContinuar()`** con expedientes
  pendientes te lleva al Despacho y no juega; sin pendientes, juega.
- ⚠️ **Todo lo que la Fase 122 hacía «por jornada» ahora va por fecha ×
  `lpK()`** (= 10 / fechas de la temporada, ~0,26-0,34): la sospecha que baja,
  la credibilidad, la vuelta de la afinidad a 50 (`1−0,96^K`), la audiencia
  (`1−0,7^K`), el escándalo y la chance de expediente (1,45·K por fecha). La
  plata se reparte por fecha (`/fix.length`). Una propuesta cada
  `LP_PROP_CADA`=3 fechas (`LP.propT`).

### El comité de árbitros

`LP.arb` (`ceil(clubes/2)+5`, nombres del pool real de la liga con
`lpNombreDe`): **nivel** 58-90 (cuánto se equivoca) y **honestidad**
(🟢 70+ se niega y la mitad de las veces lo cuenta: sospecha +8, credibilidad
−3 · 🟡 40-69 obedece 60% · 🔴 <40 obedece siempre).

- `lpDesignar()` arma `LP.des={f,t,m:[{r,o}]}` (un árbitro por partido, sin
  repetir, sin suspendidos): **sorteo** o **los mejores a los partidos más
  grandes** (`LP.arbPol='merito'`, cuesta caja y da credibilidad). Se puede
  cambiar el árbitro de cada partido (`lpDesSet`, intercambia) y darle una
  **orden** (`lpDesOrden`: ayudar al local o al visitante).
- **El atajo a dedo** (`lpRef('dedo')` + `lpRefClub('fav'|'con',i)`, la API de
  la Fase 122) pone la orden en los partidos de esos clubes y les da los
  árbitros más maleables (`lpAplicarDedo`).
- Cada orden cumplida: `LP_DEDO` puntos de fuerza (la mitad con VAR), sospecha
  +1,2 (+1,8 con VAR), y **2% de filtrarse** (`LP_FUGA`, ×1,5 con VAR):
  escándalo. El ayudado +2, el perjudicado −3 y se queja.
- **El error del árbitro** es ruido de `±(92−nivel)/10` puntos (la mitad con
  VAR); si es grande y el partido salió por uno o empate, hay polémica: el
  perjudicado −2, `a.pol++`, y a la fecha siguiente puede llegar el
  expediente `arbq` (el club pide que no dirija más).
- El sobre (`soborno`) sólo se cumple si en esa fecha **un árbitro OBEDECE** a
  favor de ese club: con un honesto, no cuenta.
- Acciones (`lpArbAccion`): 📚 capacitación (todos +2, una por temporada) · 🎓
  escuela (3 árbitros nuevos honestos, una por temporada) · ⛔ suspender 3
  fechas · 🤝 «acercarte» con plata (sucio: honestidad −40, sospecha +6).

### Torneo, comercial y clubes

- **Premios** (`LP.prem={f,rep}`): fondo de 0 / 5 / 10 / 15% de `tvBase`, al
  podio (le gusta a los grandes) o parejo (a los chicos); sube la audiencia
  (`f×30`). Se pagan de la caja al cerrar la temporada (`lpPagarPremios`); si
  no alcanza, se paga lo que hay y credibilidad −6.
- **La TV dura `LP_TV_TEMPS`=2 temporadas** (`LP.tv.hasta`); el expediente
  sólo aparece cuando se vence. **«Pedir más»**: chance según la audiencia
  (−15 por cada vez que ya pediste) de que suban 8%; si no, bajan 5% y se
  termina el regateo. El expediente se vuelve a encolar con la oferta nueva.
- **Pelota y bebida oficial** (`LP.spx`, `LP_SPX`): dos ofertas por
  temporada (de la semilla, con marcas genéricas), una temporada, mitad para
  la caja; con sobre, plata para vos y sospecha +7.
- **Clubes**: cada club con el nombre de su presidente (`lpPresi`, del pool de
  la liga, derivado: no se guarda), fuerza, puesto y afinidad. 🤝 reunión
  (+3, +6 si está en contra; **una por fecha**, cada club una vez cada 6) y 💰
  favor con plata de la liga (+12, sospecha +2,5).
- **Goleadores**: `lpPoder` guarda los 6 de arriba de cada club (`c.at`, peso
  `(media−55)^1,5`); cada gol tiene dueño (el 12% queda sin anotar) en
  `LP.gol`. El goleador va al resumen y al historial.
- Nuevas propuestas: **fair play financiero** (después aparece el expediente
  `fair`: un grande que no cumple) y **cupo de extranjeros corto**.

### Una gestión de la Fase 122

`lpNormalizar` la completa al abrirla (`v:1` → `v:2`): árbitros, goleadores
recalculados de la base, premios, sponsors oficiales y la TV con vencimiento
en la temporada actual. No es la partida de `G`: el modo vive en su propia
clave.

### Medido (bots, 10 gestiones por estrategia, Liga ARG, hasta 8 temporadas)

| cómo gobierna | temporadas | cómo termina | se llevó |
|---|---|---|---|
| limpio | 8,0 | las 10 siguen | €0 |
| sucio cuando nadie mira (sospecha < 30) | 3,8 | 8 elecciones perdidas | ~€11M |
| mitad y mitad | 0,6 | censura, justicia | ~€5M |
| sucio siempre | 0 | censura y justicia | ~€6M |

⚠️ **La primera versión hacía rentable al cauto** (7,1 temporadas y €25M):
con dos reuniones por fecha la afinidad nunca caía. Con una por fecha, cada 6
por club, y la filtración de cada orden, quedó en 3,8. ⚠️ El limpio sigue
cómodo (credibilidad ~100): gobernar limpio es el camino sostenible a
propósito, como en la Fase 122. En la Premier da lo mismo en proporción.

`tests/fase124.js`, **38 checks**; `tests/fase122.js` se actualizó (una
fecha por vez, el botón en «Tu rol», la tabla en Torneo): 45.

## Fase 125: el partido de a poco (Draft, duelo, desafío y Mundial)

La otra mitad del pedido: *"en los fut draft no te muestre el resultado
directo, sino que puedas ir de a poco viendo los sucesos del partido"*.

- **`drRelato(x,A,B,o)`** abre `#drVivo` (`.rl-ov`, z-index 10050, fondo casi
  opaco para no espiar el resultado de abajo): marcador con escudos, reloj,
  barra, y el relato minuto a minuto. A ×1 un partido dura `RL_SEG`=12 s;
  ×2, ×4 (`dt_relato_vel`, del navegador) y **⏭ Ver el resultado**. Un gol
  frena el reloj un momento y grita «¡GOOOL!»; el entretiempo y el alargue
  también frenan. Al final, el marcador de verdad, los penales y «¡Ganaste!» /
  «Perdiste».
- ⚠️ **Es sólo presentación.** El resultado ya está calculado y guardado
  (`drJugar` etc. guardan y dibujan ANTES de abrir el relato): cerrar o
  recargar no cambia nada. Los goles son los de `drPartido`; lo que no son
  goles (remates, atajadas, palos, amarillas, con los nombres del once) sale
  de `drRelatoEventos`, con la semilla del partido. **0 `Math.random`**.
- Dónde: la copa del Draft (`drJugar`), la escalera (`drEscJugar`), el duelo
  (`duJugar`), el desafío (`drVsJugar` → `drRelatoSerie`: un partido detrás
  del otro, con «Siguiente partido ▶») y el Mundial (sólo TU partido de la
  fecha; `mdHastaElFinal` llama a `mdJugar(true)` y no muestra nada). Las salas
  online no (son cuadros de muchos partidos).
- **Se prende y se apaga** desde «Más modos» en el inicio del Draft
  (`drRelatoSet`, `localStorage['dt_relato']`, prendido por defecto).
- ⚠️ **En las pruebas automáticas (`navigator.webdriver`) va APAGADO salvo
  `dt_relato='1'`**: los tests viejos del Draft tocan botones que el visor
  taparía. Es lo único del juego que mira `webdriver`; un usuario nunca lo
  tiene.

`tests/fase125.js`, **24 checks**.

🔶 En la regresión de estas dos fases (de a tres) cayó `fase119` (la seguidilla
que frena en el banco) y pasa solo, 39 de 39: se suma a la lista de los que
fallan con la máquina cargada.

## Fase 126: los árbitros con valoración, y las cuentas de la liga

El presidente: *"quiero que los árbitros también tengan valoraciones, que
vayan subiendo o bajando según cómo dirigen; quiero poder manejar todo como lo
manejaría un presidente de verdad, ya sea en el modo club o el modo torneo, eso
lo dejo a tu criterio"*. Se eligió el **modo torneo** (Presidente de la liga):
el de club ya tiene casi todo (Fases 28-123).

### La valoración de los árbitros (`niv`)

- **Cada partido deja una NOTA** (1,5-9,8, `lpArbNota`): lo que se espera de
  su valoración (`lpArbEsp`: 60 → 6,3 · 90 → 7,1) más un desvío que sale de
  cuánto se equivocó comparado con lo esperable de su nivel, −1,3 si hubo
  polémica, **−1,1 si cumplió una orden** (un partido arreglado se nota) y un
  poco de azar (`lpRng('nota')`, aparte del azar del partido).
- **La valoración se mueve como la media de los jugadores (Fase 76)**: con 5
  partidos en la ventana (`a.w`, los desvíos), promedio ≥ +0,45 → sube uno,
  ≤ −0,45 → baja uno, y la ventana se vacía (`lpArbAnota`). Como la
  valoración decide cuánto se equivoca (`ruido`), un árbitro en baja arma más
  polémicas.
- Guarda las últimas 8 notas con el partido (`a.nt`), el promedio de la
  temporada (`a.tN/a.tP`) y el último cambio (`vt`/`vtT`, la flechita ▲▼).
  Los 4 de más valoración son **internacionales** 🌐 (derivado).
- **Al cerrar la temporada** (`lpArbTemporada`): premio al mejor promedio (5+
  partidos, credibilidad +1, al historial); cumplen años; el joven (≤32) que
  rindió lo esperado sube uno, el de 41+ baja con 60%; **se retira** el de 47
  o el que cayó a 54, y suben egresados de la escuela hasta completar.
- **«Mandarlo al ascenso»** (`lpArbAccion('baja')`, desde la ficha): no dirige
  más en la temporada; si venía mal, credibilidad +1; si no, sospecha +2.
- La **ficha** (`lpArbFicha`): valoración, promedio, lo que se espera, las
  últimas notas partido por partido y las acciones. Las notas salen también
  en los resultados de cada fecha.
- Medido con los bots, 8 temporadas: la valoración media arranca y termina
  en **74**. No se hunde ni se dispara.

### Las cuentas de la liga (`💰 Finanzas`, la octava sección)

- **Toda la plata de la caja pasa por `lpCaja(d,rubro)`** (`LP_RUB`): tele,
  sponsors, multas · sueldos de los árbitros, VAR, premios, solidaridad,
  rescates, formación, gastos reservados. `LP.cta.cur` es la temporada en
  curso y `prev` la anterior (se cierra con los premios adentro). La pestaña
  muestra los dos lados, el saldo y una **proyección al cierre**.
- **Los árbitros cobran** (`lpArbSueldoFecha`): crece con la valoración de los
  designados (al cuadrado) y con `LP.arbPago`. ~2% de `tvBase` por temporada.
- **💵 Subirles el sueldo 10%** (una vez por temporada): más honestos (+3).
  Un árbitro bien pago es más difícil de comprar.
- **🤲 Fondo de solidaridad** (`LP.sol`, 0 / 2% / 4% de `tvBase`): los chicos
  suben afinidad cada fecha, los grandes bajan un poco, credibilidad +.

### Expedientes nuevos

- 🟨 **Los árbitros piden aumento** (una vez por temporada): 15% (honestidad
  +6) · 5% · negarse → **paro de dos fechas** (`LP.paro`): dirigen «los del
  ascenso» (−10 de valoración para el error) y no hay notas.
- 📆 **Postergar un partido** de un grande por la copa: él +8, su rival −8.
- 📋 **La licencia** de un club chico al arrancar la temporada: habilitarlo
  igual · multa · sin refuerzos (su fuerza −1,5).
- El reclamo por un arbitraje (`arbq`) bajó de 55% a 30%: salían 37 en tres
  temporadas.

Una gestión de la Fase 124 se completa al leer (`lpFillV2`): edad por hash
del nombre, notas vacías, cuentas en cero, sin fondo, sueldo al 100%.

El balance de la Fase 124 no se movió (bots, 8 gestiones): limpio 8
temporadas, cauto 3,5, mitad y mitad 0,8, sucio 0.

`tests/fase126.js`, **31 checks**; `tests/fase124.js` cuenta las filas
nuevas del plantel de árbitros (`.lp-ar`, ya no es una tabla).

🔶 **`fase109` «el toque de la conducción mueve la pierna» es inestable desde
antes**: con el código de la Fase 125, sin tocar nada, dio 0,27 y 0,32 en dos
corridas contra un umbral de 0,3 (depende de la fase de la zancada del que
manejás). Esta fase no toca el 11v11. `fase119` sigue fallando sólo con la
máquina cargada (solo: 39 de 39).

## Fase 127: los formatos del torneo y una asamblea con más variables

El presidente: *"me gustaría que se puedan definir los formatos, que haya más
variables a la hora de discutir en la asamblea"*. Todo en el modo Presidente
de la liga.

### Los formatos (`LP.reglas.formato`, `LP_FORMATOS`)

| formato | fixture | campeón |
|---|---|---|
| 1️⃣ `rueda` | todos contra todos una vez | la tabla (o el playoff) |
| 🔁 `ida` | ida y vuelta | la tabla (o el playoff) |
| ✌️ `apcl` | Apertura + Clausura: dos ruedas, la segunda con las localías dadas vuelta | **dos campeones**: a la mitad (`LP.mitad`) se corona el Apertura y el Clausura arranca de cero |
| 🧩 `zonas` | dos zonas en serpentina por fuerza (`lpZonasArmar`), ida y vuelta adentro | playoff cruzado de zona a zona, o final entre los primeros de cada zona |

- **`reglas.playoff` ahora es un número**: 0, 4 (semis y final) u 8 (cuartos,
  semis y final). En `apcl` se juega en cada torneo; en `zonas`, la mitad por
  zona y cruzados (1A-4B, 2B-3A…). Una llave es a partido único en la cancha
  del mejor ubicado, con penales (`lpCruce`, `lpLlaveSembrar`, `lpDefinir`).
- **El Clausura arranca de cero** con una foto (`LP.snapA`: pts, gf, gc, san,
  pj por club) que se resta (`lpTablaDe(ids,snap)`, `lpFila`). Para el
  descenso cuenta el año entero.
- **Descenso por promedios** (`reglas.promedios`, `lpProm`, `lpTablaDesc`):
  puntos por partido de esta temporada y las dos anteriores en Primera
  (`LP.promH`, `{club:[[pts,pj]…]}`, se guarda al cierre con `lpPromGuardar` y
  el que baja pierde su historia). El recién ascendido cuenta sólo lo que
  juega ahora.
- La audiencia suma `lpAudFormato()` (Apertura y Clausura +3, zonas +2, ida
  +1, playoff de 4 +6 / de 8 +7, promedios +1, juveniles −1).
- Los resultados de la llave van al resumen de la temporada y la historia dice
  los dos campeones.
- `zonas` necesita 12 clubes y el playoff de 8 también (`lpFormatoOk`,
  `lpPlayoffOk`).

### La asamblea

- **⚠️ El formato aprobado no cambia el torneo en marcha**: va a la cola
  (`LP.prox`, `{id,v,temp}`) y entra en `lpNuevaTemporada` (`lpAplicarProx`).
  Mientras está en cola no se puede volver a proponer.
- **Propuestas con opciones** (`opts`): el formato y el playoff se eligen
  adentro del modal (`lpPropOpts`, `lpPropDef`). El playoff propone 4 si no hay
  y, si hay 4, 8 o sacarlo.
- **Toda regla se puede derogar** (`lpToggle`): con el VAR puesto, la
  propuesta es «Sacar el VAR», con el interés dado vuelta y su propio efecto.
  Nuevas: descenso por promedios, juveniles obligatorios y **árbitros
  extranjeros para los partidos entre grandes** (no los designás vos, no
  obedecen órdenes, 2% de la tele por temporada).
- **Cómo la presentás** (`_lpAs`, estado de pantalla fuera de `LP`):
  - 🙋 a mano alzada (pesa la afinidad, lo de siempre) o 🗳️ **voto secreto**
    (afinidad ×0,45, interés ×1,3, los favores comprados rinden la mitad): al
    presidente querido le conviene alzar la mano; al odiado, el secreto.
  - **El argumento** (`LP_TAGS`: competencia, plata, espectáculo, igualdad,
    transparencia): si pega con la propuesta +6 a todos, si no −2; igualdad
    suma a los chicos y plata a los grandes.
  - 🕰️ **Transición**: entra una temporada más tarde y los que pierden
    protestan la mitad.
  - 💶 **Compensar a los que pierden**: se suman hasta 14 y, si sale, se les
    paga de la caja (rubro nuevo `comp`).
  - 🤝 **La reunión previa** con los grandes, los medianos o los chicos (+9 al
    bloque): gasta la reunión de la fecha.
  - Los votos se recalculan en el acto, con el conteo por bloque, y la barra de
    votar queda fija abajo (`.lp-as-pie`, sticky; el modal usa
    `overflow:clip` para que funcione).
- ⚠️ **Sin tocar nada la predicción es exactamente la de antes** (el test lo
  compara número por número), así que los bots y el balance no cambian:
  limpio 8 temporadas, cauto 3,2, mitad y mitad 0,9, sucio 0.
- Las propuestas van agrupadas (el torneo · la plata · el juego) y ⅔ marca las
  que cambian el estatuto.

### Una gestión anterior

`lpFillV2` completa al leer: `playoff:true` → 4, sin formato → «una rueda» (o
«ida y vuelta» si el fixture es doble), `prox:[]`, `promH:{}`.

`tests/fase127.js`, **40 checks**. `tests/fase122.js` "arranca con los
expedientes" era inestable desde la Fase 126 (la licencia de un club chico
sale la mitad de las veces): ahora acepta 2 o 3.

## Fase 128: el guardado va comprimido (y por eso "siempre arrancaba la misma")

El presidente: *"no me deja arrancar partidas nuevas, siempre arranca desde la
misma"*. Elegir un club nuevo andaba (medido: arranca, guarda y vuelve bien en
el caso simple); lo que fallaba era **el guardado**.

- **El navegador le da a cada sitio ~5,2 millones de caracteres de
  localStorage** (medido en Chromium), y el guardado ya ocupaba casi todo:
  **3,26 M una partida nueva de 2026 y 4,32 M una de 2023** (las temporadas
  históricas recientes traen hasta 25.600 jugadores contra 17.400 de hoy), y
  crece ~8 mil por semana. Cuando no entraba, `setItem` fallaba (un aviso
  chico que se pasa por alto) y **en el navegador quedaba la partida
  ANTERIOR**: jugabas el club nuevo, cerrabas la app, y "Seguir la partida"
  te devolvía la de antes. Siempre la misma.
- **Ahora se guarda comprimido** (`lzwComp` / `lzwDesc`, el esquema de
  lz-string `compressToUTF16`: 15 bits por caracter, todos entre 32 y 32799,
  así que es texto válido). Medido: **4.315.549 → 489.759 caracteres (8,8×)**
  en 2023 y 3.261.254 → 376.558 en 2026; comprimir **0,22 s** y descomprimir
  0,17 s. ⚠️ El diccionario va en arreglos tipados con direccionamiento
  abierto: con un `Map` de strings tardaba 1,4 s y con claves numéricas en un
  `Map`, 0,5. ⚠️ Guardar pasó de ~0,1 s a ~0,23 s (×4 en un celular de gama
  media). Sigue agrupado (`saveSoon`) y después del resumen del partido.
- El texto guardado empieza con `'LZW1:'`. **Todo lo que lee el guardado
  pasa por `leerSave()`** (devuelve el JSON). Un guardado viejo (empieza con
  `{`) se lee igual y al guardar de nuevo queda comprimido: no se migra nada.
- **`SAVE_META`** (`'dtg_v7_meta'`) es una ficha chica (club, semana,
  temporada, año de la base, liga, marca de partida) que leen **el arranque**
  (que decide en pleno parseo qué temporada cargar, Fase 68) y **la pantalla
  de inicio**: descomprimir medio mega para saber el año no tiene sentido. Sin
  ficha (save viejo), `leerSaveMeta()` la saca del JSON.
- **Cada partida tiene su marca** (`G._pid`, en `initGame`, sin
  `Math.random` para no correr el azar). Si el guardado igual no entra y lo
  que ocupa el lugar es OTRA partida, se la borra y se reintenta; si es una
  versión vieja de ESTA partida no se toca (es mejor que nada) y avisa.
- `escribirSave` / `borrarSave`: exportar sale en JSON (como siempre),
  importar acepta JSON o comprimido y guarda comprimido, y "↩ nueva partida"
  borra el guardado y la ficha.
- ⚠️ **Los tests que tocan el guardado** usan `JSON.parse(leerSave())`. Volver
  a escribirlo como JSON pelado (`localStorage.setItem('dtg_v7', …)`) sigue
  andando: `loadGame` lo lee.

🛑 No se pudo ver el celular del presidente: la causa es la medida (el lugar
que ocupa el guardado contra el límite), no una captura de su navegador.

🔶 **`fase119` es inestable desde antes, también solo**: un dilema que salta
en medio de la seguidilla ("Pasó algo en el club y hay que decidir") o una mala
racha cortan dos de sus chequeos. Medido con la versión anterior (ba44691): 3
rojos en 6 corridas, en los mismos dos; con la nueva, 3 en 13.

`tests/fase128.js`, **24 checks**: reproduce el caso (una partida vieja más
otra cosa ocupando lugar: sin comprimir, un guardado de tamaño real no entra;
comprimido sí, y al recargar "Seguir" es la nueva).

## Fase 129: más ligas y divisiones, el formato de cada liga y el cupo al negociar

El presidente: *"agregar muchas más ligas al extractor, primeras, segundas y
hasta terceras divisiones, mejorar los formatos de campeonatos y las
negociaciones de fichajes, ventas, préstamos y libres"*.

### El extractor: 49 ligas y la 3ª división

`HIST_LIGAS` pasó de 24 a **49 ligas**: las de siempre + 25 países nuevos
(Escocia, Austria, Suiza, Dinamarca, Noruega, Suecia, Polonia, Chequia,
Croacia, Serbia, Ucrania, Rumania, Hungría, Bulgaria, Chipre, Israel, Japón,
Corea, China, Australia, Catar, Emiratos, Egipto, Marruecos, Sudáfrica). Cada
fila tiene ahora `c3` (el ID de la 3ª) y `n2`/`n3`, **la etiqueta con que baja
cada categoría**: 'Championship', 'League One', 'LaLiga 2', 'Primera RFEF',
'Serie B', 'Serie C', '2. Bundesliga', '3. Liga', 'Ligue 2', 'National',
'Série B', 'Série C', 'Primera B Metro'… (8 países con 3ª).

- **`A+B` en un campo = las dos competiciones juntas** (`histPartes`): la 3ª
  española son dos grupos (`E3G1+E3G2`) y la italiana tres. Se combina con `|`
  (candidatos) adentro de cada parte.
- La regla del empate de la Fase 43 se generaliza: un club que sale en dos
  categorías queda en la de **abajo** (el orden de las competiciones es 1ª, 2ª,
  3ª). Medido con TM simulado: el club repetido queda una vez, en la 3ª.
- ⚠️ **Antes la 2ª bajaba con la etiqueta del país** ('Premier') y ahora con la
  suya ('Championship'). `histFusionar` saca además el club que vuelve en el
  **mismo país** (`histPaisDe`): sin eso, bajar sólo la 2ª sobre un archivo
  viejo dejaba esos clubes dos veces.
- 🛂 **Los IDs nuevos son de memoria y NO están verificados**: Transfermarkt
  sigue dando 403 desde donde se programa esto. Van con `ok:false` y hay que
  apretar **🔎 Probar los IDs** antes de la corrida larga (el resolutor y el
  aviso de la Fase 68 ya estaban para esto).
- El camino de SportDB (la base de hoy) sólo suma los países nuevos al mapa
  país → etiqueta; las 3ª salen por el histórico, que con "Hasta 2026" baja el
  plantel de hoy.

### En el juego: las categorías de cada país (`LIGA_DIV`)

`LIGA_DIV` dice de qué país es cada categoría (la etiqueta de su PRIMERA) y en
qué escalón. Una categoría llega de dos maneras y el juego acepta las dos:

- **con etiqueta propia** en la base (lo que baja el extractor nuevo), o
- **la 2ª, derivada**: en `players-db.js` y en los históricos ya bajados la 2ª
  comparte la etiqueta del país, y es lo que queda debajo de los N de primera
  (`ligaDB` + `clubesDeLiga`, el mismo corte que la Primera Nacional). La 3ª
  nunca se deriva.

Con la base de hoy eso hace jugables **7 segundas que ya estaban adentro**:
Championship (24), LaLiga 2 (22), Serie B, 2. Bundesliga, Ligue 2, Liga
Portugal 2 y Série B. La Premier sigue con 20, sin un club en común con la
Championship, y la Liga ARG y la Nacional no se movieron (30 / 20).

- **Los metadatos salen del país** (`_lgMeta`, `ligaBase`): nacionalidades,
  cupo, regla de extracomunitarios, copa nacional, federación, medios, mercado
  de sponsors, calendario de enero, bandera. No se escriben dos veces.
- Ninguna categoría de abajo juega copa continental (`copaIntDeLiga`,
  `hayCopaCont`) ni Supercopa, y el objetivo de la CD es **ascender**
  (`ascensosDe`: `ASCENSOS` o lo que baja de la de arriba).
- `PAISES_129` / `DIVS_129`: una fila por liga en vez de tocar diez tablas.
  Los códigos de nacionalidad son los de la base (Dinamarca DIN, Suecia SUE,
  Japón JAP, Corea COR, Egipto EGI). Las europeas entran a la Champions y la
  Europa League, las asiáticas a la Champions Asiática; las africanas no
  tienen copa jugable (`CUPOS_CONT` [0,0]).
- `ligasJugables` se cachea (cuesta ~10 ms con las derivadas) y lo limpia
  `basePurgar`.

### Ascensos y descensos en todos los países

`catMovimientoGenerico` (desde `arMovimientoCategorias`, cuando no es la Liga
ARG): la categoría que dirigís sube y baja por la **tabla**; la de al lado no
se juega fecha a fecha, así que suben los más fuertes y bajan los más flojos
(sorteo entre los seis), igual que la Nacional de la Fase 78. Bajan
`DESCENSOS[arriba]` y suben los mismos. Las listas quedan en **`G.catClubs`**
(planas, se guardan), que `clubesDeLiga` lee primero.

- `G._catMov` lleva `destino`; `aplicarCategoria`, la asamblea del descenso
  (`catDestinoBaja`, `nacJugable`) y los mensajes ya no dicen "Primera
  Nacional" fijo. **La Liga ARG sigue por su camino** (`G.arClubs`).
- Medido: la Championship juega 46 fechas, sube a la Premier saliendo 1º (con
  3 que bajan), arranca la temporada siguiente en la Premier League y el último
  de la Premier baja a la Championship con la asamblea pudiendo dejarlo.

### El formato de cada liga (`FORMATO_LIGA`)

Fuera de la Argentina todo era ida y vuelta. Ahora, con la **misma maquinaria
de fases que las eras viejas de la Liga ARG** (Fase 80, `v:80`):

| liga | formato |
|---|---|
| Liga MX, Liga de Expansión | Apertura + Clausura, liguilla de 8 |
| Colombia | Apertura + Clausura, fase final de 8 |
| Venezuela | Apertura + Clausura, semis y final |
| Perú, Uruguay, Ecuador, Bolivia | Apertura + Clausura (el primero es campeón) |
| Paraguay | Apertura + Clausura de ida y vuelta |
| MLS | temporada regular de una rueda + playoffs de 8 (MLS Cup) |
| Australia | ida y vuelta + finales de 4 |

- `ligaBuildFormato` arma el fixture y las fases; `arStartPlayoffTabla` arma la
  liguilla de UNA tabla (1 contra N, el mejor de local). El nombre del cruce es
  `${ligaComp()} - ${fase} ${ronda}` (antes 'Liga Profesional - ' fijo en cuatro
  lugares).
- `tablaDaTitulo()` reemplaza los dos `ligaMia()==='Liga ARG'`: afuera, la
  tabla da el título sólo si la liga NO tiene torneos con su campeón.
  `titulosLiga` cuenta 'Apertura …', 'Clausura …', 'Campeonato …' y 'MLS Cup'.
- Medido: América juega 53 partidos, entra a las dos liguillas y levanta
  "Apertura Liga MX" y "Clausura Liga MX"; Miami juega 23 fechas y, 17º, queda
  afuera de los playoffs.

### Las negociaciones: medidas con un bot, y el cupo

Un bot hizo compras por la vía larga, libres, préstamos de entrada, ventas y
cesiones con Boca y el Real Madrid: **compras 34-35 de 40, préstamos y ventas
completos, 0 errores**. Lo que fallaba era el cupo:

- **La negociación larga (🤝 Fichar) recién miraba el cupo el día de la
  firma**: con Boca (6/6) 6 de 40 compras y todos los libres extranjeros se
  caían después de 2-4 semanas de negociar. Ahora `cupoBloquea(p,true)` avisa
  al empezar, con la lista de extranjeros que podés vender, ceder o
  nacionalizar.
- **Los avisos decían "cupo lleno (6/6)" con el cupo dos veces**: el Real
  Madrid, con 5 extracomunitarios sobre 3, leía "3/3". Las cinco puertas usan
  `cupoBloquea` con el conteo real.
- La pantalla de términos dice la **prima de firma** (4 semanas de sueldo por
  año de contrato), que se cobraba sin aparecer en ningún lado.

⚠️ Los 150 libres del arranque (Fase 54) salen casi todos de las segundas
sudamericanas: para un club europeo con el cupo lleno no sirven. No se tocó.

`tests/fase129.js`, **34 checks**.

⚠️ `hist-lazy` ("mundo cerrado") contaba ligas jugables contra etiquetas del
archivo; ahora que la 2ª se deriva, un año con 21 etiquetas ofrece 31 ligas.
El chequeo pasa a afirmar que **cada liga jugable es de un país del archivo**.

`fase102` (los nombres de la cantera) era flaky desde la Fase 102: con 15
tiros al azar sobre un pool chico quedaba ~5% de repetir. `_youthName` ahora
recorre todas las combinaciones si el azar no encuentra una libre.

🔶 En la regresión de esta fase cayeron con la máquina cargada `fase114` (el
`localStorage` al recargar, ya anotado), `fase121` (un timeout de Playwright) y
**`fase76` "hay pases y remates"** (144 pases por 90 con tres tests a la vez,
piso 100). Los tres pasan solos.

## Fase 130: los controles estilo DLS 19 (A/B/C), la cámara lateral y los indicadores en el césped

⚠️ **El pedido la llamaba "Fase 121" y ese número ya era el de los modos del
Draft** (`tests/fase121.js` existe): va como 130, y el test es `tests/fase130.js`.

### La regla: el partido sin nadie tocando no cambia

Todo lo nuevo corre en `fmCtrl` (el jugador que manejás, que no existe en el
modo mirar), en ramas `!f.watch` de `fmTick` o en el dibujo. **No se tocó
`fmBall`, `fmBodyBall` ni `fmAI`.** Verificado: el arnés da **los 8 hashes
idénticos** a la versión anterior (`c0b105f`) y las 11 métricas `0↑ 0↓`. El
test compara byte por byte esas tres funciones contra `c0b105f` y corre el
arnés contra esa versión; si en una fase futura el motor cambia a propósito, esa
comparación se saltea (🔶) y queda `--det`.

### Los botones (`FM130`, esquema `dt_ctrl`, del navegador)

| | con la pelota | sin la pelota |
|---|---|---|
| **A** | remate: cargar = potencia y **altura** (`air` 0 en un toque, `10+8·carga` cargado); el stick arriba/abajo elige la altura en el arco de forma continua | mantener = **contener** (`fmContener130`: entre el portador y tu arco); soltar a distancia de duelo = **quite** (`fmQuite130`, la misma cuenta de la IA: `0,55+(DEF−REG)/90`) |
| **B** | pase raso: primero el cono de **±38°** (`FM130.cono`), si no hay nadie el de 66° de la Fase 105; `air=0`; el PAS manda en la precisión y el ritmo | **cambiar** al compañero más cercano a donde VA la pelota (`b+v·8`), nunca al arquero ni al que ya manejás (`fmCambio130`) |
| **C** | **filtrado** al espacio (`fmFiltrado130`, 120-180 px delante de hacia donde corre el receptor; picado `air` 8-12 de lejos o con la línea tapada) o, por la banda en el último tercio (`fmZonaCentro`: a 818 px del fondo, `y<360` o `y>1240`), **centro** (`fmCentro130`) al mejor ubicado entre el punto penal y el segundo palo, calculado para que llegue con `air≈8` (a la altura de la cabeza) | **barrida**, más larga y rápida con más DEF/FIS (`f.slide.acc`, `f.slide.r`) |
| doble toque en la zona del stick (o **E**) | **autopase** (`fmAutopase`): lejos según VEL, preciso según REG | — |

- **La carga va de 0 a 1 en 450 ms de reloj** (`fmCargaPaso`), también en 3D
  (allá el partido va a ×0,55, así que son 26 ticks en vez de 48).
- ⚠️ **En el duelo, si el rival está más cerca de la pelota la tiene él**
  (`hasBall=false` con `possSide==='opp'`). Antes, a 40 px del portador el juego
  te daba "con la pelota" y A cargaba un remate en vez del quite.
- ⚠️ **Lo apretado en defensa no se dispara al recuperar** (`f._bloqA/B/C`): si
  no, contener con A y ganarla era un remate, y cambiar con B era un pase.
  ⚠️ El bloqueo NO apaga el contener (el primer intento lo hacía y contener se
  cortaba al segundo tick).
- ⚠️ **El cambio a mano necesita un candado** (`f._sw130`, 90 ticks): el cambio
  automático de `fmTick` te devolvía en el tick siguiente al más cercano a la
  pelota y el B no servía.
- Fallar el quite te deja lento (`slideRec` 26) y puede ser falta
  (`faltaQuite×1,6`, el doble de atrás, casi nunca en tu área).
- **El receptor se marca antes de soltar**: `f._dlsTargetIdx` (un número en
  `FM`, no en `G`) sale de `fmDlsTarget`, que usa las MISMAS funciones del
  pase sin azar (`fmPaseQuien`, `fmCentroBuscar`). Lo dibujan el 3D y el 2D
  como un aro punteado.
- **Esquema clásico** (`fmEsquemaToggle`, botón en la pantalla de controles):
  todo como antes, con F (filtrado / doble presión) y 🔄. En DLS esos dos
  botones se esconden (`.fm-clasico`). Con el teclado, F (V) sigue andando.
- Sin joystick el pase sigue eligiendo como antes (el más cercano con premio
  por ir adelante): restringirlo a un cono hacia adelante ya se midió en la
  Fase 105 y daba 0 victorias en 8.

### La cámara y lo que se ve en la cancha (sólo `fm3DFrame` / `e3dJugadores`)

- **Cámara `dls`**, la que arranca jugando (mirando sigue la de TV): lateral
  desde la platea, inclinada, más cerca que la de TV, siguiendo a la pelota con
  el adelanto de la Fase 109. Con el celular parado mira desde atrás (y
  `fm3DEntrada` rota el stick, igual que la de TV parada).
- **Zoom en las áreas**: con la pelota en los últimos 30 m la cámara se acerca
  un 13% (`FM130.zoom`, suave, `_FM3.zk`). Vale para `dls`, `tv` y `cerca`.
- **Arco de potencia**: medio aro del lado de la cámara bajo el que manejás, que
  se llena verde → amarillo → rojo mientras cargás A o C (un `RingGeometry` con
  colores por vértice; cada cuadro sólo cambia el `drawRange`). Reemplaza a la
  barrita de HTML arriba de la cabeza (`.f3-pw`, que queda sólo con `FM130.on`
  apagado; `fase72` se actualizó a eso).
- **Aro punteado** bajo el receptor sugerido mientras tu equipo tiene la pelota.
- **La sombra de la pelota** se achica y se aclara con la altura (su propio
  material, clonado del de los jugadores): un centro se lee en el piso.
- **El palo**: ⚠️ `fmBall` cobra el gol sólo por la `y` — **la altura no existe
  para el motor**, así que "por arriba del travesaño" no puede pasar y no se
  tocó. ⚠️ **Desde la Fase 131 sí existe** (travesaño y palos en el motor):
  ver abajo. Lo que sí: si la pelota sale por el fondo a menos de 29 px de un palo
  (entre 685 y 915) y a 2,75 m o menos, el arco vibra y suena a metal
  (`fm3DPalo`, `fmPaloRozado`, `fmSndPalo`). Es cosmético: el motor no la hizo
  pegar en el palo.
- **El radar** pinta a los rivales con el color de su camiseta (el segundo si
  se parece al tuyo, blanco si se pierde en el pasto). Se quedó donde estaba
  (abajo al medio en la compu, arriba a la derecha en el celular: abajo tapaba
  la jugada, Fase 105).
- ⚠️ **Sin `backdrop-filter` en los botones del partido** (`.fm-dlsbtn` lo tenía,
  `blur(2px)`): se redibujan con la carga cada cuadro. La barra de carga es un
  `conic-gradient` enmascarado con `--carga`, que `fmDlsBotones` escribe sólo
  si cambió.
- **0 `Math.random` al dibujar** (todo lo nuevo se arma dentro de `_e3dSinAzar`).

### El balance, medido con un bot (8 partidos, misma semilla, Boca)

| esquema | resultado | goles | quites por partido | faltas tuyas |
|---|---|---|---|---|
| DLS (contiene con A y quita al soltar) | G1 E4 P3 | 1,63-2,63 | 8,0 (4,0 bien) | 1,0 |
| clásico (presiona con B) | G1 E2 P5 | 1,63-2,88 | — | 0 |
| sin tocar nada (piloto automático) | G2 E3 P3 | 1,00-0,88 | — | 2,9 |

El quite sale bien la mitad de las veces (la misma cuenta que la IA) y cuesta
una falta por partido: no queda un jugador invencible ni hundido. ⚠️ Son 8
partidos y una semilla: alcanza para ver que no se rompió el balance, no para
afirmar que DLS rinde más que el clásico. El bot es tosco (en defensa corre al
portador todo el tiempo) y por eso le va peor que al piloto automático, igual
que a los bots de las Fases 104 y 109.

`tests/fase130.js`, **42 checks**.

## Fase 131: el travesaño y los palos, de verdad

El presidente: *"hacé que la pelota pueda pegar en el travesaño de verdad"*.
Hasta la Fase 130 el gol se cobraba sólo por la `y`: no había travesaño (una
pelota a 6 m que cruzaba la línea entre los palos era gol) y el palo era un
dibujo. **Esta fase SÍ cambia el motor** (`fmBall`, `fmBodyBall`, `fmAI`): el
arnés ya no da el hash de la Fase 130, y está medido abajo.

### La altura es del vuelo de la pelota, no de la marca de remate

Cada remate sale con **la altura a la que llega a la línea** (`b._hL`, metros;
`b._hLx` de dónde salió y `b._hLg` la línea), anotada por `fmRemateAlto(f,team,h)`
**después** de `fmPatea`, que la borra (cualquier patada nueva la borra). En el
camino sube con `fmRemateH(b,x)` = `hL·(1,6p − 0,6p²)`.

- ⚠️ **No puede depender de `b.isShot`.** Medido: de 16 goles, **14 cruzaban la
  línea con `isShot` en null**, porque el arquero lo borra apenas interviene,
  también cuando le ganan. La altura la borra quien cambia la trayectoria: el
  arquero que la agarra o la saca (si le ganan, `_hL131` la devuelve), el de
  campo que la toca o la desvía, y los toques del que manejás.
- ⚠️ **`null>=0` es `true` en JavaScript.** La primera versión preguntaba
  `b._hL>=0` y todo remate borrado seguía "a altura 0". Se pregunta `b._hL>0`
  (la altura mínima es 0,05).
- **La IA** (`fmAlturaIA`): 45% abajo (0,15-0,7 m), 25% a media altura, el resto
  arriba (`altoMin` 1,7 a `altoMax` 2,45); de lejos sólo 30% abajo. El error
  sale de la pegada y la distancia (`err`+`errMalo`·(1−cal)), y **hacia arriba
  pesa ×2,3** (`errArriba`): el remate mal pegado se levanta. Medido con TIR 75:
  mediana 1,17 m y 8% por arriba del travesaño.
  ⚠️ Con el error simétrico y el apunte alto hasta 2,25, el travesaño **casi no
  aparecía** (p90 1,83 m, 1 palo en 32 partidos).
- **Tu remate** (`fmAlturaCarga`): la carga decide la altura en la línea. DLS:
  un toque 0,15 m, media carga ~0,7, 0,8 de carga ~1,7, **a fondo 2,62: se va
  por arriba** (como en DLS). El remate DLS ya no tiene el saltito de
  `b.air` (la altura es `_hL`). En el clásico el tope es 2,3 (`hMaxClasico`):
  la carga siempre fue "más potencia" y ahí por arriba se va sólo por el error.
- Los cabezazos (los dos: `fmBodyBall` y el de `fmBall`) también llevan altura.

### La línea (`fmLinea131`, desde los dos bloques de la línea de fondo)

Proyecta hacia atrás dónde cruzó (`yc`) y a qué altura (`_hL`, o la parábola de
`b.air` si no es un remate) y decide `'gol'` / `'fuera'` / `'rebote'`:

| dónde | qué pasa |
|---|---|
| palo: a ≤ 0,17 m del centro del palo (cilindro 6 cm + pelota 11 cm, **4 px**) y por debajo del travesaño | rebota en el plano del suelo; si le pegó de lleno vuelve a la cancha, si lo rozó sigue: por adentro **gol** ("palo y adentro"), por afuera saque de arco |
| travesaño: entre los palos y a ±0,17 m de 2,44 | rebota en el plano largo-alto; de lleno vuelve y cae (`fmCaer131`, puede haber un cabezazo de rebote), rozando por abajo **entra**, por arriba se va |
| por arriba del travesaño | saque de arco (o córner si la tocó el que defiende) |

⚠️ **`GM` (86 px = 3,66 m) es el borde de ADENTRO del palo**: el centro del palo
está 1,4 px más afuera. Una pelota a 82 px entra limpia; a 85 px roza el palo
(y por adentro, entra). `fase76` decía "a 85 px, contra el palo, entra" sin
que hubiera palo; ahora pide el choque.

Coeficiente de rebote `e`=0,55; con `|s|>0,6` (roce) la pelota sigue. Deja
`f._golpe131` (para el 3D), suena (`fmSndPalo`), relata y anota en `fmX`
(`palo`, `trav`, `paloGol`, `travGol`, `arriba`, `arribaNoRem`).
**`FM131.on=false` devuelve el motor de antes** (el test lo verifica).

### El arquero y los de campo

- Lo que va **por arriba del travesaño** el arquero lo deja ir, igual que lo que
  va afuera (no cuenta como atajada ni al arco).
- No toca lo que le pasa a más de `alcGK`=2,75 m; un jugador de campo, lo que le
  pasa a más de `cabeza`=2,25 m.
- Lo alto le cuesta: `llega −= altoAtaja·max(0, h−altoDesde)` (0,10 por metro
  arriba de 1,2).

### Medido (arnés, 4 semillas × 16 partidos, contra la versión anterior)

| | antes | ahora |
|---|---|---|
| goles | 1,89 | 2,00 |
| remates | 11,1 | 12,0 |
| al arco | 8,0 | 8,5 |
| pases | 153 | 152 |
| palo / travesaño por partido | 0 (no existía) | **~0,3** (casi todos travesaño) |
| por arriba del travesaño | 0 | 0,06-0,38 |

Por semilla los goles van 1,94→1,81 · 2,31→2,00 · 2,13→2,81 · 1,19→1,38:
dentro del ruido. ⚠️ Con dos semillas parecía que bajaban un 10%: hicieron
falta las cuatro. En la realidad son ~0,5 palos por partido; acá los palos
laterales son raros porque la IA apunta adentro del arco (`fmAim`, 0,46 del
ancho), y no se tocó.

Modo JUGAR, bot que encara y patea (6 partidos): a media carga 8 goles a favor
con remates a 0,69 m de mediana; **a fondo**, 3 goles, mediana 2,56 m, un
tercio por arriba y 4 travesaños.

### El dibujo (no toca el partido)

- `fmAltRemate131` (en `fm106Post`) pone la altura del remate en `b._hB`, que lee
  `fmAlturaPelota` y graba la repetición. Si lo cortan, la pelota **cae desde
  donde estaba** con el pique de la Fase 109 (`b._bote` empezado en la cima).
  `fmAlturaPelota` ya no exige `air==0` para usar `_hB`.
- El arquero se tira a la altura del remate (`g._dvH`).
- `fm3DPalo` vibra con `f._golpe131` (el travesaño se sacude más para arriba). Se
  fue la vibración "raspando" de la Fase 130: ahora sólo con un choque de verdad.
  `fmPaloRozado` dice si pega (≤4 px, por debajo del travesaño).

`tests/fase131.js`, **26 checks**. `tests/fase130.js` se actualizó al palo nuevo.

⚠️ **`fase106` "mientras cargás se marca" era flaky desde la Fase 130** (falló
2 de 3): desde ahí B no es pase si el rival está más cerca de la pelota, y el
test no fijaba la posesión. Ahora la fija. En la regresión de esta fase cayeron
con la máquina cargada `fase120` (timeout) y `fase121`; los dos pasan solos.

## Fase 132: la extracción se retoma

El presidente: *"ayer se me cerró la pestaña y perdí toda la extracción, estaba
al 68%"*. La corrida vivía sólo en la memoria de la pestaña.

- **Cada club que se baja queda guardado en IndexedDB** del navegador
  (`dt_extractor`, store `kv`; `xdbGet`/`xdbPut`/`xdbBorrar`/`xdbClaves`).
  ⚠️ IndexedDB y no localStorage: son decenas de MB.
- **Histórico** (`extraerHistorico(opt)`): `'hist.run'` = la corrida (años, ligas
  con los IDs ya resueltos, `hechos`, `actual`, `clubsAct`, `conBase`, `fin`);
  `h|<id>|c|<año>|<comp>` = lista de clubes, `h|<id>|p|<año>|<club>` = plantel
  crudo, `h|<id>|y|<año>` = el año terminado (se borran sus planteles sueltos).
  `histClubesX` / `histPlantelX` leen lo guardado antes de pedir. Un club que no
  bajó no se guarda: al retomar se reintenta.
- **Jugadores de hoy** (TransferMarkt por SportDB, `extractAll(soloDTs,opt)`):
  `'tm.run'` (ligas elegidas y las tres casillas), `t|<id>|L|<liga>` y
  `t|<id>|c|<liga>|<club>` = `{p, dt}`. ⚠️ La API key **no se guarda**: al
  retomar hay que pegarla de nuevo (lo avisa). Flashscore no se retoma.
- **Al abrir el extractor**, arriba de todo (`#retomarBox`, `xRetomarPinta`):
  ▶ Retomar, 💾 bajar de nuevo los años terminados (`histRebajar`, también el
  índice), 🗑 descartar. Empezar una corrida nueva con una a medias pregunta.
- **Mientras corre**: ⏸ Pausar (termina el club en curso, `_xPausa`), Wake Lock
  para que el celular no apague la pantalla (se vuelve a pedir al volver a la
  pestaña) y aviso de `beforeunload` antes de cerrar.
- ⚠️ **Una página web no puede seguir bajando con la pestaña cerrada.** Lo que se
  garantiza es no perder nada y seguir desde el club donde quedó.
- Retomar da **exactamente** el mismo archivo que de un tirón (el test compara).
- Si la corrida original se fusionaba con tus archivos (➕), hay que volver a
  cargarlos antes de retomar: no se guardan (son 50 MB).

`tests/fase132.js`, **19 checks** (TM simulado, pausa, recarga y retomar).

## Fase 133: el extractor sube los archivos solo al repo

El presidente: *"¿no puedo tener el extractor ligado a vos, así cuando se
descargan los archivos te los va pasando, y no te tengo que pasar los 20?"*.
El extractor no puede hablar con Claude, pero sí con GitHub.

- **Panel 📤 en el extractor**: un token *fine-grained* de GitHub con acceso SÓLO
  al repo del juego y SÓLO `Contents: Read and write` (los pasos están en el
  panel). Queda en `localStorage` del navegador (`gh_token`, `gh_repo`, `gh_on`)
  y se manda sólo a `api.github.com`. 🔑 Olvidar el token lo borra.
- **Cada año que termina** (`histGhAnio`, desde `extraerHistorico`) se sube a la
  rama **`datos-extractor`**, carpeta **`datos/`**: `players-hist-AÑO.js` y
  `players-hist-index.js` en el MISMO commit. La extracción de hoy sube
  `players_sportdb.js` y `dts-extraidos.json` (los DTs crudos: hay que
  fusionarlos con `dts-db.js`, que es curada a mano).
- ⚠️ **API de Git, no la de "contents"** (`ghSubir`: blob → árbol → commit →
  mover la rama, con 3 intentos): un año con 49 ligas pesa varios MB y así no
  hace falta el sha del archivo viejo. La rama sale de la principal la primera
  vez (`ghRama`).
- ⚠️ **Que falle la subida no frena la extracción**: el archivo se descarga
  igual, queda guardado (Fase 132) y `run.subidos` dice qué falta. Al terminar
  se reintenta lo pendiente (salvo un token sin permiso, `_ghPermMal`), y
  **📤 Subir lo que falta** lo hace a mano. Los errores dicen el motivo (token
  vencido, sin permiso, sin conexión).
- **🔌 Probar GitHub** escribe `datos/LEEME.txt`: prueba de verdad que el token
  puede escribir.
- **Para Claude**: `git fetch origin datos-extractor` y leer `datos/` de
  `FETCH_HEAD` (`git show FETCH_HEAD:datos/players-hist-2015.js`).
- 🛑 Probado con un GitHub simulado en memoria, no contra el de verdad (desde acá
  no hay token).

`tests/fase133.js`, **15 checks**.

## Fase 134: el precontrato y las compras con el mercado cerrado

El presidente: *"cuando se le está por vencer el contrato a un jugador no se le
puede firmar un precontrato, te manda a negociar directamente; y estaría bueno
poder comprar con el mercado cerrado y que llegue cuando abra"*. Medido, tres
cosas: la ficha de un jugador con 6 meses o menos sólo ofrecía **"Negociar
ficha"** con el club; el precontrato se bloqueaba con el mercado cerrado (y a
alguien le quedan 6 meses justo cuando el mercado está cerrado: semana 20+); y
cuando salía, **el jugador llegaba en 2-5 días**, aunque el mensaje decía "me
sumo cuando termine mi vínculo".

- **`puedePrecontrato(p)`** (no libre, 1-6 meses): la ficha muestra
  **📝 Precontrato (llega gratis)** primero, el mercado cambia "Fichar" por
  "Precontrato" con el mercado cerrado, y "Negociar ficha" (`openNeg`) avisa y
  ofrece ir al precontrato. Los términos (`negStartPlayer`) dan dos botones:
  **precontrato** (llega en `contrato+1`) o **comprarlo ahora** con su club.
- **El precontrato llega la temporada siguiente**: `firmaProgramar` pone
  `f.llega = contrato+1` y `firmasTick` lo espera. Mientras tanto sale del
  mercado y vive en `G.firmas` (`f.jug`); al llegar cumple los años que
  pasaron (`f.temp0`).
- **Comprar con el mercado cerrado**: se sacaron las siete porteras
  (`openNeg`, `subNegI`, `negLoanOffer`, `payClause`, `buyHalfPass`,
  `openSwap`, `negStartPlayer`) y los botones apagados del mercado.
  - Por el embudo de firmas (cláusula, términos, la negociación larga):
    `f.ventana=1` y `firmasTick` espera a `isTransferWindowOpen()`. Se cobra
    al llegar, salvo los caminos que ya pagaron (`pagado:true`); si al llegar
    el plantel está lleno, **se devuelve la ficha pagada**.
  - Por `negExecDeal` (compra con el club, préstamo, canje, % del pase): la
    negociación queda en **`espera_ventana`** y `weeklyNegotiations` la
    ejecuta (y cobra) apenas abre. No entran rivales.
  - El libre sigue llegando en el acto: no hay pase que inscribir.
- `ventanaCerradaNota()` / `ventanaAbreTxt()` dicen cuándo abre. "📋 Mis
  negociaciones" muestra **"Firmados que todavía no llegaron"**
  (`firmasEsperaHTML`) y los cuenta.
- Retro-compatible: una firma vieja sin `llega`/`ventana` llega como antes.

`tests/fase134.js`, **25 checks**. `fase98` buscaba el cartel "Libro de pases
cerrado", que ya no existe: ahora pide el aviso de que llega cuando abra.

## Fase 135: el ancla lejana de los valores reconstruidos

*"Luis Suárez en 2017 tenía 86 y Arnautovic 88."* Los dos valores eran
reconstrucciones de la Fase 103 (el archivo traía los traspasos). La de Suárez
promediaba lo que salía de su traspaso (€40M) con un **ancla** absurda: sus
€0,8M del Groningen de 2006, a los 20 años, proyectados **11 años** con la
curva, que pesaba casi lo mismo. Quedaba en **€16M**, abajo de Arnautovic.

- `tools/hist-valores.js`: un ancla a más de **`ANCLA_MAX`=4 años** no cuenta,
  y el valor de un pibe (≤21) tampoco se proyecta más de 2 años hacia
  adelante. Medido contra el valor real de 2026: **|err| 0,45 → 0,43** y sesgo
  −0,12 → −0,09 (3 y 4 dan 0,43; 6 y 8, 0,44).
- Antes de tocar se midió la curva de edad **de las figuras** con los valores
  reales del archivo (no los reconstruidos): plana hasta los 28 y después
  0,82 · 0,71 · 0,68 por año, parecida a la del modelo. No era la curva.
- Los 26 archivos se reescribieron (`--escribir`, idempotente). Suárez 2017
  queda **€40,4M → 90**, Arnautovic **€21,6M → 85**. Figuras de 91 por año:
  2000 9, 2008 18, 2014 11, 2017 10, 2020 8, 2025 4.
- **Las cartas del Draft se regeneraron** (`v:3`, 9.104 cartas): un draft o
  un código de la versión 2 se descarta, como prevé la Fase 113.
- ⚠️ Sigue siendo una estimación: el arreglo de verdad es volver a extraer con
  el Worker de la Fase 103, que separa valor y traspaso.

- ⚠️ **El sorteo del Mundial repetía confederación** (lo destapó `fase114`
  con las selecciones de 2006 recalculadas): eran 200 mezclas al azar y, si
  ninguna cumplía, se quedaba con la última. `mdSorteo` ahora es una búsqueda
  con vuelta atrás (orden de bombos y grupos de la semilla, sin
  `Math.random`): si existe un sorteo válido lo encuentra; si no existe (más
  de 16 europeos), se queda con el que menos repite.

`tests/fase135.js`, **9 checks**. `fase113` pedía que el once "mezclado"
tuviera química ≤45, un número que depende de qué cartas hay (con las nuevas
daba 52): ahora pide la diferencia (≥35). `fase102` probaba un préstamo con
el mercado cerrado: lo cierra con el mercado abierto (desde la Fase 134 el
otro caso espera la ventana).

🔶 `fase119` volvió a fallar en dos chequeos distintos ("la seguidilla frena
en el banco" y "25 partidos sin trabarse"): con la versión anterior, 1 rojo en
2 corridas; con la nueva, 2 en 6. Es el inestable de la Fase 128.

## Fase 136: los ex clubes de cada jugador

El presidente: *"si traigo a Paredes de vuelta a Boca, él sabe que jugó en
Boca y puede ser ídolo; si no está en Boca, por ahí no quiere negociar con
River; y cuando se retiran los podés poner en la comisión directiva"*.

- **El dato**: `tools/trayectorias.js` agrupa a cada jugador de las 26
  temporadas + la base de hoy por nombre y año de nacimiento ±1 (la regla de
  `hist-valores`) y anota sus pasos `[club, desde, hasta, canterano]`
  (canterano = primer club y apareció con ≤19). Con los 128.000 jugadores
  pesaba **6,3 MB**; se guardan sólo los que siguen en la base de hoy:
  **12.721 jugadores, 1.115 clubes, 0,86 MB**. La clave es el año de
  nacimiento de la base de hoy; el juego lo busca como `temporada − edad` ±2.
  ⚠️ Una partida histórica ve sólo a los que llegan a hoy, cortados en su
  temporada (`trayDe(p,hasta)`).
- **Se carga a demanda** (`trayCargar`, desde `updateUI`) y **todo funciona
  sin el archivo**: sin él nadie tiene pasado. Nada se guarda en el jugador
  (`_trayCache` vive fuera de `G`).
- Los clubes se comparan normalizados (`mismoClub`/`trayNorm`: sin tildes ni
  afijos): 'Fc Barcelona' del histórico y 'Barcelona' de hoy son el mismo.
  ⚠️ Un club que cambió de nombre de verdad queda como dos (el histórico trae
  'Inter Miami Cf' y la base de hoy 'Miami').
- **Vuelve a un club donde jugó**: pide **×0,90** (×0,85 si salió de la
  cantera), y al llegar (`trayLlegada`, desde `movAnota('entra')`, el embudo
  de todas las llegadas) la antigüedad cuenta lo que jugó antes. Con 4+
  temporadas (o canterano con 2+) **vuelve como ídolo**: humor +4, moral +10,
  noticia. Con 5+ (o canterano con 3+) **entra directo a las leyendas**
  (`vuelta:1`, los partidos estimados en 28 por temporada).
- **Se hizo en tu clásico** (`trayRival`, 2+ temporadas o canterano en un club
  de `esClasico`): el canterano o el de 4+ temporadas **no viene**, y el de 2-3
  tampoco la mitad de las veces (fijo por nombre); si viene, pide **×1,35**.
  Va en `jugadorTeAtiende`, así que vale para las cinco vías, la cláusula y
  las oportunidades. Medido con River: 113 jugadores del mercado se hicieron
  en Boca (Banega, Ezequiel Muñoz…).
- ⚠️ **El botón "Fichar" del mercado no tenía portero**: `negStartPlayer`
  (la vía principal desde la Fase 97) no llamaba a `jerarquiaBloquea`, así que
  el clásico y la jerarquía de las Fases 16-17 se esquivaban por ahí. Ahora sí
  (en un precontrato se saltea la parte del club, como en la cláusula).
- **El plantel con el que arrancás** (`trayPlantelInicial`, una vez por
  partida, `G._trayIni`): Paredes queda canterano de Boca y con la antigüedad
  de lo que jugó antes.
- **Se retira en otro club** (`trayRetiro`, en el retiro del mercado): si jugó
  3+ temporadas en tu club (o canterano con 2+), queda en **`G.exIdolos`**
  (planos, tope 20) y `juntaTick` lo trae a la Comisión Directiva
  `JUNTA_ESPERA` temporadas después, cuando no hay una leyenda esperando.
- La ficha muestra **🧭 Ex clubes** (`trayHTML`): dorado tu club, rojo el
  clásico, 🌱 la cantera.

`tests/fase136.js`, **18 checks**.

## Fase 137: la filial, comprar y dejarlo cedido, y los empleados del club

Lo que faltaba del mismo pedido: *"si contratás un jugador menor de 18 lo
puedas mandar a jugar con el filial para que no se estanque, comprar un
jugador y dejarlo cedido en su equipo, contratar empleados: entrenador de
reserva, más gente para la junta directiva, ayudante de campo; y que los que
se retiren puedan hacerse DT"*.

- **La filial** (`p.filial`, un booleano; botón en la ficha, chapita 🌱 en el
  plantel): para los de **`FILIAL_EDAD`=20** o menos. Sale del once (se tapa el
  hueco) y del banco: lo excluyen los siete filtros que arman el equipo
  (`autoFill`, `taparHueco`, `suplDisponible`, `buildBenchPool`…). En
  `weeklyTraining` su rendimiento es el de un titular (`filialRf()` =
  `FILIAL_RF` 0,15 + 0,07 por nivel del entrenador de reserva) en vez del −0,94
  del que no juega, que multiplicaba el crecimiento por 0,12. Medido con un
  clon: **+3 de media en 20 semanas en la filial contra +0 en el banco**. No
  reclama minutos al DT (`weeklyPlayerDt` +0,6) y al pasar los 20 vuelve solo
  (`filialSemana`). El que llega con 17 trae un aviso.
- **Comprar y dejarlo cedido**: casilla en la oferta al club (`#negCede`,
  `n.cede`). El club acepta un poco más fácil (+0,08) porque lo sigue
  teniendo; al firmar, `firmasTick` llama a `cederAlVendedor`, que lo saca por
  el embudo (`sacarDelPlantel(…,'cesion')`) y lo anota en `G.loaned` por
  **`CEDE_SEM`=40 semanas**: vuelve como cualquier cesión.
- **Cuerpo técnico**: rol nuevo **Entrenador de Reserva (filial)**
  (`staffLevels.reserva`, 3 niveles), y el asistente técnico ahora se llama
  **Ayudante de campo**, que es lo que era.
- **Dirigentes contratados** (`JUNTA_CARGOS`, panel en la Comisión): tesorero
  (gastos operativos −4%), marketing (patrocinios +5%, en `sponIncome`), socios
  (+0,3 de humor por semana) y obras (−15% de plazo). Cada uno con alta y
  sueldo mensual, que entra en los gastos del mes (`juntaSueldosMes`). La
  Comisión llega a **6** con ellos, y ⚠️ **no le sacan el lugar a un ídolo**:
  `juntaSumar` y `juntaTick` cuentan sólo a los que no tienen `cargo`.
- **Retirados que se hacen DT**: ya existía (Fase 84: el 40% de los retirados
  del mercado con 74+ entra al pool de técnicos, y tu plantel elige camino
  con `retiroCamino`), pero no se veía. Ahora la noticia dice "arranca como
  técnico" y llega un mensaje con los nombres.

`tests/fase137.js`, **21 checks**.

## Fase 138: las estadísticas por temporada y la media que las usa

*"Que el extractor también tenga en cuenta la posición, la nacionalidad y las
estadísticas, y con esos datos crear un nuevo sistema de valoraciones."* La
posición y la nacionalidad ya se bajaban (y la media ya usa el puesto: el
arquero +3, `ratPosMod`); lo que no había eran estadísticas: **las columnas
13-15 existían y venían en 0 en todas las bases** (medido: 0 de 17.388 hoy, 0
de 22.501 en 2017).

- **Worker** (`2026.12-stats`, `?api=ping` dice `estadisticas:true`):
  `api=tmleist&path=/verein/{id}/saison/{año}` baja la página de rendimiento
  del club ("Leistungsdaten") y `parseLeist` saca de cada fila el link al
  perfil, los enteros después de la última bandera (convocado, partidos,
  goles, asistencias, amarillas…) y los minutos (la celda con apóstrofo). El
  caché lleva la versión del parser (`LEIST_PARSER`). 🛑 **Ni las URLs ni el
  parser están verificados contra el sitio** (403 desde acá): se probaron con
  filas armadas como las de Transfermarkt, y la respuesta trae `diag` (y
  `muestraHTML` con `&debug=1`) para arreglarlo en una vuelta.
- **Extractor**: casilla **📊 Bajar también las estadísticas** (duplica los
  pedidos; queda en la corrida, así que se respeta al retomar). Se pegan al
  plantel por id de TM o por nombre y van a 13-15 y a **r[21]** (minutos).
  Sin la casilla la fila es la de siempre. El Worker viejo no las tiene y
  🔌 Probar lo dice.
- `tools/hist-valores.js` ya no recorta la fila si trae minutos.
- **La media** (`statsAdj`, dentro de `P()`): producción
  ((goles + 0,6·asist) por partido contra lo normal del puesto, `STATS_BENCH`:
  un 9 hace 0,45, un central 0,03) pesada por puesto (`STATS_PESO`, el arquero
  0) y regularidad (28+ partidos +1, menos de 12 −0,5), por la muestra
  (completo con 20 partidos), entre −2,5 y +3. Con menos de 8 partidos no
  toca nada. Medido: un 9 con 25 goles y 7 asistencias en 34 suma **+2,4**;
  uno con 2 en 30, **−1**.
- ⚠️ **`P()` metía esas columnas como partidos y goles de la temporada EN
  CURSO** (`goals:gls, apps:aps`): con estadísticas reales habría roto
  leyendas, debuts y el rendimiento semanal. Ahora la temporada arranca en 0 y
  lo bajado queda en **`p.statsPrev`** `{g,a,pj}` (la ficha lo muestra).
- **Hoy no mueve una sola media** (el test lo verifica fila por fila): se
  activa cuando se vuelva a extraer con la casilla. La base de hoy
  (`players-db.js`) sale de SportDB y no la trae; las temporadas históricas
  (incluida la "2026" del histórico) sí.

`tests/fase138.js`, **21 checks**. `fase103` y `fase116` buscaban textos
exactos del extractor y del Worker que cambiaron (la fila con minutos, la
versión `2026.12-stats`): ahora aceptan las dos formas.

## Fase 139: los lectores del Worker, verificados contra Transfermarkt

Una sesión de Claude Code en la compu del presidente (que sí llega a
Transfermarkt) bajó el plantel y el rendimiento de Boca 2017 y los pasó por
`parseKader` y `parseLeist`. **Valor de mercado, traspaso, nacionalidad,
puesto, partidos, goles y asistencias salían bien.** Lo que estaba mal:

1. **El dorsal salía vacío en todos**: TM escribe `class=rn_nummer` SIN
   comillas. Ahora se aceptan las dos formas (también en las filas
   `<tr class=odd>` y en las banderas). Un "-" es sin dorsal.
2. **El "contrato" de una temporada pasada era la llegada o el nacimiento**:
   esa tabla no tiene columna de contrato (# · jugador · nacimiento · nac. ·
   club actual · altura · pie · llegó · de · valor) y se tomaba "la última
   fecha de la fila". Ahora el contrato se lee sólo si el encabezado lo trae,
   las fechas salen del texto visible sin el nacimiento, y la llegada va
   aparte (`joined`). ⚠️ El extractor sigue guardando la LLEGADA en r[9]
   cuando no hay contrato: `tools/hist-valores.js` la usa para detectar el
   traspaso del futuro (Fase 103).
3. **El último jugador del rendimiento quedaba con 0 minutos** (Tévez): la
   fila arrastraba el resto de la página y la celda no terminaba en
   apóstrofo. `rowsDe` corta el último pedazo en `</tbody>`.

`KADER_PARSER` v3 y `LEIST_PARSER` v2 (si no, el caché devolvía 30 días lo
parseado mal), `WORKER_VERSION` '2026.12-stats2'. El diag suma `conDorsal`,
`conContrato`, `conLlegada` y `columnaContrato`.

⚠️ Lo que NO es un error: el plantel de `saison_id/2017` es la temporada
2017/18 de TM, el traspaso es el del último pase a ese club (Fase 103), y el
que no jugó ("Not used during this season") da 0, que es lo correcto.

`tests/fase139.js`, **13 checks** (con el lector viejo daban 3).

De paso, la **vista previa al compartir el link** (WhatsApp, LinkedIn):
etiquetas Open Graph en `index.html` y `director-tecnico.html` con
`og-preview.png` (1200×630). Venían de un PR viejo (#3, rama
`regresion-automatica`) que salía de antes de casi todo el juego: lo demás
(manifest, íconos, la regresión) ya existe desde la Fase 79 y `tests/`. Son
etiquetas, no piden nada por red.

## Fase 140: jugadores de verdad, la red que se infla y jugar de primera

El presidente: *"hagamos jugadores más reales, no tiene que ser tipo DLS, pero
que tenga nuestro diseño, y agregarlos al juego, con movimientos más reales,
físicas más reales, mejor jugabilidad"*. (Kaggle: bloqueado desde la sesión y
no hizo falta; el modelo se calcula en CPU en 15 segundos.)

### El cuerpo (`tools/jugador3d.js` → `jugador3d.js`, 444 KB)

**No hay ningún modelo bajado.** Es un campo de distancias escrito a mano
(cabeza con cara, manos con dedos, músculos, y la ropa como capas aparte con
pliegues), convertido en malla con surface nets, achicado con colapso de aristas
y con huesos, pesos, normales y sombra propia calculados.

- **UNA malla con 17 huesos por jugador** en vez de ~20 piezas sueltas. Tres
  tamaños: 12.500 triángulos de cerca (`FM140.lodDist` 19 m), 3.500 de lejos y
  909 para la sombra. Las llamadas de dibujo bajan de **363-490 a 103-142**.
- **La ropa, la cara y el número se pintan en el sombreador** según el punto del
  cuerpo en la pose de armado (`vR`): los 22 comparten malla y programa.
  `KIT_DIS` tiene el dibujo de ~55 camisetas (banda, faja, rayas, aros,
  mitades…); la alternativa va lisa. El escudo es un escudito propio con las
  iniciales y la marca es la plaquita "DT": nada copiado.
- `e3dAspecto` (piel, pelo, barba, botines, pie) es un hash del nombre + de dónde
  es; la altura y el pie salen de la ficha (`e3dFichas140`).
- ⚠️ La pose de armado tiene los brazos a 0,85 rad y las piernas a 0,12; las
  matrices inversas salen de ahí y son las mismas para todos.
- ⚠️ **El faldón de la camiseta está "a lo largo" del brazo abierto**: los pesos
  tienen que mirar también la distancia al EJE del brazo, si no se va con el
  hombro.
- ⚠️ **El colapso de aristas se come los bordes abiertos** (donde la ropa tapa la
  piel): cada arista de borde pone un plano perpendicular muy pesado.
- ⚠️ Al cerrar un partido hay que llamar a `e3dSoltar140()`: la malla se comparte
  entre partidos y three deja colgado de ella cada renderizador viejo (el
  navegador banca 16 contextos WebGL).
- **Sin `jugador3d.js` el 3D anda igual**, con el muñeco de antes (el código
  viejo de `e3dFab` queda de red). `FM140.on=false` lo apaga.

### Moverse (`e3dPosar140`)

- **La zancada sale de lo que AVANZA, no de un reloj**, y las piernas se
  resuelven por cinemática inversa: el pie que pisa queda clavado. Medido, cuánto
  se corre el pie apoyado contra lo que avanza el cuerpo: caminando **156% →
  5%**, trotando 262% → 2%, corriendo **461% → 8%**.
- Al trote o caminando **mira a la pelota** y va de costado o de espaldas, como
  un defensor; corriendo mira adelante. Se inclina al acelerar y en las curvas,
  la cadera y los hombros giran al revés, la cabeza sigue a la pelota.
- Gestos nuevos: carga y descarga del remate (con la pierna hábil), barrida,
  caído agarrándose la pierna, vuelo del arquero, festejos y lamentos, el
  asistente con su bandera. Entre uno y otro hay un fundido de 0,03-0,13 s
  (⚠️ un test que lee la pose tiene que dibujar varios cuadros, no uno).
- La sombra es el mismo cuerpo aplastado contra el pasto (con stencil, para que
  no se oscurezca dos veces).
- La pelota rueda sobre el eje que corresponde y se achicó: era el doble de la
  real y al lado de un jugador de verdad parecía de playa.
- ⚠️ **Es dibujo**: el arnés da `0↑ 0↓` en las 11 métricas contra la versión
  anterior. Al dibujo le va una COPIA del jugador; `FM` no se toca.

### La pelota entra hasta la red (`fmRed140`, `fm3DRed`)

En el gol la pelota quedaba congelada en la línea. Ahora sigue, infla la red
(~40 cm), vuelve y cae adentro del arco. Corre en la fase del festejo, sin azar,
y `fmReset` la lleva al medio después. La repetición ahora graba esos 52 ticks
(`RP.tick` 300, `lenta` 125): antes cortaba justo en la línea.

### Jugar de primera (`FM141`)

⚠️ **Lo que apretabas mientras el pase venía en camino se perdía**, y encima el
botón quedaba bloqueado hasta soltarlo (`_bloqA/B/C`, de la Fase 130). Ahora
queda guardado (`f._buf`): si soltaste, sale apenas te llega; si seguís
apretando, continúa la carga. Medido, remate a 14 m tras un pase: de primera sale
**1 tick** después de que llega y convierte **34%**; parándola, 29 ticks después
y 50%. Más rápido y menos preciso (según la REG). Sólo en el esquema DLS.

### Lo que se midió y NO se tocó

- **Inercia para la IA**: ya se mueve suave. A más de 1,1 de velocidad, sólo el
  1% de los ticks gira más que el tope del que manejás y zigzaguea el 0,25%.
  Agregarla movía el balance calibrado para arreglar algo que no se ve.
- **Cuerpos que se atraviesan**: 0 pares a menos de 22 px en un partido entero.

🛑 **Sin medir en un celular de verdad.** Sin placa de video el cuadro pasa de
57 a ~80 ms; con GPU debería pesar menos por las llamadas, pero es inferencia.
Si los cuadros llegan tarde, primero se van la malla fina y la sombra
proyectada (`liviano(1)`, `(2)`) y recién después baja la resolución.

`tests/fase140.js`, **38 checks**. `fase95` buscaba cápsulas (ahora huesos) y
`fase106` leía el lateral a los 4 cuadros (ahora 60, por el fundido).

## Fase 141: las órdenes del DT, que se cumplen en la cancha

El presidente: *"quiero mejorar las tácticas del DT, que se vean más cosas, que
se reflejen en la cancha, poder controlar cada cosa que pasa"*.

### ⚠️ De las ocho perillas de Táctica, en el 11v11 andaban DOS

Medido antes de tocar con `tools/tactica11.js` (los mismos partidos, la orden
de un lado contra la del otro): sólo Amplitud y Salida cambiaban algo. Presión
alta recuperaba menos y más atrás que la media; Línea, Contra y Ataque no movían
nada; y la **mentalidad daba el partido idéntico** (sólo la lee la IA simple de
tus compañeros cuando manejás vos).

`ordArmar(tacCompleta())` arma `f.ord`, lo que lee el motor. Todo son
**decisiones** (a quién le pasa, si sale a apretar, si se mete al área), que es
la única categoría que funciona en este motor (Fase 30). Coeficientes en `T141`.
⚠️ Con todo en el medio `f.ord` es `null` y con un técnico de la IA también: el
motor es el de siempre.

| orden contra la contraria | medido |
|---|---|
| atacar por izquierda / derecha | 24 puntos más por la izquierda / 9 puntos más por la derecha |
| encarar / tocar fácil | 26 / 8 gambetas |
| centros muchos / ninguno | 4,8 / 2,1 |
| patear de lejos / sólo en el área | 7,1 / 1,2 remates de lejos |
| al perderla: apretar / volver | 71 / 80 pases del rival |
| hombre a hombre / en zona | 6,3 / 8,3 m a su marca |
| hacer tiempo / apurar | 147 / 47 ticks por saque |
| arquero corto / largo | 81% / 6% de saques cortos |
| línea adelantada / retrasada | 34,5% / 27% de la cancha |
| presión alta / baja | la pelota les dura 76 / 99 ticks |
| contra buscarla / nunca | 63% / 52% de pases hacia adelante |
| tempo rápido / lento | 13,1 / 8,3 pases por tiempo de posesión |
| mentalidad ofensiva / defensiva | 1,0 / 0,3 jugadores en el área |
| bandas / centro | 63% / 47% de ataques por afuera |
| lateral se suma / se queda | 41% / 32% de la cancha |
| córner: a donde se pide | 14 de 14 en cada opción; suben 2,8 / 3,9 / 6,1 |

- ⚠️ **La línea SÍ se puede mover**, contra lo que decía la Fase 32: lo que
  falló ocho veces fue un objetivo blando. Acá los defensores van todos a la
  misma altura, atada a la pelota (`ordLinea`).
- ⚠️ **La presión alta fallaba porque el tercero y el cuarto presionador iban a
  cubrir hacia el arco propio.** Ahora cada uno tapa a uno de los que pueden
  recibir (`_pr.tapa`).
- ⚠️ `inBox` del motor es el 28% de la cancha (29 m), no el área: "sólo en el
  área" lo baja a 16,5%.
- La marca personal es la más floja: la figura toca 11,4% contra 17,2%, 9,6%
  contra 12,5% y 12,7% contra 14,3% en tres semillas.
- **Compará siempre la orden con su contraria**, no con "Media": con la semilla
  1 la media salía mejor que casi todas por suerte.

### Dónde está cada cosa

- `ORDENES` (equipo → `G.ord`) y `ORD_JUG` (por jugador → `G.ordJug[id]`):
  números planos; lo que falta vale 0. Un save viejo no tiene ninguna.
- Tarjeta **📋 Órdenes** en Táctica (`rOrdenes`), con ▲/▼ según si ESTE once
  tiene con quién (`ordFitUno`); la cancha dibuja dónde se aprieta, la última
  línea, el lado y flechas (`tacDibujo`).
- Tocar a un jugador abre el cartel de cambios con **🗣️ Rol y órdenes**.
- **⏱️ Plan de partido** (`G.planes`): "si vamos perdiendo, desde el 70' jugar
  X". En el 11v11 entra solo y vuelve si cambia el resultado (`fmPlanTick`); en la
  simulación cuenta la mentalidad del plan desde su minuto (`planSimMult`).
- **🧠 Pizarra** en el partido (`pizAbrir`): estrategia, órdenes, jugadores y
  **Cómo va** (`fmMedir`, sin azar: por dónde atacan los dos, altura de la línea,
  dónde se recupera, posición media de cada uno). `f.tac` es una COPIA: lo que
  cambiás vale para ese partido; 💾 lo guarda. Mirando no frena; jugando pausa.
  Lo mismo sale al terminar ("Tu táctica en la cancha").
- **Ajustes durante el partido**: "sólo lo que diga yo" apaga los del ayudante
  (`fmAdjustProfile` / `fmCoachRead`).
- **La simulación de texto** suma `ordenFit` a `planFit`, con el mismo tope: hasta
  ~0,03 por orden. Sin órdenes, 0 exacto.
- **Jugando vos** la IA de tus compañeros es otra: `ordJugando` hace presión,
  marca, línea, marca personal y subidas. Lo que hacés con la pelota lo decidís vos.

### ⚠️ Tres errores viejos que aparecieron en el camino

1. **El lateral derecho jugaba por la izquierda** en las diez formaciones (y los
   volantes en 4-4-2 y 3-4-3). Se cambian los `x` sin tocar el orden de los
   puestos. ⚠️ El Draft y el Mundial usan **`FORMS_DR`**, el dibujo viejo: la
   química sale de los vecinos y un código de equipo rejuega el draft.
2. **En el segundo tiempo se cambiaba de arco pero no de banda**: `fmFlip` daba
   vuelta `hx` y no `hy`.
3. **Los roles por puesto (`SLOT_ROLES`) no se podían elegir**: el selector pedía
   un puesto "seleccionado" que ya no existía.

El 1 y el 2 cambian el hash del 11v11 de todos. Balance contra la versión
anterior, 64 partidos en 4 semillas: goles **2,17 → 2,13**, remates 12,9 → 12,2,
pases 150 → 152.

Las siete estrategias, 24 partidos cada una: se ven distintas (Cerrar el arco da
~55 pases y Presión alta ~99; Tener la pelota sube la posesión a 54%) y **ninguna
gana por sí sola**: la diferencia de gol va de −0,7 a +0,9 y cambia de orden de
una semilla a la otra.

`tests/fase141.js`, **48 checks** (juega partidos: ~5 minutos).

## Fase 142: se mueven como futbolistas

El presidente: *"movimientos más fluidos, regates de verdad, carreras con
posesión, saques de banda, faltas, offside, tiros libres, mano a mano con el
arquero, el amontonamiento…"*. ⚠️ **Esta fase cambia el motor del 11v11** (todo
cuelga de `FM142`; `FM142.on=false` vuelve al de antes, salvo detalles).

### La causa de casi todo: nadie tenía la pelota

Medido con `tools/movi11.js` (nuevo): el que la agarraba la tenía **0,13 s de
mediana**, estaba suelta el 79% del tiempo y llegaba el 39% de los pases. No
había regates ni carreras porque no había con qué. Y los que no tenían la pelota
corrían siempre (1% parados, 9% caminando) y zigzagueaban 95°/s.

⚠️ **Los atributos del 11v11 son `p.attrs.{pac,sho,pas,phy,def,dri}`** (se leen
con `at142(p,'dri')`). El código viejo leía `REG`/`TIR`/`DEF`/`PAS`, que ahí no
existen, y caía siempre a la media.

- **Control**: el que la recibe la amortigua, la pelota es suya hasta que se la
  sacan (`f._due142`), y el rival tiene que elegir cuándo entrar (`fm142Marca`:
  contiene; `fm142Roba`).
- **El que la lleva** (`fm142Lleva`) piensa: patear, encarar, correr al espacio,
  pasar o aguantar. **Seis regates** (`RG142`: amague, freno, croqueta,
  bicicleta, caño, ruleta), que salen o no según DRI contra DEF.
- **Sin la pelota** (`fm142Carreras`): rupturas, desdobles, llegadas y apoyos.
  `fm142Ir` camina, trota o corre según lo lejos que esté.
- **Mano a mano** (`fm142Mano`): coloca, le pega fuerte, la pica, gambetea al
  arquero o la da. El arquero sale a achicar.
- **Pelota parada** (`fm142Parada` / `Lista` / `Sale`, `PP142`): el lateral con
  cuatro que se ofrecen; el tiro libre directo con barrera de 3 a 5 a 9,15 m, el
  pateador que toma carrera y la pelota por arriba con comba; el penal con la
  pelota de verdad. **Jugando vos, el joystick apunta y A carga** (B saca el
  lateral o toca corto); en el penal en contra elegís el palo.
- Jugando, tus compañeros usan la IA completa (antes una simplificada).
  Regate: un toque de joystick al costado con el rival cerca, o doble toque / E.
- **Uno de cada tres remates se va afuera** (`FM142.desvio`): antes iba al arco
  el 85% y casi no había saques de arco.

| por partido | antes | ahora |
|---|---|---|
| la tiene (mediana) | 0,13 s | **0,55 s** |
| pases que llegan | 39% | **66%** |
| carreras de más de 8 m | 2,4 | **10** (jugando 14) |
| caminando o parados | 10% | **20%** |
| giro | 94°/s | **39°/s** |
| goles | 2,1 | 2,4-3,1 |
| jugando, un bot en 16 partidos | G1 E3 P12 | **G8 E3 P5** |

⚠️ **Los pases bajan de 150 a ~88 y es correcto**: los de antes eran la pelota
rebotando de pie en pie. ⚠️ Los remates de afuera son ~2,5 de 12 (subir la
chance no los mueve: es cuánto tiempo están ahí). ⚠️ En el tiro libre los
defensores tienen que correr a su lugar: con `directo:[120,300]` la barrera no
llegaba en una contra.

**Las órdenes de la Fase 141 hubo que volver a ajustarlas** (con la pelota
durando más, varias dejaron de notarse): `perT`, `perAcc`, `conT`, `tiemEsp`,
`homAcc`, `menAcc` y `menTope` en `T141`. Cambios de lógica: al perderla van
**dos** a morder (`par`), en hombre a hombre cada uno tiene al SUYO
(`ordHombre`; antes dos se llevaban al mismo), y con mentalidad defensiva
arriba queda sólo el nueve. Medido con la orden contraria, 8-10 partidos por
semilla: marca 7,9 contra 9,0 m (23 de 24 partidos), contra 56% contra 46% de
pases hacia adelante, mentalidad 1,34 contra 0,90 en el área (24 de 30).
⚠️ «Encarar» cuenta ahora regates de verdad: 3,7 contra 0,7 (el umbral del
test pasó de 9 a 1,8).

`tests/fase142.js`, **25 checks** (juega 24 partidos: ~1 minuto).

## Fase 143: la cancha, la gente, la luz y las cámaras de cine

Todo es dibujo (0 `Math.random`; `FM143.on=false` lo apaga).

- **Pasto** en el sombreador (`e3dPasto143`): hojas, corte, zonas gastadas, barro
  y agua. **La gente en cada butaca** (`e3dGente143`, una tira por fila). Palcos
  y cinta de LED entre bandejas (`e3dPalcos143`: eran un paredón negro de 8 m),
  bancos, técnicos, fotógrafos, alcanzapelotas y pantalla (`e3dBorde143`).
- **Cada partido tiene su hora** (`fmHora143`, hash: tarde, atardecer o noche).
- ⚠️ **El banderín del córner quedaba ADENTRO de la tribuna**: con 26 m de radio
  en las esquinas la tribuna se comía la cancha. Ahora 12.
- **Cinemáticas** (`fm143Cine`, `fm143Camara`): presentación con drone y equipos
  formados («Saltar»), la falta y la tarjeta (el árbitro camina hasta el jugador
  y se para), la raya del fuera de juego, tiro libre y penal desde atrás de la
  pelota, córner desde el banderín y el festejo (`fm142Festejo`: al banderín y se
  le tiran encima; la repetición viene después). Se apagan en la ayuda del
  partido (`dt_cine`). ⚠️ **Con `navigator.webdriver` van apagadas salvo
  `dt_cine='1'`**, como el relato del Draft.
- Con el celular parado, el relato va arriba (abajo tapaba los botones).
- Cuesta ~40-50% más por cuadro sin placa de video; la resolución adaptativa de
  siempre lo compensa. 🛑 Sin medir en un celular de verdad.

`tests/fase143.js`, **19 checks**.

## Fase 144: los retratos y las pantallas nuevas

- **`cara144(p,px,t)`** devuelve el HTML del retrato (`'c'` redondo, `'g'` medio
  cuerpo). Es el MISMO cuerpo de la cancha, en un estudio (`caraEstudio`). Se
  dibujan de a uno, cuando la página está libre y sólo los que se ven; quedan en
  memoria (`_C144.cache`), **nunca en `G`**. Mientras tanto, o sin 3D, hay una
  silueta. No corren con un partido abierto. Si cuestan más de 260 ms cada uno,
  se apagan solos. Interruptor en Oficina → Retratos (`dt_caras`); con
  `navigator.webdriver` apagados salvo `'1'`.
- `var` y no `const` en `C144`/`_C144`: hay código que dibuja en el parseo.
- **Pantallas**: tapa del partido con la figura de cada lado (`rCracks`,
  `cracksDe`), plantel con la cara adentro del aro y la media en la chapa, ficha
  con medio cuerpo y atributos arriba, previa con los dos equipos y **el once
  parado en la cancha** (`onceCanchaHTML`), resumen con marcador y figura, y
  caras en táctica, banco, mercado y oportunidades. `kitVars(club)` da los
  colores para el fondo.
- La niebla sigue: la ficha pasa por `rbK`.

`tests/fase144.js`, **16 checks**.

⚠️ Umbrales de tests viejos que cambiaron y por qué: `fase76`/`77`/`99` pedían
100 pases por partido (contaban rebotes), `fase100` 10 gambetas y 2 remates de
lejos con el motor viejo, `fase105` buscaba la gente como cajas y `fase109`
exigía perder la pelota porque un rival quedara más cerca (ahora te la saca).

## Fase 145: cada uno con su lugar, la barrida que no terminaba y el ritual de los saques

El presidente, con dos capturas del partido mirado en 3D en el celular: cuatro
jugadores apilados en el borde del área, jugadores que *"corren como si
estuvieran barriendo todo el rato"*, y laterales y saques de arco que *"apenas
los marca se sacan rápido y se mandan a cualquier lado"*.

- **⚠️ `_slideT` no lo descontaba nadie.** Cada quite que fallaba ponía
  `_slideT=6` y ese jugador corría acostado hasta el final (2D y 3D). Ahora
  baja en `fm99Tick`; meter la pierna es de parado (`TOQ106.quite`) y al piso va
  uno de cada cuatro, 26 ticks.
- **Amontonamiento** (`FM145`): el hueco del área salía de `idx%3` (dos al mismo
  punto) → `fm145Hueco`, cinco lugares, uno por jugador; dos defensores elegían
  al mismo rival → `fm145Tomado`; y `fm145Espacio` corre a los compañeros que
  están a menos de 4,7 m (3,2 m peleando la pelota). ⚠️ No corre al que la
  lleva, al que la va a recibir ni al que manejás. Medido con los mismos
  partidos:

| | antes | ahora |
|---|---|---|
| dos compañeros a menos de 1,5 m | 24% del tiempo | **3%** |
| montones de 4+ de más de medio segundo | 8,5 por partido | **2,2** |
| goles · pases que llegan | 2,7 · 68% | 2,6-3,0 · 65% |

  Lo que más hizo fue `fm145Espacio`; las otras dos solas no movían el número.
  El arquero se recalibró (`FM104.llega` 0,02 → 0,06).
- **Lateral** (`fm145Lat` / `fm145LatYa`): llega, se agacha y la levanta (32
  ticks), la tiene al pecho mirando, y la saca cuando alguien tiene al marcador
  a 2,5 m o más (tope 120 ticks). Va al que estaba mirando (`r._mira`).
- **Saque de arco** (`fm145Arco`, etapas `r._gs` 0-6): le llega, la levanta, la
  lleva, la apoya, toma distancia, mira y patea. `fm145Elige` decide corto o
  largo **en ese momento**: manda la orden del DT (`f.ord.arq`); sin orden, su
  idea (`direct`), cuántos rivales vinieron a apretar y si hay alguien libre.
  Con todos tapados, larga. La pelota sigue a `r._bx`/`r._by` mientras está en
  las manos.
- **La que atrapa en juego** la aguanta 46-120 ticks (eran 16-34) hasta que
  alguien se muestre, y los rivales retroceden (`fm145Atras`).
- **⚠️ El arquero se tiraba al piso después de cada saque suyo**: `_diveT` se
  prendía con cualquier pelota rápida cerca, también la que él pateaba.
- Cinemáticas `lateral`, `lateral2` y `saque` en `fm143Cine`; poses `levanta`,
  `lleva` y `mira`.
- **Cámara con el celular parado** (`_parada`): la inclinación sale de dónde
  está la línea de fondo. Antes, cerca de un arco, un tercio era tribuna.
- «Pizarra» y «Resto» entran en su botón (`.lg`) y en el radar los colores
  oscuros llevan borde blanco.

`tests/fase145.js`, **28 checks**.

## Fase 146: comparado con un partido de verdad — adelantados, faltas, laterales, duelos, protestas y VAR

El presidente: *"mis jugadores tienen la pelota y la tiran al lateral, la tiene
mi jugador y me cobran falta, se siguen amontonando, siempre quedan 2/3 en fuera
de juego… ¿podés comparar el partido con uno real? que haya remates de cabeza,
duelos, discusiones con el árbitro, VAR"*. Todo cuelga de `FM146` (`on:false`
vuelve casi al motor de la 145).

### La vara (`tools/vara-real.js`)

Dos partidos profesionales con la posición de los 22 y la pelota (Metrica Sports,
datos abiertos; los CSV pesan 120 MB y no están en el repo). La MISMA cuenta para
los dos lados:

| | Fase 145 | ahora | real |
|---|---|---|---|
| tiempo con 2+ adelantados | 18% | **1,0%** | 1,2-3,1% |
| con 3+ | 5,8% | **0,2%** | 0,1-0,2% |
| montones de 4+ (2,5 m) | — | 4,7% | 2,3-4,7% |
| jugadores a 10 m de la pelota | — | 3,4 | 3,5-3,7 |
| caminando / corriendo | 17 / 27% | 35 / 22% | 42 / 13% |
| largo del equipo atacando / defendiendo | 51 / 48 m | 42 / 41 m | 34 / 30 m |

⚠️ Siguen más largos y corriendo más que en la realidad: 90 minutos van en ~4.

### Las causas

- **Adelantados**: nadie miraba la línea al ubicarse. `fm146Lin` (el penúltimo
  rival o la pelota) es el tope de todo el que no la tiene (`fm146Tope`); el que
  quedó pasado vuelve, el nueve juega sobre la línea y las rupturas pueden salir
  un paso antes (`r.mg`).
- **"La tiene mi jugador y la tira afuera"**: ~20 laterales por partido eran
  `fmMandarALaBanda` a propósito (Fases 12-13, cuando no había laterales). Ahora
  sólo contra la raya y sin salida: ~2 por partido.
- **"La tengo y me cobran falta"**: la ventaja volvía a la falta segundos después,
  con otro que ya la tenía. **Concedida la ventaja no se vuelve**, el que siguió
  tiene 24 ticks sin que se la puedan sacar, el 30% de los contactos blandos se
  deja seguir y el cartel dice a favor de quién y quién a quién.
- **Ritmo**: `fm142Ir(...,urge)` camina o trota salvo que haya motivo.
- `fm146Lee`: a la pelota suelta se va a donde se la puede alcanzar.

### Lo nuevo

- **Duelo aéreo** (`fm146Aereo`): la pelota que baja con uno de cada equipo cerca la
  disputan los dos y gana el mejor cabeceador (`fm146Cab`). En el área rival es
  remate (`fm146AlArco`), en la propia despeje, en el medio la peina. ~4 duelos y
  ~1,2 cabezazos al arco por partido (en la realidad son 26-35 duelos).
- **Hombro con hombro** (`fm146Hombro`): el más fuerte se queda con el lugar.
- **Protestas** (`fm146Protesta`): 2 a 4 se le van encima al árbitro, que se para;
  el saque espera y a veces termina en amarilla.
- **VAR** (`VAR_DESDE`, `hayVar`): primera división desde el año real de cada liga;
  no hay en amistosos ni en el ascenso. El asistente puede no ver un adelantado
  por menos de 1,3 m (`fm146Duda` guarda la FOTO del pase): si termina en gol se
  revisa, se ve la foto con la línea y dice por cuántos centímetros. También manos y
  penales dudosos (`fm146VarPend`). Se saltea con un botón. Sin VAR el gol vale y
  protestan.
- ⚠️ `f._var` frena `fmTick` entero. La foto se dibuja cambiando las posiciones y
  devolviéndolas (`fm146VarPon` / `fm146VarSaca`): no toca el partido.

### ⚠️ Jugando vos, sin adelantados costaba el doble llegar

Bot de `movi11`, 8 semillas × 6: los goles a favor caían de 1,05 a **0,65**.
Bisectado por líneas: era justamente el tope del fuera de juego (los adelantados
abrían la defensa). **No se deshizo**: se compensa sólo al que manejás
(`FM146.humV` velocidad con la pelota, `humR` y `humQ` quite y espera del rival,
`humH` hombro, `humG` arquero): **1,00 a favor y 1,60 en contra** (antes 1,05 y
1,55). ⚠️ Los goles son muy ruidosos: para comparar sirve más cuánto tiempo pasa
el equipo en el último quinto.

Las órdenes de la Fase 141 se siguen notando. Dos se medían mal: «al perderla»
ahora mira cuánto le dura la pelota al rival (186 contra 241 ticks) y «contra» los
metros ganados en los 3 s de recuperarla (`contraM`: 10,8 contra 8,3 y 11,3 contra
6,1). `FM104.llega` quedó en −0,08.

`tests/fase146.js`, **35 checks** (~1 minuto). Se actualizaron `fase99` (ya no se
vuelve a la falta), `fase104` (fija la posesión), `fase141`, `fase142` (hay tan
pocos laterales que el número era ruido) y `fase145`. 🔶 Con la máquina cargada
`fase102`, `fase105`, `fase143` y `fase93` dieron rojo; solos, dos veces en verde. 🛑 Sin medir en un celular
de verdad.

## Fase 147: cada uno juega como su ficha, y la imagen nueva

El presidente: *"que las estadísticas de valoración se vean reflejadas en la
cancha, y también la altura; y mejorá el motor gráfico y los movimientos, más
estilo DLS, no copiar"*. Todo cuelga de `FM147` (motor) y `FM147G` (dibujo);
`on:false` apaga cada uno.

### ⚠️ La ficha casi no llegaba a la cancha: cuatro errores viejos

1. **Los atributos del 11v11 se llaman pac/sho/pas/phy/def/dri** y unas treinta
   cuentas pedían VEL/TIR/PAS/FIS/DEF/REG/REF: no existían y caían en la media.
   `fm147Attrs` pone los dos juegos de nombres.
2. **El rival eran siempre once inventados** ("Ruiz", "Herrera"…), media del
   equipo ±5 y TU formación. `fm147Rival` pone su plantel, con el dibujo de su
   técnico; sus cambios salen de su banco (`fm147CambioRival`). ⚠️ A todos se les
   corre lo mismo (`d`) para que el promedio siga siendo `S.oppRat`: la dificultad
   no se movió. Sin 13 jugadores sanos del rival, los once inventados de siempre.
3. **El que entraba del banco heredaba los atributos del que salía** (`mkAttrs`
   vive adentro de `fmInit`: el `typeof` daba siempre undefined). Ahora
   `fm147Ficha`. En 3D también cambia el cuerpo (`J._quien`).
4. **El cuerpo 3D nunca leía la altura de la ficha**: buscaba por nombre y
   `p.name` venía cortado a 7 letras. Ahora `p._fi` y `p.full`; `p.name` es el
   apellido entero (`fm147Nom`).

Y uno más, publicado desde la Fase 142: si dejabas de tocar justo cuando un
compañero la controlaba, `_cb.a` quedaba sin crear y **las 22 posiciones pasaban
a NaN** (`fm142Lleva`).

### Lo que mueve cada atributo

Medido con `tools/atributos11.js` (7 partidos, todo el equipo en 55 contra 92; la
altura 170 contra 195; pase y reflejos 50 contra 95). "Antes" es 6 partidos con
la versión 146 y el mismo criterio:

| | mide | antes | ahora |
|---|---|---|---|
| VEL | punta (m/s) | 4,7 → 5,4 | 4,6 → 5,5 |
| REG | regates que salen | 35 → 82% | 34 → 84% |
| DEF | quites que gana | 11 → 56% | 16 → 54% |
| FIS | energía al final | 61 → 62 | **61 → 71** |
| PAS | pases que llegan | 76 → 80% | **57 → 76%** |
| REF | remates que ataja | 72 → 82% | 61 → 77% |
| altura | duelos de arriba | **nada (63 → 63)** | **49 → 96%** |

- **Remate**: `tiroQ` abre o cierra el desvío y `tiroGK` le complica la atajada al
  arquero. Los goles de 7 partidos son ruidosos: no lo leas fino.
- ⚠️ **El pase no se arregla con el ángulo del error**: el receptor corre a la
  pelota igual. Hicieron falta `paseAng` (0,36), el pase incómodo de controlar
  (`incomodo`) y **el hueco** (`fm147Escapa`: al rival que está en el camino se le
  escapa según cómo la tocó el otro y cómo lee él la jugada, una vez por pase).
- **Altura**: `fm146Cab`, `fm147Salto` (hasta dónde llega de cabeza),
  `fm147GK` / `fm147GKalto`, hombro con hombro; el petiso arranca y gira más
  rápido (`acel`, `giro`). En los córners suben y marcan los que cabecean.

Balance: 40 partidos mirados, 2,1 → 2,4 goles, 10 → 11,5 remates; jugando con el
bot (20 partidos), 0,85-1,65 → 0,80-1,30.

⚠️ **Las órdenes de la Fase 141 hubo que volver a medirlas**: «contra» había
bajado (10 → 7,5 m ganados; con `fwdContra` 0,95 y `conAcc` 0,105 vuelve a 9,1
contra 5,5) y «el nueve: que patee» era una moneda. Ahora los compañeros lo buscan
cerca del arco (`tiroBusca`) y él la suelta menos: 4,0 contra 2,0 remates suyos.
Mentalidad: 0,82 contra 0,62 en el área (50 partidos); mover `menArea`, `menTope`
o las llegadas no la cambia.

### La imagen

- **`e3dTono147`**: curva de color propia dentro del sombreador (el ACES apagaba
  el azul de Boca y el pasto). Ninguna pasada de más.
- **Pasto** con el corte bien marcado, sin manchas; **borde de luz** en los
  jugadores; cámara lateral más baja y cerca (`camY`, `camZ`).
- **Con el 3D la cancha usa toda la pantalla** (`#fm-ov.con3d`): la barra negra
  repetía el marcador y se comía un quinto del celular acostado.
- Chapa con **nombre y media** del que manejás y del que lleva la pelota.
- **Movimientos** (`e3dPosar140`): con la pelota, pasos cortos; el que marca baja la
  cadera y abre los brazos; el que frena se sienta; más inclinación en las curvas
  y cada uno corre un poco distinto.
- 🛑 Sin medir en un celular de verdad.

`tests/fase147.js`, **39 checks** (~1,3 minutos).

## Fase 148: el ritmo de un partido de verdad (y la pestaña vieja)

El presidente mandó una captura de la compu y pidió: *"seguí buscando mejoras
para el partido, mirate el modo simulación y comparalo con uno real"*.

### ⚠️ La captura era de la versión 140

Barra negra arriba, gente de cubos, manchas de barro: nada de eso existe desde la
143. Una pestaña que queda abierta sigue con el juego del día que se abrió, y
nadie avisaba. Ahora **el inicio dice "Versión 148"** y, si se publica otra con el
juego abierto, sale **"Hay una versión nueva · Actualizar"** (`verAviso`, guarda
antes; nunca adentro de un partido). ⚠️ **`DT_VERSION` del juego va igual que
`DT_VER` de `sw.js`**: el test lo exige. Antes de creerle a una captura, mirá qué
versión es.

### La cuenta (`tools/jugada-real.js`)

La vara de la 146 mira dónde están los 22; ésta, la jugada. La versión anterior
era un ping-pong: la pelota se perdía 2-3 veces más seguido, el que la agarraba la
tenía la mitad y se atacaba por el medio con uno solo.

| | antes | ahora | real |
|---|---|---|---|
| posesiones por minuto | 9.64 | **9.09** | 5.88 - 5.65 |
| segundos por posesión | 4.07 | **3.35** | 5 - 4.2 |
| pases que llegan % | 76.2 | **78.9** | 82.2 - 87 |
| pases de más de 25 m % | 15.1 | **9.9** | 11.9 - 9.1 |
| la tiene (s) | 0.5 | **0.61** | 1.08 - 1 |
| la tiene más de 3 s % | 2.4 | **5.3** | 14.3 - 11 |
| conduce, p90 (m) | 6.56 | **8.29** | 11.05 - 9.91 |
| velocidad conduciendo (m/s) | 3.81 | **3.24** | 2.53 - 2.47 |
| rival al recibir (m) | 4.04 | **4.53** | 5.4 - 5.33 |
| pierde cuerpo a cuerpo /min | 2.51 | **2.05** | 1.04 - 0.89 |
| pierde el pase corto /min | 2.18 | **1.8** | 1.6 - 1.35 |
| pierde el pelotazo /min | 1.68 | **1.19** | 0.39 - 0.36 |
| pelota suelta % | 51.6 | **43.9** | 38.9 - 37.8 |
| por las bandas % | 28.7 | **38.8** | 48 - 52 |
| última línea detrás de la pelota (m) | 10.75 | **17.6** | 18.84 - 17.87 |
| compañeros en el área con la pelota a 27 m | 0.65 | **1.1** | 1.89 - 1.75 |
| compañeros en el área con la pelota a 16 m | 1.09 | **1.7** | 2.7 - 3.1 |
| remates por partido | 11.8 | 11.6 | |
| al arco por partido | 7.9 | 6.9 | |
| córners por partido | 1.8 | 3.3 | |
| faltas por partido | 4.4 | 2.9 | |
| goles por partido | 2.1 | 2.3 | |

⚠️ 90 minutos van en ~4: 12 remates en ese rato son pelotas que se pierden sí o
sí. A 5,7 posesiones por minuto no se llega sin dejar de patear.

### Las causas (`FM148`; `on:false` da la 147 byte por byte)

- **Se robaba por rozar la pelota**: el rival pegado, y hasta el que acababan de
  gambetear, se la quedaba por tocarla con el cuerpo (`fmBodyBall`). Ahora hay que
  meter la pierna (`fm142Roba`).
- **El primero que presiona corría a fondo atrás de cada pase**, también en campo
  ajeno: era el 47% de los rivales encima al recibir. `fm148Cont`: aprieta en su
  campo; en el del otro lo deja salir (la presión del equipo y la orden lo achican).
- **El pase se estrellaba contra el marcador**: se miraba la línea hacia donde ESTÁ
  el compañero y sale hacia donde VA. Se vuelve a mirar (`pega`, `tapa`).
- **2 de cada 3 conducciones eran piques**: ahora hace falta contra, espacio o
  ganas (`pique`, `calma`), y cerca del área sin compañía espera (`pausa`).
- **Nadie acompañaba**: con la pelota a 15 m del arco los delanteros estaban a 30,
  caminando. Suben corriendo (`sube`), entran el extremo del otro lado y un volante
  (`llega`) y arriba sólo uno baja a ofrecerse (`arriba`).
- **La última línea volvía tarde**: retrocede desde los 50 m (`hunde`). ⚠️ Con la subida y la vuelta
  más agresivas corrían el 30% del tiempo (real 13%): por eso el que está lejos de la
  jugada ahora camina más (`lejos`, `saleLejos`: 38% caminando, real 42-44%).
- Menos pelotazos (`largo`, `picado`, `lejosD`), pase normal de 9 a 14 m y más banda
  (`anchoP`, `adentro`).

⚠️ **Tres perillas "no hacían nada"** (la marca más suelta, la calma, el tiempo
antes de meter la pierna) porque otra rama mandaba en esos casos. Antes de mover un
número, contá qué rama del motor está corriendo.
⚠️ **El que recibe un pase que pasó rozando a un rival no la perdió**: la primera
cuenta decía 7,7 robos por minuto y eran 2,6.

Jugando vos (bot, 40 partidos): 0,80 a favor y 1,45 en contra (la 147, 0,95 y 1,50).
Las 15 órdenes de la 141 se siguen notando.

- **Radar** (`fmRadarCol`): un azul oscuro con borde blanco terminaba siendo un
  punto blanco igual al del otro equipo. Cada uno con un color que se lee.
- `fm145Atras`: el rival que venía lanzado al arquero planta y se da vuelta.

`tests/fase148.js`, **23 checks** (~2,5 minutos: con 10 partidos por lado la
llegada al área es ruido, hacen falta 16). 🛑 Sin medir en un celular
de verdad.

## Fase 149: «La sede» — la interfaz nueva

El presidente: *"cambiá toda la interfaz, hacela mejor, no tan parecida a hecha con
una IA, más natural"*. Lo que la delataba: azul casi negro con dorado, vidrio,
tarjetas todas iguales, rótulos en MAYÚSCULAS y un emoji por renglón.

- **Todo el color sale del club** (`tema149(club)`): la cabecera es la camiseta
  (`--kit1/--kit2/--kitx`), abajo corre la **bufanda** con el dibujo de `KIT_DIS`
  (`--bufanda`) y el acento sale de ahí, corregido hasta que se lea (`--ac-l` de día,
  `--ac-d` de noche; `--gold` apunta al que toque).
- **Luz de día (la de siempre) o de noche** (`dt_luz`, Oficina → Apariencia, junto con el
  acento, los retratos y el fondo 3D, que ahora arranca apagado). Es del navegador.
- **Una letra (Archivo) y un juego de íconos propio** (`fonts/IconosDT.woff2`, Noto Emoji
  monocromo): los emojis del código se dibujan en una tinta, con el color del texto.
- Navegación: las cinco secciones y, abajo, **siempre a la vista, las páginas de la
  sección** (`#fsub`, sale de `HUBS`). «Mensajes» vive en la barra. El plantel es una
  planilla que se ordena tocando la columna.
- ⚠️ **Tokens**: `--ov` es el rgb de los velos (blanco de noche, oscuro de día): un
  `rgba(255,255,255,.05)` escrito a mano no se ve de día. `--dark` es el texto SOBRE el
  acento. No escribas un hex suelto: `--green/--red/--amb/--oro/--pur/--azul`, `--t2/--t3`.
- ⚠️ **Siguen de noche a propósito** el partido, la pizarra, la cabecera de la ficha, el
  Draft y el Mundial (`.osc`, `.fj`, `.pitch`, `#drOv`…). **Presidente de la liga** usa la
  interfaz nueva (`#lpOv` y `body.enliga #drOfer`): estaba ilegible de día y lo encontró
  una captura, no un test.
- ⚠️ La cabecera nueva ensanchaba la página con el celular ACOSTADO y tapaba la ✕ del
  partido: el test la prueba de 320 a 1280 px.
- `tests/fase149.js` mide el **contraste de verdad** (texto contra el fondo compuesto) en 13
  páginas, 16 ventanas y toda la liga, en las dos luces. Si agregás una pantalla,
  sumala ahí.

`tests/fase149.js`, **23 checks**. Se actualizaron `fase96`, `fase107` y `fase117`, que
verificaban el aspecto viejo.

## Fase 150: Fichajes, y quién decide qué

Página nueva **Mercado → Fichajes** (`tab-sec`, `rFich`): las cuentas (caja menos lo
comprometido, sueldos libres, cupo) y cuatro solapas.

- **En curso**: las negociaciones por etapa (con el jugador · con su club · cerrados) con sus
  botones, y las ofertas por los tuyos.
- **Plan de fichajes** (`G.planFich`): puesto, tipo, media, tope y edad; propone el técnico
  (`necesidadPlantel`) y `planCandidatos` muestra quién encaja y cuánto mejora al que juega.
  Respeta la niebla (`ratEst`), el clásico, la jerarquía y **el cupo** (lleno, no propone a los
  que ocupan plaza). El que llega tacha su puesto (`planCumplir`, en `movAnota`).
- **Salidas**: intocable (hasta 4, `p._intoc`: 80% menos de llamados y el que insiste paga
  ×1,3), en venta, para ceder y **Ofrecer** (`G.ofrecidos`): contestan a la semana según lo que
  pedís, y al jugador no le gusta.
- **Contratos**: cuánto cobra y cuánto pide cada uno.
- La ficha del mercado dice **cómo queda en tu plantel** (`fichaEncaje`).
- **«Tu función»** (Oficina, `funcionModal`): quién decide cada cosa en tu rol y qué tenés
  delegado. Delegaciones nuevas: `ofertas` (el director corta las bajas) y `juv`.
- ⚠️ **Siendo DT se podía ceder, sacar de la venta y arreglar términos**: `loanPlayer`,
  `unlistPlayer`, `negStartPlayer`, `negOpenClub`, `negSendClub` y `buyHalfPass` no estaban en
  `MODO_SOLO_PRES`. Ahora sí, y la ficha ofrece pedírselo al presidente. Pedidos nuevos:
  `ceder`, `juv`, y `puesto` con media y edad.

`tests/fase150.js`, **24 checks**.

## Fase 151: las inferiores

`Plantel → Inferiores` (`rJuv`, `#juvBox`), todo en `G.youth` en datos planos.

- **Tres categorías por edad** (Sub-16, Sub-18, Reserva) que juegan **su torneo** contra nueve
  clubes de tu liga, cada dos semanas (`juvFecha`, 18 fechas): tabla, notas, goles y figura.
- **Profes** por categoría (`juvProfesLibres`: fijos por temporada, recargar no trae mejores),
  **carga** de entrenamiento, **en qué trabaja** cada pibe y hasta tres con Primera.
  ⚠️ Sin tocar nada crecen **exactamente** como antes (`juvMul` = 1, verificado).
- **Captación** (`JUV_ZONA`): viajes que tardan y traen pibes con techo estimado; los de
  afuera ocupan plaza de extranjero al subir (`p.ext`).
- **Primer contrato**: al que promete (80+) y no tiene, lo viene a buscar otro club; en tres
  semanas firma, se vende o se va (~65%) por monedas.
- ⚠️ **Los pibes no cumplían años nunca.** Ahora sí (`juvTemporada`), y a los 22 el que no subió
  queda libre, con aviso en la semana 34. Al subir lleva lo que entrenó y su contrato.
- La red que sube pibes cuando falta plantel (`youthSafetyNet`) los subía con `'ARG'` y
  `'Liga ARG'` fijos en cualquier liga: corregido.
- **Roles**: el DT entrena, elige la carga y sube; la plata (profes, captación, contratos) la
  pone el presidente, y el DT se la pide (`juvPedidoResp`).

`tests/fase151.js`, **27 checks**. Carreras completas (Madrid, Lanús DT, San Martín): caja
cuadrada y 0 errores. 🛑 Sin medir en un celular de verdad.

## Fase 152: cuando Transfermarkt no quiere dar una página

Primera corrida del presidente con 📊 estadísticas (24/12/2026, por el Worker):
**los planteles bajan y la página de rendimiento contesta 202** en las tres
direcciones, club por club. Un 202 ahí es el sitio pidiendo verificar que hay una
persona. **No se intenta esquivar.** El extractor pedía esa página 9 veces por club
(3 intentos × 3 URLs) más 7,5 s de espera.

- `apiGet` reconoce el 202 (viene en el cuerpo del 502 del Worker) y no reintenta.
- **Estadísticas**: a los `ST_FALLOS`=3 clubes SEGUIDOS sin contestar no se piden más
  en esa corrida; los planteles siguen. Al retomar se vuelve a probar.
- **Planteles y listas de clubes**: a los `TM_FALLOS`=4 pedidos seguidos la corrida se
  pausa sola y **el año no se da por terminado** (si no, se cerraba con esos clubes
  vacíos). `histClubes` tiene ahora segunda oportunidad, como `histPlantel`.
- ⚠️ Las estadísticas de la Fase 138 siguen sin tener un solo dato real: los lectores
  se verificaron con HTML bajado desde la compu del presidente, no por el Worker.

`tests/fase152.js`, **11 checks** (Worker simulado). No toca el juego ni el Worker.

## Fase 153: el modo jugable, de verdad (y por qué se veía en cámara lenta)

El presidente: *"el ritmo de partido es muy lento; en el modo jugable no se puede recuperar
la pelota, los laterales, saques de arco, córners y el arquero se hacen solos, no me deja
correr, si pateo da un pase o no llega, estaría bueno el cambio automático, y en el duelo
aéreo se bugean y no cabecean"*. Todo cuelga de `FM153` (`on:false` lo apaga).

### ⚠️ La lentitud era la compu, no el motor

`fmLoop` topeaba el cuadro en 100 ms: sin placa de video y en Full HD el partido corría a
**11 de los 59 pasos por segundo** (un quinto de la velocidad), a 1,9 cuadros. Ahora el tope
es 600 ms y la calidad se achica por TIEMPO de cuadro (`fm3DLite`: pasto barato, malla liviana,
resolución), y lo que le anduvo queda en `localStorage` (`dt_3dq`). Medido igual: **velocidad
completa, ~8-11 cuadros**. Y en el motor faltaban los piques: la punta del que manejás pasa de
6,0 a **7,3 m/s** (real 7,6).

### Lo que estaba roto, medido (`tests/fase153.js`)

| | antes | ahora |
|---|---|---|
| recuperarla manteniendo A · corriéndole | 43% · 23% | ~80% · ~50% |
| el remate de 30 m llega al arco | 0 | siempre |
| goles solo contra el arquero a 10 / 15 / 22 / 29 m | — | 42 / 22 / 8 / 8% |
| tu jugador disputa la pelota alta | 0 de 60 | **60 de 60**, gana la mitad |

- **El quite que ganabas se perdía en el tick siguiente**: el rival se la volvía a quedar por
  cercanía. El robado no la puede tener por 26 ticks (`_rob153` / `_no153`).
- **Pique**: Shift o el joystick al borde; gasta y se recarga (`pk153`). La IA también pica.
- **Las pelotas paradas te esperan** (`fm153Espera` / `Saca`): lateral, córner, saque de arco y
  tiro libre; el stick mueve un blanco en el pasto, B corto, A/C largo. Con el arquero que la
  tiene en las manos caminás y elegís (`fm153Arquero`). Si no tocás nada, la juega la IA. ⚠️ El
  piloto automático seguía prendido al cobrarse: `fmSetRestart` lo apaga.
- **Remate**: la fuerza alcanza la distancia, se puede cargar con la pelota un metro adelante, y de
  lejos se abre (`b._d153`; antes, de 25 m era medio gol).
- **Cambio automático** (`fm153Cambio`): al que mejor llega a cortar, no al más cercano.
- En la compu los botones muestran la tecla y se pueden tocar con el mouse.
- **El rival se compensó** (`FM146.hum*`): sin eso un bot ganaba 12 de 16. Bot, 24 partidos: 1,13 a
  favor y 0,75 en contra.

### El duelo por arriba (`fm146Aereo`)

Se miraba UNA vez, cuando ya era tarde: saltaban al aire. Ahora leen el vuelo antes, llegan cada uno
de su lado y saltan un instante antes de que baje. Además:
- `fmBodyBall` se la daba al primero que rozaba antes del duelo: el que saltó no la toca hasta
  que se decide.
- **La pelota cabeceada bajaba de 2,2 m al pasto en un cuadro y volvía a subir** (todo vuelo nuevo
  arranca en 0): `fm153Alto` la saca de la altura de la cabeza (dibujo, `b._hB`).
- El que pierde ya no vuelve a saltar.

**La pelota quieta y sin dueño se iba a buscar al trote** y quedaba sola hasta 3 segundos: ahora se
corre (`fm153Suelta`, 174 → 30 ticks). Balance mirado, 32 partidos contra la 152: goles 2,06
contra 1,97.

⚠️ **Con 6 a 10 partidos por lado casi nada se puede afirmar.** Tres chequeos viejos dieron rojo sólo
por la muestra: los goles de `fase145`, el pase de `fase147` (de +2 a +14 según la semilla; ahora dos) y
«que el nueve patee» de `fase141` (ahora cinco semillas: 3,5 contra 1,9 remates).

🛑 Sin medir en la compu ni en el celular del presidente. `tests/fase153.js`, **23 checks** (~1 minuto).

## Fase 154 (primera parte): el Madrid de 2002 es un grande, y los íconos en Windows

Una captura del presidente (Real Madrid 2002, su Chrome en Windows) mostró cuatro cosas:

- **Ferdinand no quería "un club de nuestro nivel".** La reputación de los clubes generados salía del
  valor del plantel **en plata de ese año**: 72, y una figura pide 75. Ahora se mide con la de hoy
  (`val × inflFactor()`, también en `clubRank`); la caja y los precios siguen en la de su año. Y
  `jugadorTeAtiende` mira lo mejor entre tu reputación y el nivel del club, así una partida ya
  empezada también se arregla sin migrar el save. En 2026 el factor es 1: no cambia nada.
- **Todos los íconos llevaban la bandera a cuadros encima.** `IconosDT` tiene capas de color y Windows
  dibujaba además el primer glifo (la bandera era el glifo 1, la primera capa y los primeros datos).
  `tools/iconos-windows.py` pone ahí un dibujo que no se ve. El archivo cambió de nombre
  (`IconosDT2.woff2`) para que ningún caché sirva el viejo. 🛑 **No se pudo verificar en Windows**: en
  Linux se veía bien antes y después.
- La fecha de la cabecera era blanca siempre: con camiseta clara no se leía.
- El sueldo salía con dos números en la misma ficha: los dos usan `negPretension`.

## Fase 154 (segunda parte): dos bloques, y el que falla el quite queda atrás

*"seguí buscando mejoras para el partido"*. Contra los dos partidos reales, lo peor era la FORMA:
defendiendo ocupábamos 43 m por 48 (real 30 por 37). Todo cuelga de `FM154` (`on:false`, el motor de la 153).

| | antes | ahora | real |
|---|---|---|---|
| largo · ancho defendiendo | 43,4 · 48,3 m | **37-38 · 45 m** | 30 · 37 |
| largo atacando | 45,8 m | 42 m | 34 |
| compañero más cercano | 11,6 m | 10,7 m | 10 |
| pierde cuerpo a cuerpo /min | 2,4-3,1 | **1,6** | 1 |
| segundos por posesión | 4,1-4,6 | 5,1 | 4,2-5 |
| pases que llegan | 77% | **82%** | 82-87% |
| goles mirando (32 partidos) | 1,91 | 1,91 | |

- **El lugar de cada uno sale del BLOQUE** (`fm154Lugar`), no del dibujo estirado por la cancha: última
  línea a 18 m de la pelota (nunca a menos de 9 de su arco), 32 m de largo, 39 de ancho y corrido hacia
  la jugada. ⚠️ Es posicional y SÍ se movió: las Fases 25-32 corregían el objetivo final; acá
  cambia la cuenta de la que sale, y hay con qué medirlo.
- **La mitad de las pelotas "perdidas" no eran un quite**: el que había FALLADO se quedaba parado
  encima, pegado al que la llevaba. `_fu154`: 38 ticks sin poder jugarla, frena y queda de costado
  (`fm154Pagando`); el otro sale con un pique.
- Al pasarla, vale cada metro libre alrededor del que recibe (`libre`).
- **Si el equipo viene atrasado, el que la tiene espera** (`fm154Solo`): los ataques duraban 2 segundos.
- Un bloque ordenado bajaba los goles a 1,1-1,3: se compensa con más remate (`tiro`) y el arquero (`gk`).
- Jugando vos: bot, 32 partidos, 0,97 a favor y 0,69 en contra (`humQ`, `humR`, `humV`, `gkHum`).
- Los carteles de los técnicos van en un renglón, y con el celular parado la cámara muestra más
  cancha por delante de la jugada.

- **La mentalidad corre el bloque entero** (`men` en `fm154Lugar`): 40 partidos, 0,85 contra 0,6 en el área y
  1,5 contra 1,05 goles. Con la paciencia sola casi no se notaba.
- El tope de `fase142` (13 de 20 en el tercio de la pelota) estaba mal: en los partidos reales son 12,6.

⚠️ **Lo que sigue lejos**: llegan 0,7-1,2 compañeros al área (real 1,8-2,9) y la tiene 0,6 s (real 1).
Subir más la paciencia o el aguante baja los remates.

`tests/fase154.js`, **18 checks**.

## Fase 155: al área llegan más

🛑 **La tabla de abajo no se sostuvo.** Medida de nuevo con 48 partidos por lado (Fase 158): 1,31 contra 1,28 en el
área y menos goles. Lo que sí la cumple son los números de la Fase 158, más abajo.

*"seguí con lo del área, que lleguen más jugadores"*. No era lo que corrían al final: comparado
cuadro por cuadro con los dos partidos reales, cuando la pelota llega a 45 m del arco los
delanteros de verdad ya están a 2 m de la última línea y los nuestros a 7, con el tercero a 16. Todo
cuelga de `FM155` (`on:false` da la 154 exacta, partido por partido).

| | antes | ahora | real |
|---|---|---|---|
| compañeros en el área (pelota a 16 m) | 1,3 | **1,75** | 2,8-3 |
| con la pelota a 27 m | 0,8 | **1,15** | 1,8 |
| de ganarla a llegar a 25 m | 8,4 s | **~12 s** | 14-15 s |
| el último, detrás de la pelota (a 40 m del arco) | 36 m | 27 m | 19 m |
| velocidad conduciendo | 3,4 m/s | **2,45** | 2,5 |
| por las bandas | 40% | 57% | 48-52% |
| goles · remates mirando (48 partidos) | 1,53 · 8,4 | 1,57 · 7,2 | |

- **Los de arriba juegan sobre la última línea** (`cola`, en `fm154Lugar`): el equipo se estira hasta ahí.
- **La defensa sube con el equipo** (`_acomp`) y el que defiende vuelve (`_vu5`): los centrales quedaban
  36 m atrás de la jugada.
- **El que la lleva los espera** (`fm155Espera`): si el tercero de arriba viene lejos, la lleva al
  trote para el costado (`lado`, `paso`) y juega atrás; con 3 rivales o menos por delante es contra y se va.
  ⚠️ Caminando (`paso` 0,36) llegaban menos que al trote.
- Bajan menos a pedirla cuando vienen atrasados (`bajaM`, `arriba`).
- Hay menos ataques (30%) y más poblados: para no perder goles se recalibraron `tiro`, `punt` y `gk`.
- Jugando vos quedaba 1,35 a 0,44: el rival se compensó (`h155`, `hum*`): 1,07 a 0,75 (32 partidos).

⚠️ **Lo que lo compró son los piques**: con `pique` 0,4 y `subeAcc` 0,105 la mitad de la mejora se va. El precio
es que corren más (33% del tiempo; 28% antes, 13% real).
⚠️ **Con 12 partidos por lado la cuenta del área miente**: la misma versión dio de 1,3 a 2,3 según las semillas. La
tabla son 48 y 48.
⚠️ Al arquero ya no le llegan pelotazos sueltos: saca 1-2 veces por partido con las manos (eran 7).

`tests/fase155.js`, **13 checks**.

## Fase 156: los cuadros por segundo del partido 3D, el resplandor y la sombra de los botines

El presidente pidió medir los cuadros, mejorarlos sin que se note en la imagen y después probar, de a uno, un
resplandor en los reflectores y una sombra de contacto. **Sin tocar el motor ni la curva de color de la 147.**
Todo cuelga de `FM156` (`on:false` lo apaga). El arnés da `0↑ 0↓` contra la 155.

⚠️ **Medido sin placa de video** (acá no hay): sirve para comparar versiones, no dice a cuántos cuadros va en la
compu ni en el celular del presidente.

| partido corriendo en pantalla | 155 | 156 |
|---|---|---|
| 1280×720, calidad alta fija | 3,7 | **5,8** (+57%) |
| 1280×720, calidad automática | 11,5 | **15,8** (+37%) |
| celular acostado, calidad alta fija | 4,8 | **8,3** (+73%) |
| celular acostado, calidad automática | 20,4 | **24,9** (+22%) |
| cosas dibujadas por cuadro | ~180 | **~80** |

- **Lo que más pesaba era pintar lo que después se tapa**: gradas 26% y cielo 11% del cuadro con la cámara de TV.
  El cielo va último (`renderOrder` 9) y lo quieto es una sola malla con el color en los vértices
  (`e3dJuntar156`). Con eso, lo más pesado es el **césped** (~35%), después los jugadores (~25%) y la gente (~20%).
- El ruido grande del pasto se calcula una vez en una textura (`uHor`).
- ⚠️ **El césped desaparecía a veces** (ya pasaba): el suelo es un plano de 3 km a 5 cm de la cancha y con algunas
  cámaras le ganaba en profundidad. `e3dSuelo156` le hace un hueco, en todas las escenas 3D.
- **💡 Resplandor** (`e3dResplandor156`): un cuadrado por torre mirando a la cámara, sin otra pasada sobre la
  imagen. −2% con los reflectores en cuadro, 0 en la cámara de siempre (no entran: se ven de atrás, en la
  presentación, los goles y las repeticiones). Los estadios con techo no tienen torres.
- **👟 Sombra de los botines** (`e3dContacto156`): 50 manchas en un dibujo, desde el hueso de cada pie (la punta o el
  talón, el que esté más abajo). Entre +4% y −5%: ruido.
- Interruptores en la ayuda del partido (`GRAF156`, `dt_resplandor`, `dt_contacto`). `alta:true` deja un efecto sólo
  en calidad alta; ninguno llegó al 10%.
- ⚠️ **Para comparar fotos hay que redibujar el mismo instante**: cada `fm3DFrame` mueve la cámara y las poses.
  Y al esconder un objeto para saber cuánto pesa, alternar con/sin y quedarse con el MÍNIMO: con la mediana daba
  "ahorros" negativos de 27 ms.

`tests/fase156.js`, **23 checks**.

## Fase 157: la cancha se escucha, las obras que fundían al club y los avisos

*"seguí mejorando cosas"*. La vara contra los partidos reales da bien (no se tocó el motor), así que se
buscó por otro lado: la auditoría (6 carreras), pantallas y sonido.

- **El sonido era un solo ruido filtrado** que no reaccionaba a nada. Ahora (`FM157`, `SON157`, `CANTOS157`)
  hay murmullo, rugido, "uuuh", silbidos, aplausos, "olé", bombo, red, golpes con lado, lluvia y tres cantitos
  propios (cada club canta el suyo, por hash), todo **sintetizado**: sin archivos ni red. `fm157Paso` mira el
  partido cada 120 ms desde afuera: quién ataca y qué tan cerca, si es local, goles, remates, tarjetas,
  córners, penales, VAR. Medido (grabado con `OfflineAudioContext`): tranquilo 0,036 · peligro 0,084 · **gol del
  local 0,176** · gol del rival 0,045 · de visitante tu gol 0,044. También suenan las jugadas clave.
  - ⚠️ **No usa `Math.random` ni escribe en `FM`** (`_r157`). El viejo gastaba ~96.000 números del azar del
    partido al arrancar: para comparar con una versión anterior con el arnés hay que poner `muted:true` en las dos.
    Así dan **los mismos partidos**.
  - Los sonidos se calculan en un Worker armado con `String(funcion)` (~1,3 s): si agregás una función de
    cálculo, sumala a la lista de `fm157Obrero`.
- **Relator** (apagado de fábrica): `fmVoz(txt, prioridad)` con `speechSynthesis`, **sólo voces locales** (las
  de internet romperían la regla de la red). Gol 4 · penal, roja, VAR, final 3 · remate 2 · nombres 0; el más
  importante pisa y el resto se pierde. `Dep.` se lee "Deportivo".
- El **🔊** abre un panel (sonido, volumen, hinchada, pelota, relator): `dt_snd` y `dt_mute`, del navegador.
- 🛑 **Nadie lo escuchó**: se midieron volumen, melodía y que no sature, no si suena lindo.
- **El Director Deportivo recomendaba la obra MÁS CARA todos los meses.** Firmándole, en una temporada: Madrid
  458M, City 267M, un club fundado 387M de los 461 que tenía para el plantel (y descendió). Ahora `obraBanca`:
  no más del 25% de la caja, dejando medio año de sueldos, una cada `OBRA_CADA`=10 semanas (`G._obraRec`) y
  nunca con el libro de pases abierto.
- **Los avisos (`flash`) caían todos en el mismo lugar y se tapaban**, y durante el partido quedaban DETRÁS
  (z-index 300 contra 9999). Ahora van en `#flashes`, de a tres, sin repetirse.
- Tablas ("DIFPTS" pegado), ícono repetido en la Bandeja, la ficha de tu gestión en una línea, el Calendario ya
  no llama "pts" a la suma de todas las copas, y los eventos del inicio con el estilo de la Fase 149.
- La auditoría marca "jugó con 7" siendo DT: es la página de Táctica en fecha FIFA leyendo antes de que el
  ayudante cubra; el partido se juega con once.

`tests/fase157.js`, **32 checks** (~15 s).

## Fase 158: la base de diciembre de 2026 y los prestados que vuelven

El presidente mandó una extracción nueva (25.232 filas) y pidió *"tené en cuenta a los que están a préstamo: que
cuando termine vuelvan a su club de origen"*.

### La base (`tools/fusionar-base.js`): 17.388 → **25.415 jugadores**, 619 → **919 clubes**, **44 categorías jugables**

- ⚠️ **El extractor borraba a los homónimos**: sacaba repetidos por NOMBRE, así que había un Marquinhos en el PSG y otro en
  Cruzeiro y quedaba uno (igual Gabriel, Wesley, André, Emiliano Martínez…). Ya compara nombre + club + liga. Los que
  estaban en la base anterior se rescataron (483); **los que nunca estuvieron faltan hasta la próxima extracción**.
- ⚠️ **Al jugador sin tasar le ponía €1M**: un club amateur valía más que Colo-Colo. Ahora 0,1.
- **Cada categoría es exacta.** El archivo viene en orden (1ª, 2ª, 3ª) y `CORTES` lo parte y etiqueta; antes el juego
  adivinaba la 2ª por valor. Si el archivo no trae la cantidad de clubes esperada, la fusión **se planta**.
- Del ascenso argentino no trajo nada (36 clubes rescatados de la base anterior), de Alemania trajo 32 clubes regionales en
  vez de la 3. Liga (afuera) y de la MLS, 31 equipos de reserva sin tasar (afuera).
- **Los nombres de club de la base mandan** (`RENOMBRES`: Man United → Man Utd, FC Bayern → Bayern Munich…): de ellos cuelgan
  estadios, clásicos, camisetas, históricos, cartas y las partidas guardadas.
- Categorías nuevas: Segunda RFEF (la 4ª de España), Paraguay 2, Venezuela 2. `LIGA_TAM_HOY` = los tamaños de 2026; un año
  histórico sigue con `LIGA_TAM`. La Primera argentina es la de 2026 (Gimnasia (M) y Estudiantes RC por Godoy Cruz y San
  Martín (SJ)); una partida empezada sigue con los 30 de su torneo (`clubesPrimera` lee `G.arZones`).
- ⚠️ Un guardado de una 2ª tiene a todos con la etiqueta del país: `esLgMia` lo contempla (`_mercadoViejo`).
- DTs: 957 (910 clubes), los curados siguen. Las cartas del Draft NO se regeneraron (cambiaría la versión de los códigos).

### Los préstamos (`loanFin` = la temporada en que termina)

- **Los que cedía la IA no volvían nunca.** Ahora `prestFin()` (en `nextSeason`) devuelve a todos: del mercado a su dueño, de tu
  plantel al suyo, y los tuyos que estaban afuera a vos. Mientras dura, nadie lo puede vender ni pedir prestado.
- **Temporadas viejas**: `tools/prestamos.js` lo deduce de dónde jugó cada uno (A → B un año → A). Una venta con recompra hace lo
  mismo (Bonucci, Lukaku), así que descarta si pagaron un pase, si tiene más de 28 o si B es más fuerte que A: **2.318** en 25
  años. El que se fue y no volvió no se ve. Casemiro 2014 juega en Porto y vuelve al Real Madrid.
- 🛑 **La temporada de hoy no se puede deducir** (todavía no volvió nadie) y el archivo no trae el dato. El Worker
  (`2026.12-prestamos`, `prestadoDe`) y el extractor ya lo leen (columna `PrestamoDe`, r[22]); **hay que pegar el Worker nuevo y volver
  a extraer**. Escrito sin poder abrir Transfermarkt: `diag.conPrestamo` dice si engancha.
- Un guardado viejo no tiene `loanFin`: esos quedan donde están.

### El partido: al área llegan de verdad, y el arquero ataja

- **72 partidos por lado, tres grupos de semillas y los tres mejoran**: compañeros en el área con la pelota a 16 m
  **1,34 → 1,74** (real 2,8-3) y a 27 m **0,81 → 1,12**. Lo compró que el volante y el extremo **salgan antes** (`llegaPct`
  0,22, `llegaMed` 0,24), que los de arriba suban sin esperar (`subeM` 2) y tener paciencia hasta más cerca (`espHasta` 6,
  `espLibres` 5). ⚠️ El precio: corren 38% del tiempo (35% antes, 13% real).
- ⚠️ **Cada gol contaba DOS remates al arco** (al ganarle al arquero y al entrar): `fmSotGol`. Tapaba que **el arquero ya no
  atajaba**: las Fases 154-155 le restaban tanto que casi todos caían en el mínimo de 0,20 y uno de 50 valía lo mismo que uno
  de 75. ⚠️ Los "al arco" y las atajadas de todas las tablas anteriores están inflados.
- Recalibrado con más puntería (`punt` 0,30), más remate de afuera (`tiro`) y `gk` −0,15, `gkMin` 0,06: en 12 partidos, dos
  arqueros de 50 reciben **25 goles** y dos de 95, **13**; atajan 35-45% (real 69%: con 8 remates por partido, más que eso
  deja los partidos 0-0). Goles 1,80 mirando; jugando, el bot 1,03 a favor y 0,75 en contra (32 partidos).

- ⚠️ Con el remate de afuera subido, las órdenes de patear (equipo y puesto) dejaban de notarse: con una orden puesta el
  motor usa `tiroOrd`, y la del puesto pesa más. Medido: 67% contra 41% de remates de lejos; el nueve 2,4 contra 1,7.

### Con 25.000 jugadores había que aflojar peso

- **El guardado automático se comprime en un hilo aparte** (`saveObrero`, desde `saveSoon`): frena 98 ms en vez de 518.
  `saveGame()` a secas y `saveFlush()` siguen siendo en el acto (cerrar la app con uno en camino guarda igual). `_saveSeq`
  evita que uno viejo pise a uno nuevo. ⚠️ `escribirSave` no puede tocar `_savePend` (anulaba el pedido siguiente).
- `mktDeClub(club)` agrupa el mercado una vez: simular 8 partidos **1,33 → 0,54 s**. ⚠️ Vive lo que dura la tarea; en un
  bucle síncrono hay que ponerlo en `null` antes de usarlo.
- `oportunidades` le pregunta los ex clubes sólo al que ya quedó primero (abrir el Mercado 535 → 232 ms).

`tests/fase158.js`, **23 checks**.

## Fase 159: negociar es una charla

El presidente: *"mejorá las negociaciones de todo tipo, que el mercado sea más interactivo y activo, que puedas
negociar con los otros dirigentes; que sea una charla"*. **Se fueron todos los modales viejos** (los de las Fases 34,
73, 76, 80, 83 y 97: `openPlayerTerms`, `submitContract`, `negPujar`, la mesa de `openNegSell`…, ~670 líneas menos). Las
puertas conservan su nombre (`openNeg`, `negStartPlayer`, `openSwap`, `negLoanOffer`, `buyHalfPass`, `payClause`,
`openContract`, `openNegSell`) y todas abren `chAbrir(pid, modo)`.

- **Una sola charla** (`G.charlas`, planas, 18 días): de un lado el club (compra, préstamo, parte del pase, cláusula; con
  cuotas, jugadores tuyos, % de futura venta, bono por partidos, dejarlo cedido), del otro el representante (sueldo,
  años, rol, cláusula, comisión, primas). Se puede ir de uno a otro. También renovar, libres y vender a los tuyos.
- **Se escribe** (`chLee` / `chLeeJug`: "10 palos en 2 cuotas y el 10%", "te doy a Zeballos y 3") o se usan los botones y
  «Armar oferta». Todo el azar se sortea una vez y queda guardado: reabrir o recargar no cambia nada.
- **Los argumentos sirven si son verdad** (se le vence, juega poco, él quiere venir, tengo a otro): el que miente pierde
  paciencia. Medido, 60 pases por estrategia: aceptar lo primero paga 1,29 veces el mínimo; regatear 1,02; regatear con
  razones ciertas 0,97-0,99; tirar ofertas bajas no cierra nunca.
- **Dirigentes** (`dirigente(club)`): nombre, cargo y uno de seis temperamentos (`DIR_TEMP`), **derivados** del club. Lo que
  se guarda es la relación (`G.dirig[club]`, 0-100), que mueve precio y paciencia. Se los puede llamar
  (`dirLlamar`: a quién venden, ofrecerle los tuyos, un chisme, invitarlo a comer). Pagar una cláusula la hunde.
  ⚠️ Pagándola a un amigo quedaba en 55 con el club "enemistado": ahora queda siempre en 12 o menos.
- **El mercado se mueve todos los días** (`chTick`, `aiUnDia`): ~11 pases ajenos por semana de ventana, y te llaman
  (`chIniciativa`: te ofrecen uno, preguntan por uno tuyo, proponen un cambio, un dato). Si no contestás, vence sin castigo.
- Mercado → Fichajes: En curso · **Dirigentes** · Plan · Salidas · Contratos. `weeklyNegotiations` sólo ejecuta lo que
  esperaba la ventana (`espera_ventana`), también de una partida vieja.
- Siendo DT las charlas son del presidente (`chAbrir`, `chFirmar`, `dirLlamar` en `MODO_SOLO_PRES`).
- La demora al escribir es sólo dibujo (el estado ya está guardado) y con `navigator.webdriver` no existe.
- **La plata de la Comisión (terreno, palcos) figuraba como gasto** en Finanzas: el rubro `otros` no estaba en
  `FIN_RUBROS`. Lo encontró la caja de `tools/auditoria.js`.

`tests/fase159.js`, **42 checks** (~5 s).

## Fase 160: la charla con el técnico y con el presidente, y un club que hay que cuidar

El presidente: *"que haya más aspectos que cuidar, una charla más fluida con el DT, y siendo DT con el presidente; que si le
pido un fichaje no tarde todo el mercado, que intente cuanto antes, si falla falla pero que me avise con tiempo; mejorá los
patrocinadores; y que los cambios de posición, los entrenamientos, etc., sólo los maneje el DT"*.

- **Una sola charla** (`hablar(q)`, `G.cv` = de qué venían hablando, hilo en `G.chats[q]`, tope 60): la misma en su ventana y
  en el celular, con el técnico (`dt`), el presidente (`pres`) o el ayudante (`ayu`) según tu rol (`hbQuien`). Se escribe
  (`hbLee`: jugadores del plantel y del mercado, puesto, "de 74", "menos de 8 palos", joven, otro, más barato) o se toca un botón.
  Reemplaza a `openDtTalk`, `dtAskList`, `presMsg`, `weeklyDtVoice`, etc.: ya no existen.
- **Pedirle algo al técnico** (`hbPedido` / `hbPide`): lo acepta, o lo discute y podés contestarle con razones (sirven si son
  verdad), ceder u ordenárselo (`dtRel` −11, autoridad +4). La respuesta sale de un hash: repreguntar no la cambia. Lo acordado
  queda en `_dtPlan()` y en `G.acu` (un refuerzo prometido, puntos en 5 partidos) y `acuTick` lo cobra.
- **La cancha es del técnico.** Con técnico de la IA (`soloDT()`), entrenar, reconvertir, la filial, la recuperación y lo que
  entrena cada pibe abren la charla (`MODO_SOLO_DT` + `soloDtInstalar`, como `MODO_SOLO_PRES`) y `dtTrabaja()` lo hace solo cada
  semana. Entrenamiento es una página para mirar (`trnMira`). ⚠️ `doTrain` es el botón; el trabajo es `sesionHacer`.
- **Siendo DT, el pedido se contesta en el acto** (`pedArranca`) y se negocia desde el día siguiente (`pedDia`, `o.f`, hasta 4
  rondas): medido, **3-4 días y 7 como mucho**, sale el 50% (77% con un ambicioso) y si no sale dice por qué y a quién iría. Si
  para titular no alcanza busca un recambio. Avisa cuando quedan 9 días de mercado (`pedCierre`). ⚠️ `presPedidosTick` ya no existe.
- **Oficina → Gestión** (`GES`): estadio, campo, socios, seguridad, comunicación, legales y barrio, de 0 a 98 con presupuesto
  ajustado / normal / fuerte. ⚠️ **En 60 el efecto es exactamente cero y no cuesta nada** (`gesE`): el balance de siempre no se
  movió. 21 asuntos (`ASU`), unos 8 por temporada; el que no contestás en 3 semanas se decide solo.
- **La Comisión tiene nombres** (`cdGente`, derivados): a cada uno le importa un área, y juntarte con uno lo acerca. Cinco
  propuestas más en las sesiones.
- **Sponsors por charla** (`spnAbrir`, `spnPropone`, `spnArg`): firma, semanal, plazo, premio por objetivo y lo que pone el club
  (`SPN_COMP`). Negociar rinde +13 a +25%. `spnBuscar` manda a buscar para un lugar libre; con la relación (`s.rel`) abajo de 30 no
  renuevan.
- "La gente está eufórica" llegaba 25 veces por temporada: se avisa cuando el humor cambia (`G._vidaHum`).

⚠️ Lo que necesita `CD_PROPS` va en el segundo `<script>`: por eso `modoInstalar()` se llama dos veces (es idempotente).

`tests/fase160.js`, **29 checks** (~5 s).

## Fase 161: las pantallas que informan (bandeja, portada, estadísticas, Presidencia y noticias)

*"publicala y seguí mejorando cosas"*. Se miró pantalla por pantalla con una temporada empezada.

- **La bandeja separa lo que espera respuesta** (`phPend(m)`, **derivado**: mira si el asunto, la oferta o la pregunta siguen
  abiertos) del resto, por semana y por quien lo manda; lo de hace más de 3 semanas queda aparte. El numerito cuenta sólo lo
  pendiente. Los asuntos de Gestión, las marcas y la sesión de la Comisión se contestan **desde el mensaje** (`phAct`).
  ⚠️ Si agregás un mensaje que pide algo, mandalo con `data` (`gotoTab`, `reqId`…) y sumá su caso a `phPend`.
- **Portada**: «Cómo venimos» (`rVenimos`): los últimos cinco, los próximos cuatro y el objetivo.
- **Estadísticas** en tres solapas (`_stT`): el plantel (planilla que se ordena), los partidos (competencias, local y
  visitante, rachas, goleadas) y la historia. `p._st={s,a,r,v}` lleva amarillas, rojas y vallas de la temporada.
- **Presidencia** eran veinte cuadros en fila: cuatro secciones (`PRES_G`, `presIr('cargo'|'comi'|'plata'|'club')`). Para
  mandar a alguien a una, `presIr`, no `irTab('pres')`. Siendo DT la Comisión no aparece.
- **Noticias** es una tapa (`rNewsTab`, `_nwT`): lo último de tu club grande, y en dos columnas lo tuyo y lo ajeno.
- Errores viejos que aparecieron: «Lo que dijo la dirigencia» mostraba los mensajes **más viejos** (⚠️ `G.log` va del más
  nuevo al más viejo); los filtros de Noticias miraban sólo las primeras 25 y apagaban las solapas de otras páginas; el
  clásico salía dos veces en el diario; la tarjeta de socios decía 15% por título (es 4% desde la Fase 83).

`tests/fase161.js`, **26 checks** (~10 s).

## Fase 162: se mueven como personas (capturas de movimiento de verdad)

El presidente mandó un video de un juego de consola: *"que el juego se vea con esta naturalidad, esa soltura, esos
movimientos; no tiene que ser igual"*. Comparado cuadro por cuadro, lo que faltaba no era un número: los pasos salían de una
fórmula. **El motor no se tocó** (arnés contra la 161: `0↑ 0↓` en las 11). Todo cuelga de `FM162` (`on:false`, la zancada vieja).

- **`mov3d.js`**: 252 s de gente corriendo, arrancando, frenando, doblando, de costado, marcando y pateando una pelota,
  pasados a nuestro esqueleto. Cada jugador busca ~7 veces por segundo (`_m162Busca`) el cuadro que mejor sigue su velocidad,
  a dónde va y dónde tiene los pies, y se pasa a ése con inercia (`_m162Salta`), sin mezclar poses. Los pies se clavan con
  cinemática inversa (`S.pies`) y el largo y el rumbo del paso se ajustan a lo que avanza de verdad.
- Medido, cuánto se corre el pie apoyado: caminando **68% → 4%** de lo que avanza, corriendo 15% → 6%. Cuesta 0,5 ms por cuadro.
- **La pelota sale cuando el pie le pega** (`e3dPelota162`): el motor patea en un tick y la pierna necesita armarse, así que se
  dibuja `hold`=7 ticks más tarde (3 si pateás vos) y en un tercio de segundo alcanza a la del motor. Conduciendo se adelanta
  hasta 1,6 m y la vuelve a alcanzar.
- **Cámara de juego** (`dls` acostado, `fm162Cam`): de lejos y con zoom, como una transmisión. Está adentro de la platea: el plano
  cercano (`fm162Near`) corta lo que hay antes de la línea de cal.
- Los gestos de cuerpo entero (`SOLO162`: estirada, lateral, chilena…) siguen con su pose; un regate o un cabezazo va encima del
  movimiento. El arquero con la pelota cerca espera en guardia. Las jugadas clave usan lo mismo.
- ⚠️ **La «D» del esqueleto es la IZQUIERDA de la persona** (+x mirando a +z): los diestros pateaban con la zurda desde la
  Fase 140. `J.A.zurdo` quedó dado vuelta en `e3dFab140` por eso.
- ⚠️ **El dibujo va con el reloj** (`performance.now`): un test que llama a `sync()` sin que pase el tiempo no ve moverse a nadie.
- ⚠️ Para mirar movimiento hacen falta tiras de cuadros con reloj falso (30 por segundo); una foto suelta no dice nada.

`tests/fase162.js`, **16 checks** (~25 s). 🛑 Sin medir en un celular de verdad.

## Fase 163: la pelota pesa y el arquero se tira (y el presidente que se desdecía)

*"Hay que naturalizar los movimientos de la pelota, piques, efecto, y cómo se tira el arquero, cómo agarra la pelota"*. **Es
dibujo** (`FM163`, `on:false` lo apaga): con la fase apagada el partido es el mismo, paso por paso, salvo que el arquero que voló
tarda más en sacar (`manosVuelo` 84 ticks: primero se levanta).

- **`b._d3` es la pelota que se ve** (`fm163Bola`, una vez por tick; la lee `fm163Pos`): tiene su gravedad, pica con lo que traía
  (4,4 m → 1,2 → 0,3; en el barro casi nada), salta un poco si la pegan fuerte, cae cuando la controlan arriba, dobla en el
  aire según con qué pie le dieron y gira. ⚠️ Termina siempre donde dice el motor.
- **El arquero** (`fm163Gk` anota qué hizo, `_plan163` / `_pose163` lo actúan): se carga, vuela, llega con las manos a la pelota
  (17 cm), cae de costado, se la guarda contra el pecho y se levanta. Al cuerpo la agarra parado. En las jugadas clave, igual.
- La pelota salía "pegada" al botín y pegaba un latigazo de 2 metros en un cuadro (Fase 162): ahora se despega de a poco.
- La repetición graba 15 datos por jugador (`_RP_POR`).
- ⚠️ `fase162` mide la pelota con la comba en 0: dibujarla corrida es a propósito.
- **«Lo de X no va. Si quiere, voy por Y» → «Vaya por Y» → «Lo de Y no va, voy por X»**, en círculo: `presEvaluaFichaje`
  tiraba un dado nuevo en cada pregunta. Ahora la respuesta es fija por jugador y tramo de la temporada (`presTramo`), sólo propone
  a uno que ya aprobó, a nadie dos veces, y se le puede **insistir** (~30% de las veces afloja; si no, `presRel` −2).

`tests/fase163.js`, **12 checks** (~20 s).

## Fase 164: lo que salió de los videos (regates, festejos, repetición) y los tiros libres que no pasaban

El presidente mandó 19 videos de referencia: *"mejorar la jugabilidad, las cinemáticas, los movimientos, todo"*. Todo cuelga de
`FM164` (`on:false` da **los mismos partidos** que la versión anterior, hash por hash).

- 🛑 **Todos los tiros libres directos morían en la barrera** (40 de 40, desde la Fase 142): con la pelota a 2,5 m de altura los
  defensores se la sacaban "con el pie", porque el motor miraba `b.air`, que en un remate es 0. `fm164Alta(b)`: un remate a más de
  0,9 m no lo tiene nadie (el cuerpo lo sigue tapando, `fmBodyBall`). Valía para todo remate alto. Ahora, tirando vos desde 20-24 m:
  ~20% de goles y un tercio en la barrera (medido de nuevo en la 185, con las medias de la 184: 3-10% según el club, 120 tiros; en la realidad, 6-9%); de muy cerca (15 m) la barrera tapa casi todo. ⚠️ Mirando casi no hay directos (0,01 por partido).
- **La guía** (`fm164Guia`): en tu tiro libre y tu penal se ve por dónde va, con la comba y la altura según lo que cargás; el aro es
  el error del que patea, y se pone rojo si se va por arriba. Es la misma cuenta del remate: la pelota va por ahí.
- **Regates**: elástica, sombrero y lambreta (`RG142`), los dos últimos con lugar atrás del rival (`fm164Lugar`); el que la tira la
  va a buscar **rodeándolo** (derecho chocaba contra él). Jugando: doble toque (o E) adelante. A uno de cada cuatro engañados lo
  sientan (`fm164Sienta`; no con un amague ni un freno).
- **Festejos** (`FEST164`): nueve; cada jugador hace siempre el suyo (sale del nombre). El festejo dura más (`festT`).
- **Repetición**: de costado, después desde atrás de la red o el palo y, si hubo un regate, primero de cerca (`fm164Tomas`).
- **Primer plano** del que la erró y cartel con el nombre ("Gol, 2 en el partido" · "La erró, desde 18 m").
- Balance, 72 partidos por lado: goles 1,62 → 1,54 (26 suben, 26 bajan), remates 8,1 → 8,4, pases 76 → 78.

`tests/fase164.js`, **24 checks** (~30 s). 🛑 Sin medir en un celular de verdad.

## Fase 165: se entiende qué cobró el árbitro, los técnicos dan órdenes y el arquero ataja de más maneras

Todo cuelga de `FM165` (`dt`, `ataj`). Con `dt:false` el partido es el de la 164, hash por hash.

- **El panel de la decisión** (`#fm-dec`): qué se cobró, a favor de quién, quién a quién, por qué, y qué viene ahora; en el fuera de
  juego, la foto con la línea y por cuánto. Mientras está, los carteles grandes que no son urgentes van al relato.
- **Los técnicos usan las órdenes de la Fase 141** (los dos equipos): `fm165DT` arma `f.ord` / `f.ordO` desde `dtPlan(dt)` = su
  idea (umbrales del perfil) + `ARQ_ORD` (lo de cada arquetipo) + `DT_ORD` (lo de cada nombre), y las cambia según el partido. El bueno
  (táctica 72+) no pide lo que su once no puede (`dtAjusta`) y marca a tu figura. Se lee en la ficha del técnico, en el informe del
  rival y en la Pizarra. ⚠️ **`f.ord` ya no es `null` con un técnico de la IA**; si agregás una orden, pasala por `ordT(f,team)`.
- **Cinco atajadas más** (`fm165Ataj`): con el pie, abierto como una estrella, por arriba del travesaño, con los puños y tapando
  en el piso. Es dibujo y relato: qué ataja lo decide el motor de siempre.
- 48 partidos por lado con las órdenes puestas: goles 1,52 → 1,90, remates 8,8 → 9,2, pases 78 → 66 (centros y pelotazos de
  los que juegan así), pases que llegan 86 → 81% (real 82-87).

`tests/fase165.js`, **29 checks**.

## Fase 166: el equipo se arma arrastrando

Táctica es un tablero (`#board166`): la cancha y, al lado (abajo en el celular), el plantel.

- Arrastrás uno sobre otro y **se cambian**; del plantel a la cancha, **entra**; al pasto, **se le mueve el puesto** (`puesto166`
  lee la zona y el dibujo pasa a ser tuyo); al plantel, **sale**. Mientras lo llevás, cada puesto dice cuánto rendiría ahí
  (`rinde166`). Tocar sin arrastrar sigue abriendo la ficha.
- **↶ Deshacer** (25 pasos, `_b166`, fuera de `G`), **Mejor once** y **Mis equipos** (`G.equipos166`, datos planos, hasta 8, cada uno con su
  dibujo; el que ya no puede jugar se reemplaza solo). Arriba, cuánto suma lo que armaste y cuánto cambió, contra el próximo rival.
- Todo pasa por `noPuede166` (lesionado, suspendido, filial, selección) y el cupo. Con técnico contratado se mira y no se toca.
- ⚠️ El arrastre es con `pointer events`: en el celular la tira del plantel se desliza de costado y se arrastra para arriba.

`tests/fase166.js`, **25 checks**.

## Fase 167: Competencias, premios y la entrega de la copa

- **Las copas tienen cuadro entero** (`G.llaves`, `ll7*`): 32 clubes en la nacional, las llaves de la continental y los playoffs de la liga,
  con todos los cruces jugados. Tu rival sale de ahí (`ll7Rivales`), no de un sorteo aparte. ~20 KB por temporada.
- La pestaña **Calendario pasó a ser Competencias** (`rCal`, estado de pantalla `_c7`, se abre una vista con `c7Ir('liga'|'nac'|'cal'|'prem'|'palma'|'otras')`):
  tabla con la forma de los últimos cinco, zonas de copa y descenso, y **chances de campeón** (`chances7`: 240 finales de temporada
  simulados con azar propio). Ganadores de todo en `G.campeones`.
- **Premios**: jugador, juvenil y técnico del mes (cada 4 fechas, `premMes7`) y los del año con el once ideal (`premAnio7`, `gala7`). Quedan
  en `p.prem` y en la ficha.
- **Salir campeón** (`campeon7`, `ceremonia7`): se avisa cuando ya es matemático y se entrega la copa en 3D (podio, papelitos, vuelta con
  el capitán). La apaga `dt_cine` (con `navigator.webdriver` va apagada salvo `'1'`).
- ⚠️ Los amistosos no pasan por `fase167Partido`: por eso `ll7Asegura` también corre desde `updateUI`.

`tests/fase167.js`, **23 checks**.

## Fase 168: los conflictos siguen

Los dilemas empezaban y terminaban en la misma ventana. `H168` son **catorce historias por capítulos**: lo que elegís decide qué pasa semanas
después (y a veces nada). Hinchada (pelea en la tribuna → la barra en el entrenamiento → la sanción; el banderazo, donde hay que cumplir lo
prometido), plantel (la pelea, el pibe y los penales, las apuestas, el que filtra, el que extraña, la lesión escondida) y plata (la deuda con
otro club → la FIFA, impuestos, el inversor, la obra parada). Siendo DT, además: el presidente que pide un titular y el vestuario que discute la idea.

- En la partida va sólo `G.his` (`on` lo que falta pasar, `u` cuándo salió cada una, `pe` los que no se hablan, `inh` la inhibición, `h` la
  memoria). Cada capítulo entra como dilema con `did:'_his'`: usa las puertas de siempre y se rearma al recargar (`hisFx`).
- **Dejan algo puesto**: `inhibido()` cierra el mercado, `gesEst().vacio` deja sin taquilla, los peleados bajan la química si juegan juntos, la
  deuda en cuotas va a `G.loans`. Se ve en Plantel y en Gestión (`hisHTML`).
- 4-5 historias por temporada y ~1 capítulo más; la misma no vuelve antes de 46 semanas. El pool viejo bajó de 8,5% a 6% por semana.
- Si agregás una: `rol` ('club' la decide el presidente, 'plantel' también vos siendo DT, 'dt' sólo siendo DT), siempre **una salida que no cueste
  plata** (el 5º dato de una opción es lo que cuesta: sin caja, se apaga) y capítulos que existan. El test recorre todas las salidas.
- ⚠️ **Una indisciplina sin contestar en el celular dejaba al club sin dilemas para siempre** (`weeklyDilema` miraba `_dilemaAbierto`). Ahora mira si
  hay uno que frene de verdad.
- Presidente de la liga: pelea de hinchadas en la ruta, amenaza de huelga y dos presidentes que se insultan (`LP_EV`).

`tests/fase168.js`, **18 checks**.

## Fase 169: siete arquitecturas de estadio

`e3dEstadio` acepta `nombre` y `lg`, y `plano9(o)` decide la forma: `barrio`, `cuatro` (cuatro tribunas separadas), `olla` (la Bombonera), `anillo`, `caja`,
`torres` (San Siro) y `arcos`. `CANCHA9` tiene los clubes conocidos; el resto sale de la capacidad. `cancha9(local)` da la cancha **del local de verdad** (color,
capacidad y techo): antes se jugaba siempre en la propia. Sombra de las tribunas y zonas gastadas en una textura aparte (`uPiso9`: el sombreador del pasto ignora el
mapa), banderas, trapos, alambrado y la ciudad alrededor. Todo cuelga de `FM169`; es dibujo, 0 `Math.random`. Boca pasa de 110 a 88 ms por cuadro; Bayern, de 92 a 105.

⚠️ **Con las tribunas pegadas a la cancha, las cámaras de afuera quedaban adentro de los palcos** (Boca de local no se veía). `fm169Near` corta lo que hay antes de la línea
de cal y `fm169X`/`fm169Z` no dejan pasar del cartel a las que corren con la jugada. El test tira rayos desde cada cámara en los siete tipos.

`tests/fase169.js`, **12 checks**.

## Fase 170: el menú, la portada y la previa

El presidente pasó un video de referencia: *"te pasé ideas para el nuevo menú, lo quiero diferente, más profesional"*. No se copió: foto de nuestro estadio de fondo,
letra grande y un jugador nuestro de cuerpo entero.

- **Inicio en tres vistas** (`ini170('inicio'|'carrera'|'club')`, `data-v` de `#teamSelect`): el menú; carrera nueva (rol, dificultad y país → liga → club) y **la
  presentación del club** (`club170(id)`: líneas, estadio, caja, técnico, figura, flechas para pasar de club). Recién «Dirigir a…» llama a `selectTeam`. Sin partida, el
  menú muestra un club distinto por día (`hoy170`). La figura de la partida va en la ficha del guardado (`saveMetaDe`: `rol`, `fig`).
  ⚠️ Un test que toque `#tsLigaBtn`, los roles o los países tiene que abrir antes `ini170('carrera')`.
- **Cuerpo entero**: `cara144(p,px,'f')` (`'a'` = con la alternativa) → `caraEntera`: el mismo cuerpo de la cancha, con las manos en la cintura, cruzado de brazos o suelto.
- **La foto de cada partido** (`foto170`): la cancha del local a la hora del partido, sacada cuando la compu está libre. Queda en memoria, nunca en `G`; sin 3D o si tarda más
  de 2,6 s va la del menú.
- **La previa** (`showPreMatch`, reescrita): los dos onces con energía y momento, líneas, chances (salen de `xgDeS`, la cuenta del partido; antes era otra fórmula) y desde ahí se
  juega, se dirige, se mira o se simula. **Camiseta titular o alternativa** (`kitPoner170`): vale sólo en la cancha y sólo en ese partido.
- ⚠️ **Antes de inventar una clase CSS, buscala**: `.pr-g` ya era de Presidencia y la rompió en el celular (lo encontró `fase161`).

- 🛑 **Nada de `vh`/`vw` pelados en el CSS**: con «Versión para computadoras» (Fase 99, así juega el presidente) miden 2,4 pantallas. El menú salió con dos
  pantallas y media de aire. Siempre `calc(N*var(--vh,1vh))`; el test recorre todos los estilos y mide el menú así. Las capturas propias hay que sacarlas también con
  página de 980 y pantalla de 412 (v171).

`tests/fase170.js`, **32 checks**.

## Fase 171 (v174): cada uno en su lugar, y corren mucho menos

Corríamos el triple que en un partido de verdad y la pelota avanzaba casi igual: cada uno perseguía un lugar que saltaba con cada pase, también a
40 metros de la jugada. `BL171` sale de los dos partidos de Metrica: a cuántos metros de su arco está cada uno, de atrás para adelante, según dónde está la
pelota, con ella y sin ella. `fm171Lugar` reemplaza a `fm154Lugar`; `fm171Ir` va a la velocidad que pide lo que le falta (a 5 m, al trote).
Todo cuelga de `FM171` (`on:false` da la versión anterior, hash por hash).

| 48 partidos por lado, tres grupos de semillas | antes | ahora | real |
|---|---|---|---|
| corren (más de 4 m/s) | 40% | **27%** | 13% |
| caminan | 25% | **29%** | 42% |
| compañeros en el área, pelota a 16 m | 1,69 | **1,86** | 2,8-3 |
| a 27 m | 1,15 | 1,22 | 1,8 |
| pases que llegan | 81% | 82% | 82-87 |
| goles · remates | 1,79 · 9,0 | 1,65 · 9,0 | |

- Al cambiar de dueño la pelota, el equipo va pasando de un dibujo al otro (`fm171Pos`); los de arriba tardan más en bajar. Abierto en campo rival se va por la raya, y el centro sale cuando hay tres en el área.
- ⚠️ **Jugando vos, el rival casi no llegaba** (0,78 → 0,34 goles): esperaba a los suyos con una persona encima y la perdía. Contra una persona espera menos (`rivEsp` 11 m; medido 1 · 5 · 8 · 11 → 0,34 · 0,32 · 0,54 · 0,66). Subirle el remate o bajar al arquero no movía nada: no llegaba a patear. 64 partidos: 0,99 a 0,49 contra 1,41 a 0,81.
- ⚠️ Hacer caminar a TODOS (`T`, `minV`) baja la llegada al área de 2,0 a 1,0-1,6. Caminan sólo los que están a más de `lejos` = 26 m de la jugada y no tienen que llegar: los de atrás atacando y los de arriba defendiendo (`p._le171`). Con 18 m caminan 34%, pero en 32 partidos hubo menos goles.
- Dos órdenes de la 141 habían dejado de notarse y se reforzaron: la marca hombre a hombre no usa el paso lento (`pega`), y al que le pedís que patee lo buscan y remata más (`ordSi`, `ordNo`, `ordBusca`: 2,6 contra 1,6 remates en 40 partidos).
- **La orden de la contra también se había perdido** (3,1 contra 3,0 m ganados): el paso nuevo no la miraba. Con `conOrd`, «buscarla» hace picar a todos los de arriba y el que la lleva no espera; con «nunca» nadie se apura y espera siempre. Medido, 30 partidos: 4,2-6,6 m contra −1,7-0,5 (27 de 30). ⚠️ Si agregás una orden que mueva gente, tiene que llegar a `fm171Va` / `fm171Vuelve`: lo que diga `acc` ahí no se usa.
- `empuja` (más gente todavía arriba) empeora: llegan menos.

`tests/fase171.js`, **12 checks** (~3 minutos).

## Fase 172: siendo DT, un presidente que trabaja, te banca y te entiende

El presidente: *"me gustaría que la charla con el presidente o DT sea más fluida; te destituyen muy rápido, ni había jugado 5 partidos; y en el modo DT
el presidente no vende ni hace cosas de la administración del club"*. (La 171 es la del partido, salió después: v174.)

- **Te echaban por hablar**: cada pedido de más, cada queja y hasta que ÉL vendiera a un titular restaban, sin piso, y en 12 era el final sin aviso. `presRel(d,motivo,cancha)`:
  lo que no es la cancha resta 4 por mes como mucho y nunca baja de 30; los primeros 8 partidos, perder pesa la mitad y no te echa nadie; después, con 22 o menos,
  **ultimátum** (`P.ult`, tantos puntos en 4 partidos). Perdiendo siempre llega en la fecha ~22. Si vende a uno que pediste no vender, **suma** (te debe una). `presPerdona` devuelve la partida al que quedó afuera con la regla vieja.
- **El presidente trabaja todos los días** (`presDia`, desde `negotiationsTick`; antes sólo en el bloque semanal, que en pretemporada no corre): contesta ofertas al otro día, regatea, **por un titular te
  pregunta** y espera tres; pone en venta lo que sobra (`sobran`), cede pibes, sale a buscar si falta alguien, obras, áreas y asuntos (`gesSemana` ahora corre también en modo DT), sponsors, entradas, campaña, cuerpo técnico, banco. Todo queda en `P.hizo` y se ve en Gestión, Presidencia y la charla; una vez por mes lo cuenta. En las ofertas ya no hay Aceptar / Rechazar: opinás.
- Los días que faltaban antes de un amistoso simulado también pasan (`_amisCerrar`).
- Nadie ofrece 400M: arriba de `OFERTAZA_TOPE` la oferta no solicitada crece un quinto.
- **La charla** (`HB172`, `hbTexto`, los dos roles): de 24 frases normales no entendía 16, "el domingo" era Mario Domingo, "jaja" era Jajá y **"no me vendas a Paredes" lo ponía en venta**. Parte el mensaje en ideas, tiene ~50 temas por rol con datos, sigue el hilo («¿quién sería?», «me sirve», «¿cuánto pide?»), no repite con las mismas palabras y, si no entiende, pregunta. Un tema nuevo va en `HB172.pres` / `HB172.dt` (`[clave, expresión, función]`), y una frase de prueba en `tests/fase172.js`.
- ⚠️ **Las frases con las que se arma siempre dan bien**: con 40 nuevas fallaba 3 de cada 10 (y «¿por qué vendiste a X?» lo ponía en venta). Se midió con cuatro tandas escritas sin mirar las reglas; la última, 34 de 40 de primera. Si ningún tema la agarra, `hbAdivina` mira de qué son las palabras (`HB_VOC`) y contesta «Si es por…»: **sólo contesta, nunca vende ni pide nada**. Y si no, `hbPerdido` cuenta algo cierto y pregunta.
- ⚠️ Una función nueva con el nombre de una vieja la pisa sin avisar: `presOpina` rompió «¿Cómo ve mi trabajo?». El test revisa que no haya dos iguales.
- ⚠️ La caja de texto **no se vuelve a crear** en cada mensaje: en el celular se cerraba el teclado. `hbPinta` / `hbCel` cambian sólo el hilo y los botones.
- `hbPos` muestra "lateral izquierdo" donde el texto guardado dice "un DFI".

`tests/fase172.js`, **35 checks**.

## Fase 173: las cuentas cierran

El presidente, con una captura del Inter 2000 en −19,3M: *"¿es normal que en todos los equipos siempre tenga pérdidas?"*. No. Eran cuatro cosas:

- **El «Neto» del mes sólo contaba lo que se cobra ese día** (sueldos, gastos, TV, cuotas): entradas, sponsors y premios entran partido a partido y no figuraban. Ahora `finMesCierre()` resta la foto anterior de `G.fin` (`G._finCorte`) y `finMesTxt` cuenta todo; pases, obras y créditos van aparte. El test verifica que dé lo que se movió la caja.
- **La prima de club grande** (`granClubPrima`) era 2,6 veces la masa salarial, escondida adentro de "salarios": saliendo campeón de todo, el Madrid cerraba en +11M y el Inter en −10. `GRAN_K` 3,0 → 2,2, por el tamaño del club (`granClubTam`: 250.000 socios es un grande; el Brighton tiene rep 89 y 30.000 lugares) y por la época (`granEpoca` = 1/√inflación). Se muestra aparte.
- **La tele pagaba igual en Inglaterra que en Paraguay**: `TV_LIGA` (Premier ×1,9, España 1,5, Italia y Alemania 1,4, Francia 1,25; el resto, lo de siempre).
- **Se arrancaba sin un solo sponsor**: `sponsorsHeredados()` deja firmados el pecho y la ropa, al 85% y por 18-24 semanas. Un club fundado no hereda nada.

Medido con una temporada entera (la caja al empezar y al terminar): Madrid sin comprar 387 → 455 ganando casi todo; gastando el 75% en refuerzos, 387 → 120 sin bajar de 80; Inter 2000 gastando, 67 → 32-56 (antes tocaba −28); Boca 28 → 62; un paraguayo 5 → 8-11. Último en la tabla se pierde plata, como corresponde.

`tests/fase173.js`, **12 checks**.

## Fase 174: los precontratos se pueden firmar

El presidente, con el Inter 2000 en la semana 29 y 16M de caja: *"no me deja firmar los precontratos"*. Llega la temporada que viene, pero se
miraban los sueldos, el cupo, el plantel y la caja de HOY, y recién al apretar «Firmar» (después de negociar) decía que no.

- `preCuenta(p)` cuenta a los que van a estar (contrato más allá de esta temporada + los ya firmados) y `preTraba(p,w)` dice si entra. El cupo sólo se avisa.
- Si algo impide firmar, **se lee antes de tocar el botón y con cómo se arregla** (`chTraba`: pedirle más a la Comisión, volver a hablar el sueldo). Vale para todas las charlas.
- En el celular la fila del mercado muestra el botón **Precontrato** (antes "3m · €13.5M", que era lo que cuesta la ficha). Si ya había una charla con el club, pasa a precontrato.
- En las últimas fechas quedaban 0 meses y `puedePrecontrato` daba falso. Siendo DT, el presidente también los hace (`presPre`, `o.pre`).

`tests/fase174.js`, **17 checks**.

## Fase 175 (v175): el pase al hueco, la pared y el que se va solo

El presidente: *"no existen los pases al espacio, desmarques, paredes, tampoco toques rápidos, y a veces uno está corriendo solo al arco, se para y la pasa
atrás"*. Tenía razón en todo, medido con `tools/pases-real.js` (nuevo: la misma cuenta para el juego y para los dos partidos de Metrica):

| 32 partidos antes, 64 ahora | antes | ahora | real |
|---|---|---|---|
| de los que van adelante, se la ponen 4 m o más adelante | 4% | **15%** | 16-20% |
| a la espalda de la línea, le llega | 23% | **50%** | 59-63% |
| paredes por minuto | 0,30 | 0,5 | 0,2 |
| de primera | 36% | 38% | 27% |
| con campo libre, m/s hacia el arco | 2,7 | **4,5** | 3,2 |
| con campo libre, la pasa atrás | 8-11% | **3%** | 9% |
| goles · remates | 1,7 · 8,9 | 2,4 · 11,6 | |

- **Los desmarques ya estaban** (24 por minuto): el que la llevaba elegía al compañero por dónde ESTÁ. `fm175Hueco` busca un punto adelante del que pica al que él llega antes que
  cualquier rival (tiempo de la pelota contra tiempo de cada uno), rasante o picada; `fm175Toca` se la pone.
- **El que se iba solo se frenaba por la espera de la Fase 155**: esperaba a los suyos sin nadie delante. En la escena del test, antes avanzaba 3,6 m y la pasaba atrás 15 de 30; ahora
  15,6 m y ninguna. `fm175Libre`.
- **Pared** (`f._par175`): el que la toca con un rival encima sigue (`fm175Corre`). Jugando vos también, y el próximo pase va para él, adelante (`fm175Vuelta`).
- ⚠️ Más llegadas claras = más goles: el arquero se recalibró (`gk`, `gkHum`) y jugando vos el rival la busca un tercio de las veces (`hum`). Bot, 64 partidos: 1,3 a 1,1.
- ⚠️ Con `pr` 0,30 y `min` 24 salían de primera el 47% y 3,3 goles: subirlo no lo hace más parecido.
- `FM175.on=false` da el motor de la 171, partido por partido. El precio: menos juego por las bandas (46% → 40%; real 48-52).

`tests/fase175.js`, **14 checks** (`--escenas`, sólo las situaciones armadas: 5 s).
- **Cuánto se nota el PAS** (v176): el que pasa mal le erra más al hueco (`pasK`; con 75 todo igual). En 24 partidos, con todo el equipo en 50 contra 95 llegan
  4,6 contra 8,6 pases al hueco. ⚠️ El porcentaje de pases que llegan ya no lo mide solo (78 contra 82): el bueno intenta más difíciles.

## Fase 176 (v176): la liga online

El presidente: *"que se pueda jugar una liga online, que haya salas públicas o privadas, y que se juegue un partido al día; después pueden fichar, vender, siempre y cuando negocies
con el otro; a partir de 5 jugadores, y los que no completan los juega la máquina; para tener los equipos más poderosos tenés que ganar una liga, y vas desbloqueando por packs"*.

- **El servidor manda y el celular muestra.** `/api/liga` (función de Netlify, mismo sitio: no hay nada que configurar). Un pedido = `{op, id, clave, liga, …}`; contesta la liga
  entera como la puede ver ESE usuario (`vista`): los sobres ajenos no viajan. Todo cambio pasa por `cambia()`, que vuelve a leer si otro escribió en el medio.
- **No hay reloj corriendo**: al primer pedido después de la hora, `avanzar` juega las fechas que falten. El azar se tira ahí, no antes. El mercado cierra 30 minutos antes.
- **Cuenta** = nombre + clave al azar en `localStorage['dt_online']`. Sin mail ni contraseña; «Mi cuenta» da el código para seguir en otro dispositivo. No hay chat entre desconocidos.
- **Parejo**: los 40 clubes del principio están llevados a la misma media (78). Los 24 grandes van en 8 packs de tres; la persona que sale campeona elige uno. Se usan sólo en
  las ligas «También los desbloqueados», donde a los más flojos se los compensa con plata. En las públicas no se acepta un pase muy desparejo (`K.JUSTO`): si no, un amigo te regala el equipo.
- **Mercado**: de persona a persona con oferta y contraoferta (plata y hasta 3 jugadores); la máquina contesta en el acto; los libres, con sobre cerrado; al exterior, a mitad de precio.
- El partido es simulado por el servidor con el equipo que dejaste y se mira minuto a minuto (`drRelato`). No es el 11v11 entre dos.
- `loAbrir()` en el html sólo baja `liga-online.js`; el link `#liga=ABC123` lleva a la sala. No toca `G`.
- ⚠️ **Sin poder abrir el sitio publicado desde acá**: abrir `/api/liga` en el navegador contesta la versión, y `{op:'ping',probar:1}` prueba el guardado. Todo lo demás se probó con el servidor de verdad y el guardado en memoria.

`tests/fase176.js` (dos navegadores a la vez), **37 checks**; `tests/fase176-servidor.mjs`, **41**.

## Fase 177 (v177): qué liga se juega online

El presidente: *"quiero que haya esas ligas históricas que armamos"* y después *"que no sea una liga mezclando, sino que sea la liga argentina, la liga española, y así; lo de los 10
mejores Bocas contra 10 Rivers o una personalizada es aparte"*. Al crear una sala se elige:

- **La liga de un país** (la primera opción): sólo sus clubes, de hoy (44 categorías) o de cualquier temporada desde el 2000. Viene completa, hasta 30 equipos.
- **Históricas**: las 15 de `EVENTOS`, con los mismos equipos que arma el juego (el test los compara). **Personalizada**: año, liga y club, de 6 a 20; trae la que armaste en el juego
  (`dt_evento_db`). **Mezcla**: lo de la Fase 176.
- **Los equipos los pone el servidor**: el celular manda sólo cuáles (`pais`, `ev` o `sel`). La sala los lleva (`L.cl`, y `L.lib` para los libres) hasta que empieza.
  Los de un año salen de `online/anios/AÑO.json`, que la función le pide a su mismo sitio.
- **Parejos**: a cada equipo se le corre la media hasta el promedio de ESA liga (así Zidane sigue siendo un 91). `p.b` corre la misma cantidad en los precios: si no, un crack valía
  más que toda la plata del juego. En una sala privada pueden ir con su nivel de verdad, y se compensa con plata.
- **Los grandes de HOY siguen pidiendo su pack**, también en la liga de su país (los maneja la máquina). Un Real Madrid 2002 es de cualquiera.
- El año va en el nombre sólo si se mezclan años, y en el escudo si hay varias versiones del mismo club.

`tests/fase177.js`, **44 checks** (~10 s).

## Fase 178 (v178): el online y los minijuegos, con la cara del juego

El presidente: *"podés hacer que el menú del online sea igual al juego, además de los minijuegos que ya tiene"*.

- **El online usa el marco de la partida** (`marco()` en `liga-online.js`): la cabecera `.fhead` con los colores de TU club (`viste` → `tema149`; `loCerrar` devuelve
  los que estaban), los datos, la cuenta regresiva donde va «Continuar», y las mismas cinco secciones con sus páginas (`SL` adentro de una liga, `SH` afuera; abajo en el celular).
  Portada con la tapa del partido (`tapa` reusa `.hero-match.con-cr`, `fondo170` y las caras), plantel en planilla (`.plc`), la cancha de Táctica, tabla con la fecha al lado.
  ⚠️ `S.tab` / `S.v` dicen la página; si agregás una, va en `SL` o `SH`, en `TIT` y en `V` de `vLiga` (o en `pinta`).
- **Minijuegos**: están en el menú online (`mini178`, `miniIr`), se abren encima y al cerrarlos volvés. Entre ellos se pasa con `solapas178`. Salieron de la noche azul:
  Draft, Mundial y duelos usan los colores de la sede, de día y de noche (el partido relatado, `#drVivo`, sigue oscuro). ⚠️ `--rc` / `--qc` se resuelven donde se
  declaran: una ficha con fondo oscuro necesita sus propios tokens (`.dr-disco`).
- **El escudo y la camiseta son del mismo color** (`clubColors` mira `KITS_MUNDO`; `_kitBase` cae en `clubColors`): Valencia tenía el escudo verde.
  Y la cabecera oscurece un poco el color del club si las letras chicas no se leían.
- `yo` del servidor manda `ahora`: la cuenta regresiva usa ese reloj.

**La base del 26/12/2026** (`tools/fusionar-base.js` ahora también lee el `.js` del extractor): **26.254 jugadores**, los mismos 919 clubes. Volvieron los que faltaban por
llamarse igual que otro (João Pedro, Estêvão, Luis Díaz, Sávio, Salah…). ⚠️ El que comparte nombre y país con uno que **sigue en su club** es otro (`enSuClub`): si no, heredaba
su segunda nacionalidad. No trajo préstamos ni estadísticas (falta el Worker nuevo) ni el ascenso argentino (36 clubes de la base anterior). Las cartas del Draft no se regeneraron.

`tests/fase178.js`, **11 checks** (~10 s): contraste, letra, botones y ancho en 34 pantallas × compu y celular × día y noche.

## Fase 179 (v179): los cedidos, los técnicos y las estadísticas de verdad (2000-2025)

El presidente: *"¿tiene lo de los préstamos? no me deja extraer los históricos porque hay muchos con nombres repetidos; quiero traer los DTs, los cedidos y las stats"*.

- **Ya no hace falta extraer los históricos.** Salen de un repo público con los datos de Transfermarkt (`salimt/football-datasets`, hasta septiembre de 2025; 233 MB,
  no están en el repo; `transfer_history` y `player_performances` son Git LFS y se bajan de `media.githubusercontent.com`). `tools/datos-abiertos.js` cruza a cada jugador por nombre + año de
  nacimiento y a cada **club por sus jugadores** (el id de equipo que más se repite en el plantel), nunca por parecido de nombre. Encuentra al 59% (faltan sobre todo retirados: Batistuta, Toni,
  Sneijder); el que falta queda como estaba.
- **Valor real** en 258.000 fichas: `r[20]=3` (o `4` si el traspaso guardado en r[19] era de un pase futuro). `hist-valores.js` no las toca y las usa de ancla: el error de lo que sigue estimado baja
  de 0,43 a 0,40. ⚠️ Antes de 2004 no hay valores: 2000-2002 siguen reconstruidos.
  ⚠️ En las ligas de año calendario el archivo «2019» trae el plantel de **2020** con valores de enero de 2019 (así lo sirve Transfermarkt): se toman todos a julio del año siguiente.
- **`INFL_TABLA` se volvió a medir** con eso: de 2017 en adelante corregía de más.
- **Estadísticas de la temporada anterior** en r[13-15]. ⚠️ Al caro se le pide más (`statsEsp`): el precio ya cuenta que hace goles, y sin eso había 54 jugadores en 91 en 2014 (ahora 21).
  Los minutos de esos datos están mal (pierden los miles) y no se usan.
- **23.400 préstamos** (Tévez en el United del West Ham, Riquelme en el Villarreal del Barcelona, Casemiro en Porto): `datos-hist.js` completa `window.PRESTAMOS`. Se baja al elegir un año viejo.
- **El técnico de cada club** (`dtHistPoner`, al arrancar): es el ÚLTIMO de esa temporada (Everton 2021, Lampard). `DT_EPOCA` manda. El que todavía no había dirigido nunca no aparece (`dtHistPrimero`).
- **La temporada de HOY no sale de ahí**: cedidos y stats los trae el extractor (`tmExtras`). ⚠️ El `.js` de la extracción **nunca escribía la columna del préstamo**: con el `.csv` sí.

**El extractor** (nombres repetidos): sigue a los clubes por **id** (por nombre, el Racing uruguayo le cambiaba la liga al de Avellaneda); un ID de 2ª que contesta los mismos clubes se saltea (antes la
liga entera quedaba con la etiqueta de abajo); dos tocayos en un plantel son dos; y baja **un solo .zip con fecha** en vez de un archivo por año que choca con los de antes. Técnicos por temporada:
`api=tmdts` (🛑 el lector no se pudo probar contra el sitio: mirá `diag`). **No hay que pegar más el Worker**: `/api/tm` es el mismo código en Netlify (va por POST, porque el service worker guarda los GET).
⚠️ Las estadísticas dependen de que Transfermarkt conteste esa página (Fase 152).

`tests/fase179.js`, **22 checks** (~25 s).

## Fase 180 (v180): la pantalla de carga y el recorrido que explica cada pantalla

El presidente, con dos capturas de un juego de arqueros: *"estas pantallas de carga harían que parezca más profesional, y estas explicaciones también"*. Con nuestro estilo, no el de ese juego.

- **La carga** (`window.CG`, en el `<head>`): foto del estadio, un consejo y la barra, que es **la bufanda del club** (la última, `dt_cg`); en un partido, mitad y mitad. El porcentaje es de verdad: suma cada
  archivo que entra y, mientras llega el juego, mira cuánto llegó (`CG.llega(50,92,BYTES)`; el test avisa si `BYTES` queda viejo). No hay esperas agregadas. Se usa al abrir, al empezar o seguir una carrera
  (`cgClub`, `cgSeguir`), al elegir una temporada, en los eventos y al entrar a un partido en 3D (`cgPartido`, `cgPasos`).
- ⚠️ **Los datos (`players-db.js`…) se cargan al principio del `<body>` y no en el `<head>`**: sin `<body>` el navegador no dibuja nada. Primera imagen: 1,8 s → 0,9 s.
- **El partido espera** (`fmLoop` no avanza con `_cg180.on`): antes corría en 2D mientras se armaba el 3D. Los materiales se le piden todos juntos a la placa (`R.compile`) y se cuenta cuántos van.
- **El recorrido** (`REC180`): marca una parte de la pantalla y la explica en dos líneas. Siete pasos al empezar, según tu rol, y el de cada página la primera vez que entrás. Lo visto queda en el navegador (`dt_rec`);
  «Saltear» el primero apaga todos; vuelven desde Oficina → Cómo se juega. Si agregás una página, sumale el suyo: el test los recorre en los tres roles, en compu y celular.
- ⚠️ Con `navigator.webdriver` las dos cosas van apagadas (`dt_carga='1'`, `dt_rec_on='1'` las prenden) y todo queda síncrono.
- Los consejos tienen que ser verdad: si cambia una regla, cambiá el suyo (`NOS`, `CAN`, `MIR`).

`tests/fase180.js`, **25 checks** (~50 s).

⚠️ Con la base de diciembre y las medias nuevas cambian los partidos de prueba: en los tests viejos se movieron umbrales (99, 148, 155, 162, 164, 171, 173), no el motor. `fase176` y `fase178` fallaban a medianoche UTC: ahora fijan la hora del servidor. `fase141` no se corrió.

## Fase 181 (v181): 41 categorías más y los cedidos de hoy

El presidente mandó `players-hist-2026.js`, la primera corrida del extractor nuevo (y el índice: bajó de 1999 a 2026, unas 70 categorías por año). Lo que
faltaba en la base de hoy estaba ahí: **26.254 → 45.411 jugadores, 1.596 clubes, 85 ligas para jugar** (eran 44) y **2.568 cedidos de verdad**.

- **`tools/sumar-paises.js`** reconoce a cada club por sus jugadores (coincidieron todos) y le deja el nombre de la base; la categoría que no estaba entra entera, si vino completa (10 clubes o más).
  Quedaron afuera China (3 clubes), Primera B Metro (4) y USL (1). Correrlo después de `fusionar-base.js`, y detrás los de siempre (`hist-valores`, `trayectorias`, `prestamos`, `dts-anios`, `online-*`).
- ⚠️ **En la temporada en curso no están los países que juegan de enero a diciembre** (Argentina, Brasil, MLS, Chile, Colombia…): la página los tiene en la ANTERIOR. Sus cedidos salen de `players-hist-2025.js` nuevo, que todavía no llegó.
- ⚠️ Cuando la página no dice el contrato, el archivo trae la fecha de LLEGADA: una fecha de este año o anterior no es un vencimiento.
- ⚠️ El dueño del pase viene escrito como en su página («Manchester United U21»): `DUENO` y `FILIAL` lo llevan al club de la base. Y `tools/prestamos.js` busca primero el nombre exacto: al sacarle «SC», Araújo era del Barcelona de Ecuador.
- **En las categorías de abajo TODOS contaban como extranjeros** (`isForeign` leía `LIGA_NAT` sin pasar por el país): no se podía ni armar el once en Japón 2. Ya pasaba en la Championship. Ahora `natsLocales(lg)`.
- **Un club sin técnico conocido recibía a uno famoso por sorteo** (Simeone en el Slavia de Praga). `dtLocal(club,liga)`: uno del país, siempre el mismo para ese club. Los de verdad: el botón «sólo los DTs» del extractor.
- **Vueltas** (`VUELTAS`): con 10 o 12 clubes se jugaban 18 o 22 fechas; ahora tres o cuatro vueltas, como en Escocia, Suiza o Croacia.
- Estadio, camiseta y clásicos de los conocidos (`STADIUMS_DB`, `KITS_MUNDO`, `KIT_DIS`, `CLASICOS_MUNDO`). Son de memoria.
- Medido: abre y simula igual que antes; el guardado pasa de 535 a 913 mil caracteres (entran ~5 millones). Estadísticas: el archivo no las trajo.

- **Buscador de país o club** en el primer paso de la carrera (`tsBusca1`).
- ⚠️ **Con más jugadores, más palabras comunes son apellidos**: «quiero un wing rápido» ofrecía a Lewis Wing. Van a `HB_NO` (se sacaron cruzando los apellidos de la base con las palabras del juego).
- ⚠️ Una prueba que escribe una partida vieja en `localStorage` tiene que comprimirla (`SAVE_LZ+lzwComp(…)`): sin comprimir ya no entra.

`tests/fase181.js`, **17 checks**. `fase141` no se corrió.

## Fase 182 (v182): los jugadores pesan, y cada uno es distinto

El presidente: *"siguen viéndose poco normales los movimientos; mejorar las mecánicas y el motor; y sigo sin ver que los atributos impacten en el partido"*. Las
dos cosas tenían una causa medible.

**Los atributos no se veían porque eran todos iguales.** Salían de la media y el puesto ±4,5: Paredes tenía VEL 85, y dos centrales de 78 eran el mismo jugador.
- `perfil182(p)`: un tipo por puesto (`TIPO182`: el que marca, el que sale jugando, el tanque…) fijo por nombre, altura y edad, y ~180 conocidos a mano (`CONOCIDOS182`). Conserva el promedio: la media no
  cambia. Paredes: PAS 95, VEL 67. Una partida de antes se acomoda **una vez** al cargarla (`G._tp182`). Todo el que crea atributos usa `attrsDe` / `perfilar182`.
- **Se ve**: el duelo sale en pantalla con el número que lo decidió («Quite: X DEF 82 le gana a Y REG 71», se apaga en la ayuda, `dt_duelos`), y al final una tabla de lo que hizo cada uno al lado de su
  atributo. `fm182Sigue` sólo anota: el partido es el mismo con y sin.
- **También en el partido simulado** (`CRU182`): cinco cruces (velocidad arriba contra su defensa, gambeta, medio, aire, definición contra arquero) que mueven los goles esperados hasta 17%. En promedio dan 1,00 en cinco
  ligas; se ven en la previa. ⚠️ `sl` descuenta lo que crece solo con la media: sin eso el club grande perdía por ser grande.

| 24 partidos comunes, el tercio de abajo contra el de arriba | |
|---|---|
| punta (VEL) | 22,6 → 26,5 km/h |
| pases que llegan (PAS) | 80 → 91% |
| gambetas que salen (REG) | 32 → 74% |
| quites que gana (DEF) | 16 → 49% |
| duelos por arriba (altura y FIS) | 38 → 57% |
| goles cada 100 remates, todo el equipo en TIR 55 contra 92 (18 partidos) | 26 → 39 |

**Se veían raros porque no pesaban**: arrancaban y frenaban tres veces más fuerte que una persona y se daban vuelta corriendo 17 veces más seguido.

| | antes | ahora | real |
|---|---|---|---|
| aceleración, p90 (m/s²) | 6 | 3,7 | 2 |
| frenada, p90 | 5,4 | 3,8 | 2,1 |
| de caminar a correr (s) | 0,7 | 1,05 | 1,7 |
| media vuelta corriendo, por minuto | 2,3 | 0,65 | 0,14 |

- `fm182Peso` va **al final de cada paso y para todos**: mira cuánto cambió la velocidad y la limita (arrancar, frenar y girar, según VEL, FIS y REG). Ninguna rama de la IA se tocó. `FM182.on=false` lo apaga.
- ⚠️ Más cerca de lo real no se pudo: 90 minutos van en 4, y con `arr` más bajo no llegan a ninguna pelota.
- Lo que hubo que recalibrar: menos pases por partido (74 → 56) y saques un poco más largos; goles 2,6. El que viene de lejos a sacar un lateral igual la levanta y mira (`fm145LatYa`).
- Contra los partidos reales: 6,8 posesiones por minuto (8,5 antes; real 5,8), el rival al recibir a 5,5 m (real 5,4). Sigue flojo: llegan 1,8 al área (real 2,8-3).
- ⚠️ **Lo que sólo encontró la regresión**: con peso, jugando vos no se llegaba a la pelota alta (15 de 60), el que tiraba un sombrero no la alcanzaba (0 de 12) y costaba recuperarla. El que va a
  saltar o a buscar su sombrero tiene un empujón (`salto`, `sombrero`), leen el vuelo antes (`lee`) y el que cambian de lugar arranca con la velocidad que trae (`_xe182`). Bot jugando, 32 partidos: 1,47 a 0,75 (la 181, 1,50 a 0,59).
- ⚠️ **Dos campos con el mismo nombre en el jugador** (`p._l182` para el límite y para la planilla) dejaron el límite en NaN, apagado y sin aviso. Antes de inventar uno, buscalo.

`tests/fase182.js`, **26 checks** (~1 minuto). 🛑 Sin medir en un celular de verdad.

## Fase 183 (v183): nadie llega tarde, y se elige cuánto dura el partido

El presidente, sobre lo que había quedado flojo en la 182 (aceleraban el doble que una persona, pocos pases, poca gente en el área): *"tratá de arreglar eso entonces"*.

- **La causa**: comparado jugada por jugada con los partidos reales, la pelota avanzaba igual, pero cuando llegaba al área los que atacan venían 4-6 m atrasados y los que defienden también. Cada uno iba a donde le
  tocaba según dónde ESTÁ la pelota. `fm183Ant`: se acomodan para donde va a estar en 1,6 s. Además, con la pelota asentada el equipo juega 6 m más arriba y cerca de su arco 9 más atrás (`alto`, `hunde`).
- ⚠️ **Bajar la aceleración NO rompía el juego, lo mejoraba** (la 182 decía que no llegaban a ninguna pelota): menos pérdidas, posesiones más largas. Los que necesitan más (arquero, el que salta, el que
  recibe, el sombrero, el que manejás, el de la pared) tienen su multiplicador en `fm182Peso`. ⚠️ Si bajás `arr`, subilos: el arquero había quedado lento y sólo se notaba en los goles.
- **Los pases por minuto ya eran los de verdad; faltaban minutos.** 90 minutos van en 5, 7 o 10 de reloj (`DUR183`, `dt_dur`, se elige en la previa; el normal es 7). El cansancio y las lesiones van por partido
  (`fm183K`), y el remate y el arquero se acomodan a cuántos remates hay (`fm183Gol`).

| 32 partidos por lado | 182 | 183 | real |
|---|---|---|---|
| aceleración, p90 (m/s²) | 3,8 | **2,4** | 2 |
| de caminar a correr (s) | 1,1 | **1,64** | 1,7 |
| media vuelta corriendo, por minuto | 0,8 | **0,3** | 0,14 |
| pases por partido | 60 | **81** | |
| posesiones por minuto | 8,1 | **6,5** | 5,8 |
| pérdidas cuerpo a cuerpo, por minuto | 1,8 | **1,1-1,3** | 1 |
| compañeros en el área 1 s después de llegar | 1,36 ± 0,09 | **1,45-1,63 ± 0,07** (tres tandas) | 2,1-2,3 |
| rivales en el área al llegar | 2,4 | **2,8** | 3,7-4,3 |
| goles · remates | 2,5 · 10 | 2,6 · 18,5 | |
| corren (más de 4 m/s) · largo del equipo | 25,5% · 40 m | 28% · 43 m | 13% · 30-34 |

- 🛑 **Lo que no se pudo**: en la mitad de las llegadas la pelota ya pasó a la última línea (59% → 50%; real, 1 o 2 de cada 10). Es lo que falta para llegar con más gente. Corren un poco más.
- ⚠️ **Probado y sacado**: perseguir el lugar que se mueve, correr para atrás apenas se viene la jugada, esperar en la puerta del área, menos pases al hueco. No llegaba nadie más y corrían un quinto más.
- ⚠️ **«Compañeros en el área» de `jugada-real.js` no sirve para decidir**: con el mismo juego da entre 1,6 y 2,2. `tools/llegadas.js` cuenta por llegada y dice su error; el primer número son las SEMILLAS (`1,5,9,13`), no
  los partidos. Aun así, dos tandas de 32 del mismo motor dieron 1,52 y 1,63.
- ⚠️ Dos pestañas del mismo navegador se turnan: para medir más rápido, un proceso por semilla.
- «Hacer tiempo / apurar» se mide sin los córners (ahí siempre se espera a que suban): 235 contra 142 pasos por saque.
- Jugando vos se volvió a compensar (`hum*`, `gkHum`): bot, 48 partidos, 2,3 a 2,0 (G23 E8 P17).
- `fase148` y `fase154` comparan su fase apagada contra prendida con ésta apagada: se midieron con otro motor.

`tests/fase183.js`, **17 checks** (~70 s). 🛑 Sin medir en un celular de verdad.

## Fase 184 (v184): las medias, otra vez desde cero

El presidente, con una captura del Draft: *"no puede ser que Iwobi tenga tanta valoración; me salió que el Zidane de los 2000 tenía 81 y Wirtz de 2025, 91"*. Había tres causas:

- **La cuenta**: la curva del precio estaba bien; lo que inflaba el medio era lo que se le suma (+3 por tener 30 años, +1 por el puesto, las estadísticas), y arriba chocaban todos contra el 91 (217 cartas empatadas).
- **El dato**: antes de 2004 no había valores de mercado. `hist-valores.js` tomaba como valor el pase del que estuvo un solo año en el club: Zidane 2000 valía los 3,5M que pagó la Juventus en 1996, y eso
  bajaba también 2001 (21M; el Madrid pagó 77). Ahora hasta 2003 todo precio suelto es un pase, y el pase SIGUIENTE también cuenta.
- **Los tocayos**: había cinco Ronaldo de 90 en 2001, y un arquero del Paysandú con los 33M y los 24 goles del verdadero.

La media nueva (`nivCrudo` → `nivEscala`, bloque «FASE 184» arriba de todo) = precio en plata de hoy, sin tope + edad (`EDAD184`) + puesto + temporada + **trayectoria** (r[23]: cómo rindió en los años de alrededor, hasta +5 / −2).
80 es muy bueno, 85 figura, 90 de los mejores del mundo, 94 son dos o tres.

| | antes | ahora |
|---|---|---|
| Iwobi 2025 · Wirtz 2025 | 86-87 · 91 | **82 · 88** |
| Zidane 2000 · 2001 | 81 · 91 | **90 · 92** |
| Messi 2012 · Cristiano 2014 · Ronaldinho 2005 | 91 · 91 · 91 | **93 · 94 · 92** |
| de 90 para arriba, por año | 19-45 | **2-11** |
| los 15 mejores de Boca · Real Madrid | 76,9 · 87,4 | 75,3 · 85,0 |

- Los números salen de **72 jugadores de 2000 a 2025 con el rango donde cualquiera los pondría** (`tests/fase184.js`): 69 quedan a 2 puntos o menos. ⚠️ Si tocás un número, corré ese test y mirá las listas que imprime la herramienta.
- Lo que no se arregla: el que no tiene ningún precio en esos años (Maldini 2002 da 81) y los que el mercado nunca pagó (Modrić 2017, 85).
- **`ratToVal` se resuelve por tanteo** y queda en memoria; `p.vk` guarda cuánto cuesta un jugador contra lo que diría su media: sin eso, al primer cambio el precio saltaba.
- **Una partida guardada sigue con la escala de antes** (`G.nivV` falta → `nivVieja()`). `PERF_ADJ` vale la mitad y sólo si la trayectoria no le da más.
- Los umbrales de «figura» bajaron con la escala (84 → 82, 82 → 80, 87 → 85). El Draft: cartas desde 78, `v:5` (un draft o un código de antes se descarta) y rivales medio punto menos.

`tests/fase184.js`, **11 checks** (~20 s).

## Fase 185 (v185): Presidente de la liga, un modo como los otros

El presidente: *"mejorar el modo de presidente de la liga, que vaya de la mano de lo que son los otros modos, misma interfaz, mismos formatos, todo"*. Seguía siendo
un juego aparte: su pantalla, una rueda para todos, el playoff resuelto de un saque, el ascenso sorteado y ninguna copa.

- **Los formatos salen de las tablas de la carrera** (`lpFormatoDe` lee `formatoARG`, `FORMATO_LIGA`, `VUELTAS`, `COPA_NAC`, `cuposCont`): la Liga Profesional con zonas, clásicos y octavos;
  la Liga MX con liguilla; un año viejo, con el de su época. Si se le agrega un formato a la carrera, tiene que tener el suyo en `LP_FORMATOS` y `lpFasesDe`.
- ⚠️ **La temporada es una lista de fechas y no todas son de liga**: `LP.fix[f]` los cruces y `LP.fd[f].k` = `L` liga, `P` playoff, `C` copa nacional, `S` supercopa. Las de cuadro nacen vacías y se
  arman cuando se sabe quién pasó (`lpArmarFecha`; el cuadro en `LP.ll`). Para contar las de liga, filtrá por `L`. Un id de 1000 para arriba es un club del ascenso (`lpC(i)`, `lpNom(i)`; nunca `LP.clubs[i]` a secas).
- El ascenso juega su torneo al lado y suben los primeros de verdad; las copas de afuera se juegan solas con los que clasificaron; premios del mes y del año, gala y entrega de la copa.
- **Las piezas son las de la carrera** (tabla, cuadros, planilla, gala, ceremonia): leen `G`, así que `lpConG(fn)` les pone una `G` de mentira armada desde `LP` y la devuelve. ⚠️ Vacía `_mktClub` antes y después, y su
  `league.season` tiene que ser la de la temporada: sin eso los premios salían con goles negativos.
- **La interfaz es la misma**: el marco de la partida (`lpMarco`, `LP_SEC`, cinco secciones), los colores del país, el recorrido y la carga. El rol se elige en «Tu rol» y sigue por país y liga hasta su presentación (`liga185`).
  Si agregás una página, va en `LP_SEC` y en el mapa de `lpRender`: `tests/fase185.js` las recorre todas.
- **Charlas con los presidentes de los clubes** (`lpCh*`, `LP.char`, `LP.prom`): seis temperamentos, dicen qué cambio les conviene (`lpPedido`, sale de lo que votarían) y le podés prometer: cumplirla suma 14, romperla
  resta 16 y cuesta credibilidad. También escriben ellos. Se escribe o se toca un botón.
- Una gestión de antes se completa al leer (`lpFillV3`) y termina su temporada con el formato que tenía. El balance de las Fases 122-126 no se movió (bots: limpio 8 temporadas, sucio 0).
- ⚠️ `ligaPresAbrir()` con una gestión de otro año baja esa base y la devuelve al cerrar (`_lpBase`). Para empezar una nueva va `ligaPresAbrirVacio()`.
- Los octavos de la Liga Profesional habían quedado en cuartos por un tope mal puesto; lo encontró el test viejo del formato, no una captura.

Probado: las 85 ligas dos temporadas cada una, y las de 2005 y 2017, sin un club repetido ni un texto roto.

`tests/fase185.js`, **31 checks** (~10 s).

## Fase 186 (v186): las jugadas clave en la cancha de verdad, y el equipo sube entero

El presidente: *"seguí mejorando la simulación de 11 contra 11, movimientos y motor gráfico más real, lo mismo que el modo jugable y las jugadas clave"*. Tres banderas: `FM186` (jugadas clave y cámaras), `FM186G`
(imagen), `FM186M` (motor). Con `FM186M` y `FM186` apagadas el partido es el de la 185, hash por hash.

- **Lo peor del partido era el apuro**: diez segundos después de ganarla, la pelota ya estaba 25-29 m más adelante (real 6-12). `fm186Espera(f,team,…)` compara dónde vienen los de atrás con dónde tendrían que estar; si vienen lejos, se
  la toca atrás o al costado, sin pelotazo ni pase al hueco, y el arquero sale corto. ⚠️ Contra una persona el rival **no** espera (`lagRiv` 60): si espera, no llega nunca.

| 24 partidos o más por lado | 185 | 186 | real |
|---|---|---|---|
| metros netos hacia el arco, por minuto | 184 | **~140** | 83-110 |
| avance a los 10 s de ganarla | 28 m | **~20** | 6-12 |
| corren (más de 4 m/s) · caminan | 24,5 · 27% | **18,6 · 32%** | 13 · 42% |
| última línea, detrás de la pelota | | **19 m** | 18-19 |
| por las bandas | | **52%** | 48-52 |
| goles · remates mirando | 2,25 · 19,3 | 2,17 · 15,8 | |
| bot jugando | 2,0 a 2,0 | 2,0 a 2,0 | |

- 🛑 Sigue mal: el equipo es largo (41 m atacando y 40 defendiendo; real 34 y 30) y ancho cuando defiende (46; real 37). **Probado y sacado**: suavizar la velocidad pedida (los defensores no llegaban y el que juega ganaba 3 a 1), menos toques de primera, mover el bloque a mano.
- **Jugadas clave** (`clv*`): cada una arma los 22 en su lugar (`clvArma`; las de pelota parada los dejan llegar sin que se vea, `clvPlanta`) y se juega con el motor, los controles y las cámaras del 11v11. `clvMira` traduce lo que pasó al
  resultado de siempre (`lmResultado`). Un solo partido 3D para todas (`_clvFM`), que se esconde entre jugada y jugada y se desarma en `clvCierra`. Sin 3D o con `dt_clave`='0', las de antes (`sitSetup…`). ⚠️ Con `navigator.webdriver` van apagadas salvo `'1'`.
  Medido con un bot: penal 65-75%, mano a mano ~30%, contra ~28%, córner ~23%, tiro libre 13%, ataque armado 12%; el rival hace 22% de los ataques. Si no tocás nada la juega la máquina.
- ⚠️ **Un penal al medio lo sacaba siempre el arquero con los pies**, desde la Fase 142: vencido y todo, la pelota le pasaba cerca y la despejaba (`b._beat`).
- **Imagen**: césped menos chillón con el corte desparejo, cal apagada, tribuna más oscura que la cancha, cuatro sombras de noche (`e3dCruz186`), la camiseta ya no se ve mordida por el short, y en el penal y el tiro libre la cámara va del lado
  contrario al que patea, así se ve al arquero. El festejo se veía detrás de un velo negro. No cuesta cuadros (medido sin placa de video).

`tests/fase186.js`, **17 checks** (~3 minutos). 🛑 Sin medir en un celular de verdad.

## Fase 187 (v187): los pases, como en la realidad

El presidente, con una captura de Boca 2000 donde el presidente del club le ofrecía a Raúl: *"que los fichajes sean más realistas, no puede ser que me ofrezcan a Raúl"*. Era peor: **los 2.146 jugadores de 74 o
más aceptaban venir**, Zidane incluido (la única regla era 81 de media y un club de menos de 75), y sólo el 26-37% de los pases ajenos era dentro de una liga.

- **Los números salen de 55.000 pases reales** (`tools/traspasos-reales.js`). Lo que manda es **qué es el jugador en SU club** (por valor: figura los 3 primeros, titular, recambio, suplente) y la edad:

| | cuánto cambia el nivel de su club (la mitad de los casos) | lo más que resigna (5%) |
|---|---|---|
| figura de 23 a 27 | +5 | −2,5 |
| titular de 23 a 27 | 0 | −8,5 |
| recambio | −5 | −14 |
| suplente de 21 para abajo | −13 | −25 |

  De las figuras de menos de 30 en clubes de 84+, el 95% siguió en uno así. El 96% de los que vinieron de Europa a Sudamérica era sudamericano (y 9 de cada 10, del país). De Brasil a la Argentina, ningún brasileño.
- **`puedeIr(p,club)`** es la única pregunta: `{ok, k:'cont'|'nivel', x}` (`x`: cuánto del límite usa; arriba de 0,55 «lo tienen que convencer» y pide más sueldo). `jugadorTeAtiende(p)` la usa y devuelve `por`, la razón en palabras
  (`porNo187`): la dicen el presidente, el representante y la ficha. Suman haber jugado en el club, que se le termine el contrato y que quiera irse. Un club fundado se presenta con el nivel de su liga.
- **`compradorDe(p,{sube|prestamo|liga})`** reemplaza a `pickBuyer(rat)` en todos lados: sortea cuánto sube o baja con esos números y busca un club de ese nivel, tres de cada cuatro veces en su liga. ⚠️ `pickBuyer` queda sólo de red.
- La IA elige primero **quién se mueve** (`_elige187`) y después adónde. Medido: 74% en la misma liga (real 75), figuras +4,5 y recambios −3,4.
- Los nombres que te acercan se ordenan con `afin187` (de tu liga, de tu país, de la región). Mercado → situación → **«Los que vendrían a tu club»**.
- La figura de un club tan grande como el tuyo cuesta ×1,45 («no necesitan venderla»).
- Entre los más grandes (88+) las figuras se escuchan siempre: Beckham no atendía al Real Madrid porque el United figuraba apenas arriba. Y un crack de 33+ va a un club chico sólo si es de ese país o ya jugó ahí (Salah aceptaba Alavés).
- ⚠️ En un evento de leyendas no corre nada de esto (`G.dbSeason==='LEY'`). `F187.on=false` vuelve a lo de antes.
- **«Palermo no se vende» lo ponía en venta.**
- Sin tocar: en un año viejo la caja está en plata de hoy y los pases en la de su año, así que Boca 2000 con €28M puede comprar mucho.

**Y de dónde vienen.** El presidente: *"que no sean sólo argentinos y uruguayos, sino latinoamericanos, como en la vida real, que Boca compra mucho colombiano o chileno"*. Aceptaban venir todos (59 de 59
colombianos) y no aparecía ninguno: el orden ponía primero a los de acá.
- `ORI187` (lo imprime `tools/traspasos-origen.js`): cuántos pases reales de afuera tuvo cada liga por nacionalidad. A la Argentina: 59% argentinos, 20% uruguayos, 8% colombianos, 5% chilenos, 3% paraguayos.
- `mezcla187(L,clave,n)`: cada lugar de una lista de nombres sortea (fijo por tramo de la temporada) si es de tu liga o de qué país viene, y va el mejor de ésos si no es mucho peor. Con lugar en el cupo, a Boca le
  ofrecen 53% argentinos, 18% uruguayos, 12% colombianos, 10% paraguayos y el resto chilenos, peruanos, venezolanos y ecuatorianos. Si agregás una lista de candidatos, pasala por ahí. `compradorDe` usa la misma tabla.
- **Boca arranca con el cupo lleno (6 de 6)** y ahí ningún extranjero se puede firmar: `pedCupo` lo dice («Me gusta X, pero ocupa plaza…») y nombra a quién habría que vender.
- Se le puede pedir por país («traeme un delantero colombiano», «algún sudamericano»): `natPide187`, `L.nat`, `o.nat`. ⚠️ «De menos de 5 palos» se leía como un cinco.
- El técnico conoce a uno de cada tres de los que juegan en la región (`_visto187`): antes sólo nombraba gente de su liga. Y hay una oportunidad de afuera por semana (🌎).

`tests/fase187.js`, **25 checks** (~50 s).

## Fase 188 (v188): siendo DT te hablan como a un DT

El presidente, con una captura del celular: *"me hablan como si fuera presidente y estoy en modo dt"* (el jefe de seguridad le contaba que un jugador "salió a criticar al técnico", que era él). Se jugaron seis
carreras de DT anotando todo lo que llega: había unos 60 mensajes así, más las conferencias («Bancamos al técnico»), la Carpeta para firmar, «Despedir» en Cuerpo técnico y las decisiones del club que te preguntaban y contestaba él.

- **Todo lo que entra pasa por un solo lugar**: `msg188` (celular), `txt188` (chats, «Lo último que pasó», ventanas). `MIO188` vale cuando el técnico sos vos (modo DT y presidente y DT a la vez); `DT188`, sólo en modo DT: con `null`
  eso es del presidente y no te llega. Lo que no está en la tabla igual cambia «Presidente,» por «Profe,» (`voc188`). ⚠️ **Un mensaje nuevo que pida una decisión de presidente va a `DT188`**: si no, llega con «Profe,» y pidiendo algo que no podés hacer.
- **Las decisiones**: multar, el suplente que se quiere ir y la fiesta son tuyas (`DIL188`) y al presidente le caen bien o mal; la barra, la cancha, el micro o los sueldos las toma él y te lo cuenta en un mensaje (`_CTA188`), sin ventana.
  La oferta irrechazable por la figura no corre siendo DT: por un titular te pregunta (Fase 172).
- **La prensa** le pregunta al técnico (`PRENSA188`, `repreg188`).
- **Pantallas** (`pint188`, desde `modoUI`): sin Carpeta, sin contratar ni despedir técnicos, sin aprobación ni exigencias. En `HUBS`, `pres:1` saca la página del menú siendo DT.
- La relación con el DT no se mueve siendo vos el técnico (`DTREL188`). Las ofertas de fin de temporada van con las otras (`presFinOfertas`): tenían botón de vender.
- Los mensajes de una partida empezada se acomodan una vez (`dtLimpia188`, `G._dt188`).

`tests/fase188.js`, **33 checks** (~20 s): dos temporadas enteras, y las 99 frases del código que empiezan con «Presidente».

## Fase 189 (v189): la cámara baja de atrás, los botones con dibujo y la cancha de cerca

El presidente, con diez videos (un juego de celular, un futsal, uno de "doce palabras" de gráficos, otros): *"seguir mejorando cómo se ve, que se asemeje más a esto el modo jugable, las situaciones y la simulación"*.
Comparado foto contra foto, **lo que nos separaba no eran los jugadores: era la cámara**, alta y de costado: medían un décimo de la pantalla y no se veía ni el arco ni el cielo. Se tomó la técnica y el género; los dibujos, el marcador y los nombres son propios.

- **⚠️ Es todo dibujo**: el arnés da los mismos partidos que la 188. Banderas `FM189` (cámara y pantalla) y `FM189G` (imagen).
- **Cámara `atras`** (`fm189Cam`, la que arranca jugando y en las jugadas clave): a 11 m y 4 de alto, mirando al arco rival. **El stick sale de hacia dónde mira** (`_FM3.yaw189` en `fm3DEntrada`). Defendiendo se aleja; cerca de tu arco se
  va para atrás por arriba de la primera fila; en el córner y el lateral va detrás del que saca. Mirando arranca `lat` (la lateral, más baja y cerca). Las preferencias viven en `dt_camJ189` / `dt_camW189` (claves nuevas: la elegida antes no tapa ésta).
- **Botones** (`_ICO189`, `fm189Botones`): Remate, Pase, Al hueco, Regate y Pique; sin la pelota, Presionar, Cambiar, Barrer. ⚠️ El dibujo sale del TEXTO de `fm-capA…`: si agregás un nombre, sumale su ícono; «—» lo esconde. En la compu cada uno muestra su tecla.
  Regate es el doble toque de siempre (`_autoPReq`) y Pique, `keys.sprint` con el aire que queda alrededor.
- **Un solo botón arriba** (☰, `fm189Menu`) con las otras nueve opciones; abrirlo frena el partido. ⚠️ Una opción nueva lleva `data-t` con su nombre.
- Marcador con escudos y siglas (`sig189`), tarjeta del que manejás con **nota en vivo** (`fm189Nota`, sale de la planilla de la 182), cartel del gol con distancia y velocidad, y **los carteles de la cancha** muestran el resultado y gritan el gol (`fm189Leds`).
- **Imagen**: pasto más claro y parejo; **hojas** cerca de la cámara (`e3dHojas189`, 12.100 matas en una placa que no se desliza); cielo con nubes (`e3dCielo189`); la sombra de la tribuna también cae sobre los jugadores (`uSom`, lee la lámina de `piso9`); pasto que salta (`fm189Vuela`).
- Medido sin placa de video, acostado: el cuadro pasa de 84 a 161 ms en calidad alta y de 70 a 103 en liviana (se ve más tribuna y los jugadores son más grandes); parado, igual que antes. Por eso la liviana ahora saca las hojas y las nubes y dibuja la gente a grandes rasgos (`_LI189`).
- Jugador en pantalla: 26% del alto acostado (antes ~10) y 11% parado.
- 🛑 Sin medir en un celular de verdad.

`tests/fase189.js`, **28 checks** (~20 s).

## Fase 190 (v190): cómo se mueven y cómo se ven los jugadores

El presidente, sobre la 189 (que salió junto con ésta): *"lo que yo quería que mejores son los movimientos de los jugadores y el motor gráfico"*. Se filmó a los nuestros cuadro por cuadro, de cerca, al lado de los videos.
**Es todo dibujo** (`FM190` movimiento, `FM190G` imagen; `on:false` los apaga); el motor no se tocó.

- **El pique se caía para adelante**: las capturas de arranque son de un velocista saliendo de los tacos (40 grados). `_m190Recto` lo endereza (22). ⚠️ Se corrige el tronco, no los pies: siguen clavados.
- **La pierna no seguía de largo al patear** (los tiros capturados son suaves: el pie llega a 30 cm). `_m190Tiro` la sube hasta 77 cm, el cuerpo se va sobre la pelota y cruza el brazo; dura medio segundo.
- **El pie llega a la pelota** al llevarla (`_m190Bola`, adentro de las metas de los pies) y **cuerpo a cuerpo apoyan el brazo** en el rival (`_m190Cuerpo`).
- **La luz**: lado de sol y lado de sombra; el brazo le hace sombra al pecho y una pierna a la otra, sin mapas de sombras (diez cápsulas en los huesos, `uK`, sólo los 5 de más cerca y nunca en calidad liviana). Pliegues
  que corren en diagonal, y la camiseta y el short se atrasan con un resorte al arrancar (`uTe`). Al atardecer la sombra en el pasto es el doble de larga (`_DIR190`: la misma dirección para el pasto y para el cuerpo).
- **El córner en contra** se mira de costado, desde el otro palo (`_FM3.cc189`): con la cámara de atrás tu arco quedaba afuera del cuadro. Lo había marcado `fase186`.
- Sin placa de video cuesta lo mismo que la 189 (la diferencia es ruido). 🛑 Sin medir en un celular de verdad.
- ⚠️ Para mirar movimiento: una tira de cuadros de cerca con reloj falso, como hace el test. Una foto suelta engaña.

`tests/fase190.js`, **14 checks** (~1 minuto).

## Fase 191 (v191): el arquero en guardia, los saltos y los gestos

El presidente, con un video de un juego de barrio: *"ahora los movimientos de los jugadores tienen que ser más naturales, los del arquero también"*. Se filmaron los mismos gestos en el nuestro, de cerca, y se compararon
cuadro por cuadro. **Es todo dibujo** (`FM191`, `on:false` lo apaga): el partido es el mismo.

- **`mov3d.js` tiene capturas nuevas al final** (las de antes no se movieron): tag 4 saltos (`act`: clavados al momento en que están más arriba), 5 en guardia, 6 parado esperando. Para sumar una, al final de la lista `L`.
- **El arquero trotaba de costado como uno de campo.** Con la pelota a menos de 27 m (también en el penal, el tiro libre y el córner) está en guardia: agachado, de frente a la pelota, las manos afuera (`J.md191=5`).
- **El cabezazo salía de golpe** (subía 73 cm sin agacharse). `fm191Mira` anota con 38 ticks de anticipación quién va a saltar (`p._pre191`, sólo para el dibujo): se agacha, sube 50 cm, le da con la frente y amortigua.
- **Dos tirones viejos del arquero**: si la pelota salía mientras estaba en el aire, se paraba en una décima de segundo (ahora termina de caer y se levanta); y cuando el motor corregía el momento de la atajada, el cuerpo saltaba un metro y medio.
- El pecho cede y acompaña la pelota, la volea es una patada de verdad con la pierna a la altura de la pelota, la barrida se levanta por la rodilla, el festejo de rodillas tiene tres tiempos y el que está parado cambia el peso y acomoda los pies.
- ⚠️ La pelota dibujada quedaba en NaN si aparecía ya en el aire (`b._d3` sin `g0`).
- Sin las capturas nuevas (un `mov3d.js` viejo) anda con los movimientos de antes.

`tests/fase191.js`, **23 checks** (~20 s). 🛑 Sin medir en un celular de verdad.

## Fase 192 (v192): el arquero que no se atraviesa, la línea junta y los pases que llegan

El presidente: *"la pelota traspasa al arquero, los jugadores se posicionan en cualquier lado y siempre hay un hueco gigante en la defensa; siguen haciéndose pases a cualquier lado"*. Las tres eran ciertas y ninguna
herramienta las miraba (`tools/huecos.js` es nueva). Todo cuelga de `FM192`.

| | antes | ahora | real |
|---|---|---|---|
| goles que le pasan al arquero a menos de un metro, jugando vos | 16 de 31 | **0 de 17** | |
| defensores entre la pelota y el arco | 3,8 | **5,2** | 6,3 |
| la línea, del último al cuarto | 13,3 m | **6,8** | 4,4 |
| el hueco más grande (radio) | 17,3 m | **14,5** | 14,9 |
| pases a nadie | 11-17% | **6%** | 4,4 |
| corren (más de 4 m/s) | 24% | 19% | 13 |
| goles · remates mirando | 2,2 · 16 | 2,4 · 18 | |

- **El arquero**: la agarraba y, jugando vos, **tu jugador se la sacaba de las manos** y pasaba por adentro de él (`hasBall` y `f.poss` no miraban `_gkHold`). Ahora es suya, el rival le da aire y no la suelta con uno encima
  (`fm192Manos`). Además atajar era un dado casi igual al cuerpo que al rincón: `fm192Ataja` mira cuánto se tiene que estirar. La que entra se dibuja por afuera de la mano (`_vn192`).
- 🛑 **Nadie se podía dar vuelta corriendo.** `fm171Ir` y `fm142Ir` frenaban hasta 1,8 m/s, ahí doblaban de a poco, volvían a acelerar para el mismo lado y quedaban así **segundos enteros corriendo para donde no era** (los topes de
  la 182 lo hicieron posible). Ahora se empuja derecho para el otro lado y el cuerpo frena lo que puede. Era la mitad del desorden.
- **La línea** (`fm192Linea`): los del fondo, a la misma altura y con un hueco máximo entre uno y otro; vuelven corriendo desde 2 m de atraso; sale uno solo a apretar y si está lejos sale un volante; si falta alguien, baja otro.
  Atacando, el lateral del otro lado se queda.
- **Los pases**: el que recibía no contaba el pique ni su arranque (`fm192Lee`); el pelotazo rodaba 12 m de más; se tiraban centros sin nadie en el área. **Jugando vos**, al pasarla manejabas al que la recibe con el joystick
  todavía para adelante y se escapaba de la pelota: en la escena del test llegaban 0 de 12. Ahora va solo (`fm192Recibe`), y si hay uno que la corta busca a otro o sale por arriba.
- Con la defensa ordenada no se hacían goles (1,2): se recalibró con menos espera (`FM186M.lag` 7), remates más al palo y el arquero. ⚠️ Subir la chance de patear no movía nada: lo que falta es llegar.
- ⚠️ Un bot que apunta mal hace parecer que la defensa propia es peor: en `--jugar` la primera columna es tu equipo con el bot adentro.
- **Las edades de los años viejos** (*"Ronaldo 40 y Messi 36 en 2024"*): las ligas europeas traían la edad al final de la temporada y las de año calendario la del 1 de enero. `edadDeFila` la lleva al 30 de junio; r[24] anota las que no
  salen con la cuenta. La media se sigue calculando con r[3] (no cambió ninguna). Las de una partida ya empezada no se tocan.

`tests/fase192.js`, **18 checks** (~1,5 minutos). 🛑 Sin medir en un celular de verdad.

## Fases 193 a 202 (v202): la lista de ideas del presidente

Mandó un PDF con diecisiete ideas: *"quiero agregar todas"*. Reglas que valen para todas: los famosos de las **redes** son **inventados** (apodos que no existen, marcados como
parodia, palos para todos lados; los periodistas y la liga random, no: ver la Fase 203), nada sexual, y ningún jugador real metido en un escándalo íntimo.

- **193, más argentino** (`<<fase 193>>`). `tono193()`: picante (el de siempre) o tranqui (Apariencia). Catorce historias más en `H168` (`pic:1`), seis **periodistas** con relación (`PER193`, `COL193`, `G.per`, `G.col`:
  elogian, pegan, asado, primicia), **redes** nuevas (`CTA193`, `POS193`, `G.red`), tu nombre (`G.yo`, `yoCambia`), clubes por orden alfabético y menú de años (`ord193`, `ANIO193`).
  Lo que escriben tiene que ser verdad del partido: el test lo cruza. Con el tono picante hay hasta 10 historias por temporada.
- **194, la liga random** (`<<fase 194>>`): `RND_BASE`, 22 equipos de 18 (streamers, políticos de todos los colores, kiosqueros…) y un **taller** donde se escriben o se pegan planteles propios (`dt_random`,
  `rndPega`). Entra como evento (`EVENTO_LIGA`).
- **195, ser jugador**: era un juego aparte (situaciones que se resolvían frenando una barra). Lo reemplazó la Fase 205.
- **196, asambleas**: el presidente de la liga convoca a los clubes (`ASL_M`, `G.asl`) y podés votar, hablar, llamar a otros y **ponerte en contra**; lo votado cambia cosas de verdad (`aslReg`: tele, mercado, descensos).
  En Presidente de la liga: cinco expedientes y tres propuestas más, y gobernar por decreto.
- **197, juegos del día** (`juegos-dia.js`, `JD`, `dt_juegos`): una boleta con seis juegos propios, los mismos para todos (semilla = fecha), «Practicar» y un **álbum** de 24 equipos.
  ⚠️ Los sobres **no se guardan**: salen de lo que ganaste (`jdGanados`); sólo se guarda cuántos abriste. «Resultados» es lo único que sale a internet, y sólo con esa página abierta.
  🛑 `/api/vivo` se escribió sin poder abrir las fuentes desde acá: `fallas` dice qué contestó cada una.
- **198, el mercado**: pases ajenos por firmar en los que te podés meter (`G.op198`, `op198Dia`; el precio y la bronca del otro salen de ahí) y **el último día hora por hora** (`G.cie`, `cieHora`), que frena una vez el
  «Continuar». Siendo DT se lo pedís al presidente.
- **199, el grupo del plantel** (`G.gru`, en Mensajes → Plantel): hablan de lo que pasó; lo que decís mueve el ánimo una vez por semana y a veces se filtra la captura.
- **200, torneos**: la fecha minuto a minuto con la tabla moviéndose (`fvAbre`; `fvVer(d)` la usa la liga online) y el sorteo de las copas (`srAbre`). Es dibujo: los resultados ya están. 0 `Math.random`.
- **201, nombre y logo**: «Mandamás», un mate que es una pelota. Si se cambia, `tools/marca.js` lo hace en todos lados.
- **202**: en el Draft, pedir otros cinco una vez (`drOtras`, evento `r` del código) y en la liga online la tapa del diario y la fecha minuto a minuto.

## Fase 203 (v203): los periodistas y la liga random, con gente real

El presidente: *"yo quería que fueran personas reales en la liga random y los periodistas"*.

- **Doce periodistas reales** (`PER193`; las claves viejas `beto`, `susy`… siguen, son ids). ⚠️ **Las frases las inventa el juego y la pantalla lo dice** (`PER_AV193`: Noticias, modo jugador, tapa online). Hablan
  sólo de tu club y del partido: nada de su vida privada, de plata ni de política. Por eso se fue «Pasarle un sobre» (era acusar de coimero a alguien real) y entró «Ir a su programa».
- **22 equipos, 396 personas reales** en `RND_BASE`. Nadie con condena o causa por violencia o abuso, palos para todos los partidos y ninguna persona en dos equipos. La historia de las deudas de juego no sale en esa liga.
- `rndPasa` cambia los equipos de fábrica de la 202 que nadie tocó (huella en `RND_VIEJO`) y deja los del usuario. `col193()` borra una vez las notas viejas: las había escrito gente inventada.

Lo prueban `tests/fase193.js` (20) y `tests/fase194.js` (13).

## Fase 204 (v204): importar los equipos de la liga random

El presidente: *"no me deja importar mis equipos en la liga random, no se actualiza"*. Sólo entraba el archivo que exporta el juego; con otro decía que no en letra chica, con menos de 10 equipos se apagaba «Jugar» sin
explicación, y pegar una lista en un equipo lleno decía «Entraron 18» y dejaba a los de antes.

- **`rndEntra(t,nombre)`** lee el archivo del juego, cualquier `.json` razonable (`_json194`, `_eq194`), una planilla o un texto (`_texto194`: nombre con dos puntos y abajo los jugadores). Devuelve `''` o el motivo; lo que hizo queda en `_rnd194.ok`.
- `rndJunta`: el del mismo nombre se cambia; con menos de 10 se suman a los que hay y se apagan los de fábrica que sobran; con 10 o más son la liga y los tuyos de antes quedan sin marcar. Nada propio se borra.
- El archivo se elige sin filtro de tipo (Android apagaba los que venían sin tipo) y, si no se puede abrir, se avisa. Al que viene sin puesto le toca el de su lugar en la lista (`RND_ORD`).
- Una carrera empezada sigue con los equipos que tenía.

Lo prueba `tests/fase194.js` (30).

## Fase 205 (v205): ser jugador de verdad, la pelota que pica y el ritmo

El presidente: *"yo quería que el modo jugador sea jugable de verdad, tanto si querés jugar el partido completo como jugadas destacadas, y que tenga el mismo formato que el juego principal"*. Dejó de ser un juego
aparte: **es la carrera de siempre** (mismo `G`, calendario, copas, plantel, previa, resumen y páginas) con vos como uno más del plantel.

- `G.jug` (datos planos: `at`, `edad`, `pot`, `dt` lo que te quiere el técnico, `rol` 2 titular / 1 banco / 0 Reserva, `s` la temporada, `ca` la carrera, `hi`). Tu ficha es `G.squad.find(p=>p.yo)`, id `yo205`. `G.modo='dt'` con un
  técnico de la IA: así el presidente de la IA lleva el club y el once lo arma él. Partida propia (`saveCasa('dt_jug2')`): no toca la otra.
- `modo-jugador.js` **envuelve funciones del juego** con `jugEnv(nombre, fn)`, que sólo actúa si hay `G.jug`. Si cambiás la firma de una de ésas, mirá ahí. Las páginas van en `JUG_SEC` / `JUG_PG`.
- **En la cancha manejás a uno solo**: `f._yo205` (`yoFija205`) y `f.ctrl` deja de poder cambiarse. ⚠️ Con `_yo205` **los otros diez y el rival juegan como mirando**: las compensaciones de «una persona maneja a los once» (arquero, espera del
  rival, `f.adapt`) no corren, y el compañero que la tiene piensa (`fm142Lleva`). Si agregás algo con `!f.watch`, preguntate si vale para uno o para los once. Sin tocar nada el equipo remata como mirando (7,1 contra 8,1).
  X es pedirla (`yoPide205`), o mandar a apretar; de arquero, A es tirarse, C salir, y se mira por arriba de tu hombro.
- **Desde el banco entrás al minuto que te pone el técnico**; si no estás en la lista jugás con la Reserva (una vez por fecha, `J.resm`) y después ves a la Primera. La Selección es un torneo de siete partidos. Para los dos, `G` es una partida
  prestada (`jugPresta` / `jugVuelve`, `_falsa`): no se guarda.
- **Las destacadas** son las jugadas clave de la 186 con vos adentro (`f._ev205`, `ev.pat` = lo pateás vos, `ev.sin` = la tiene otro).
- La nota (`yoNota205`): una persona participa diez veces más que uno de la máquina, así que pases y duelos suman cada vez menos. Al técnico lo que le importa es cómo anduviste contra el equipo.
- Una carrera de la 195 (`dt_jugador`) se convierte al abrirla. ⚠️ El botón «Seguir de jugador» se pinta al final de su bloque: el inicio se dibuja antes de que exista.
- ⚠️ **«No me deja arrancar una carrera nueva»** (el presidente, en la 204): con una carrera de jugador guardada, «Ser jugador» abría siempre ésa. Ahora «Ser jugador» empieza una nueva (avisa que se pierde la otra) y «Seguir de jugador» sigue la guardada.
  Y el aviso de versión nueva, que flotaba abajo, tapaba «Dirigir a…» en el celular: va en su renglón, arriba y en el flujo. Nada que flote puede ir ahí. Las pruebas no lo veían porque corren con `navigator.webdriver` y desde `file://`.
- **Cafecito**: `APOYO.cafecito='ojedafausto1'`, el botón ya aparece.

**El partido**, con el segundo mensaje (*"la pelota queda muerta en el aire o no pica, caminan mucho con la pelota, no hay desmarques, es muy lento"*):

- 🛑 **La pelota rebotaba SIETE metros** después de un pase corto por arriba y quedaba flotando casi sin avanzar: el rebote salía de cuán de golpe bajaba. Ahora sale de la altura de la que cayó (`fm205Bote`), y al picar conserva el 60% de la
  velocidad en vez del 42% (se frena en los 30 pasos siguientes: recorre lo mismo).
- **El ritmo**: la reproducción en 3D pasó de 0,55 a **0,70** (`RIT205`, `dt_ritmo`, se elige en la previa: tranquilo, normal, rápido). ⚠️ `FM3_TIEMPO` ya no es constante. El partido es el mismo y dura un quinto menos; los minutos de la previa salen de ahí.
- Mientras la llevás vos se desmarcan más compañeros (`carrMas`, `carrCada`) y una flecha en el pasto marca al que pica. Medido: 51 → 84 por minuto (16 en los partidos reales, a su ritmo); caminando con la pelota, 20% → 12% del tiempo.

`tests/fase205.js`, **23 checks** (~1,5 minutos). 🛑 Sin medir en un celular de verdad.

## Deploy

Rama `claude/stoic-euler-7hUcb` → commit → push → ff-merge a `main` → push.
Netlify publica `main` en stately-elf-897da3.netlify.app.

## Cómo trabaja bien este proyecto

- Confirmá los bugs **midiendo**, no leyendo: el usuario reporta síntomas reales
  y varias veces la causa no fue la obvia.
- Si algo no se puede verificar (red bloqueada, API caída), **decilo** en vez de
  afirmar que funciona.
- Los mensajes de commit van en inglés; las respuestas al usuario, en español.
