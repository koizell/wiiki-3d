/**
 * Regresión de medición pública y privada con GA4 interceptado en dataLayer.
 *
 * No consulta ninguna cuenta: el navegador sustituye gtag por una sonda y todas
 * las peticiones externas se abortan. Se comprueban rutas, eventos mínimos y que
 * filename, G-code, trayectoria y texto de búsqueda no salen del navegador.
 * No acredita Enhanced Measurement ni la unicidad de page views en la cuenta
 * real de GA4: ese comportamiento sigue PENDIENTE de evidencia humana.
 *
 * Uso: node scripts/verify/eventos-analitica.mjs
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import ts from 'typescript';
import { arrancarPreview, TIMEOUT_COMPROBACION } from './probe.mjs';
import { crearGcodeSintetico } from './gcode-sintetico.mjs';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const CANARIO = 'CANARIO-PRIVADO-9f27';
const ESQUEMAS = {
  page_view: ['page_path', 'page_location'],
  wiki_search: ['results_count'],
  guide_start: ['guide_slug'],
  guide_variable_answer: ['guide_slug', 'variable_id', 'option_id'],
  guide_result_viewed: ['guide_slug', 'action_count'],
  guide_next_step: ['guide_slug', 'step'],
  source_link_click: ['guide_slug', 'source_host'],
  file_import: ['file_type'],
  analysis_complete: ['file_type'],
  analysis_error: ['file_type', 'error_kind'],
  cost_calculated: ['currency'],
  machine_selected: ['machine_slug'],
};

const servidor = await arrancarPreview(5293);
const origen = new URL(servidor.base).origin;
const nombresVistos = new Set();
let browser;
let pruebas = 0;
let fallos = 0;

async function instrumentar(context) {
  await context.addInitScript(() => {
    window.__eventosGA4 = [];
    window.__configGA4 = [];
    window.dataLayer = [];
    window.gtag = function gtag() {
      const args = Array.from(arguments);
      window.dataLayer.push(args);
      if (args[0] === 'event') {
        window.__eventosGA4.push({ nombre: args[1], parametros: args[2] ?? {} });
      }
      if (args[0] === 'config') {
        window.__configGA4.push({ id: args[1], parametros: args[2] ?? {} });
      }
    };
  });
  await context.route('**/*', (route) =>
    new URL(route.request().url()).origin === origen ? route.continue() : route.abort('blockedbyclient'),
  );
}

async function eventos(page) {
  const capturados = await page.evaluate(() => window.__eventosGA4 ?? []);
  for (const evento of capturados) nombresVistos.add(evento.nombre);
  return capturados;
}

async function irA(page, ruta) {
  await page.goto(new URL(ruta, servidor.base).href, { waitUntil: 'networkidle' });
  await page.locator('#root .canvas-area').waitFor({ state: 'attached' });
}

function exigirPaginas(capturados, rutas) {
  const paginas = capturados.filter((evento) => evento.nombre === 'page_view');
  assert.deepEqual(
    paginas.map((evento) => evento.parametros.page_path),
    rutas,
    'cada ruta pública debe producir exactamente una page_view manual',
  );
  for (const pagina of paginas) {
    const ubicacion = new URL(pagina.parametros.page_location);
    assert.equal(ubicacion.origin, origen, 'page_view debe usar el origen canónico del preview');
    assert.equal(ubicacion.search, '', 'page_location no debe incluir query');
    assert.equal(ubicacion.hash, '', 'page_location no debe incluir hash');
    assert.equal(
      pagina.parametros.page_location,
      new URL(pagina.parametros.page_path, origen).href,
      'page_location debe ser exactamente origin + pathname canónico',
    );
  }
}

function exigirPrivacidad(capturados) {
  for (const evento of capturados) {
    assert.ok(ESQUEMAS[evento.nombre], `evento no declarado: ${evento.nombre}`);
    const permitidas = ESQUEMAS[evento.nombre];
    for (const [clave, valor] of Object.entries(evento.parametros)) {
      assert.ok(permitidas.includes(clave), `${evento.nombre} envía la clave no permitida ${clave}`);
      assert(
        valor === null || ['string', 'number', 'boolean'].includes(typeof valor),
        `${evento.nombre}.${clave} debe ser un valor primitivo`,
      );
    }
    const carga = JSON.stringify(evento);
    assert.ok(!carga.includes(CANARIO), `${evento.nombre} filtró el canario privado`);
    assert.ok(!/filename|trayectoria|G1\s+X|consulta-sin-resultados/i.test(carga), `${evento.nombre} filtró datos sensibles`);
  }
}

