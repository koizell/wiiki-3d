/**
 * Autocomprobación de `revision.mjs`: rompe el sitio a propósito, una vez por
 * comprobación, y comprueba que el script se da cuenta.
 *
 * **Por qué existe.** Una comprobación que nunca ha fallado no está
 * comprobada: puede que mire la cosa equivocada y siempre pase. La regla del
 * repo es que cada comprobación nueva se rompe a propósito una vez y se ve el
 * rojo. Eso, hecho a mano, se hace una vez y luego se olvida; aquí está en
 * código, y se puede repetir en cualquier momento.
 *
 * **Cómo funciona.** Se copia `dist/` (y `src/` cuando la mutación lo pide) a
 * un directorio temporal, se aplica **una** mutación, y se ejecuta
 * `revision.mjs` contra esa copia. Se espera que **falle** (código de salida 1)
 * y que el mensaje mencione lo que se rompió.
 *
 * Ninguna mutación toca el repositorio: todo ocurre en `/tmp`.
 *
 * ```bash
 * node scripts/verify/revision-selftest.mjs
 * ```
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = new URL('../../', import.meta.url).pathname;
const distReal = join(raiz, 'dist');
const srcReal = join(raiz, 'src');
const docsReal = join(raiz, 'docs');
const readmeReal = join(raiz, 'scripts/verify/README.md');
const script = join(raiz, 'scripts/verify/revision.mjs');

const SIN_ADSENSE = 'Wiiki 3D no carga anuncios de AdSense.';
function editaMetaDePortada(dist, editar) {
  const ruta = join(dist, 'index.html');
  const html = readFileSync(ruta, 'utf8');
  const meta = html.match(/<meta name="google-adsense-account" content="ca-pub-\d{16}"\s*\/?>/)?.[0];
  assert.ok(meta, 'la copia de dist no contiene la meta de AdSense esperada');
  writeFileSync(ruta, editar(html, meta));
}

/**
 * Cada mutación: qué rompe y qué tiene que decir el script cuando lo ve.
 *
 * `dist` y `src` son ficheros de texto; `mutacion` los lee y los escribe.
 */
