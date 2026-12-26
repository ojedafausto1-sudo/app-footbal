// COPIA de cloudflare-worker/sportdb-cache.js (la hace tools/copiar-worker.js). No lo edites acá.
// ═══════════════════════════════════════════════════════════════
// SPORTDB CACHE WORKER — Cloudflare Worker + KV
// Proxy con caché para la API de SportDB (datos TransferMarkt).
// Cada respuesta se guarda en KV: repetir una consulta NO gasta
// créditos de SportDB. Con 1.000 créditos/mes bien cacheados se
// pueden cubrir todas las ligas.
//
// CÓMO DESPLEGARLO (2 minutos, dashboard de Cloudflare):
//   1. Workers & Pages → Create → Worker → nombre: sportdb-cache → Deploy
//   2. Edit code → borrar todo → pegar este archivo → Deploy
//   3. Settings → Bindings → Add → KV Namespace:
//        Variable name: CACHE
//        Namespace:     sportdb-cache  (ya creado, id 19c7db2eaab94b39bd73a87b765b3363)
//   4. Copiar la URL del worker (https://sportdb-cache.TUCUENTA.workers.dev)
//      y pegarla en el campo "Worker de Cloudflare" del extractor.
//
// Uso:  GET {worker}/?api=transfermarkt&key=API_KEY&path=/clubs/123/players
//   - &ttl=SEGUNDOS  (opcional, default 30 días)
//   - &fresh=1       (opcional, ignora el caché y fuerza consulta real)
// Respuestas con header  x-cache: HIT | MISS
//
// api=tmapi → proxy a transfermarkt-api.fly.dev (API LIBRE, sin key,
// no gasta créditos de SportDB). Sirve para completar nacionalidades.
//
// ⚠️ ¿Actualizaste este archivo y querés saber si el deploy tomó?
// Abrí  {worker}/?api=ping  en el navegador. Si dice version y historicos:true,
// está actualizado. La URL pelada devuelve "Missing API key" en TODAS las
// versiones, así que no sirve para verificar nada.
//
// api=tmcoach&path=/verein/131 → baja la página del club en
// transfermarkt.com y extrae el DT del HTML. Gratis, sin key.
// Devuelve {coach:{name,id}} o {coach:null}.
//
// api=sala (Fase 116) → salas de torneos online del Draft del juego. Guarda en
// el mismo KV los CÓDIGOS de los equipos y nada más: cada celular verifica los
// equipos y calcula los mismos resultados (el juego es determinista).
//   POST ?api=sala&op=crear   {nombre, cupo:4|8|16}  → {sala, clave}
//   POST ?api=sala&op=unirse  {id, cod}             → {sala}
//   POST ?api=sala&op=cerrar  {id, clave}           → {sala}   (sólo quien la creó)
//   GET  ?api=sala&op=ver&id=ABC123                 → {sala}
// ═══════════════════════════════════════════════════════════════

// Se sube cada vez que cambia algo que el extractor necesita saber.
// `?api=ping` la devuelve: es la forma de verificar que el deploy tomó.
const WORKER_VERSION = '2026.12-tecnicos';
// Fase 103: el parser de planteles cambió (el valor de mercado ya no es el
// traspaso). La clave del caché de tmkader lleva esta marca para que un
// plantel parseado con el código viejo NO vuelva a salir del KV durante 30
// días: con la misma clave, actualizar el Worker no habría cambiado nada.
const KADER_PARSER = 'v4';   // Fase 158: de quién es el que está a préstamo
const LEIST_PARSER = 'v2';     // Fase 138: el caché de tmleist lleva la versión del parser (v2, Fase 139: la última fila)

