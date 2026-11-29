/**
 * Regresión de GA4 en rutas privadas y de la navegación que las rodea.
 *
 * La carga directa debe dejar el documento sin dataLayer, gtag, script ni config;
 * entrar por SPA desde una ruta pública tiene que sustituir el documento, y salir
 * desde una privada debe conservarlo y cargar GA4 una sola vez.
 *
 * Uso: node scripts/verify/analitica.mjs
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import ts from 'typescript';
import { arrancarPreview, TIMEOUT_COMPROBACION } from './probe.mjs';

const GA_ID = 'G-6W0LKP3ETS';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const PRIVADAS = [
  '/historial',
  '/historial/',
  '/historial?x=1',
  '/historial#privado',
  '/proyectos',
  '/proyectos/',
];

function esPeticionGa4(url) {
  return (
    url.includes('googletagmanager.com/gtag/js') ||
    url.includes('google-analytics.com/g/collect')
  );
}

/** Estado de GA4 tal y como queda en el documento, sin crear sondas globales. */
async function estadoGa4(page) {
  return page.evaluate((id) => {
    const capa = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    const comandos = capa.map((entrada) => Array.from(entrada)[0]);
    return {
      loader: typeof window.__cargarGA4,
      scripts: document.querySelectorAll('script[data-ga4]').length,
      dataLayer: typeof window.dataLayer,
      gtag: typeof window.gtag,
      desactivado: window[`ga-disable-${id}`] === true,
      comandos,
      eventos: capa.filter((entrada) => Array.from(entrada)[0] === 'event').map((entrada) => ({
        nombre: Array.from(entrada)[1],
        parametros: Array.from(entrada)[2] ?? {},
      })),
      configuracion: capa.find((entrada) => Array.from(entrada)[0] === 'config')?.[2] ?? null,
      js: comandos.filter((comando) => comando === 'js').length,
      config: comandos.filter((comando) => comando === 'config').length,
      consentimiento: comandos.filter((comando) => comando === 'consent').length,
    };
  }, GA_ID);
}

function exigirPublico(estado, peticiones) {
  assert.equal(peticiones.length, 1, `GA4 debe hacer una petición; vio ${peticiones.length}`);
  assert.equal(estado.scripts, 1, 'debe existir un script[data-ga4]');
  assert.equal(estado.loader, 'function', 'debe exponerse window.__cargarGA4');
  assert.equal(estado.dataLayer, 'object', 'la ruta pública debe crear dataLayer');
  assert.equal(estado.gtag, 'function', 'la ruta pública debe crear gtag');
  assert.equal(estado.desactivado, false, 'GA4 no debe quedar desactivado en una ruta pública');
  assert.equal(estado.js, 1, 'gtag(js) debe ejecutarse una vez');
  assert.equal(estado.config, 1, 'gtag(config) debe ejecutarse una vez');
  assert.equal(estado.configuracion?.send_page_view, false, 'la config debe desactivar el page view inicial automático');
  assert.equal(estado.consentimiento, 2, 'Consent Mode debe inicializar sus dos regiones una vez');
  assert.deepEqual(
    estado.eventos.map((evento) => evento.nombre),
    ['page_view'],
    'una ruta pública sin interacción sólo debe emitir una page_view manual',
  );
}

function exigirPrivado(estado, peticiones) {
  assert.equal(peticiones.length, 0, `una ruta privada no debe pedir GA4; vio ${peticiones.length}`);
  assert.equal(estado.scripts, 0, 'una ruta privada no debe insertar script[data-ga4]');
  assert.equal(estado.dataLayer, 'undefined', 'una ruta privada no debe crear dataLayer');
  assert.equal(estado.gtag, 'undefined', 'una ruta privada no debe crear gtag');
  assert.equal(estado.config, 0, 'una ruta privada no debe enviar config');
  assert.deepEqual(estado.eventos, [], 'una ruta privada no debe enviar eventos');
  assert.equal(estado.desactivado, true, 'la ruta privada debe activar ga-disable');
  assert.equal(estado.loader, 'function', 'el puente debe existir incluso en una ruta privada');
}