const MUTACIONES = [
  {
    nombre: 'una unidad de anuncio en una guía',
    espera: 'unidades de anuncio',
    muta: ({ dist }) => {
      const ruta = join(dist, 'wiki/warping-pla/index.html');
      const html = readFileSync(ruta, 'utf8').replace(
        '</body>',
        '<ins class="adsbygoogle" data-ad-client="ca-pub-1976099124866284" data-ad-slot="123"></ins></body>',
      );
      writeFileSync(ruta, html);
    },
  },
  {
    nombre: 'un iframe en la portada',
    espera: 'iframes',
    muta: ({ dist }) => {
      const ruta = join(dist, 'index.html');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace('</body>', '<iframe src="https://example.com"></iframe></body>'));
    },
  },
  {
    nombre: 'una guía escrita que no está registrada',
    espera: 'no registradas',
    usaSrc: true,
    muta: ({ src }) => {
      const registro = join(src, 'lib/guias.ts');
      const ligero = join(src, 'content/guias/registro-ligero.ts');
      // El registro completo y el ligero comparten los slugs. Se quitan de
      // ambos para que el módulo siga cargando y `revision.mjs` pueda detectar
      // la guía escrita pero no registrada, en vez de fallar por una referencia
      // rota o por un slug cuyo módulo ya no existe.
      writeFileSync(
        registro,
        readFileSync(registro, 'utf8')
          .replace(/^import \{ stringing \}.*\n/m, '')
          .replace(/^\s+stringing,\n/m, ''),
      );
      writeFileSync(
        ligero,
        readFileSync(ligero, 'utf8').replace(/^\s+'stringing',\n/m, ''),
      );
    },
  },
  {
    nombre: 'una guía registrada sin página exportada',
    espera: 'sin página',
    muta: ({ dist }) => {
      rmSync(join(dist, 'wiki/torre-temperatura/index.html'));
      const ruta = join(dist, 'sitemap.xml');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace(/<url><loc>https:\/\/wiiki-3d\.com\/wiki\/torre-temperatura\/<\/loc>[^<]*<\/url>\s*/, ''));
    },
  },
  {
    nombre: 'una página indexable fuera del sitemap',
    espera: 'ausentes del sitemap',
    muta: ({ dist }) => {
      const ruta = join(dist, 'sitemap.xml');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace(/<url><loc>https:\/\/wiiki-3d\.com\/taller\/<\/loc><\/url>\s*/, ''));
    },
  },
  {
    nombre: 'una página con noindex en el sitemap',
    espera: 'no deberían estar',
    muta: ({ dist }) => {
      const ruta = join(dist, 'sitemap.xml');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace('</urlset>', '<url><loc>https://wiiki-3d.com/historial/</loc></url></urlset>'));
    },
  },
  {
    nombre: 'la privacidad sin el estado actual de AdSense',
    espera: 'debería decir que Wiiki 3D no carga anuncios de AdSense',
    muta: ({ dist }) => {
      const ruta = join(dist, 'privacidad/index.html');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace(SIN_ADSENSE, ''));
    },
  },
  {
    nombre: 'la privacidad afirma que hay anuncios activos sin que los haya',
    espera: 'la privacidad afirma que ya hay anuncios',
    muta: ({ dist }) => {
      const ruta = join(dist, 'privacidad/index.html');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace(
        SIN_ADSENSE,
        `${SIN_ADSENSE} Wiiki 3D ya carga anuncios de AdSense.`,
      ));
    },
  },
  {
    nombre: 'la privacidad dice que no carga anuncios de AdSense cuando hay una unidad',
    espera: 'sigue diciendo que no carga anuncios de AdSense',
    muta: ({ dist }) => {
      const ruta = join(dist, 'wiki/warping-pla/index.html');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace('</body>', '<ins class="adsbygoogle" data-ad-client="ca-pub-1"></ins></body>'));
    },
  },
  {
    nombre: 'la privacidad reintroduce la ausencia categórica de publicidad',
    espera: 'no debe afirmar de forma categórica',
    muta: ({ dist }) => {
      const ruta = join(dist, 'privacidad/index.html');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace(
        SIN_ADSENSE,
        `${SIN_ADSENSE} Hoy esta aplicación no muestra publicidad.`,
      ));
    },
  },
  {
    nombre: 'la privacidad promete que no se instalarán cookies',
    espera: 'la privacidad no debe prometer que no hay cookies',
    muta: ({ dist }) => {
      const ruta = join(dist, 'privacidad/index.html');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace(
        SIN_ADSENSE,
        `${SIN_ADSENSE} Nunca se instalarán cookies.`,
      ));
    },
  },
  {
    nombre: 'la privacidad sin la cláusula de cookies de terceros',
    espera: 'ninguna frase dice que terceros pueden colocar y leer cookies',
    muta: ({ dist }) => {
      const ruta = join(dist, 'privacidad/index.html');
      const html = readFileSync(ruta, 'utf8').replace(
        'terceros —incluido Google— podrán colocar y leer cookies',
        'Google podrá colocar y leer cookies',
      );
      writeFileSync(ruta, html);
    },
  },
  {
    nombre: 'la privacidad sin el enlace a la página de partners de Google',
    espera: 'ningún enlace a la página de partners',
    muta: ({ dist }) => {
      const ruta = join(dist, 'privacidad/index.html');
      const html = readFileSync(ruta, 'utf8').replace(/https:\/\/policies\.google\.com\/technologies\/partner-sites/g, 'https://example.com');
      writeFileSync(ruta, html);
    },
  },
  {
    nombre: 'ads.txt con el pub-ID y DIRECT en registros distintos',
    espera: 'ads.txt debe declarar un único registro google.com',
    muta: ({ dist }) => {
      const ruta = join(dist, 'ads.txt');
      const ads = readFileSync(ruta, 'utf8').replace(
        /^(google\.com, pub-\d{16}), DIRECT, f08c47fec0942fa0$/m,
        '$1, RESELLER, f08c47fec0942fa0\notro.example, vendedor, DIRECT, f08c47fec0942fa0',
      );
      writeFileSync(ruta, ads);
    },
  },
  {
    nombre: 'ads.txt con el registro DIRECT de Google comentado',
    espera: 'ads.txt debe declarar un único registro google.com',
    muta: ({ dist }) => {
      const ruta = join(dist, 'ads.txt');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace(/^google\.com,/m, '# google.com,'));
    },
  },
  {
    nombre: 'la meta de AdSense se mueve al cuerpo de la página',
    espera: 'exactamente una meta google-adsense-account en <head>',
    muta: ({ dist }) => editaMetaDePortada(dist, (html, meta) => html.replace(meta, '').replace('</body>', `${meta}</body>`)),
  },
  {
    nombre: 'la meta de AdSense sólo está en un comentario',
    espera: 'exactamente una meta google-adsense-account en <head>',
    muta: ({ dist }) => editaMetaDePortada(dist, (html, meta) => html.replace(meta, `<!-- ${meta} -->`)),
  },
  {
    nombre: 'la meta de AdSense sólo está en una plantilla o en texto de script',
    espera: 'exactamente una meta google-adsense-account en <head>',
    muta: ({ dist }) => editaMetaDePortada(dist, (html, meta) =>
      html.replace(meta, `<template>${meta}</template><script>void '${meta}';</script>`)),
  },
  {
    nombre: 'la meta de AdSense está duplicada en el head',
    espera: 'exactamente una meta google-adsense-account en <head>',
    muta: ({ dist }) => editaMetaDePortada(dist, (html, meta) => html.replace(meta, `${meta}${meta}`)),
  },
  {
    nombre: 'la meta de AdSense tiene un pub-ID sin el prefijo ca-',
    espera: 'debe declarar ca-pub- seguido de 16 dígitos',
    muta: ({ dist }) => editaMetaDePortada(dist, (html, meta) => html.replace(meta, meta.replace('ca-pub-', 'pub-'))),
  },
  {
    nombre: 'la meta de AdSense tiene menos de 16 dígitos',
    espera: 'debe declarar ca-pub- seguido de 16 dígitos',
    muta: ({ dist }) => editaMetaDePortada(dist, (html, meta) => html.replace(meta, meta.replace(/\d{16}/, '123'))),
  },
  {
    nombre: 'la meta con un pub-ID distinto del de ads.txt',
    espera: 'la meta dice',
    muta: ({ dist }) => editaMetaDePortada(dist, (html, meta) =>
      html.replace(meta, meta.replace(/pub-(\d)/, (_, digito) => `pub-${digito === '0' ? '1' : '0'}`))),
  },
  {
    nombre: 'la etiqueta externa de AdSense reintroducida en la portada',
    espera: ['etiqueta externa de AdSense encontrada', 'sigue diciendo que no carga anuncios de AdSense'],
    muta: ({ dist }) => {
      const ruta = join(dist, 'index.html');
      const html = readFileSync(ruta, 'utf8').replace(
        '</head>',
        '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1976099124866284" crossorigin="anonymous"></script></head>',
      );
      writeFileSync(ruta, html);
    },
  },
  {
    nombre: 'un parámetro de Consent Mode v2 sin denegar',
    espera: 'falta ad_personalization',
    muta: ({ dist }) => {
      const ruta = join(dist, 'index.html');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace("ad_personalization: 'denied'", "ad_personalization: 'granted'"));
    },
  },
  {
    nombre: 'Consent Mode v2 quitado de la portada',
    espera: 'defaults, no 2',
    muta: ({ dist }) => {
      const ruta = join(dist, 'index.html');
      const html = readFileSync(ruta, 'utf8');
      const consent = html.match(/<script id="ga4-loader">[\s\S]*?<\/script>/)?.[0] ?? '';
      assert.ok(consent, 'la copia de dist no contiene el bloque de Consent Mode');
      writeFileSync(ruta, html.replace(consent, ''));
    },
  },
  {
    nombre: 'una página sin enlace a la política de privacidad',
    espera: 'no enlaza a la política de privacidad',
    muta: ({ dist }) => {
      const ruta = join(dist, 'taller/index.html');
      writeFileSync(ruta, readFileSync(ruta, 'utf8').replace(/href="\/privacidad"/g, 'href="/otra-cosa"'));
    },
  },
  {
    nombre: 'el inventario vuelve a exigir una cuota editorial vigente',
    espera: 'cuota de artículos o palabras como requisito vigente',
    usaDocs: true,
    muta: ({ docs }) => {
      const ruta = join(docs, 'adsense-paginas.json');
      const inventario = JSON.parse(readFileSync(ruta, 'utf8'));
      writeFileSync(ruta, `${JSON.stringify({
        ...inventario,
        checklist_pre_adsense: [
          ...(inventario.checklist_pre_adsense_historico ?? []),
          'Al menos 12-15 artículos de 800+ palabras con utilidad real',
        ],
      }, null, 2)}\n`);
    },
  },
  {
    nombre: 'la documentación vuelve a exigir la etiqueta externa retirada',
    espera: 'afirma que la etiqueta debe estar presente',
    usaDocs: true,
    muta: ({ verifyReadme }) => {
      const original = readFileSync(verifyReadme, 'utf8');
      const cambiado = original.replace(
        'la etiqueta externa de AdSense retirada',
        'la etiqueta presente',
      );
      assert.notEqual(cambiado, original, 'la copia de README no contiene la frase vigente que esta mutación debe romper');
      writeFileSync(verifyReadme, cambiado);
    },
  },
];