async function probar(nombre, comprobacion) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
  });
  await instrumentar(context);
  const page = await context.newPage();
  page.setDefaultTimeout(TIMEOUT_COMPROBACION);
  pruebas++;
  try {
    await comprobacion(page);
    exigirPrivacidad(await eventos(page));
    console.log(`OK ${nombre}`);
  } catch (error) {
    fallos++;
    console.error(`FAIL ${nombre}\n${error.message}`);
  } finally {
    await context.close();
  }
}

try {
  browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });

  await probar('wrapper: valida nombres y elimina parámetros sensibles', async () => {
    const opcionesTs = {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    };
    const registro = await readFile(`${RAIZ}src/content/guias/registro-ligero.ts`, 'utf8');
    const registroJs = ts.transpileModule(registro, opcionesTs).outputText;
    const registroUrl = `data:text/javascript;base64,${Buffer.from(registroJs).toString('base64')}`;
    const fuente = await readFile(`${RAIZ}src/lib/analitica.ts`, 'utf8');
    const conRegistro = fuente.replace(
      "'../content/guias/registro-ligero.ts'",
      JSON.stringify(registroUrl),
    );
    const javascript = ts.transpileModule(conRegistro, opcionesTs).outputText;
    const modulo = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);
    assert.deepEqual(
      modulo.sanitizarParametros('file_import', {
        file_type: 'gcode',
        filename: `${CANARIO}.gcode`,
        gcode: `G1 X${CANARIO}`,
        trayectoria: [1, 2, 3],
        texto: CANARIO,
      }),
      { file_type: 'gcode' },
    );
    assert.deepEqual(
      modulo.sanitizarParametros('wiki_search', { query: CANARIO, results_count: 0 }),
      { results_count: 0 },
    );
    assert.deepEqual(modulo.sanitizarParametros('evento_no_permitido', { filename: CANARIO }), {});
    assert.equal(modulo.esRutaPublica('/historial/'), false);
    assert.equal(modulo.esRutaPublica('/proyectos?x=1'), false);
    assert.equal(modulo.esRutaPublica('/wiki/warping-pla/'), true);
    assert.equal(modulo.esRutaPublica(`/wiki/${CANARIO}`), false, 'un slug de guía desconocido no es público');
    assert.deepEqual(
      modulo.sanitizarParametros('page_view', {
        page_path: `/wiki/${CANARIO}`,
        page_location: `https://wiiki-3d.com/wiki/${CANARIO}`,
      }),
      {},
      'la page view debe descartar rutas de guía desconocidas',
    );
    assert.deepEqual(
      modulo.sanitizarParametros('page_view', {
        page_path: '/wiki',
        page_location: `https://wiiki-3d.com/wiki?q=${CANARIO}#resultados`,
      }),
      { page_path: '/wiki', page_location: 'https://wiiki-3d.com/wiki' },
      'page_location debe conservar sólo origin + pathname',
    );
    assert.deepEqual(modulo.sanitizarParametros('guide_start', { guide_slug: 'guia-inexistente' }), {});
    assert.deepEqual(
      modulo.sanitizarParametros('guide_variable_answer', {
        guide_slug: 'warping-pla',
        variable_id: 'tamaño',
        option_id: 'pequeña',
        filename: CANARIO,
      }),
      { guide_slug: 'warping-pla', variable_id: 'tamaño', option_id: 'pequeña' },
      'los IDs controlados admiten Unicode y siguen excluyendo filename',
    );
  });

  await probar('portada: una página manual, ubicación canónica y page view inicial desactivado', async (page) => {
    await irA(page, `/?token=${CANARIO}#inicio`);
    await page.locator('.inicio-ruta').waitFor();
    const capturados = await eventos(page);
    exigirPaginas(capturados, ['/']);
    const config = await page.evaluate(() => window.__configGA4);
    assert.equal(config.length, 1, 'GA4 sólo debe configurarse una vez');
    assert.equal(config[0].parametros.send_page_view, false, 'el page view inicial automático debe estar desactivado');
    assert.ok(!JSON.stringify(capturados).includes(CANARIO), 'la page_view no debe incluir query ni hash');
  });

  await probar('guía directa: una página y un guide_start', async (page) => {
    await irA(page, `/wiki/warping-pla/?q=${CANARIO}#montaje`);
    await page.locator('.guia').waitFor();
    const capturados = await eventos(page);
    exigirPaginas(capturados, ['/wiki/warping-pla']);
    assert.equal(capturados.filter((evento) => evento.nombre === 'guide_start').length, 1);
  });

  await probar('guía desconocida directa: cero page_view y ningún texto del slug', async (page) => {
    await irA(page, `/wiki/${CANARIO}`);
    await page.locator('.guia--vacia').waitFor();
    const capturados = await eventos(page);
    assert.deepEqual(capturados, [], 'una guía inexistente no debe producir telemetría');
    assert.ok(!JSON.stringify(capturados).includes(CANARIO));
  });

  await probar('transición SPA a guía desconocida: no filtra el slug', async (page) => {
    await irA(page, '/');
    await page.evaluate((slug) => {
      window.history.pushState({}, '', `/wiki/${slug}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, CANARIO);
    await page.waitForURL((url) => url.pathname === `/wiki/${CANARIO}`);
    await page.locator('.guia--vacia').waitFor();
    const capturados = await eventos(page);
    exigirPaginas(capturados, ['/']);
    assert.ok(!JSON.stringify(capturados).includes(CANARIO), 'el slug desconocido no puede llegar a dataLayer');
  });

  await probar('transición SPA: sin page_view duplicada', async (page) => {
    await irA(page, '/');
    await page.locator('.inicio-sintoma[href="/wiki/warping-pla"]').click();
    await page.waitForURL(/\/wiki\/warping-pla$/);
    await page.locator('.guia').waitFor();
    await page.evaluate(() => {
      window.__cargarGA4?.();
      window.__cargarGA4?.();
      window.__cargarGA4?.();
    });
    const capturados = await eventos(page);
    exigirPaginas(capturados, ['/', '/wiki/warping-pla']);
    assert.equal(capturados.filter((evento) => evento.nombre === 'guide_start').length, 1);
    assert.equal(capturados.filter((evento) => evento.nombre === 'guide_next_step').length, 1);
  });

  for (const ruta of ['/historial', '/proyectos/']) {
    await probar(`privada ${ruta}: cero páginas y eventos`, async (page) => {
      await irA(page, ruta);
      await page.locator('.canvas-area h1').waitFor();
      if (ruta === '/historial') {
        await page.locator('#file-upload').setInputFiles({
          name: `${CANARIO}.gcode`,
          mimeType: 'text/plain',
          buffer: Buffer.from(crearGcodeSintetico()),
        });
        await page.waitForTimeout(800);
      }
      assert.deepEqual(await eventos(page), [], 'una ruta privada no debe producir telemetría');
    });
  }

  await probar('privada→pública por SPA: sólo la página pública', async (page) => {
    await irA(page, '/historial');
    await page.locator('.canvas-area h1').waitFor();
    assert.deepEqual(await eventos(page), []);
    await page.locator('.logo').click();
    await page.waitForURL((url) => url.pathname === '/');
    await page.locator('.inicio-ruta').waitFor();
    exigirPaginas(await eventos(page), ['/']);
  });

  await probar('buscador: resultados sin texto de consulta', async (page) => {
    await irA(page, '/wiki');
    await page.locator('#wiki-buscar').fill(CANARIO);
    await page.waitForFunction(() => window.__eventosGA4.some((evento) => evento.nombre === 'wiki_search'));
    const capturados = await eventos(page);
    exigirPaginas(capturados, ['/wiki']);
    const busquedas = capturados.filter((evento) => evento.nombre === 'wiki_search');
    assert.ok(busquedas.length > 0, 'debe registrarse la búsqueda');
    for (const busqueda of busquedas) {
      assert.deepEqual(Object.keys(busqueda.parametros), ['results_count']);
      assert.equal(Number.isInteger(busqueda.parametros.results_count), true);
    }
  });

  await probar('guía: respuesta, resultado, siguiente paso y fuente sin datos sensibles', async (page) => {
    await irA(page, '/wiki/warping-pla/');
    await page.locator('.guia').waitFor();
    await page.locator('#v-material .chip').first().click();
    await page.locator('#v-chapa .chip').first().click();
    await page.getByRole('link', { name: 'Ir a las acciones' }).click();
    await page.locator('#recomendacion').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => window.__eventosGA4.some((evento) => evento.nombre === 'guide_result_viewed'));

    await page.evaluate((canario) => {
      const fuente = document.querySelector('.guia-fuentes-lista a');
      fuente.href = `https://example.invalid/fuente?token=${canario}`;
      document.addEventListener('click', (event) => {
        if (event.target.closest('.guia-fuentes-lista a')) event.preventDefault();
      }, true);
    }, CANARIO);
    await page.locator('.guia-fuentes-lista a').first().click();

    const capturados = await eventos(page);
    assert.equal(capturados.filter((evento) => evento.nombre === 'guide_start').length, 1);
    assert.equal(capturados.filter((evento) => evento.nombre === 'guide_variable_answer').length, 2);
    assert.equal(capturados.filter((evento) => evento.nombre === 'guide_next_step').length, 1);
    assert.equal(capturados.filter((evento) => evento.nombre === 'guide_result_viewed').length, 1);
    assert.equal(capturados.filter((evento) => evento.nombre === 'source_link_click').length, 1);
    const resultado = capturados.find((evento) => evento.nombre === 'guide_result_viewed');
    assert.ok(resultado.parametros.action_count > 0, 'el resultado visto debe tener acciones');
  });

  await probar('guía: tamaño/pequeña conserva todos los IDs controlados', async (page) => {
    await irA(page, '/wiki/warping-pla/');
    await page.locator('.guia').waitFor();
    await page.locator('#v-tamaño').getByRole('button', { name: /Pequeña o alta/ }).click();
    const capturados = await eventos(page);
    const respuestas = capturados.filter((evento) => evento.nombre === 'guide_variable_answer');
    assert.equal(respuestas.length, 1);
    assert.deepEqual(respuestas[0].parametros, {
      guide_slug: 'warping-pla',
      variable_id: 'tamaño',
      option_id: 'pequena',
    });
  });

  await probar('archivo, análisis, máquina y coste: sólo tipos y valores controlados', async (page) => {
    const gcode = crearGcodeSintetico()
      .replace('Generated with Cura_SteamEngine 5.4.0', 'generated by PrusaSlicer 2.7.0')
      .replace('; Material:PLA', '; filament_type = PLA\n; estimated printing time (normal mode) = 2m 56s')
      .replace('; TIME:176\n', '');
    await irA(page, '/');
    await page.locator('#file-upload').setInputFiles({
      name: `${CANARIO}.gcode`,
      mimeType: 'text/plain',
      buffer: Buffer.from(`${gcode}\n; ${CANARIO}\n`),
    });
    await page.locator('.panel-body').waitFor({ timeout: 15000 });
    await page.locator('#preflight-maquina').selectOption('bambu-p1s');
    await page.locator('main a[href="/taller"]').first().click();
    await page.waitForURL(/\/taller/);
    await page.locator('.taller-pro').waitFor();
    // El precio de venta del Taller Pro es un NumberInput sin id: su placeholder
    // es el ancla estable.
    await page.getByPlaceholder('Ej: 25.00').fill('25');
    await page.waitForFunction(() => window.__eventosGA4.some((evento) => evento.nombre === 'cost_calculated'));

    const capturados = await eventos(page);
    exigirPaginas(capturados, ['/', '/taller']);
    assert.equal(capturados.filter((evento) => evento.nombre === 'file_import').length, 1);
    assert.equal(capturados.filter((evento) => evento.nombre === 'analysis_complete').length, 1);
    assert.equal(capturados.filter((evento) => evento.nombre === 'machine_selected').length, 1);
    assert.equal(capturados.filter((evento) => evento.nombre === 'cost_calculated').length, 1);
    assert.deepEqual(capturados.find((evento) => evento.nombre === 'file_import').parametros, { file_type: 'gcode' });
    assert.deepEqual(capturados.find((evento) => evento.nombre === 'machine_selected').parametros, { machine_slug: 'bambu-p1s' });
    assert.deepEqual(capturados.find((evento) => evento.nombre === 'cost_calculated').parametros, { currency: 'EUR' });
  });

  await probar('error de análisis: motivo controlado, nunca el mensaje ni el archivo', async (page) => {
    await irA(page, '/');
    await page.locator('#file-upload').setInputFiles({
      name: `${CANARIO}-error.gcode`,
      mimeType: 'text/plain',
      buffer: Buffer.from(`; ${CANARIO}\nG1 X999\n`),
    });
    await page.getByRole('alert').filter({ hasText: /No se han encontrado metadatos/ }).waitFor();
    const capturados = await eventos(page);
    const errores = capturados.filter((evento) => evento.nombre === 'analysis_error');
    assert.equal(errores.length, 1, 'un análisis fallido debe producir un analysis_error');
    assert.deepEqual(errores[0].parametros, { file_type: 'gcode', error_kind: 'parse' });
  });

  await probar('cobertura: todos los eventos mínimos tienen regresión', async () => {
    for (const nombre of Object.keys(ESQUEMAS)) {
      assert.ok(nombresVistos.has(nombre), `falta cobertura del evento ${nombre}`);
    }
  });
} finally {
  await browser?.close();
  servidor.detener();
}

console.log(`\n${pruebas - fallos}/${pruebas} comprobaciones de eventos correctas; ${fallos} fallos.`);
process.exitCode = fallos ? 1 : 0;