const DEFAULT_TTL = 60 * 60 * 24 * 30; // 30 días — los valores TM cambian pocas veces por temporada

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      // Private-Network: el juego abierto como archivo (file://) le habla a un
      // Worker probado en la compu (localhost) sin que Chrome lo bloquee
      return new Response(null, { headers: { ...CORS, 'Access-Control-Allow-Private-Network': 'true' } });
    }

    const u = new URL(request.url);
    const api = u.searchParams.get('api') || 'flashscore';
    const path = u.searchParams.get('path') || '/football';
    const key = u.searchParams.get('key') || '';
    const ttl = Math.max(300, parseInt(u.searchParams.get('ttl') || DEFAULT_TTL, 10));
    const fresh = u.searchParams.get('fresh') === '1';

    // ═══ ¿ESTE WORKER ESTÁ ACTUALIZADO? ═══
    // Entrar a la URL pelada devuelve {"error":"Missing API key"} en TODAS las
    // versiones, vieja y nueva, así que no sirve para saber si el deploy tomó.
    // `?api=ping` contesta la versión y qué fuentes soporta: es lo único que
    // distingue un Worker actualizado de uno que quedó con el código de antes.
    // No pide key a propósito — tiene que poder abrirse desde el navegador.
    if (api === 'ping') {
      return json({
        ok: true,
        worker: 'sportdb-cache',
        version: WORKER_VERSION,
        apis: ['transfermarkt', 'flashscore', 'tmapi', 'tmcoach', 'tmkader', 'tmclubs', 'tmleist', 'tmdts'],
        historicos: true,
        // Fase 103: el valor de mercado sale de la celda, no del traspaso
        valorDeMercado: true,
        cacheKV: !!env.CACHE,
        // Fase 116: salas de torneos online del Draft
        salas: true,
        // Fase 138: estadísticas por temporada (partidos, goles, asistencias, minutos)
        estadisticas: true,
        prestamos: true,
        // Fase 179: los técnicos que tuvo cada club, con sus fechas
        tecnicos: true,
      });
    }
    if (api === 'sala') return salaApi(request, env, u);
    if (!key && api !== 'tmapi' && api !== 'tmcoach' && api !== 'tmkader' && api !== 'tmclubs' && api !== 'tmleist' && api !== 'tmdts') {
      return json({ error: 'Missing API key' }, 400);
    }
    if (!['transfermarkt', 'flashscore', 'tmapi', 'tmcoach', 'tmkader', 'tmclubs', 'tmleist', 'tmdts'].includes(api)) {
      return json({ error: 'api debe ser transfermarkt, flashscore, tmapi, tmcoach, tmkader, tmclubs, tmleist o tmdts' }, 400);
    }

    // La clave de caché NO incluye la API key: si cambiás de cuenta
    // de SportDB, el caché acumulado se sigue aprovechando.
    const cacheKey = api === 'tmkader' ? `${api}:${KADER_PARSER}:${path}` : api === 'tmleist' ? `${api}:${LEIST_PARSER}:${path}` : `${api}:${path}`;

    // 1. ¿Está en KV?
    if (!fresh && env.CACHE) {
      const hit = await env.CACHE.get(cacheKey);
      if (hit !== null) {
        return new Response(hit, {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'x-cache': 'HIT', ...CORS },
        });
      }
    }

    // 2. No está: consultar el upstream
    //    - transfermarkt/flashscore → SportDB (gasta 1 crédito)
    //    - tmapi → transfermarkt-api.fly.dev (gratis, sin key)
    //    - tmcoach → transfermarkt.com (HTML del club, gratis, sin key)
    let res, text;

    if (api === 'tmcoach') {
      const idm = path.match(/(\d+)/);
      if (!idm) return json({ error: 'path debe incluir el id del club' }, 400);
      const cid = idm[1];
      // La página de club dejó de traer al DT en el HTML del servidor. Se
      // recorren varias URLs y se usa la primera que tenga un link de entrenador:
      // la de cuerpo técnico (mitarbeiter) sí sigue siendo server-rendered.
      const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
      const urls = [
        `https://www.transfermarkt.com/-/mitarbeiter/verein/${cid}`,
        `https://www.transfermarkt.es/-/mitarbeiter/verein/${cid}`,
        `https://www.transfermarkt.de/-/mitarbeiter/verein/${cid}`,
        `https://www.transfermarkt.com/-/startseite/verein/${cid}`,
      ];
      let html = '', usedUrl = '';
      for (const u of urls) {
        try {
          const r = await fetch(u, { headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' } });
          if (r.status !== 200) continue;
          const t = await r.text();
          if (/profil\/trainer\//i.test(t)) { html = t; usedUrl = u; break; }
          if (!html) { html = t; usedUrl = u; }
        } catch (e) { /* siguiente */ }
      }
      if (!html) return json({ coach: null, error: 'TM no respondió en ninguna URL' }, 502);
      // Varios layouts posibles del link al entrenador
      let coach = null;
      const pats = [
        /href="\/([^"\/]+)\/profil\/trainer\/(\d+)"[^>]*>([^<]{3,60})</,
        /href="\/([^"\/]+)\/profil\/trainer\/(\d+)"/,
        /\/profil\/trainer\/(\d+)[^>]*>\s*([^<]{3,60})</,
      ];
      for (let i = 0; i < pats.length; i++) {
        const m = html.match(pats[i]);
        if (!m) continue;
        if (i === 2) coach = { name: (m[2] || '').trim(), id: m[1] };
        else {
          const fromSlug = m[1].split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
          coach = { name: (m[3] || '').trim() || fromSlug, id: m[2] };
        }
        if (coach && coach.name) break;
        coach = null;
      }
      res = { status: 200 };
      if (!coach) {
        // No cachear los fallos: si TM bloqueó el fetch, reintentar después
        return new Response(JSON.stringify({ coach: null, url: usedUrl, htmlLen: html.length }), {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'x-cache': 'MISS', ...CORS },
        });
      }
      text = JSON.stringify({ coach, url: usedUrl });

    } else if (api === 'tmkader' || api === 'tmclubs' || api === 'tmleist' || api === 'tmdts') {
      // ═══════════════════════════════════════════════════════════════
      // PLANTELES HISTÓRICOS — Transfermarkt guarda todas las temporadas
      //
      //   api=tmkader&path=/verein/{clubId}/saison/{año}
      //   api=tmclubs&path=/wettbewerb/{compId}/saison/{año}
      //
      // Gratis, sin key, sin créditos de SportDB: se baja el HTML
      // server-rendered de transfermarkt y se parsea. SportDB sólo tiene el
      // plantel ACTUAL, así que para los años viejos esta es la única vía.
      //
      // ⚠️ ESTO NO ESTÁ VERIFICADO CONTRA EL SITIO REAL. Se escribió sin
      // poder hacer un solo pedido a transfermarkt.com (el contenedor donde
      // se programó sólo tiene salida a GitHub). El parser es tolerante a
      // propósito y SIEMPRE devuelve un bloque `diag`: si el layout cambió,
      // `diag` dice cuántas filas encontró, cuántas parseó y trae el HTML de
      // la primera fila cruda con &debug=1, que es lo que hace falta para
      // arreglarlo en UNA vuelta en vez de cinco a ciegas.
      // ═══════════════════════════════════════════════════════════════
      const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
      const debug = u.searchParams.get('debug') === '1';
      const m = path.match(/\/(?:verein|wettbewerb)\/([^\/]+)(?:\/saison\/(\d{4}))?/);
      if (!m) return json({ error: 'path: /verein/{id}/saison/{año} o /wettbewerb/{id}/saison/{año}' }, 400);
      const id = m[1], year = m[2] || '';

      // Fase 138: la página de RENDIMIENTO del club en esa temporada
      // ("Leistungsdaten"): partidos, goles, asistencias y minutos de cada uno.
      // ⚠️ Las URLs y el parser NO están verificados contra el sitio real (403
      // desde donde se programó): si `diag.parseados` da 0, mirá `muestraHTML`.
      const urls = api === 'tmdts'
        ? [
            `https://www.transfermarkt.com/-/mitarbeiterhistorie/verein/${id}/personalie_id/1/plus/1`,
            `https://www.transfermarkt.es/-/mitarbeiterhistorie/verein/${id}/personalie_id/1/plus/1`,
          ]
        : api === 'tmleist'
        ? [
            `https://www.transfermarkt.com/-/leistungsdaten/verein/${id}/plus/1?reldata=%26${year || ''}`,
            `https://www.transfermarkt.com/-/leistungsdaten/verein/${id}/reldata/%26${year || ''}/plus/1`,
            `https://www.transfermarkt.es/-/leistungsdaten/verein/${id}/plus/1?reldata=%26${year || ''}`,
          ]
        : api === 'tmkader'
        ? [
            `https://www.transfermarkt.com/-/kader/verein/${id}${year ? '/saison_id/' + year : ''}/plus/1`,
            `https://www.transfermarkt.es/-/kader/verein/${id}${year ? '/saison_id/' + year : ''}/plus/1`,
            `https://www.transfermarkt.com/-/kader/verein/${id}${year ? '/saison_id/' + year : ''}`,
          ]
        : [
            `https://www.transfermarkt.com/-/startseite/wettbewerb/${id}${year ? '/plus/?saison_id=' + year : ''}`,
            `https://www.transfermarkt.es/-/startseite/wettbewerb/${id}${year ? '/plus/?saison_id=' + year : ''}`,
          ];

      let html = '', usedUrl = '', status = 0;
      for (const uu of urls) {
        try {
          const r = await fetch(uu, { headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' } });
          status = r.status;
          if (r.status !== 200) continue;
          const t = await r.text();
          // La página buena tiene la tabla de items; si TM devolvió un
          // interstitial o un 403 maquillado, no la tiene.
          if (/\/profil\/(spieler|verein|trainer)\//.test(t)) { html = t; usedUrl = uu; break; }
          if (!html) { html = t; usedUrl = uu; }
        } catch (e) { /* siguiente URL */ }
      }
      if (!html) {
        return json({ error: 'TM no respondió en ninguna URL', status, urls }, 502);
      }

      const out = api === 'tmkader' ? parseKader(html, year) : api === 'tmleist' ? parseLeist(html, year) : api === 'tmdts' ? parseTecnicos(html) : parseClubes(html);
      out.club = id; out.season = year || null;
      out.diag = Object.assign({ url: usedUrl, htmlLen: html.length }, out.diag || {});
      if (debug) out.diag.muestraHTML = (out._rawFirst || '').slice(0, 2500);
      delete out._rawFirst;

      // Una respuesta VACÍA no se cachea: si se cachea un fallo de parseo,
      // volver a correr la liga devuelve el mismo vacío durante 30 días y
      // parece que el club no existe. Es el bug de los clubes perdidos otra vez.
      if (!(out.players || out.clubs || out.coaches || []).length) {
        return new Response(JSON.stringify(out), {
          status: 200, headers: { 'Content-Type': 'application/json', 'x-cache': 'MISS', ...CORS },
        });
      }
      res = { status: 200 };
      text = JSON.stringify(out);

    } else {
      const upstream = api === 'tmapi'
        ? `https://transfermarkt-api.fly.dev${path}`
        : `https://api.sportdb.dev/api/${api}${path}`;
      try {
        res = await fetch(upstream, {
          headers: api === 'tmapi'
            ? { 'Accept': 'application/json' }
            : { 'X-API-Key': key, 'Accept': 'application/json' },
        });
      } catch (e) {
        return json({ error: 'Upstream: ' + e.message }, 502);
      }
      text = await res.text();
    }

    // 3. Guardar en KV solo respuestas exitosas y que parezcan JSON válido
    if (res.status === 200 && env.CACHE && text && text.length > 2) {
      try {
        JSON.parse(text);
        await env.CACHE.put(cacheKey, text, { expirationTtl: ttl });
      } catch (_) { /* no era JSON: no cachear */ }
    }

    return new Response(text, {
      status: res.status,
      headers: { 'Content-Type': 'application/json', 'x-cache': 'MISS', ...CORS },
    });
  },
};

// ═══════════════════════════════════════════════════════════════
// PARSERS DE HTML DE TRANSFERMARKT  ⚠️ NO VERIFICADOS CONTRA EL SITIO
// ═══════════════════════════════════════════════════════════════
// Escritos a partir del layout conocido de la tabla de plantel, sin haber
// podido hacer un pedido real. Cada uno es TOLERANTE: prueba varios patrones
// por campo y, si uno no sale, deja el campo vacío en vez de descartar al
// jugador. Un jugador con el nombre y nada más ya sirve para saber que el
// parser encuentra las filas; un jugador descartado no dice nada.

function rowsDe(html) {
  // Las filas del plantel son <tr class="odd"> / <tr class="even">. Se corta
  // por ahí en vez de parsear la tabla entera: cualquier cambio en el
  // contenedor (que TM toca seguido) no rompe esto.
  // ⚠️ Fase 139, verificado contra el sitio: TM escribe algunas clases SIN
  // comillas (`class=rn_nummer`), así que se aceptan las dos formas.
  const partes = html.split(/<tr class=["']?(?:odd|even)\b[^>]*>/i).slice(1);
  // ⚠️ El ÚLTIMO pedazo arrastraba el resto de la página (el pie, los links
  // rápidos): la celda de minutos del último jugador quedaba "1.460' 12 0 0 …
  // Quick links …", no terminaba en apóstrofo y daba 0 minutos (Tévez en Boca
  // 2017). Se corta donde termina la tabla.
  if (partes.length) partes[partes.length - 1] = partes[partes.length - 1].split(/<\/tbody>/i)[0];
  return partes;
}

function txt(s) {
  return String(s || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ').trim();
}

function valorEnMillones(s) {
  if (!s) return 0;
  const m = String(s).match(/€\s*([\d.,]+)\s*([a-zäöü.]*)/i);
  if (!m) return 0;
  // ⚠️ La unidad se lee ENTERA, no con una alternancia. Con `(bn|m|k|mil|th)?`
  // la 'm' ganaba antes que 'mil' y "€930 mil" quedaba en 930 MILLONES.
  const u = (m[2] || '').toLowerCase().replace(/\./g, '');
  const mill = u === 'm' || u.indexOf('mill') === 0 || u === 'mio';
  const bn = u === 'bn' || u.indexOf('mrd') === 0 || u.indexOf('bil') === 0;
  const mil = !mill && !bn && (u === 'k' || u === 'th' || u === 'tsd' || u === 'mil');
  let n = m[1];
  // ⚠️ Sin unidad, los separadores son de MILES. Ésta es la que rompía:
  // "€930,000" (el formato de la .com) caía en la regla de "el último
  // separador es el decimal" y daba 930 en vez de 0,93. Con unidad sí manda
  // esa regla, porque ahí TM escribe decimales: "1,20 mill." / "1.20m".
  if (!mill && !bn && !mil) {
    n = n.replace(/[.,]/g, '');
  } else {
    const iC = n.lastIndexOf(','), iP = n.lastIndexOf('.');
    n = (iC > iP) ? n.replace(/\./g, '').replace(',', '.') : n.replace(/,/g, '');
  }
  let v = parseFloat(n);
  if (isNaN(v)) return 0;
  if (bn) v *= 1000;
  else if (mil) v /= 1000;
  // ⚠️ Sin unidad, el número son EUROS, siempre. El umbral que había
  // (`v>=10000 ? v/1e6 : v`) dejaba pasar "€2.500" como 2.500 millones. TM
  // nunca escribe un valor en millones sin poner la unidad.
  else if (!mill) v = v / 1e6;
  return Math.round(v * 1000) / 1000;
}

// ═══ ¿ESTÁ A PRÉSTAMO? (Fase 158) ═══
// Transfermarkt lo dice en el `title` de un ícono de la fila («On loan from Chelsea FC until
// Jun 30, 2027») o en el del escudo de «Llegó de» («Chelsea FC: Ablöse Leihe»). La vuelta de un
// préstamo («End of loan», «Leih-Ende») es lo contrario: ése ya es de este club.
// 🛑 Escrito sin poder abrir el sitio: el `diag.conPrestamo` de la respuesta dice si engancha.
function prestadoDe(f) {
  const T = [...f.matchAll(/(?:title|alt|data-tooltip)=(?:"([^"]+)"|'([^']+)')/gi)].map(m => (m[1] || m[2]).replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").trim());
  for (const t of T) {
    if (/end of loan|loan end|returned from loan|leih-?\s?ende|fin de (la )?(cesi|pr[eé]stamo)/i.test(t)) continue;
    let m = t.match(/(?:on loan from|loaned from|leihe von|ausgeliehen von|leihspieler von|cedido (?:por|de)|(?:a|en) pr[eé]stamo de)\s*:?\s*(.+)$/i);
    if (!m) { const q = t.match(/^([^:]{3,60}):\s*(.*)$/); if (q && /\b(loan transfer|loan fee|loan|leihe|leihgeb[üu]hr|cesi[óo]n|cedido|pr[ée]stamo)\b/i.test(q[2])) m = q; }
    if (m) return m[1].split(/[;(]|\s(?:until|bis|hasta)\s|,\s*(?:return|r[üu]ckkehr|vuelve)/i)[0].trim();
  }
  return '';
}
function parseKader(html, year) {
  const filas = rowsDe(html);
  // ⚠️ Fase 139: en las temporadas pasadas la tabla NO tiene columna de
  // contrato (# · jugador · nacimiento · nac. · club actual · altura · pie ·
  // llegó · de · valor). Tomar "la última fecha" daba la fecha de LLEGADA, o
  // el nacimiento si no había llegada. El contrato se lee sólo si el
  // encabezado lo trae; la llegada va aparte.
  const thead = (html.match(/<thead[\s\S]*?<\/thead>/i) || [''])[0];
  const conContrato = /contract|vertrag|contrato/i.test(txt(thead));
  const players = [];
  let raw = '';
  for (const f of filas) {
    if (!raw) raw = f;
    // nombre + id: el link al perfil es lo único que TM no cambió nunca
    const nm = f.match(/\/profil\/spieler\/(\d+)"[^>]*(?:title="([^"]*)")?[^>]*>([^<]{2,60})</i)
            || f.match(/\/profil\/spieler\/(\d+)"[^>]*>\s*([^<]{2,60})</i);
    if (!nm) continue;
    const pid = nm[1];
    const name = txt(nm[3] || nm[2] || '');
    if (!name || /^\d+$/.test(name)) continue;

    // dorsal: <div class="rn_nummer">12</div>
    // ⚠️ Fase 139, verificado: TM lo escribe SIN comillas (`class=rn_nummer`)
    // y el patrón con comillas no encontraba ninguno. Un "-" es sin dorsal.
    const num = (f.match(/rn_nummer["']?[^>]*>\s*(\d{1,2})\s*</i) || [])[1] || '';
    // posición: la segunda línea de la inline-table, debajo del nombre
    let pos = (f.match(/<\/a>\s*<\/td>\s*<\/tr>\s*<tr>\s*<td[^>]*>\s*([^<]{3,40})\s*<\/td>/i) || [])[1] || '';
    if (!pos) pos = (f.match(/<tr>\s*<td[^>]*>\s*(Goalkeeper|Centre-Back|Left-Back|Right-Back|Defensive Midfield|Central Midfield|Attacking Midfield|Left Midfield|Right Midfield|Left Winger|Right Winger|Second Striker|Centre-Forward|Midfielder|Defender|Attack)[^<]*<\/td>/i) || [])[1] || '';
    pos = txt(pos);
    // fecha de nacimiento y edad: "Jan 1, 2000 (25)" / "01/01/2000 (25)"
    const fn = f.match(/>\s*([A-Za-z]{3}\s+\d{1,2},\s*\d{4}|\d{1,2}[./]\d{1,2}[./]\d{4})\s*\((\d{1,2})\)\s*</);
    const birth = fn ? fn[1] : '';
    const age = fn ? +fn[2] : 0;
    // nacionalidades: los banderines, en orden
    const nats = [];
    const reNat = /class=["']?flaggenrahmen\b[^>]*title="([^"]+)"|title="([^"]+)"[^>]*class=["']?flaggenrahmen\b/gi;
    let mn; while ((mn = reNat.exec(f))) { const v = mn[1] || mn[2]; if (v && nats.indexOf(v) < 0) nats.push(v); }
    // altura "1,85 m" · pie "right/left/both"
    const hm = f.match(/(\d)[.,](\d{2})\s*m/);
    const height = hm ? (+hm[1] * 100 + +hm[2]) : 0;
    const foot = ((f.match(/>\s*(right|left|both|rechts|links|beidfüßig)\s*</i) || [])[1] || '').toLowerCase();
    // Las fechas del TEXTO VISIBLE, sin el nacimiento: la primera es la
    // llegada y, si la tabla tiene la columna, la última es el contrato.
    const fechas = (txt(f).match(/([A-Za-z]{3}\s+\d{1,2},\s*\d{4}|\d{1,2}[./]\d{1,2}[./]\d{4})/g) || [])
      .filter(d => d !== birth);
    const contract = conContrato && fechas.length ? fechas[fechas.length - 1] : '';
    const joined = (conContrato ? (fechas.length > 1 ? fechas[0] : '') : fechas[0]) || '';
    // ═══ VALOR DE MERCADO Y TRASPASO, POR SEPARADO (Fase 103) ═══
    // ⚠️ Se tomaba el PRIMER "€" de la fila, y en la vista detallada el
    // primero no es el valor de mercado: es el TRASPASO, que TM esconde en el
    // `title` del escudo de "Llegó de" ("Manchester United: Ablöse €94.00m").
    // Cristiano quedaba con €94M en todas las temporadas de 2009 a 2017 y, en
    // las 26 temporadas bajadas, el 70% de las filas de €10M+ era un traspaso.
    // El valor de mercado es TEXTO VISIBLE (el link de la última celda) y el
    // traspaso vive sólo en un atributo, así que: valor = el último "€" del
    // texto sin etiquetas; traspaso = el "€" de un `title`.
    // ⚠️ El traspaso es el del ÚLTIMO pase a ese club, también en las
    // temporadas de antes (Pogba en el United 2010 trae los €105M de 2016).
    // ⚠️ LA UNIDAD SE CAPTURA ENTERA, con `[a-zäöü.]*` y no con una
    // alternancia. Acá estaba la otra mitad del bug que la Fase 43 arregló a
    // medias: `(?:bn|m|k|mil|th)?` prueba `m` antes que `mil`, así que
    // "€500 mil" se capturaba como "€500 m" y `valorEnMillones` —que SÍ lee
    // la unidad completa— recibía ya la palabra TRUNCADA y devolvía 500
    // MILLONES en vez de 0,5. Y al revés, "€500 Tsd." perdía la unidad entera
    // y daba 0,001. El `.es` escribe "mil" y el `.de` "Tsd.".
    const visibles = txt(f).match(/€\s*[\d.,]+\s*[a-zäöü.]*/gi) || [];
    const value = valorEnMillones(visibles[visibles.length - 1]);
    const tFee = f.match(/title="[^"]*?(€\s*[\d.,]+\s*[a-zäöü.]*)[^"]*"/i);
    const fee = tFee ? valorEnMillones(tFee[1]) : 0;

    players.push({ id: pid, name, num, pos, age, birth,
      nat: nats[0] || '', nat2: nats[1] || '',
      height, foot, contract, joined, value, fee, loan: prestadoDe(f) });
  }
  return { players, _rawFirst: raw,
    diag: { filas: filas.length, parseados: players.length,
      conValor: players.filter(p => p.value > 0).length,
      conTraspaso: players.filter(p => p.fee > 0).length,
      conPrestamo: players.filter(p => p.loan).length,
      conNac: players.filter(p => p.nat).length,
      conPos: players.filter(p => p.pos).length,
      conDorsal: players.filter(p => p.num).length,
      conContrato: players.filter(p => p.contract).length,
      conLlegada: players.filter(p => p.joined).length,
      columnaContrato: conContrato,
      temporada: year || null } };
}

// ═══ FASE 138: LA PÁGINA DE RENDIMIENTO DEL CLUB ═══
// Una fila por jugador. Se busca lo que es estable: el link al perfil (nombre
// e id), las banderas (después de la última empiezan los números) y la celda
// de minutos (la única con un apóstrofo: "2.345'"). En la vista detallada
// ("plus/1") los enteros después de la bandera son: convocado, partidos,
// goles, asistencias, amarillas, doble amarilla, rojas, entró, salió. Un "-"
// es 0. Si hay menos columnas (vista compacta), se toman partidos y minutos.
function parseLeist(html, year) {
  const filas = rowsDe(html);
  const players = [];
  let raw = '';
  for (const f of filas) {
    if (!raw) raw = f;
    const nm = f.match(/\/profil\/spieler\/(\d+)"[^>]*(?:title="([^"]*)")?[^>]*>([^<]{2,60})</i)
            || f.match(/\/profil\/spieler\/(\d+)"[^>]*>\s*([^<]{2,60})</i);
    if (!nm) continue;
    const name = txt(nm[3] || nm[2] || '');
    if (!name || /^\d+$/.test(name)) continue;
    const corte = f.lastIndexOf('flaggenrahmen');
    const resto = corte >= 0 ? f.slice(f.indexOf('</td>', corte)) : f;
    const celdas = resto.split(/<td\b/i).slice(1).map(c => txt(c.replace(/^[^>]*>/, '')));
    const ints = [];
    let minutos = 0;
    for (const c of celdas) {
      if (/'\s*$/.test(c)) { minutos = +c.replace(/[^\d]/g, '') || 0; continue; }
      const mm = c.match(/^([\d.,]+)'/);  // por si la celda arrastra texto detrás
      if (mm) { minutos = +mm[1].replace(/[^\d]/g, '') || 0; continue; }
      if (/^\d{1,4}$/.test(c)) ints.push(+c);
      else if (/^-$/.test(c)) ints.push(0);
    }
    let apps = 0, goals = 0, assists = 0, amarillas = 0, rojas = 0;
    if (ints.length >= 9) { apps = ints[1]; goals = ints[2]; assists = ints[3]; amarillas = ints[4]; rojas = ints[5] + ints[6]; }
    else if (ints.length >= 4) { apps = ints[0]; goals = ints[1]; assists = ints[2]; }
    else if (ints.length >= 1) apps = ints[ints.length >= 2 ? 1 : 0];
    players.push({ id: nm[1], name, apps, goals, assists, amarillas, rojas, minutos });
  }
  return { players, _rawFirst: raw,
    diag: { filas: filas.length, parseados: players.length,
      conPartidos: players.filter(p => p.apps > 0).length,
      conMinutos: players.filter(p => p.minutos > 0).length,
      temporada: year || null } };
}

// ═══ FASE 179: LOS TÉCNICOS QUE TUVO EL CLUB ═══
// Una fila por ciclo: nombre y nacimiento, nacionalidad, asumió, se fue, días, partidos. Las fechas van en
// milisegundos; `hasta` 0 = sigue. La de nacimiento se reconoce porque atrás lleva la edad entre paréntesis.
// 🛑 Escrito sin poder abrir el sitio: `diag` y &debug=1 dicen qué encontró.
const MESES = { jan: 0, ene: 0, feb: 1, mar: 2, apr: 3, abr: 3, may: 4, mai: 4, jun: 5, jul: 6, aug: 7, ago: 7, sep: 8, oct: 9, okt: 9, nov: 10, dec: 11, dic: 11, dez: 11 };
function fechaMs(s) {
  let m = s.match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),\s*(\d{4})/); if (m && MESES[m[1].toLowerCase()] !== undefined) return Date.UTC(+m[3], MESES[m[1].toLowerCase()], +m[2]);
  m = s.match(/(\d{1,2})[./](\d{1,2})[./](\d{4})/); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : 0;
}
function parseTecnicos(html) {
  const filas = rowsDe(html), coaches = []; let raw = '';
  for (const f of filas) {
    const nm = f.match(/\/profil\/trainer\/(\d+)"[^>]*>\s*([^<]{3,60})</i); if (!raw) raw = f; if (!nm) continue;
    const t = txt(f), F = []; const re = /([A-Za-z]{3}[a-z]*\.?\s+\d{1,2},\s*\d{4}|\d{1,2}[./]\d{1,2}[./]\d{4})(\s*\(\d{1,2}\))?/g; let m;
    while ((m = re.exec(t))) if (!m[2]) { const d = fechaMs(m[1]); if (d) F.push(d); }
    if (!F.length) continue;
    const nat = (f.match(/title="([^"]+)"[^>]*class=["']?flaggenrahmen|class=["']?flaggenrahmen\b[^>]*title="([^"]+)"/i) || []).slice(1).find(Boolean) || '';
    coaches.push({ id: nm[1], name: txt(nm[2]), nat, desde: F[0], hasta: F[1] || 0 });
  }
  return { coaches, _rawFirst: raw, diag: { filas: filas.length, parseados: coaches.length } };
}

function parseClubes(html) {
  const clubs = [];
  const vistos = {};
  const re = /\/([^"\/]+)\/startseite\/verein\/(\d+)(?:\/saison_id\/\d+)?"[^>]*(?:title="([^"]*)")?[^>]*>([^<]*)</gi;
  let m;
  while ((m = re.exec(html))) {
    const id = m[2];
    if (vistos[id]) continue;
    const name = txt(m[3] || m[4] || '') || m[1].replace(/-/g, ' ');
    if (!name) continue;
    vistos[id] = 1;
    clubs.push({ id, name });
  }
  return { clubs, _rawFirst: html.slice(0, 2500),
    diag: { encontrados: clubs.length } };
}

// ═══ FASE 116: SALAS DE TORNEOS ONLINE ═══
// ⚠️ Una sola clave por sala (leer-modificar-escribir). Dos que se suman en el
// mismo segundo pueden pisarse: el juego lo detecta al actualizar (su código no
// está) y vuelve a sumarse solo. No se usa list() porque el KV gratis da 1.000
// por día y el juego actualiza la sala cada 20 segundos mientras la mirás.
// ⚠️ El KV tarda hasta un minuto en verse igual en todo el mundo.
const SALA_TTL = 60 * 60 * 24 * 14;   // 14 días
const SALA_CUPOS = [4, 8, 16];
const SALA_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // sin 0/O ni 1/I
function salaAzar(n) {
  const a = new Uint8Array(n); crypto.getRandomValues(a);
  let s = ''; for (const x of a) s += SALA_ABC[x % SALA_ABC.length]; return s;
}
async function salaApi(request, env, u) {
  if (!env.CACHE) return json({ error: 'Este Worker no tiene el KV (CACHE): sin eso no puede guardar salas.' }, 500);
  const op = u.searchParams.get('op') || 'ver';
  let body = {};
  if (request.method === 'POST') {
    const t = await request.text();
    if (t.length > 4000) return json({ error: 'Pedido demasiado grande.' }, 413);
    try { body = JSON.parse(t || '{}') || {}; } catch (e) { return json({ error: 'JSON inválido.' }, 400); }
  }
  const publica = s => ({ id: s.id, nombre: s.nombre, cupo: s.cupo, creada: s.creada, cerrada: !!s.cerrada, equipos: s.equipos });
  const guardar = s => env.CACHE.put('sala:' + s.id, JSON.stringify(s), { expirationTtl: SALA_TTL });
  if (op === 'crear') {
    if (request.method !== 'POST') return json({ error: 'Usá POST.' }, 405);
    const cupo = +body.cupo;
    if (!SALA_CUPOS.includes(cupo)) return json({ error: 'El cupo es 4, 8 o 16.' }, 400);
    const nombre = String(body.nombre || '').replace(/[<>"&`\\]/g, '').trim().slice(0, 30) || 'Torneo';
    const s = { id: salaAzar(6), nombre, cupo, creada: Date.now(), clave: salaAzar(12), equipos: [], cerrada: false };
    await guardar(s);
    return json({ ok: true, sala: publica(s), clave: s.clave });
  }
  const id = String(body.id || u.searchParams.get('id') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (!id) return json({ error: 'Falta el código de la sala.' }, 400);
  const raw = await env.CACHE.get('sala:' + id);
  if (!raw) return json({ error: 'No existe esa sala (o venció: duran 14 días).' }, 404);
  const s = JSON.parse(raw);
  if (op === 'ver') return json({ ok: true, sala: publica(s) });
  if (request.method !== 'POST') return json({ error: 'Usá POST.' }, 405);
  if (op === 'unirse') {
    const cod = String(body.cod || '');
    if (!/^DT1-[A-Za-z0-9_-]{10,200}$/.test(cod)) return json({ error: 'Ese código de equipo no es válido.' }, 400);
    if (s.equipos.some(e => e.cod === cod)) return json({ ok: true, sala: publica(s) });
    if (s.cerrada) return json({ error: 'La inscripción ya está cerrada.' }, 409);
    if (s.equipos.length >= s.cupo) return json({ error: 'La sala está completa.' }, 409);
    s.equipos.push({ cod, t: Date.now() });
    await guardar(s);
    return json({ ok: true, sala: publica(s) });
  }
  if (op === 'cerrar') {
    if (String(body.clave || '') !== s.clave) return json({ error: 'Sólo quien creó la sala puede cerrar la inscripción.' }, 403);
    if (s.equipos.length < 2) return json({ error: 'Hacen falta al menos dos equipos.' }, 409);
    s.cerrada = true;
    await guardar(s);
    return json({ ok: true, sala: publica(s) });
  }
  return json({ error: 'op debe ser crear, ver, unirse o cerrar.' }, 400);
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json', ...CORS },
  });
}