/** Lee los seis enlaces públicos→privado y comprueba su atributo real en TSX. */
async function enlacesPublicosAPrivado() {
  const archivos = [
    'src/App.tsx',
    'src/components/Inicio.tsx',
    'src/components/Recientes.tsx',
    'src/routes/InfoRoute.tsx',
  ];
  const enlaces = [];

  for (const ruta of archivos) {
    const fuente = await readFile(`${RAIZ}${ruta}`, 'utf8');
    const arbol = ts.createSourceFile(ruta, fuente, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

    function visitar(nodo) {
      if (ts.isJsxOpeningElement(nodo) || ts.isJsxSelfClosingElement(nodo)) {
        const etiqueta = nodo.tagName.getText(arbol);
        if (etiqueta === 'Link' || etiqueta === 'NavLink') {
          const destino = nodo.attributes.properties.find(
            (atributo) => ts.isJsxAttribute(atributo) && atributo.name.text === 'to',
          );
          const rutaDestino = destino?.initializer && ts.isStringLiteral(destino.initializer)
            ? destino.initializer.text
            : null;
          if (rutaDestino === '/historial' || rutaDestino === '/proyectos') {
            const recarga = nodo.attributes.properties.some(
              (atributo) => ts.isJsxAttribute(atributo) && atributo.name.text === 'reloadDocument',
            );
            enlaces.push({ ruta, linea: arbol.getLineAndCharacterOfPosition(nodo.pos).line + 1, recarga });
          }
        }
      }
      ts.forEachChild(nodo, visitar);
    }

    visitar(arbol);
  }

  return enlaces;
}

const servidor = await arrancarPreview(5292);
const origen = new URL(servidor.base).origin;
let browser;
let pruebas = 0;
let fallos = 0;

async function probar(nombre, comprobacion) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
  });
  const peticionesGa4 = [];
  await context.route('**/*', async (route) => {
    const url = route.request().url();
    if (esPeticionGa4(url)) {
      peticionesGa4.push(url);
      await route.abort('blockedbyclient');
      return;
    }
    if (new URL(url).origin === origen) await route.continue();
    else await route.abort('blockedbyclient');
  });

  const page = await context.newPage();
  page.setDefaultTimeout(TIMEOUT_COMPROBACION);
  pruebas++;
  try {
    await comprobacion(page, peticionesGa4);
    console.log(`OK ${nombre}`);
  } catch (error) {
    fallos++;
    console.error(`FAIL ${nombre}\n${error.message}`);
  } finally {
    await context.close();
  }
}

async function irA(page, ruta) {
  await page.goto(new URL(ruta, servidor.base).href, { waitUntil: 'networkidle' });
  await page.locator('#root .canvas-area').waitFor({ state: 'attached' });
}

try {
  browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });

  await probar('portada: una carga GA4 y loader idempotente', async (page, peticiones) => {
    await irA(page, '/');
    await page.evaluate(() => {
      window.__cargarGA4?.();
      window.__cargarGA4?.();
      window.__cargarGA4?.();
    });
    exigirPublico(await estadoGa4(page), peticiones);
  });

  for (const ruta of PRIVADAS) {
    await probar(`privada directa ${ruta}: cero GA4`, async (page, peticiones) => {
      await irA(page, ruta);
      await page.locator('.canvas-area h1').waitFor({ state: 'attached' });
      await page.evaluate(() => {
        window.__cargarGA4?.();
        window.__cargarGA4?.();
      });
      exigirPrivado(await estadoGa4(page), peticiones);
    });
  }

  await probar('portada→historial sustituye el documento y no carga GA4', async (page, peticiones) => {
    await irA(page, '/');
    const peticionesPublicas = peticiones.length;
    assert.equal(peticionesPublicas, 1, 'la portada debe cargar GA4 una vez');
    await page.evaluate(() => {
      window.__marcadorDocumentoAnalitica = 'documento-publico';
    });
    await page.locator('main a[href="/historial"]').first().click();
    await page.waitForURL((url) => url.pathname === '/historial');
    await page.locator('.canvas-area h1').waitFor({ state: 'attached' });
    assert.equal(
      await page.evaluate(() => window.__marcadorDocumentoAnalitica ?? null),
      null,
      'el enlace público→privado debe recargar el documento',
    );
    assert.equal(peticiones.length, peticionesPublicas, 'el documento privado no debe añadir peticiones GA4');
    exigirPrivado(await estadoGa4(page), peticiones.slice(peticionesPublicas));
  });

  await probar('historial→portada conserva el documento y carga GA4 una vez', async (page, peticiones) => {
    await irA(page, '/historial');
    await page.locator('.canvas-area h1').waitFor({ state: 'attached' });
    exigirPrivado(await estadoGa4(page), peticiones);
    await page.evaluate(() => {
      window.__marcadorDocumentoAnalitica = 'documento-privado';
    });
    await page.locator('main a[href="/"].btn-primary').click();
    await page.waitForURL((url) => url.pathname === '/');
    await page.locator('.inicio-ruta').waitFor({ state: 'attached' });
    assert.equal(
      await page.evaluate(() => window.__marcadorDocumentoAnalitica ?? null),
      'documento-privado',
      'la navegación privada→pública debe seguir siendo SPA',
    );
    exigirPublico(await estadoGa4(page), peticiones);
  });

  await probar('los seis enlaces públicos→privado conservan reloadDocument', async () => {
    const enlaces = await enlacesPublicosAPrivado();
    assert.equal(enlaces.length, 6, `esperaba seis enlaces; vio ${enlaces.length}`);
    assert.deepEqual(
      enlaces.filter((enlace) => !enlace.recarga).map(({ ruta, linea }) => `${ruta}:${linea}`),
      [],
      'todos los enlaces públicos→privado deben declarar reloadDocument',
    );
  });

  await probar('privacidad: GA4 no se carga en historial ni proyectos', async (page) => {
    await irA(page, '/privacidad');
    const texto = (await page.locator('.wiki-info').innerText()).replace(/\s+/g, ' ');
    assert.match(texto, /GA4 no se carga en las rutas \/historial y \/proyectos/);
  });
} finally {
  await browser?.close();
  servidor.detener();
}

console.log(`\n${pruebas - fallos}/${pruebas} comprobaciones de analítica correctas; ${fallos} fallos.`);
process.exitCode = fallos ? 1 : 0;
