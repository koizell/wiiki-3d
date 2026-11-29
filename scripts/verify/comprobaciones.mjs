/**
 * Regresión dirigida: elegir observaciones, no adivinar qué significa Sí/No.
 * Ejecuta la aplicación real con Vite propio (puerto libre), sin build previo.
 * Uso: node scripts/verify/comprobaciones.mjs
 * COMPROBACIONES_EVIDENCIA permite separar las capturas de cada ejecución.
 */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { GUIAS } from '../../src/lib/guias.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const evidencia = resolve(process.env.COMPROBACIONES_EVIDENCIA
  ?? '/tmp/opencode/comprobaciones-2026-11-22');
const casos = [
  { slug: 'escala-stl', destino: '/wiki/tolerancias-y-encaje' },
  { slug: 'tolerancias-y-encaje', destino: '/wiki/warping-pla' },
  { slug: 'warping-pla', destino: '/wiki/separaciones-entre-capas' },
  { slug: 'torre-temperatura', destino: '/wiki/flow-rate' },
  { slug: 'ruta-de-calibracion', destino: '/wiki/tpu-flexible' },
];
const registros = [];
let servidor;
let navegador;

// Sólo crece el texto, no se reduce el viewport ni se escala una captura.
async function ampliarTexto(page) {
  await page.evaluate(() => {
    const medidas = [...document.querySelectorAll('body, body *')]
      .map(e => [e, parseFloat(getComputedStyle(e).fontSize)]);
    for (const [e, size] of medidas) e.style.fontSize = `${size * 2}px`;
  });
}

async function observacionesVisibles(page, guia) {
  const items = page.locator('#diagnostico .comprobacion');
  assert.equal(await items.count(), guia.diferencial.comprobaciones.length);
  for (const [i, c] of guia.diferencial.comprobaciones.entries()) {
    const item = items.nth(i);
    const grupo = item.getByRole('group', { name: `Responde a: ${c.mira}`, exact: true });
    assert.equal(await grupo.count(), 1, `${guia.slug}: la pregunta identifica las opciones`);
    for (const clave of ['si', 'no']) {
      const boton = grupo.locator(`.comprobacion-boton--${clave}`);
      assert.ok((await boton.innerText()).includes(c[clave]),
        `${guia.slug}: la opción ${clave} debe explicar la observación antes de elegir, no mostrar sólo Sí/No`);
      assert.equal(await boton.locator('.comprobacion-cara').innerText(), c[clave],
        'La observación se conserva íntegra, sin reescribir contenido técnico');
      assert.ok(await boton.isVisible(), 'Ambas opciones permanecen disponibles');
      const layout = await boton.evaluate(e => {
        const s = getComputedStyle(e);
        return { width: e.clientWidth, scrollWidth: e.scrollWidth,
          height: e.clientHeight, scrollHeight: e.scrollHeight,
          minHeight: e.getBoundingClientRect().height, overflow: s.overflowY };
      });
      assert.ok(layout.minHeight >= 44, 'Superficie táctil de al menos 44 px');
      assert.ok(layout.scrollWidth <= layout.width + 1 && layout.scrollHeight <= layout.height + 1,
        `Texto sin recorte ni scroll interno: ${JSON.stringify(layout)}`);
    }
    const cajas = await grupo.locator('button').evaluateAll(es => es.map(e => e.getBoundingClientRect().toJSON()));
    assert.ok(cajas[1].top >= cajas[0].bottom, 'Las dos observaciones se disponen en una columna');
  }
  const texto = await page.locator('#diagnostico').innerText();
  assert.doesNotMatch(texto, /ES ESTE PROBLEMA|ES OTRO PROBLEMA|Si las tres dicen que no|Si has contestado «no», el problema es otro/,
    'La plantilla no transforma una selección en diagnóstico');
}

async function focoVisible(page, boton) {
  assert.ok(await boton.evaluate(e => document.activeElement === e), 'Se conserva el foco');
  const foco = await boton.evaluate(e => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    const x = r.x + r.width / 2;
    const y = Math.min(r.bottom - 8, Math.max(r.top + 8, r.top + r.height / 2));
    return { visible: r.top >= 0 && r.bottom <= innerHeight
      && e.contains(document.elementFromPoint(x, y))
      && e.contains(document.elementFromPoint(x, r.bottom - 4)),
    outline: s.outlineStyle, outlineWidth: parseFloat(s.outlineWidth) };
  });
  assert.ok(foco.visible, 'La opción enfocada no queda bajo una barra fija');
  assert.ok(foco.outline !== 'none' && foco.outlineWidth > 0, 'El foco de teclado es visible');
}

