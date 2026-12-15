/**
 * Regresión del rediseño de portada y guía.
 *
 * Cubre los tres viewports de auditoría y los cortes 1023/1024/1199/1200. Exige
 * acción temprana, una sola lectura, divulgación progresiva, rail alcanzable y
 * paridad del HTML exportado sin JavaScript.
 */
import { chromium } from 'playwright';
import { arrancarPreview } from './probe.mjs';

const VIEWPORTS = [
  { nombre: 'escritorio', width: 1440, height: 900, portada: true },
  { nombre: 'tableta', width: 768, height: 1024, portada: true },
  { nombre: 'móvil', width: 390, height: 844, portada: true },
  { nombre: 'corte 1023', width: 1023, height: 768 },
  { nombre: 'corte 1024', width: 1024, height: 768 },
  { nombre: 'corte 1199', width: 1199, height: 667 },
  { nombre: 'corte 1200', width: 1200, height: 667 },
];

const servidor = await arrancarPreview();
const BASE = process.env.BASE_URL ?? servidor.base;
const navegador = await chromium.launch({ args: ['--no-sandbox'] });
const fallos = [];
let comprobaciones = 0;

function comprobar(nombre, ok, detalle = '') {
  comprobaciones++;
  if (!ok) fallos.push(`${nombre}${detalle ? ` -> ${detalle}` : ''}`);
  console.log(`${ok ? 'OK   ' : 'FALLA'} ${nombre}${detalle ? ` -> ${detalle}` : ''}`);
}

function intersectaViewport(caja, viewport) {
  return (
    !!caja &&
    caja.x + caja.width > 0 &&
    caja.x < viewport.width &&
    caja.y + caja.height > 0 &&
    caja.y < viewport.height
  );
}

