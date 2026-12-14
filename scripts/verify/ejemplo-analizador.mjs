/** Uso: npm run build && node scripts/verify/ejemplo-analizador.mjs */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { arrancarPreview } from './probe.mjs';

const rutaEjemplo = '/acerca-de/';
const enlaceInicio = 'Prueba el analizador con dos archivos de ejemplo';
const tituloEjemplo = 'Del G-code al coste: prueba el analizador';
const conGramos = 'analizador-sintetico-con-gramos.gcode';
const sinGramos = 'analizador-sintetico-sin-gramos.gcode';
const lineaGramos = '; filament used [g] = 37.5';
const servidor = await arrancarPreview(5296);

function entradaIndice(page) {
  return page.getByRole('navigation', { name: 'Índice de esta página' })
    .getByRole('link', { name: tituloEjemplo, exact: true });
}

async function descargar(page, etiqueta, nombre) {
  const descargaPendiente = page.waitForEvent('download');
  await page.getByRole('link', { name: etiqueta, exact: true }).click();
  const descarga = await descargaPendiente;
  assert.equal(descarga.suggestedFilename(), nombre);
  const buffer = await readFile(await descarga.path());
  const lineas = buffer.toString('utf8').trimEnd().split(/\r?\n/);
  assert(lineas.every((linea) => linea.startsWith(';')), `${nombre} sólo debe contener comentarios`);
  assert.match(lineas[0], /EJEMPLO SINTETICO.*NO IMPRIMIR/);
  return { archivo: { name: nombre, mimeType: 'text/plain', buffer }, lineas };
}

async function seleccionar(page, boton, archivo) {
  const selector = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: boton, exact: true }).click();
  await (await selector).setFiles(archivo);
  await page.getByRole('heading', { name: `Archivo: ${archivo.name}`, exact: true }).waitFor();
  await page.getByText('No se encontraron movimientos para dibujar.', { exact: true })
    .waitFor({ timeout: 8000 });
}

async function comprobarMetadatos(page, gramos) {
  const panel = page.getByRole('region', { name: 'Resultado del análisis' });
  await panel.getByRole('heading', { name: 'Metadatos de impresión' }).waitFor();
  const campos = {
    Material: 'PLA',
    Slicer: 'PrusaSlicer',
    'Temp. hotend': '210 °C',
    'Temp. cama': '60 °C',
    'Altura de capa': '0.2 mm',
    'Tiempo estimado': '1 h 30 min',
    Filamento: gramos,
  };
  for (const [campo, valor] of Object.entries(campos)) {
    const fila = panel.locator('.panel-data-row').filter({
      has: page.getByText(campo, { exact: true }),
    });
    const dato = await fila.locator('dd').evaluate((celda) => celda.firstChild?.textContent);
    assert.equal(dato, valor, campo);
  }
}

try {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-webgl'] });
  try {
    const estatico = await browser.newPage({ javaScriptEnabled: false });
    await estatico.goto(servidor.base);
    const enlace = estatico.getByRole('link', { name: enlaceInicio, exact: true });
    assert.equal(await enlace.getAttribute('href'), rutaEjemplo);
    await enlace.click();
    await entradaIndice(estatico).waitFor({ timeout: 5000 });
    await estatico.getByRole('heading', { name: tituloEjemplo, level: 2 }).waitFor();
    assert.match(await estatico.locator('#ejemplo-analizador').innerText(), /0,90 €/);
    const primero = await descargar(estatico, 'Descargar ejemplo con gramos (.gcode)', conGramos);
    const segundo = await descargar(estatico, 'Descargar ejemplo sin gramos (.gcode)', sinGramos);
    assert(primero.lineas.includes(lineaGramos), 'El primer archivo declara los gramos');
    assert.deepEqual(segundo.lineas, primero.lineas.filter((linea) => linea !== lineaGramos),
      'El segundo archivo sólo omite los gramos');
    await estatico.close();
    console.log('OK HTML sin JavaScript: enlace desde Inicio, índice, resultado y dos descargas que sólo difieren en los gramos');

    const page = await browser.newPage();
    const errores = [];
    page.on('pageerror', (error) => errores.push(error.message));
    const origen = new URL(servidor.base).origin;
    await page.route('**/*', (route) => new URL(route.request().url()).origin === origen
      ? route.continue() : route.abort());
    await page.goto(servidor.base);
    await page.getByRole('link', { name: enlaceInicio }).click();
    const ejemplo = page.locator('#root #ejemplo-analizador');
    await ejemplo.waitFor();
    const entrada = entradaIndice(page);
    const anclaIndice = await entrada.getAttribute('href');
    await entrada.click();
    assert.equal(new URL(page.url()).hash, anclaIndice);
    const destino = await ejemplo.evaluate((cuerpo) => {
      const seccion = cuerpo.parentElement;
      const { top } = seccion.getBoundingClientRect();
      return { id: seccion.id, enfocado: document.activeElement === seccion, visible: top >= 0 && top < innerHeight };
    });
    assert.deepEqual(destino, { id: anclaIndice.slice(1), enfocado: true, visible: true });
    console.log('OK Con JavaScript: el índice desplaza y enfoca la sección del ejemplo');
    await page.getByRole('link', { name: 'Abre el analizador en Inicio', exact: true }).click();
    await seleccionar(page, 'Seleccionar Archivo', primero.archivo);
    await comprobarMetadatos(page, '37.5 g');
    await page.getByRole('link', { name: 'Calcular el coste de filamento' }).click();
    await page.locator('.taller-resultado').getByText('(filamento principal)').waitFor({ timeout: 20000 });
    /*
     * La cuenta se reproduce leyendo el precio del catálogo de la propia línea,
     * en vez de fijarlo aquí: el catálogo cambia y esta prueba no debería
     * romperse por un precio nuevo. 37,5 g son 0,0375 kg.
     */
    // Intl separa el importe del símbolo con un espacio duro: se normaliza.
    const linea = (await page.locator('.taller-resultado').innerText())
      .split('\n').map((l) => l.replace(/\u00a0/g, ' ').trim()).find((l) => l.includes('(filamento principal)'));
    const [, gramos, precioKg] = linea.match(/^([\d.]+)g ÷ 1000 × ([\d.]+) €\/kg =/);
    assert.equal(gramos, '37.5', 'los gramos son los del G-code');
    const coste = (0.0375 * Number(precioKg)).toFixed(2).replace('.', ',');
    assert.equal(linea, `37.5g ÷ 1000 × ${Number(precioKg).toFixed(2)} €/kg = ${coste} € (filamento principal)`);
    console.log(`OK Con gramos: metadatos reconocidos y ${coste} € de filamento en Taller`);

    await page.getByRole('banner').getByRole('link', { name: 'wiiki-3d, ir al inicio' }).click();
    await seleccionar(page, 'Subir Archivo', segundo.archivo);
    await comprobarMetadatos(page, '—');
    await page.getByRole('link', { name: 'Calcular el coste de filamento' }).click();
    await page.getByText('Tu slicer no escribió los gramos consumidos. Sin ese dato no se puede calcular el coste.').waitFor();
    assert.equal(await page.getByPlaceholder('Ej: 25.00').count(), 0, 'sin gramos no se pide precio');
    assert.equal(await page.locator('.taller-resultado').count(), 0);
    assert.deepEqual(errores, [], 'El análisis de los dos ejemplos funciona sin WebGL ni errores de JavaScript');
    console.log('OK Sin gramos: mismos metadatos, guion en Filamento y ningún coste en Taller');
  } finally {
    await browser.close();
  }
} finally {
  servidor.detener();
}
