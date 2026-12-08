/**
 * Blindaje de la revisión de AdSense: comprueba lo que un revisor mira, y que
 * nada de lo que se prohibitions de AdSense se rompa por descuido.
 *
 * **Por qué un script y no una lista.** La lista de congelación del plan
 * (el plan local de auditoría §2.1) son ocho puntos que
 * dependen de que nadie se acuerde. Una comprobación que depende de la
 * memoria se rompe el día que hay prisa. Cada punto de la lista que se puede
 * mirar en el HTML exportado está aquí, mirado.
 *
 * **Qué mira, y qué no.** Este script no juzga la calidad del contenido: eso
 * lo hace una persona. Mira las cinco cosas que la política de AdSense
 * comprueba de forma mecánica:
 *
 * 1. Que no haya ni una unidad de anuncio mientras la revisión está en marcha.
 * 2. Que toda guía escrita esté publicada (una guía sin publicar es un 404).
 * 3. Que el sitemap coincida con lo que se exportó.
 * 4. Que la política de privacidad diga la verdad del día.
 * 5. Que la identidad de AdSense (`ads.txt` y meta) y los defaults de Consent
 *    Mode v2 se conserven, y que ninguna página exportada cargue la etiqueta
 *    externa retirada temporalmente.
 * 6. Que la documentación no convierta planes históricos en requisitos vigentes
 *    ni vuelva a exigir la etiqueta externa retirada.
 *
 * **Cómo se comprueba que comprueba.** Un script que nunca ha fallado no está
 * comprobado. Cada comprobación de este fichero se ha roto a propósito una
 * vez, sobre una copia de `dist/`, para ver el rojo. Para repetirlo:
 *
 * ```bash
 * cp -r dist /tmp/opencode/dist-roto
 * # <romper algo> en /tmp/opencode/dist-roto
 * DIST_DIR=/tmp/opencode/dist-roto node scripts/verify/revision.mjs  # sale con código 1
 * ```
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { REDIRECCIONES_LEGACY } from '../redirecciones-legacy.mjs';

const raiz = new URL('../../', import.meta.url).pathname;
const dist = resolve(process.env.DIST_DIR ?? join(raiz, 'dist'));
const src = resolve(process.env.SRC_DIR ?? join(raiz, 'src'));
const docs = resolve(process.env.DOCS_DIR ?? join(raiz, 'docs'));
const verifyReadme = resolve(process.env.VERIFY_README ?? join(raiz, 'scripts/verify/README.md'));

let pruebas = 0;
const fallos = [];

/**
 * Cada comprobación se ejecuta **todas**, aunque una falle.
 *
 * La primera versión se detenía en el primer error, y eso tenía un coste
 * concreto: al meter una unidad de anuncio, el script se paraba en
 * «ninguna unidad de anuncio» y nunca llegaba a «la privacidad coincide con lo
 * que el sitio muestra», que es justo la comprobación que avisa de que la
 * política y el sitio han divergido. Un script que para en el primer error
 * esconde los demás problemas, y aquí lo que interesa es verlos todos de una
 * vez.
 */
function comprobar(nombre, fn) {
  pruebas++;
  try {
    fn();
    console.log(`OK ${nombre}`);
  } catch (error) {
    fallos.push(nombre);
    console.log(`FALLA ${nombre}`);
    console.log(`  ${String(error.message).split('\n').join('\n  ')}`);
  }
}

/** Todos los `.html` de un directorio, en orden estable. */
function htmls(dir) {
  const salida = [];
  for (const nombre of readdirSync(dir).sort()) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) salida.push(...htmls(ruta));
    else if (nombre.endsWith('.html')) salida.push(ruta);
  }
  return salida;
}