try {
  for (const viewport of VIEWPORTS) {
    const contexto = await navegador.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      reducedMotion: 'reduce',
    });
    await contexto.route(/^https?:\/\//, (ruta) =>
      new URL(ruta.request().url()).origin === new URL(BASE).origin
        ? ruta.continue()
        : ruta.fulfill({ status: 200, contentType: 'text/plain', body: '' })
    );
    const page = await contexto.newPage();
    const errores = [];
    page.on('pageerror', (error) => errores.push(error.message));
    page.on('console', (mensaje) => {
      if (mensaje.type() === 'error') errores.push(mensaje.text());
    });

    if (viewport.portada) {
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
      await page.locator('.inicio-hero h1').waitFor();
      const portada = await page.evaluate(() => {
        const visibles = (selector) => [...document.querySelectorAll(selector)].filter((el) => {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return (
            cs.display !== 'none' &&
            cs.visibility !== 'hidden' &&
            r.width > 0 &&
            r.height > 0 &&
            r.right > 0 &&
            r.left < innerWidth &&
            r.bottom > 0 &&
            r.top < innerHeight
          );
        });
        const ctas = visibles('.inicio-cta').map((el) => {
          const r = el.getBoundingClientRect();
          return {
            texto: el.textContent?.replace(/\s+/g, ' ').trim() ?? '',
            href: el.getAttribute('href'),
            ancho: r.width,
            alto: r.height,
          };
        });
        return {
          titular: document.querySelector('.inicio-hero h1')?.textContent?.trim() ?? '',
          ctas,
          desborda: document.documentElement.scrollWidth > innerWidth,
        };
      });
      comprobar(`${viewport.nombre}: portada con dos CTA`, portada.ctas.length === 2, `${portada.ctas.length} visibles`);
      comprobar(
        `${viewport.nombre}: CTA de análisis y síntoma`,
        portada.ctas.some((cta) => /Analizar mi G-code/i.test(cta.texto)) &&
          portada.ctas.some((cta) => /Buscar un síntoma/i.test(cta.texto) && cta.href === '/wiki'),
        portada.ctas.map((cta) => `${cta.texto} -> ${cta.href ?? 'acción'}`).join(' | ')
      );
      comprobar(
        `${viewport.nombre}: CTA con objetivo táctil`,
        portada.ctas.every((cta) => cta.ancho >= 44 && cta.alto >= 44),
        portada.ctas.map((cta) => `${cta.ancho.toFixed(1)}×${cta.alto.toFixed(1)}`).join(' | ')
      );
      comprobar(`${viewport.nombre}: titular sin prometer predicción`, /Qué le pasa a tu impresión/i.test(portada.titular), portada.titular);
      comprobar(`${viewport.nombre}: portada sin overflow horizontal`, !portada.desborda);
    }

    await page.goto(`${BASE}/wiki/warping-pla`, { waitUntil: 'networkidle' });
    await page.locator('#diagnostico .comprobacion').first().waitFor();
    const guia = await page.evaluate(() => {
      const presente = (el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return (
          !el.closest('details:not([open])') &&
          cs.display !== 'none' &&
          cs.visibility !== 'hidden' &&
          r.width > 0 &&
          r.height > 0
        );
      };
      const primera = document.querySelector('#diagnostico .comprobacion-mira');
      const cabecera = document.querySelector('.guia-cabecera');
      const canvas = document.querySelector('.canvas-area');
      const stepper = document.querySelector('.guia-recorrido');
      const riel = document.querySelector('.riel');
      const opcionales = document.querySelector('.variables-opcionales');
      const conocimientoExtra = document.querySelector('.conocimiento-extra');
      return {
        primeraPregunta: primera?.getBoundingClientRect().top ?? null,
        cabecera: cabecera?.getBoundingClientRect().height ?? null,
        canvasInterno:
          !!canvas &&
          canvas.scrollHeight > canvas.clientHeight + 2 &&
          getComputedStyle(canvas).overflowY !== 'visible',
        canvasOverflow: canvas ? getComputedStyle(canvas).overflowY : null,
        documentoScrola: document.documentElement.scrollHeight > innerHeight + 2,
        stepperSticky: stepper ? getComputedStyle(stepper).position === 'sticky' : false,
        diagnosticosPresentes: [...document.querySelectorAll('.guia-diagnostico, .riel-bloque--diagnostico')].filter(presente).length,
        dibujoPresente: [...document.querySelectorAll('.guia-cabecera-dibujo')].filter(presente).length,
        ilustracionGrande: [...document.querySelectorAll('.guia-ilustracion')].filter(presente).length,
        railPresente: !!document.querySelector('.sidebar-right') && presente(document.querySelector('.sidebar-right')),
        rielOverflow: riel ? getComputedStyle(riel).overflowY : null,
        variablesOpcionales: !!opcionales,
        opcionalesAbiertas: !!opcionales?.open,
        conocimientoExtra: !!conocimientoExtra,
        conocimientoAbierto: !!conocimientoExtra?.open,
        desborda: document.documentElement.scrollWidth > innerWidth,
      };
    });
    const umbralPregunta = viewport.width >= 768 ? 600 : 800;
    comprobar(
      `${viewport.nombre}: primera pregunta antes de y=${umbralPregunta}`,
      guia.primeraPregunta !== null && guia.primeraPregunta < umbralPregunta,
      `y=${guia.primeraPregunta?.toFixed(1)}`
    );
    comprobar(
      `${viewport.nombre}: cabecera compacta`,
      guia.cabecera !== null && guia.cabecera <= (viewport.width < 640 ? 320 : 260),
      `${guia.cabecera?.toFixed(1)}px`
    );
    comprobar(`${viewport.nombre}: sin scroll interno en .canvas-area`, !guia.canvasInterno, guia.canvasOverflow);
    comprobar(`${viewport.nombre}: el documento es el scroll de lectura`, guia.documentoScrola);
    comprobar(`${viewport.nombre}: recorrido sticky`, guia.stepperSticky);
    comprobar(`${viewport.nombre}: un solo diagnóstico presente`, guia.diagnosticosPresentes === 1, `${guia.diagnosticosPresentes}`);
    comprobar(
      `${viewport.nombre}: una ilustración y no duplicada`,
      guia.dibujoPresente === 1 && guia.ilustracionGrande === 0,
      `dibujo=${guia.dibujoPresente}; grande=${guia.ilustracionGrande}`
    );
    comprobar(
      `${viewport.nombre}: variables opcionales agrupadas y cerradas`,
      guia.variablesOpcionales && !guia.opcionalesAbiertas
    );
    comprobar(
      `${viewport.nombre}: conocimiento completo y abierto sin marcar nada (catálogo)`,
      guia.conocimientoExtra && guia.conocimientoAbierto
    );

    const primeraVariable = page.locator('#montaje .variables--principales .variable').first();
    const cajaVariable = (await primeraVariable.count()) > 0
      ? await (async () => {
          await primeraVariable.scrollIntoViewIfNeeded();
          return primeraVariable.boundingBox();
        })()
      : null;
    comprobar(
      `${viewport.nombre}: la primera variable necesaria es alcanzable`,
      intersectaViewport(cajaVariable, viewport),
      cajaVariable ? `x=${cajaVariable.x.toFixed(1)}, y=${cajaVariable.y.toFixed(1)}` : 'sin variable'
    );

    if (viewport.width < 1024) {
      comprobar(`${viewport.nombre}: rail lateral colapsado`, !guia.railPresente);
    } else {
      comprobar(`${viewport.nombre}: rail resumen disponible`, guia.railPresente);
    }
    comprobar(`${viewport.nombre}: guía sin overflow horizontal`, !guia.desborda);

    // Sin marcar nada, la etapa 4 no es un estado vacío: es el catálogo
    // completo de acciones con sus condiciones (lo que estrecha marcar).
    const primeraAccion = page.locator('#recomendacion .accion').first();
    await primeraAccion.scrollIntoViewIfNeeded();
    const cajaAccion = await primeraAccion.boundingBox();
    comprobar(
      `${viewport.nombre}: la primera acción del catálogo es visible sin marcar nada`,
      intersectaViewport(cajaAccion, viewport),
      cajaAccion ? `${cajaAccion.width.toFixed(1)}×${cajaAccion.height.toFixed(1)}` : 'sin acción'
    );
    comprobar(
      `${viewport.nombre}: el catálogo trae acciones con condiciones, no sólo títulos`,
      (await page.locator('#recomendacion .accion-condiciones').count()) > 0
    );

    const pla = page.getByRole('button', { name: /^PLA(?:\s|$)/ });
    const coolPlate = page.getByRole('button', { name: /^Cool Plate(?:\s|$)/ });
    comprobar(`${viewport.nombre}: opción PLA accesible`, (await pla.count()) === 1);
    comprobar(`${viewport.nombre}: opción Cool Plate accesible`, (await coolPlate.count()) === 1);
    await pla.click();
    await coolPlate.click();
    comprobar(`${viewport.nombre}: PLA queda seleccionada`, (await pla.getAttribute('aria-pressed')) === 'true');
    comprobar(`${viewport.nombre}: Cool Plate queda seleccionada`, (await coolPlate.getAttribute('aria-pressed')) === 'true');
    await page.waitForTimeout(250);

    const acciones = await page.locator('#recomendacion .accion').evaluateAll((els) =>
      els.map((el) => ({
        orden: el.querySelector('.accion-orden')?.textContent?.trim() ?? '',
        fuentes: el.querySelectorAll('.accion-fuente').length,
      }))
    );
    comprobar(`${viewport.nombre}: PLA + Cool Plate produce acciones`, acciones.length >= 6, `${acciones.length}`);
    comprobar(
      `${viewport.nombre}: acciones numeradas y con una fuente`,
      acciones.every((accion, indice) => accion.orden === String(indice + 1).padStart(2, '0') && accion.fuentes === 1),
      acciones.map((accion) => `${accion.orden}/${accion.fuentes}`).join(' | ')
    );

    if (viewport.width === 1200 && viewport.height === 667) {
      const riel = page.locator('.riel');
      await riel.evaluate((el) => { el.scrollTop = el.scrollHeight; });
      await page.waitForTimeout(100);
      const ultimoBloque = page.locator('.riel-bloque').last();
      const cajaUltimo = await ultimoBloque.boundingBox();
      const medidaRiel = await riel.evaluate((el) => ({
        scrollTop: el.scrollTop,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        overflowY: getComputedStyle(el).overflowY,
      }));
      comprobar(
        '1200×667: el rail permite llegar al último bloque',
        intersectaViewport(cajaUltimo, viewport) && medidaRiel.scrollTop > 0 && /auto|scroll/.test(medidaRiel.overflowY),
        `scrollTop=${medidaRiel.scrollTop}; ${medidaRiel.scrollHeight}/${medidaRiel.clientHeight}; ${medidaRiel.overflowY}`
      );
    }

    comprobar(`${viewport.nombre}: sin errores de consola`, errores.length === 0, errores.join(' | '));
    await contexto.close();
  }

  // Los enlaces directos deben abrir sólo el desplegable que contiene el destino.
  for (const caso of [
    // `.conocimiento-extra` ya no sirve de control: sin respuestas nace
    // abierto (modo catálogo). «Entender el problema» sí permanece cerrado.
    { id: 'v-cama', selector: '#v-cama', noRelacionado: '.guia-contexto' },
    { id: 'c-riesgo', selector: '#c-riesgo', noRelacionado: '.variables-opcionales' },
  ]) {
    const contextoDirecto = await navegador.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    await contextoDirecto.route(/^https?:\/\//, (ruta) =>
      new URL(ruta.request().url()).origin === new URL(BASE).origin
        ? ruta.continue()
        : ruta.fulfill({ status: 200, contentType: 'text/plain', body: '' })
    );
    const paginaDirecta = await contextoDirecto.newPage();
    const erroresDirectos = [];
    paginaDirecta.on('pageerror', (error) => erroresDirectos.push(error.message));
    paginaDirecta.on('console', (mensaje) => {
      if (mensaje.type() === 'error') erroresDirectos.push(mensaje.text());
    });
    await paginaDirecta.goto(`${BASE}/wiki/warping-pla/#${caso.id}`, { waitUntil: 'networkidle' });
    await paginaDirecta.locator(caso.selector).waitFor({ state: 'attached' });
    await paginaDirecta.waitForTimeout(250);
    const directo = await paginaDirecta.evaluate((selector) => {
      const destino = document.querySelector(selector);
      const caja = destino?.getBoundingClientRect();
      return {
        existe: !!destino,
        cerrado: destino?.closest('details:not([open])')?.className ?? null,
        intersecta: !!caja && caja.right > 0 && caja.left < innerWidth && caja.bottom > 0 && caja.top < innerHeight,
        y: caja?.top ?? null,
        desborda: document.documentElement.scrollWidth > innerWidth,
      };
    }, caso.selector);
    const noRelacionadoAbierto = await paginaDirecta.locator(caso.noRelacionado).evaluate((el) => el.open);
    comprobar(`deep link #${caso.id}: destino presente`, directo.existe);
    comprobar(`deep link #${caso.id}: cadena de detalles abierta`, directo.existe && !directo.cerrado, directo.cerrado ?? 'abierta');
    comprobar(
      `deep link #${caso.id}: destino visible en viewport`,
      directo.intersecta,
      directo.y === null ? 'sin caja' : `y=${directo.y.toFixed(1)}`
    );
    comprobar(`deep link #${caso.id}: no abre detalles ajenos`, !noRelacionadoAbierto);
    comprobar(`deep link #${caso.id}: sin overflow horizontal`, !directo.desborda);
    comprobar(`deep link #${caso.id}: sin errores de consola`, erroresDirectos.length === 0, erroresDirectos.join(' | '));
    await contextoDirecto.close();
  }

  // El HTML canónico exportado debe conservar contenido, anclas y salto sin JS.
  const contextoSinJs = await navegador.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  await contextoSinJs.route(/^https?:\/\//, (ruta) =>
    new URL(ruta.request().url()).origin === new URL(BASE).origin
      ? ruta.continue()
      : ruta.fulfill({ status: 200, contentType: 'text/plain', body: '' })
  );
  const paginaSinJs = await contextoSinJs.newPage();
  await paginaSinJs.goto(`${BASE}/wiki/warping-pla/`, { waitUntil: 'domcontentloaded' });
  await paginaSinJs.locator('h1').waitFor();
  const estatico = await paginaSinJs.evaluate(() => ({
    h1: document.querySelectorAll('h1').length,
    pregunta: document.querySelector('#diagnostico .comprobacion-mira')?.textContent?.trim() ?? '',
    fuentes: document.querySelectorAll('.guia-fuentes-lista a').length,
    acciones: document.querySelectorAll('#recomendacion .accion').length,
    desborda: document.documentElement.scrollWidth > innerWidth,
    mainId: document.querySelector('main')?.id ?? null,
    skipHref: document.querySelector('.skip-link-static')?.getAttribute('href') ?? null,
  }));
  comprobar('sin JS: una H1 y primera pregunta presentes', estatico.h1 === 1 && estatico.pregunta.length > 0, estatico.pregunta);
  comprobar('sin JS: fuentes y acciones publicadas', estatico.fuentes > 0 && estatico.acciones > 0, `${estatico.fuentes} fuentes · ${estatico.acciones} acciones`);
  comprobar('sin JS: sin overflow horizontal', !estatico.desborda);
  comprobar('sin JS: salto al main exportado', estatico.skipHref === `#${estatico.mainId}` && !!estatico.mainId);
  await paginaSinJs.evaluate(() => document.body.focus());
  await paginaSinJs.keyboard.press('Tab');
  const focoEstatico = await paginaSinJs.evaluate(() => {
    const el = document.activeElement;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      cls: el.className || null,
      href: el.getAttribute('href'),
      visible: cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0,
      intersecta: r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight,
    };
  });
  comprobar('sin JS: primer Tab ofrece salto visible', focoEstatico.cls === 'skip-link-static' && focoEstatico.visible && focoEstatico.intersecta);
  await paginaSinJs.keyboard.press('Enter');
  comprobar('sin JS: Enter lleva al main', (await paginaSinJs.evaluate(() => document.activeElement?.id)) === estatico.mainId);
  await contextoSinJs.close();
} finally {
  await navegador.close();
  servidor.detener();
}

if (fallos.length > 0) {
  console.log(`\n${fallos.length} COMPROBACIONES FALLAN:`);
  for (const fallo of fallos) console.log(`  ✗ ${fallo}`);
  process.exit(1);
}
console.log(`\nTODAS LAS COMPROBACIONES PASAN (${comprobaciones})`);
