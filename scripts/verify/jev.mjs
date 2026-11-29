/**
 * Payload mínimo de Jev, límite del cuerpo en el Worker y privacidad exacta.
 * Sin red ni build: el Worker se ejercita con un `fetch` espía y las páginas con SSR.
 * Uso: node --experimental-strip-types scripts/verify/jev.mjs
 */
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import worker from '../../worker/src/index.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const LIMITE = 32_768;
const ORIGEN = 'https://wiiki-3d.test';
const ENV = { JEV_API_KEY: 'clave-de-prueba', ALLOWED_ORIGIN: ORIGEN };
const CAMPOS = ['material', 'bedTemp', 'layerHeight', 'hasOverhangs', 'overhangAngle'];
const EXCLUIDOS = ['filename', 'slicer', 'printTime', 'filamentUsed', 'filamentWeight', 'hotendTemp'];

let pruebas = 0;
let fallos = 0;
async function comprobar(nombre, fn) {
  pruebas++;
  try {
    await fn();
    console.log(`OK ${nombre}`);
  } catch (error) {
    fallos++;
    console.error(`FAIL ${nombre}\n${error.message}`);
  }
}

const texto = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
function seccion(html, titulo) {
  const match = html.match(new RegExp(`<section(?: [^>]*)?><h2>${titulo}</h2>([\\s\\S]*?)</section>`));
  assert.ok(match, `Existe la sección ${titulo}`);
  return match[1];
}
function render(Componente, props) {
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Componente, props)));
}
function streamDesdeTrozos(trozos, alLeer = () => {}) {
  let indice = 0;
  return new ReadableStream({
    pull(controlador) {
      alLeer();
      const trozo = trozos[indice++];
      if (trozo === undefined) {
        controlador.close();
        return;
      }
      controlador.enqueue(trozo);
    },
  }, { highWaterMark: 0 });
}
function peticion(tamano, { declarado = tamano, trozada = false } = {}) {
  const cuerpo = 'x'.repeat(tamano);
  const init = {
    method: 'POST',
    headers: {
      Origin: ORIGEN,
      'Content-Type': 'application/json',
      ...(declarado === null ? {} : { 'Content-Length': String(declarado) }),
    },
  };
  if (trozada) {
    const bytes = new TextEncoder().encode(cuerpo);
    init.body = streamDesdeTrozos([
      bytes.slice(0, 8_192),
      bytes.slice(8_192, 16_384),
      bytes.slice(16_384, 24_576),
      bytes.slice(24_576),
    ]);
    init.duplex = 'half';
  } else {
    init.body = cuerpo;
  }
  return new Request('https://worker.test/classify', init);
}
async function conFetchEspia(fn) {
  const original = globalThis.fetch;
  const llamadas = [];
  globalThis.fetch = async (url, init) => {
    llamadas.push({ url: String(url), body: init?.body });
    return new Response('{}', {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };
  try {
    return await fn(llamadas);
  } finally {
    globalThis.fetch = original;
  }
}

console.log('\n=== Jev mínimo, Worker y privacidad: RED→GREEN ===\n');

const vite = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
});
try {
  const { buildJevPayload } = await vite.ssrLoadModule('/src/services/JevService.ts');
  const metadata = Object.freeze({
    filename: 'pieza-privada.gcode',
    slicer: 'orca',
    material: 'PETG',
    hotendTemp: 235,
    bedTemp: 70,
    layerHeight: 0.16,
    printTime: 3_600,
    filamentUsed: 12.4,
    filamentWeight: 12.4,
    hasOverhangs: true,
    overhangAngle: 55,
  });
  const original = { ...metadata };

  await comprobar('Jev: state contiene exactamente los cinco campos y no muta metadata', () => {
    const payload = buildJevPayload(metadata);
    assert.deepEqual(payload.state, {
      material: 'PETG',
      bedTemp: 70,
      layerHeight: 0.16,
      hasOverhangs: true,
      overhangAngle: 55,
    });
    assert.deepEqual(Object.keys(payload.state).sort(), [...CAMPOS].sort());
    for (const campo of EXCLUIDOS) {
      assert.equal(Object.hasOwn(payload.state, campo), false, `No debe enviar ${campo}`);
    }
    assert.deepEqual(JSON.parse(JSON.stringify(payload)).state, payload.state);
    assert.notEqual(payload.state, metadata);
    assert.deepEqual(metadata, original);
  });

  await comprobar('Worker: Content-Length de 32 768 bytes pasa la comprobación de tamaño', async () => {
    await conFetchEspia(async (llamadas) => {
      const respuesta = await worker.fetch(peticion(LIMITE), ENV);
      assert.equal(respuesta.status, 200);
      assert.equal(llamadas.length, 1);
      assert.equal(llamadas[0].url, 'https://www.jevai.org/api/v1/decisions');
      assert.equal(llamadas[0].body, 'x'.repeat(LIMITE));
    });
  });

  await comprobar('Worker: Content-Length de 32 769 bytes devuelve 413 antes de leer o llamar upstream', async () => {
    await conFetchEspia(async (llamadas) => {
      let lecturas = 0;
      const init = {
        method: 'POST',
        headers: {
          Origin: ORIGEN,
          'Content-Type': 'application/json',
          'Content-Length': String(LIMITE + 1),
        },
        body: streamDesdeTrozos([new Uint8Array(LIMITE + 1)], () => { lecturas++; }),
        duplex: 'half',
      };
      const respuesta = await worker.fetch(new Request('https://worker.test/classify', init), ENV);
      assert.equal(respuesta.status, 413);
      assert.equal(lecturas, 0);
      assert.equal(llamadas.length, 0);
    });
  });

  await comprobar('Worker: cuerpo trozado sin Content-Length de 32 768 bytes pasa por bytes reales', async () => {
    await conFetchEspia(async (llamadas) => {
      const respuesta = await worker.fetch(peticion(LIMITE, { declarado: null, trozada: true }), ENV);
      assert.equal(respuesta.status, 200);
      assert.equal(llamadas.length, 1);
      assert.equal(new TextEncoder().encode(llamadas[0].body).byteLength, LIMITE);
    });
  });

  await comprobar('Worker: cuerpo trozado sin Content-Length de 32 769 bytes devuelve 413 y deja de leer', async () => {
    await conFetchEspia(async (llamadas) => {
      let lecturas = 0;
      const init = {
        method: 'POST',
        headers: { Origin: ORIGEN, 'Content-Type': 'application/json' },
        body: streamDesdeTrozos([
          new Uint8Array(16_384),
          new Uint8Array(16_384),
          new Uint8Array(1),
        ], () => {
          lecturas++;
          if (lecturas > 3) throw new Error('Se siguió leyendo después de superar el límite.');
        }),
        duplex: 'half',
      };
      const respuesta = await worker.fetch(new Request('https://worker.test/classify', init), ENV);
      assert.equal(respuesta.status, 413);
      assert.equal(lecturas, 3);
      assert.equal(llamadas.length, 0);
    });
  });

  const { default: Info } = await vite.ssrLoadModule('/src/routes/InfoRoute.tsx');
  const acerca = texto(render(Info, { pagina: 'acerca-de' }));
  const privacidad = render(Info, { pagina: 'privacidad' });
  const salida = texto(seccion(privacidad, 'Qué sale de tu navegador'));
  const conservacion = texto(seccion(privacidad, 'Conservación'));

  await comprobar('SSR Acerca de: enumera el envío mínimo y niega el envío de nombre y otros metadatos', () => {
    assert.match(acerca, /En modo real envía sólo el material, la temperatura de cama, la altura de capa y la configuración de soportes y voladizos al servicio de clasificación configurado\./);
    assert.match(acerca, /El archivo entero, el nombre del archivo y los demás metadatos no se envían\./);
    assert.doesNotMatch(acerca, /el nombre del archivo sí forma parte del envío/i);
  });

  await comprobar('SSR Privacidad: enumera sólo los cinco campos y excluye nombre y metadatos ajenos', () => {
    assert.match(salida, /la aplicación envía sólo el material, la temperatura de cama, la altura de capa y la configuración de soportes y voladizos a un servicio de análisis/);
    assert.match(salida, /El nombre del archivo y los metadatos no relacionados con esos cinco campos no se envían\./);
    assert.doesNotMatch(salida, /temperaturas, altura de capa, tiempo y filamento/);
    assert.doesNotMatch(salida, /nombre del archivo forma parte de los metadatos enviados/i);
  });

  await comprobar('SSR Conservación: no promete retención y declara plazos del proveedor no acreditados', () => {
    assert.match(conservacion, /Los plazos de conservación del proveedor del clasificador no están acreditados desde este repositorio\./);
    assert.doesNotMatch(privacidad, /no se conservan con fines propios más allá de esa respuesta/i);
  });
} finally {
  await vite.close();
}

console.log(`\n${pruebas - fallos}/${pruebas} comprobaciones Jev correctas; ${fallos} fallos.`);
process.exitCode = fallos ? 1 : 0;