/** El texto que lee una persona: sin etiquetas, sin scripts, sin estilos. */
function textoDe(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** La ruta pública de una página: `dist/wiki/warping-pla/index.html` → `/wiki/warping-pla/`. */
function rutaDe(fichero) {
  const dentro = fichero.slice(dist.length).replace(/\\/g, '/');
  const sinIndex = dentro.replace(/\/index\.html$/, '');
  return sinIndex === '' ? '/' : `${sinIndex}/`;
}

/*
 * Los puentes del blog antiguo no son páginas del renderizador: son ficheros
 * que declaran adónde va una URL muerta. Contarlos aquí rompería la aritmética
 * entre exportado, indexable y sitemap, y meterlos en el sitemap sería declarar
 * como contenido lo que no lo es. Su comprobación vive en
 * `scripts/verify/redirecciones.mjs`, que además verifica que ningún destino es
 * otro puente.
 */
const RUTAS_LEGACY = new Set(REDIRECCIONES_LEGACY.map((r) => r.desde));
const esPuenteLegacy = (fichero) => RUTAS_LEGACY.has(fichero.slice(dist.length).replace(/\\/g, '/'));
const paginas = htmls(dist).filter((fichero) => !esPuenteLegacy(fichero));
assert.ok(paginas.length > 0, `no hay HTML en ${dist}: ejecuta npm run build antes`);

const htmlPorRuta = new Map(paginas.map((f) => [rutaDe(f), f]));
const esNoindex = (ruta) => {
  const html = readFileSync(htmlPorRuta.get(ruta), 'utf8');
  return /<meta\s+name="robots"\s+content="noindex/i.test(html);
};

// ---------------------------------------------------------------------------
// 1 · Ni una unidad de anuncio mientras la revisión está en marcha.
// ---------------------------------------------------------------------------

/**
 * Las señales de una unidad de anuncio. Se buscan en el HTML **exportado**,
 * que es lo que el revisor descarga, y no sólo en el bundle: una unidad
 * inyectada por JavaScript al vuelo también la ve el revisor.
 */
const SENALES_DE_ANUNCIO = [
  { nombre: 'llamada a adsbygoogle.push()', regex: /adsbygoogle\s*\.\s*push\s*\(/i },
  { nombre: 'elemento <ins class="adsbygoogle">', regex: /<ins[^>]+class=["'][^"']*adsbygoogle/i },
  { nombre: 'marca de estado de anuncio', regex: /google_ad_status/i },
  { nombre: 'contenedor de anuncio de Google', regex: /<div[^>]+id=["']google_ads_iframe/i },
];

const anuncios = [];
for (const ruta of htmlPorRuta.keys()) {
  const html = readFileSync(htmlPorRuta.get(ruta), 'utf8');
  for (const { nombre, regex } of SENALES_DE_ANUNCIO) {
    if (regex.test(html)) anuncios.push(`${ruta}: ${nombre}`);
  }
}

const etiquetaExterna = /pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/i;
const paginasConEtiqueta = [...htmlPorRuta.keys()].filter((ruta) =>
  etiquetaExterna.test(readFileSync(htmlPorRuta.get(ruta), 'utf8')),
);

/**
 * Los `<iframe>` no son sólo anuncios: la política de *site behavior* prohíbe
 * anuncios en pantallas de salida o error, y un iframe en una pantalla de ese
 * tipo es exactamente el caso que se busca. El sitio no usa ninguno, así que
 * aquí cualquier iframe es una señal de alarma.
 */
const iframes = [...htmlPorRuta.keys()].filter((ruta) =>
  /<iframe/i.test(readFileSync(htmlPorRuta.get(ruta), 'utf8')),
);

comprobar('ninguna unidad de anuncio en el HTML exportado', () => {
  assert.deepEqual(anuncios, [], `unidades de anuncio encontradas:\n  ${anuncios.join('\n  ')}`);
});
comprobar('ningún <iframe> en el HTML exportado', () => {
  assert.deepEqual(iframes, [], `iframes en: ${iframes.join(', ')}`);
});

// ---------------------------------------------------------------------------
// 2 · Toda guía escrita está registrada y publicada.
// ---------------------------------------------------------------------------

/**
 * Una guía escrita y revisada que no está en el registro no se publica: su
 * fichero existe, pero no hay página, no hay enlace y el sitemap no la
 * menciona. Es un 404 disfrazado de trabajo hecho.
 *
 * Esto no es hipotético: la guía `stringing` se commitió sin registrar en
 * `src/lib/guias.ts`, y en producción `/wiki/stringing/` devolvía 404 con el
 * sitemap a 36 URLs en vez de 37.
 */
const { GUIAS } = await import(join(src, 'lib/guias.ts'));

const ficherosGuia = readdirSync(join(src, 'content/guias'))
  .filter((n) => n.endsWith('.ts') && !['tipos.ts', 'autor.ts', 'clusters.ts', 'registro-ligero.ts'].includes(n))
  .map((n) => n.replace(/\.ts$/, ''));

const registro = readFileSync(join(src, 'lib/guias.ts'), 'utf8');
const importadas = new Set(
  [...registro.matchAll(/from\s+'\.\.\/content\/guias\/([\w-]+)\.ts'/g)].map((m) => m[1]),
);

comprobar('toda guía escrita está registrada en el registro de la aplicación', () => {
  const olvidadas = ficherosGuia.filter((f) => !importadas.has(f));
  assert.deepEqual(olvidadas, [], `guías escritas y no registradas: ${olvidadas.join(', ')}`);
});

comprobar('toda guía registrada tiene página exportada', () => {
  const sinPagina = GUIAS.filter((g) => !existsSync(join(dist, 'wiki', g.slug, 'index.html'))).map((g) => g.slug);
  assert.deepEqual(sinPagina, [], `guías registradas y sin página: ${sinPagina.join(', ')}`);
});

// ---------------------------------------------------------------------------
// 3 · El sitemap coincide con lo que se exportó.
// ---------------------------------------------------------------------------

const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const enSitemap = new Set(
  [...sitemap.matchAll(/<loc>https:\/\/wiiki-3d\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/'),
);

comprobar('el sitemap lista todas las páginas indexables', () => {
  const faltan = [...htmlPorRuta.keys()].filter((ruta) => !esNoindex(ruta) && !enSitemap.has(ruta));
  assert.deepEqual(faltan, [], `páginas exportadas y ausentes del sitemap: ${faltan.join(', ')}`);
});

comprobar('el sitemap no lista ninguna página con noindex', () => {
  const sobran = [...enSitemap].filter((ruta) => !htmlPorRuta.has(ruta) || esNoindex(ruta));
  assert.deepEqual(sobran, [], `entradas del sitemap que no deberían estar: ${sobran.join(', ')}`);
});

comprobar('el sitemap y el exportado tienen el mismo número de URLs', () => {
  const indexables = [...htmlPorRuta.keys()].filter((ruta) => !esNoindex(ruta));
  assert.equal(enSitemap.size, indexables.length, `sitemap con ${enSitemap.size} URLs y ${indexables.length} páginas indexables`);
});

// ---------------------------------------------------------------------------
// 4 · La política de privacidad dice la verdad del día.
// ---------------------------------------------------------------------------

const privacidadHtml = readFileSync(htmlPorRuta.get('/privacidad/'), 'utf8');
const privacidad = textoDe(privacidadHtml);

// Sólo comprobamos señales en el HTML exportado, no la configuración de la cuenta.
const diceQueNoCargaAdSense = /\bno carga anuncios de AdSense\b/i.test(privacidad);
const afirmaAusenciaCategorica = /\b(?:no (?:muestra|mostramos|hay) publicidad|sin publicidad)\b/i.test(privacidad);
const prometeAusenciaCookies = /\b(?:sin cookies|no (?:hay|habrá|usamos|utilizamos|se usan|se instalan) cookies|nunca se instalarán cookies)\b/i.test(privacidad);
const haySenalesAdSense = anuncios.length > 0 || paginasConEtiqueta.length > 0;

comprobar('la privacidad coincide con lo que el sitio muestra', () => {
  assert.ok(
    !afirmaAusenciaCategorica,
    'la privacidad no debe afirmar de forma categórica que no muestra publicidad, que no hay publicidad o que está sin publicidad',
  );
  assert.ok(!prometeAusenciaCookies, 'la privacidad no debe prometer que no hay cookies');
  if (haySenalesAdSense) {
    assert.ok(!diceQueNoCargaAdSense, 'el HTML tiene unidades de anuncio o la etiqueta externa y la privacidad sigue diciendo que no carga anuncios de AdSense');
  } else {
    assert.doesNotMatch(
      privacidad,
      /\bWiiki 3D ya carga anuncios de AdSense\b/i,
      'la privacidad afirma que ya hay anuncios, pero el HTML no contiene unidades de anuncio ni la etiqueta externa de AdSense',
    );
    assert.ok(diceQueNoCargaAdSense, 'la privacidad debería decir que Wiiki 3D no carga anuncios de AdSense');
  }
});

/**
 * La cláusula que AdSense exige con su texto literal: "The privacy policy must
 * disclose to users that **third parties may be placing and reading cookies**
 * on your users' browsers".
 *
 * Se comprueba **por frase**, no por vecindad: que en la página aparezcan
 * «terceros» y «cookies» en algún sitio no dice nada. Lo que exige la
 * política es que la divulgación esté en una misma frase: que terceros pueden
 * colocar y leer cookies. Una comprobación por vecindad daba por buena una
 * página que sólo decía «los datos no se venden a terceros» al lado de un
 * párrafo que hablaba de cookies de analítica.
 */
comprobar('la privacidad divulga en una misma frase que terceros pueden colocar y leer cookies', () => {
  const frases = privacidad.split(/[.;]/);
  const cumple = frases.some((frase) =>
    /\bterceros(?: —incluido Google—)? (?:pueden|podrán) colocar y leer cookies\b/i.test(frase),
  );
  assert.ok(
    cumple,
    'ninguna frase dice que terceros pueden colocar y leer cookies. La política de AdSense exige esa divulgación.',
  );
});

comprobar('la privacidad enlaza a cómo usa Google la información de los sitios', () => {
  const enlaces = [...privacidadHtml.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  const sirve = enlaces.some((h) => h.includes('policies.google.com/technologies/partner-sites') || h.includes('google.com/policies/privacy/partners'));
  assert.ok(sirve, `ningún enlace a la página de partners de Google. Enlaces: ${enlaces.join(', ')}`);
});

// ---------------------------------------------------------------------------
// 5 · Identidad de AdSense conservada y etiqueta externa retirada.
// ---------------------------------------------------------------------------

const metaHome = readFileSync(join(dist, 'index.html'), 'utf8');
let pubDeAdsTxt;

comprobar('ads.txt declara un pub-ID en un registro DIRECT de Google', () => {
  const registro = /^google\.com[ \t]*,[ \t]*(pub-\d{16})[ \t]*,[ \t]*DIRECT[ \t]*,[ \t]*f08c47fec0942fa0$/;
  const pubs = readFileSync(join(dist, 'ads.txt'), 'utf8')
    .split(/\r?\n/)
    .map((linea) => linea.split('#', 1)[0].trim().match(registro)?.[1])
    .filter(Boolean);
  assert.equal(pubs.length, 1, 'ads.txt debe declarar un único registro google.com, pub-<16 dígitos>, DIRECT, f08c47fec0942fa0 sin comentar');
  [pubDeAdsTxt] = pubs;
});

/** Lee el head del exportador, sin confundir texto o plantillas con metadatos. */
function cuentasEnHead(html) {
  const sinBloques = html.replace(/<!--[\s\S]*?-->|<(script|style|title|noscript|template)(?=[\s>])[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');
  const head = sinBloques.match(/^\s*<!doctype html>\s*<html(?=[\s>])[^>]*>\s*<head(?=[\s>])[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1] ?? '';
  const cuentas = [];
  // Consume etiquetas completas para no leer una meta dentro de un atributo.
  for (const [, etiqueta, atributos] of head.matchAll(/<([a-z][\w:-]*)(?=[\s/>])((?:[^"'<>]|"[^"]*"|'[^']*')*)>/gi)) {
    if (etiqueta.toLowerCase() !== 'meta') continue;
    const campos = [...atributos.matchAll(/\s+([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)];
    const valor = (clave) => {
      const campo = campos.find(([, nombre]) => nombre.toLowerCase() === clave);
      return campo?.[2] ?? campo?.[3] ?? campo?.[4] ?? '';
    };
    if (valor('name').toLowerCase() === 'google-adsense-account') cuentas.push(valor('content'));
  }
  return cuentas;
}

comprobar('la meta de la portada declara el mismo pub-ID que ads.txt', () => {
  const cuentas = cuentasEnHead(metaHome);
  assert.equal(cuentas.length, 1, 'la portada debe declarar exactamente una meta google-adsense-account en <head>');
  const pubDeMeta = cuentas[0].match(/^ca-(pub-\d{16})$/)?.[1];
  assert.ok(pubDeMeta, 'la meta google-adsense-account debe declarar ca-pub- seguido de 16 dígitos');
  assert.ok(pubDeAdsTxt, 'no se puede comparar la meta: falta un registro DIRECT válido en ads.txt');
  assert.equal(pubDeMeta, pubDeAdsTxt, `la meta dice ${pubDeMeta} y ads.txt dice ${pubDeAdsTxt}`);
});

comprobar('ninguna página exportada contiene la etiqueta externa de AdSense', () => {
  assert.deepEqual(
    paginasConEtiqueta,
    [],
    `etiqueta externa de AdSense encontrada en: ${paginasConEtiqueta.join(', ')}`,
  );
});

/**
 * Consent Mode v2 con dos estados por defecto:
 *
 * 1. EEE, Reino Unido y Suiza: los cuatro parámetros en `denied`. Estos valores
 *    por defecto no acreditan una CMP ni una actualización real del consentimiento.
 * 2. Resto del mundo: la analítica se concede y la publicidad sigue denegada.
 *
 * El estado regional va primero. Google resuelve por especificidad de `region`
 * y no por orden, pero el orden declarado es el que documenta y el que se lee
 * de arriba abajo. La comprobación mira los dos bloques por separado para que
 * un `granted` de analítica no tape una publicidad concedida por error.
 */
const bloquesConsentimiento = [...metaHome.matchAll(/gtag\('consent', 'default',\s*\{([\s\S]*?)\}\);/g)]
  .map((m) => m[1]);

comprobar('Consent Mode v2 declara dos estados por defecto', () => {
  assert.equal(bloquesConsentimiento.length, 2, `hay ${bloquesConsentimiento.length} defaults, no 2`);
});

const consentimientoRegional = bloquesConsentimiento.find((bloque) => bloque.includes('region:'));
const consentimientoGlobal = bloquesConsentimiento.find((bloque) => !bloque.includes('region:'));

comprobar('el estado regional deniega los cuatro parámetros', () => {
  assert.ok(consentimientoRegional, 'no hay default con region');
  for (const parametro of ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage']) {
    assert.match(consentimientoRegional, new RegExp(`${parametro}\\s*:\\s*'denied'`), `falta ${parametro}: 'denied' en el estado regional`);
  }
  assert.match(consentimientoRegional, /wait_for_update:\s*500/, 'el estado regional no espera al aviso');
});

comprobar('el estado regional cubre el EEE, Reino Unido y Suiza', () => {
  assert.ok(consentimientoRegional, 'no hay default con region');
  const codigos = [...consentimientoRegional.matchAll(/'([A-Z]{2})'/g)].map((m) => m[1]);
  for (const obligado of ['ES', 'FR', 'DE', 'IT', 'PT', 'IS', 'LI', 'NO', 'GB', 'CH']) {
    assert.ok(codigos.includes(obligado), `falta ${obligado} en la región del aviso`);
  }
  assert.ok(codigos.length >= 32, `sólo ${codigos.length} códigos de región`);
});

comprobar('fuera del EEE la analítica se concede y la publicidad sigue denegada', () => {
  assert.ok(consentimientoGlobal, 'no hay default sin region');
  assert.match(consentimientoGlobal, /analytics_storage\s*:\s*'granted'/, 'la analítica no se concede fuera del EEE');
  for (const parametro of ['ad_storage', 'ad_user_data', 'ad_personalization']) {
    assert.match(consentimientoGlobal, new RegExp(`${parametro}\\s*:\\s*'denied'`), `falta ${parametro}: 'denied' fuera del EEE`);
  }
});

comprobar('la portada y las guías enlazan a la política de privacidad', () => {
  for (const ruta of ['/', '/taller/', '/acerca-de/', '/contacto/', ...GUIAS.map((g) => `/wiki/${g.slug}/`)]) {
    const html = readFileSync(htmlPorRuta.get(ruta), 'utf8');
    assert.ok(html.includes('href="/privacidad"'), `la página ${ruta} no enlaza a la política de privacidad`);
  }
});

// ---------------------------------------------------------------------------
// 6 · La documentación no reactiva planes ni etiquetas retirados.
// ---------------------------------------------------------------------------

/**
 * Las dos colecciones históricas conservan las metas editoriales de noviembre
 * para que no se pierda su procedencia. Fuera de ellas, una cuota de artículos
 * o palabras sería una afirmación vigente y esta puerta debe ponerse roja.
 */
const inventario = JSON.parse(readFileSync(join(docs, 'adsense-paginas.json'), 'utf8'));
const clavesHistoricas = new Set(['fase_3_articulos_historica', 'checklist_pre_adsense_historico']);
const inventarioVigente = Object.fromEntries(
  Object.entries(inventario).filter(([clave]) => !clavesHistoricas.has(clave)),
);

comprobar('el inventario no exige cuotas de artículos o palabras como requisito vigente', () => {
  assert.doesNotMatch(
    JSON.stringify(inventarioVigente),
    /(?:\b12\s*[-–—]\s*15\b|\b800\s*\+?\s*palabras\b|\bpalabras_(?:min|objetivo)\b)/i,
    'docs/adsense-paginas.json vuelve a presentar una cuota de artículos o palabras como requisito vigente; debe quedar en una colección histórica',
  );
});

const readmeVerificacion = readFileSync(verifyReadme, 'utf8');
comprobar('la documentación de verificación no exige la etiqueta externa retirada', () => {
  assert.doesNotMatch(
    readmeVerificacion,
    /\bla etiqueta presente\b|\bla etiqueta externa (?:debe|tiene que) estar presente\b/i,
    'scripts/verify/README.md afirma que la etiqueta debe estar presente; el build actual la mantiene retirada',
  );
  assert.match(
    readmeVerificacion,
    /etiqueta externa de AdSense[^\n]*retirada/i,
    'scripts/verify/README.md debe documentar que la etiqueta externa de AdSense está retirada',
  );
});

console.log(`REVISIÓN: ${pruebas - fallos.length}/${pruebas} comprobaciones aprobadas.`);
console.log(`  ${paginas.length} páginas exportadas · ${enSitemap.size} URLs en el sitemap · ${GUIAS.length} guías`);

if (fallos.length > 0) {
  console.error(`FALLAN ${fallos.length} comprobaciones: ${fallos.join(', ')}`);
  process.exit(1);
}