try {
  await mkdir(evidencia, { recursive: true });
  servidor = await createServer({ root, logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, open: false } });
  await servidor.listen();
  const base = servidor.resolvedUrls.local[0];
  navegador = await chromium.launch();
  for (const { slug, destino } of casos) {
    const guia = GUIAS.find(g => g.slug === slug);
    assert.ok(guia);
    for (const width of [390, 1440]) {
      for (const escala of [1, 2]) {
        const nombre = `${slug}-${width}-texto${escala * 100}`;
        const ctx = await navegador.newContext({
          viewport: { width, height: 900 }, reducedMotion: 'reduce',
        });
        try {
          // No anuncios ni telemetría remota: la UI y los datos son locales reales.
          await ctx.route(/^https?:\/\//, route =>
            new URL(route.request().url()).origin === new URL(base).origin
              ? route.continue()
              : route.fulfill({ status: 200, body: '' }));
          const page = await ctx.newPage();
          const errores = [];
          page.on('pageerror', e => errores.push(e.message));
          await page.goto(`${base}wiki/${slug}`, { waitUntil: 'networkidle' });
          await page.locator('#diagnostico').waitFor();
          assert.equal(
            await page.locator('.guia-paso-estado').first().innerText(),
            `${guia.diferencial.comprobaciones.length} preguntas`,
            `${guia.slug}: el recorrido debe contar las preguntas del diferencial`,
          );
          if (escala === 2) await ampliarTexto(page);
          assert.equal(await page.locator('#diagnostico button[aria-pressed=true]').count(), 0);
          assert.equal(await page.locator('.diferencial-salida').count(), 0);

          // Sin contestar el diferencial, las variables y las acciones siguen operables.
          // Los ajustes opcionales viven en un desplegable nativo; se abre para probar
          // que el contrato completo sigue disponible, no para saltarse la progresión.
          const opcionales = page.locator('.variables-opcionales');
          if ((await opcionales.count()) > 0 && !(await opcionales.evaluate((el) => el.open))) {
            await opcionales.locator('summary').click();
          }
          const variables = page.locator('#montaje .variable');
          for (let i = 0; i < await variables.count(); i++) {
            await variables.nth(i).getByRole('button').first().click();
          }
          const accionesAntes = await page.locator('#recomendacion').innerText();
          assert.ok(await page.locator('#recomendacion .accion').count() > 0,
            'No se exige contestar el diferencial ni subir archivo para obtener acciones');
          registros.push({ nombre, accionesAntes });
          await page.locator('#diagnostico .comprobacion').first().scrollIntoViewIfNeeded();
          await page.screenshot({ path: `${evidencia}/${nombre}-inicial.png` });

          // Este assert falla en la UI antigua: el botón sólo muestra Sí/No.
          await observacionesVisibles(page, guia);
          const si = page.locator('.comprobacion-boton--si').first();
          const no = page.locator('.comprobacion-boton--no').first();
          await si.focus();
          await page.keyboard.press('Tab');
          await focoVisible(page, no);
          await page.keyboard.press('Space');
          assert.equal(await no.getAttribute('aria-pressed'), 'true');
          assert.equal(await si.getAttribute('aria-pressed'), 'false');
          assert.equal(await page.locator('#diagnostico button[aria-pressed=true]').count(), 1);
          assert.ok((await no.innerText()).includes('Seleccionada'));
          await focoVisible(page, no);
          await observacionesVisibles(page, guia);
          assert.equal(await page.locator('.diferencial-salida a').getAttribute('href'), destino,
            'Una sola negativa ofrece el destino existente, sin exigir todas');
          assert.ok((await page.locator('.diferencial-salida a').innerText()).includes(guia.diferencial.siNo.etiqueta));
          await page.screenshot({ path: `${evidencia}/${nombre}-seleccion.png` });

          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Enter');
          assert.equal(await si.getAttribute('aria-pressed'), 'true');
          assert.equal(await no.getAttribute('aria-pressed'), 'false');
          assert.equal(await page.locator('.diferencial-salida').count(), 0);
          await focoVisible(page, si);
          await observacionesVisibles(page, guia);

          for (const boton of await page.locator('.comprobacion-boton--no').all()) await boton.click();
          assert.equal(await page.locator('#diagnostico button[aria-pressed=true]').count(),
            guia.diferencial.comprobaciones.length);
          assert.equal(await page.locator('.diferencial-salida a').getAttribute('href'), destino);
          await observacionesVisibles(page, guia);
          assert.equal(await page.locator('#recomendacion').innerText(), accionesAntes,
            'Contestar/cambiar comprobaciones no altera acciones para las mismas variables');
          await page.locator('.diferencial-salida a').click();
          await page.waitForURL(url => url.pathname === destino);
          const guiaDestino = GUIAS.find(g => `/wiki/${g.slug}` === destino);
          await page.getByText(guiaDestino.diferencial.comprobaciones[0].mira, { exact: true }).waitFor();
          assert.equal(await page.locator('#diagnostico button[aria-pressed=true]').count(), 0,
            'La alternativa se abre sin heredar las selecciones de la guía anterior');
          assert.deepEqual(errores, [], 'Sin errores de aplicación');
          console.log(`OK ${nombre}: observaciones, teclado, una/todas negativas, cambio, destino y acciones intactas`);
        } finally {
          await ctx.close();
        }
      }
    }
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  try {
    await writeFile(`${evidencia}/resultados.json`, JSON.stringify(registros, null, 2));
  } finally {
    try { await navegador?.close(); }
    finally { await servidor?.close(); }
  }
}
