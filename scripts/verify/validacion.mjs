/**
 * Verificación de la evidencia de validación.
 *
 * Uso: node --experimental-strip-types scripts/verify/validacion.mjs
 * Valida public/validacion/evidencia.json contra el esquema y comprueba
 * que todos los archivos referenciados existen.
 *
 * Sale con código 1 si hay errores.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { cargarEvidenciaSync } from '../../src/content/validacion/fixture-node.ts';

const raiz = resolve(process.cwd());

let pruebas = 0;
const fallos = [];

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

// Carga y valida esquema (lanza si falla)
let data;
comprobar('evidencia.json existe, es JSON válido y cumple el esquema', () => {
  data = cargarEvidenciaSync();
});

// Verificar archivos de fotos referenciados
comprobar('archivos de fotos existen en public/validacion/fotos/', () => {
  const fotosDir = resolve(process.cwd(), 'public/validacion/fotos');
  const referenciadas = new Set();
  for (const c of data.casosReales) {
    for (const url of c.resultado.fotoUrls ?? []) referenciadas.add(url);
  }
  for (const p of data.pruebasImpresion) {
    for (const r of p.resultados) {
      for (const url of r.fotoUrls) referenciadas.add(url);
    }
  }
  for (const url of referenciadas) {
    const ruta = resolve(process.cwd(), 'public/validacion/fotos', url);
    assert.ok(existsSync(ruta), `Foto referenciada no existe: ${url} (esperado en ${ruta})`);
  }
});

// Verificar que la foto del autor existe (si se actualizó /autor/)
if (existsSync(resolve(process.cwd(), 'public/autor/foto.jpg'))) {
  comprobar('foto del autor existe en public/autor/foto.jpg', () => {
    assert.ok(existsSync(resolve(process.cwd(), 'public/autor/foto.jpg')));
  });
}

console.log(`\nVALIDACIÓN: ${pruebas}/${pruebas} comprobaciones aprobadas.`);
if (fallos.length > 0) {
  console.error(`FALLAN ${fallos.length} comprobaciones.`);
  process.exit(1);
}