let pruebas = 0;

/** Primero, sin romper nada: una regresión documental real debe dar rojo aquí. */
{
  const temporal = mkdtempSync(join(tmpdir(), 'revision-selftest-'));
  try {
    const distCopia = join(temporal, 'dist');
    cpSync(distReal, distCopia, { recursive: true });
    execFileSync(process.execPath, ['--experimental-strip-types', script], { env: { ...process.env, DIST_DIR: distCopia }, encoding: 'utf8' });
    pruebas++;
    console.log('OK sin romper nada, el script pasa');
  } finally {
    rmSync(temporal, { recursive: true, force: true });
  }
}

for (const mutacion of MUTACIONES) {
  const temporal = mkdtempSync(join(tmpdir(), 'revision-selftest-'));
  try {
    const distCopia = join(temporal, 'dist');
    const docsCopia = join(temporal, 'docs');
    const readmeCopia = join(temporal, 'scripts/verify/README.md');
    cpSync(distReal, distCopia, { recursive: true });
    const entorno = { DIST_DIR: distCopia };

    if (mutacion.usaSrc) {
      const srcCopia = join(temporal, 'src');
      cpSync(srcReal, srcCopia, { recursive: true });
      entorno.SRC_DIR = srcCopia;
    }
    if (mutacion.usaDocs) {
      mkdirSync(docsCopia, { recursive: true });
      mkdirSync(join(temporal, 'scripts/verify'), { recursive: true });
      cpSync(join(docsReal, 'adsense-paginas.json'), join(docsCopia, 'adsense-paginas.json'));
      cpSync(readmeReal, readmeCopia);
      entorno.DOCS_DIR = docsCopia;
      entorno.VERIFY_README = readmeCopia;
    }
    mutacion.muta({ dist: distCopia, src: join(temporal, 'src'), docs: docsCopia, verifyReadme: readmeCopia });

    let salida = '';
    let codigo = 0;
    try {
      salida = execFileSync(process.execPath, ['--experimental-strip-types', script], { env: { ...process.env, ...entorno }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (error) {
      codigo = error.status ?? 1;
      salida = `${error.stdout ?? ''}${error.stderr ?? ''}`;
    }

    assert.equal(codigo, 1, `«${mutacion.nombre}»: el script pasó con código 0. No lo detectó.`);
    for (const mensaje of [mutacion.espera].flat()) {
      assert.ok(
        salida.includes(mensaje),
        `«${mutacion.nombre}»: el script falló, pero el mensaje no menciona «${mensaje}».\n${salida}`,
      );
    }
    pruebas++;
    console.log(`OK se ve fallar: ${mutacion.nombre}`);
  } finally {
    rmSync(temporal, { recursive: true, force: true });
  }
}

console.log(`AUTOCOMPROBACIÓN: ${pruebas}/${pruebas} pruebas aprobadas (${MUTACIONES.length} mutaciones + baseline).`);
