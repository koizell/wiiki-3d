import assert from 'node:assert/strict';
import { zipSync, strToU8 } from 'three/examples/jsm/libs/fflate.module.js';
import {
  ErrorLimiteArchivo,
  LIMITE_GCODE_BYTES,
  LIMITE_GENERICO_BYTES,
  LIMITE_3MF_BYTES,
  LIMITE_STL_BYTES,
  LIMITE_OBJ_BYTES,
  finBinarioSTL,
  leerZip3mfValidado,
  validarGcodeArchivo,
  validarGcodeTexto,
  validarObjArchivo,
  validarObjTexto,
  validarSTL,
  validarStlArchivo,
  validarTamanoArchivo,
  validarTamanoSTL,
  validarZip3mf,
} from '../../src/lib/limites-archivo.ts';
import { leerProyecto3mf } from '../../src/services/ThreeMfProyecto.ts';
import { analizarGcode, analizarGcodeDeArchivo } from '../../src/services/GcodeTrayectoria.ts';

let pruebas = 0;
async function probar(nombre, fn) {
  await fn();
  pruebas++;
  console.log(`  ok    ${nombre}`);
}

function assertLimite(fn, codigo) {
  assert.throws(fn, (error) => {
    assert.ok(error instanceof ErrorLimiteArchivo, `se esperaba ErrorLimiteArchivo, recibido ${error?.constructor?.name}`);
    assert.equal(error.codigo, codigo);
    assert.match(error.message, /l[ií]mite|metadatos|nombre/i);
    return true;
  });
}

async function assertLimiteAsync(promesa, codigo) {
  await assert.rejects(promesa, (error) => {
    assert.ok(error instanceof ErrorLimiteArchivo, `se esperaba ErrorLimiteArchivo, recibido ${error?.constructor?.name}`);
    assert.equal(error.codigo, codigo);
    assert.match(error.message, /l[ií]mite|metadatos|nombre/i);
    return true;
  });
}

function bytes(texto) {
  return new TextEncoder().encode(texto);
}

function archivoVirtual(nombre, tamano) {
  return { name: nombre, size: tamano };
}

function archivoDesdeTrozos(nombre, trozos) {
  let lecturas = 0;
  const tamano = trozos.reduce((total, trozo) => total + trozo.byteLength, 0);
  return {
    name: nombre,
    size: tamano,
    get lecturas() { return lecturas; },
    arrayBuffer() {
      const datos = new Uint8Array(tamano);
      let offset = 0;
      for (const trozo of trozos) {
        datos.set(trozo, offset);
        offset += trozo.byteLength;
      }
      return datos.buffer;
    },
    stream() {
      let indice = 0;
      return new ReadableStream({
        pull(controller) {
          lecturas++;
          if (indice === trozos.length) controller.close();
          else controller.enqueue(trozos[indice++]);
        },
      }, { highWaterMark: 0 });
    },
  };
}

function crc32(data) {
  let crc = 0xffffffff;
  for (const octeto of data) {
    crc ^= octeto;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** ZIP almacenado mínimo para duplicados, nombres inseguros y metadatos forjados. */
function zipManual(entradas) {
  const locales = [];
  const centrales = [];
  let offset = 0;
  for (const entrada of entradas) {
    const nombre = Buffer.from(entrada.nombre);
    const datos = Buffer.from(entrada.datos);
    const comprimido = entrada.comprimido ?? datos.length;
    const original = entrada.original ?? datos.length;
    const metodo = entrada.metodo ?? 0;
    const flags = 0x800;
    const local = Buffer.alloc(30 + nombre.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(flags, 6);
    local.writeUInt16LE(metodo, 8);
    local.writeUInt32LE(crc32(datos), 14);
    local.writeUInt32LE(comprimido, 18);
    local.writeUInt32LE(entrada.localOriginal ?? original, 22);
    local.writeUInt16LE(nombre.length, 26);
    nombre.copy(local, 30);

    const central = Buffer.alloc(46 + nombre.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(flags, 8);
    central.writeUInt16LE(metodo, 10);
    central.writeUInt32LE(crc32(datos), 16);
    central.writeUInt32LE(comprimido, 20);
    central.writeUInt32LE(original, 24);
    central.writeUInt16LE(nombre.length, 28);
    central.writeUInt32LE(offset, 42);
    nombre.copy(central, 46);

    locales.push(local, datos);
    centrales.push(central);
    offset += local.length + datos.length;
  }
  const directorio = Buffer.concat(centrales);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(entradas.length, 8);
  fin.writeUInt16LE(entradas.length, 10);
  fin.writeUInt32LE(directorio.length, 12);
  fin.writeUInt32LE(offset, 16);
  return Buffer.concat([...locales, directorio, fin]);
}

function stlAscii(caras, verticesExtra = []) {
  const faceta = [
    'facet normal 0 0 1',
    ' outer loop',
    ' vertex 0 0 0',
    ' vertex 1 0 0',
    ' vertex 0 1 0',
    ...verticesExtra.map((vertice) => ` vertex ${vertice}`),
    ' endloop',
    'endfacet',
  ].join('\n');
  return bytes(`solid prueba\n${Array.from({ length: caras }, () => faceta).join('\n')}\nendsolid prueba`);
}

function stlBinario(caras) {
  const buffer = new ArrayBuffer(84 + caras * 50);
  const vista = new DataView(buffer);
  new Uint8Array(buffer).set(bytes('solid binario'));
  vista.setUint32(80, caras, true);
  return buffer;
}

console.log('\n=== Límites de archivo: unitarias RED→GREEN ===\n');

await probar('tamaño exacto y +1 para G-code, 3MF, STL y OBJ', () => {
  for (const [nombre, limite] of [
    ['pieza.gcode', LIMITE_GCODE_BYTES],
    ['pieza.gco', LIMITE_GCODE_BYTES],
    ['pieza.3mf', LIMITE_3MF_BYTES],
    ['pieza.stl', LIMITE_STL_BYTES],
    ['pieza.obj', LIMITE_OBJ_BYTES],
  ]) {
    validarTamanoArchivo(archivoVirtual(nombre, limite));
    const extension = nombre.split('.').pop();
    const codigo = extension === 'gcode' || extension === 'gco'
      ? 'GCODE_TAMANO'
      : extension === '3mf' ? 'ZIP_3MF_TAMANO' : `${extension.toUpperCase()}_TAMANO`;
    assertLimite(() => validarTamanoArchivo(archivoVirtual(nombre, limite + 1)), codigo);
  }
  validarTamanoArchivo(archivoVirtual('desconocido.bin', LIMITE_GENERICO_BYTES));
  assertLimite(() => validarTamanoArchivo(archivoVirtual('desconocido.bin', LIMITE_GENERICO_BYTES + 1)), 'ARCHIVO_NO_SOPORTADO');
});

await probar('ZIP: comprimido, entradas, total y unidad exactos/+1', () => {
  const exacto = zipSync({ a: strToU8('abcd'), b: strToU8('ef') });
  const opciones = { comprimido: exacto.length, entradas: 2, total: 6, entrada: 4 };
  assert.deepEqual(validarZip3mf(exacto, opciones), { entradas: 2, total: 6, placas: [] });
  assertLimite(() => validarZip3mf(exacto, { ...opciones, comprimido: exacto.length - 1 }), 'ZIP_3MF_TAMANO');
  assertLimite(() => validarZip3mf(zipSync({ a: strToU8('a'), b: strToU8('b'), c: strToU8('c') }), { ...opciones, comprimido: 1_000_000 }), 'ZIP_3MF_ENTRADAS');
  assertLimite(() => validarZip3mf(zipSync({ a: strToU8('abcd'), b: strToU8('efg') }), { ...opciones, comprimido: 1_000_000 }), 'ZIP_3MF_TOTAL');
  assertLimite(() => validarZip3mf(zipSync({ a: strToU8('abcde'), b: strToU8('f') }), { ...opciones, comprimido: 1_000_000 }), 'ZIP_3MF_ENTRADA');
});

await probar('ZIP: duplicados y nombres inseguros se rechazan antes de extraer', () => {
  assertLimite(() => validarZip3mf(zipManual([
    { nombre: 'a.txt', datos: 'a' },
    { nombre: 'a.txt', datos: 'b' },
  ])), 'ZIP_3MF_DUPLICADO');
  for (const nombre of ['../fuera', '/absoluta', 'C:/unidad', 'dir\\..\\fuera', 'nul\u0000nombre']) {
    assertLimite(() => validarZip3mf(zipManual([{ nombre, datos: 'x' }])), 'ZIP_3MF_NOMBRE_INSEGURO');
  }
});

await probar('ZIP: metadatos inválidos y tamaño declarado forjado son tipados', () => {
  assertLimite(() => validarZip3mf(zipManual([{ nombre: 'a', datos: 'x', metodo: 99 }])), 'ZIP_3MF_METADATOS');
  assertLimite(() => validarZip3mf(zipManual([{ nombre: 'a', datos: 'x', original: 2, localOriginal: 1 }])), 'ZIP_3MF_METADATOS');
  assertLimite(() => validarZip3mf(zipManual([{ nombre: 'a', datos: 'x', original: 2, comprimido: 2 }])), 'ZIP_3MF_METADATOS');
  const cuentaInvalida = zipManual([{ nombre: 'a', datos: 'x' }]);
  cuentaInvalida.writeUInt16LE(2, cuentaInvalida.length - 12);
  assertLimite(() => validarZip3mf(cuentaInvalida), 'ZIP_3MF_METADATOS');
});

await probar('ZIP: el preflight no descomprime entradas rechazadas por su filtro', async () => {
  const zip = zipManual([{ nombre: 'a.bin', datos: Buffer.from([0xff, 0xff, 0xff]), metodo: 8, original: 1 }]);
  assert.deepEqual(validarZip3mf(zip), { entradas: 1, total: 1, placas: [] });
  const archivo = archivoDesdeTrozos('preflight.3mf', [new Uint8Array(zip)]);
  const leido = await leerZip3mfValidado(archivo);
  assert.deepEqual([...leido], [...zip]);
});

await probar('3MF: sólo se extrae el primer G-code de placa', () => {
  const zip = zipManual([
    { nombre: 'Metadata/plate_2.gcode', datos: Buffer.from([0xff]), metodo: 8, original: 1 },
    { nombre: 'Metadata/plate_1.gcode', datos: 'G1 X1' },
  ]);
  const proyecto = leerProyecto3mf(zip.buffer.slice(zip.byteOffset, zip.byteOffset + zip.byteLength));
  assert.equal(proyecto.gcode, 'G1 X1');
  assert.deepEqual(proyecto.placas, ['Metadata/plate_1.gcode', 'Metadata/plate_2.gcode']);
});

await probar('G-code: líneas y movimientos exactos/+1; comentarios y línea final', () => {
  const limites = { bytes: 100, lineas: 3, movimientos: 2, linea: 100 };
  const texto = '; comentario\nG1 X1\nG1 Y2';
  assert.deepEqual(validarGcodeTexto(texto, limites), { lineas: 3, movimientos: 2 });
  assert.equal(analizarGcode(texto, limites).movimientos, 2);
  assertLimite(() => validarGcodeTexto(`${texto}\nG1 Z3`, { ...limites, lineas: 4 }), 'GCODE_MOVIMIENTOS');
  assertLimite(() => validarGcodeTexto(`${texto}\n; otra`, limites), 'GCODE_LINEAS');
  assert.equal(validarGcodeTexto('; sin movimiento\nG1 F100', limites).movimientos, 0);
  assert.equal(validarGcodeTexto('G1 X1\n', limites).lineas, 1);
  assert.equal(validarGcodeTexto('', limites).lineas, 0);
});

await probar('G-code: bytes de línea UTF-8 exactos/+1 y cortes de chunk', async () => {
  const primera = '; é';
  const datos = bytes(primera);
  const cortes = [datos.slice(0, 2), datos.slice(2, 3), datos.slice(3)];
  const archivo = archivoDesdeTrozos('utf8.gcode', cortes);
  const bytesPrimera = datos.length;
  await validarGcodeArchivo(archivo, { bytes: datos.length, lineas: 1, movimientos: 0, linea: bytesPrimera });
  await assertLimiteAsync(validarGcodeArchivo(archivo, { bytes: datos.length, lineas: 1, movimientos: 0, linea: bytesPrimera - 1 }), 'GCODE_LINEA');
  await assertLimiteAsync(validarGcodeArchivo(archivo, { bytes: datos.length - 1, lineas: 1, movimientos: 0, linea: bytesPrimera }), 'GCODE_TAMANO');
  const movimiento = archivoDesdeTrozos('movimiento.gcode', [bytes('G1 X1')]);
  assert.equal((await analizarGcodeDeArchivo(movimiento, { bytes: 5, lineas: 1, movimientos: 1, linea: 5 })).movimientos, 1);
});

await probar('G-code: overflow de movimientos no devuelve trayectoria parcial', async () => {
  const texto = 'G1 X1\nG1 Y2\nG1 Z3';
  const archivo = archivoDesdeTrozos('overflow.gcode', [bytes(texto)]);
  let resultado;
  await assert.rejects(analizarGcodeDeArchivo(archivo, { bytes: 100, lineas: 3, movimientos: 2, linea: 100 }), (error) => {
    assert.ok(error instanceof ErrorLimiteArchivo);
    assert.equal(error.codigo, 'GCODE_MOVIMIENTOS');
    return true;
  });
  assert.equal(resultado, undefined);
  assertLimite(() => analizarGcode(texto, { bytes: 100, lineas: 3, movimientos: 2, linea: 100 }), 'GCODE_MOVIMIENTOS');
});

await probar('OBJ: vértices, triángulos, salida, líneas, vn, vt y bytes exactos/+1', () => {
  const texto = [
    'v 0 0 0', 'v 1 0 0', 'v 0 1 0', 'vn 0 0 1', 'vt 0 0',
    'f 1 2 3 4', 'l 1 2', 'p 1',
  ].join('\n');
  const limites = { bytes: bytes(texto).length, vertices: 3, triangulos: 2, salida: 9, lineas: 8, normales: 1, uvs: 1, linea: 100 };
  assert.deepEqual(validarObjTexto(texto, limites), { vertices: 3, triangulos: 2, salida: 9, lineas: 8, normales: 1, uvs: 1 });
  for (const [clave, codigo] of [
    ['bytes', 'OBJ_TAMANO'], ['vertices', 'OBJ_VERTICES'], ['triangulos', 'OBJ_TRIANGULOS'],
    ['salida', 'OBJ_SALIDA_VERTICES'], ['lineas', 'OBJ_LINEAS'], ['normales', 'OBJ_NORMALES'], ['uvs', 'OBJ_UVS'],
  ]) assertLimite(() => validarObjTexto(texto, { ...limites, [clave]: limites[clave] - 1 }), codigo);
  const lineaMasLarga = Math.max(...texto.split('\n').map((linea) => bytes(linea).length));
  assertLimite(() => validarObjTexto(texto, { ...limites, linea: lineaMasLarga - 1 }), 'OBJ_LINEA');
});

await probar('OBJ: n-gon, quad, continuación y referencias f/l/p', async () => {
  const base = ['v 0 0 0', 'v 1 0 0', 'v 0 1 0', 'f 1 2 3 4', 'l 1 2', 'p 1'];
  const limites = { bytes: 1000, vertices: 3, triangulos: 2, salida: 9, lineas: 6, normales: 0, uvs: 0, linea: 100 };
  assert.equal(validarObjTexto(base.join('\n'), limites).triangulos, 2);
  assertLimite(() => validarObjTexto([...base.slice(0, 3), 'f 1 2 3 4 1', ...base.slice(4)].join('\n'), limites), 'OBJ_TRIANGULOS');
  const continuado = [...base.slice(0, 3), 'f 1 2 \\', '3 4', ...base.slice(4)].join('\n');
  assert.deepEqual(validarObjTexto(continuado, { ...limites, lineas: 7 }), { vertices: 3, triangulos: 2, salida: 9, lineas: 7, normales: 0, uvs: 0 });
  assertLimite(() => validarObjTexto('v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\nl 1 2 3\np 1 2', { ...limites, lineas: 6, salida: 7 }), 'OBJ_SALIDA_VERTICES');
  const datos = bytes(continuado);
  const archivo = archivoDesdeTrozos('continuado.obj', [datos.slice(0, 7), datos.slice(7, 19), datos.slice(19)]);
  assert.equal((await validarObjArchivo(archivo, { ...limites, bytes: datos.length, lineas: 7 })).triangulos, 2);
});

await probar('OBJ: UTF-8 y CRLF partidos entre chunks respetan bytes de línea', async () => {
  const texto = 'v 0 0 0\r\nv 1 0 0\r\nv 0 1 0\r\nf 1 2 3';
  const datos = bytes(texto);
  const archivo = archivoDesdeTrozos('utf8.obj', [datos.slice(0, 8), datos.slice(8, 17), datos.slice(17)]);
  const limites = { bytes: datos.length, vertices: 3, triangulos: 1, salida: 3, lineas: 4, normales: 0, uvs: 0, linea: 8 };
  assert.equal((await validarObjArchivo(archivo, limites)).lineas, 4);
  await assertLimiteAsync(validarObjArchivo(archivo, { ...limites, linea: 7 }), 'OBJ_LINEA');
});

await probar('STL binario: tamaño, caras y vértices exactos/+1', async () => {
  const buffer = stlBinario(2);
  const limites = { bytes: buffer.byteLength, caras: 2, vertices: 6 };
  validarTamanoSTL(buffer, limites);
  assert.equal(await validarSTL(buffer, () => {}, limites), 184);
  assert.equal(finBinarioSTL(buffer, limites), 184);
  assertLimite(() => validarTamanoSTL(buffer, { ...limites, bytes: buffer.byteLength - 1 }), 'STL_TAMANO');
  await assertLimiteAsync(validarSTL(stlBinario(3), () => {}, { ...limites, bytes: 234 }), 'STL_CARAS');
  await assertLimiteAsync(validarSTL(stlBinario(2), () => {}, { ...limites, vertices: 5 }), 'STL_VERTICES');
  assertLimite(() => finBinarioSTL(stlBinario(3), limites), 'STL_CARAS');
});

await probar('STL ASCII: facetas/vértices exactos/+1 y última línea sin salto', async () => {
  const buffer = stlAscii(2).buffer;
  const limites = { bytes: buffer.byteLength, caras: 2, vertices: 6 };
  assert.equal(await validarSTL(buffer, () => {}, limites), undefined);
  await assertLimiteAsync(validarSTL(stlAscii(3).buffer, () => {}, { ...limites, bytes: 1_000_000 }), 'STL_CARAS');
  await assertLimiteAsync(validarSTL(stlAscii(2, ['9 9 9']).buffer, () => {}, { ...limites, bytes: 1_000_000 }), 'STL_VERTICES');
});

await probar('STL ASCII: los marcadores sobreviven a cualquier corte de chunk', async () => {
  const datos = stlAscii(1);
  const texto = new TextDecoder().decode(datos);
  const cortes = new Set([1, 2, 3, 7, 15]);
  for (const marcador of ['solid', 'facet', 'normal', 'outer', 'vertex', 'endloop', 'endfacet', 'endsolid']) {
    const indice = texto.indexOf(marcador);
    for (let desplazamiento = 1; desplazamiento < marcador.length; desplazamiento++) cortes.add(indice + desplazamiento);
  }
  for (const corte of cortes) {
    if (corte <= 0 || corte >= datos.length) continue;
    const buffer = datos.buffer.slice(datos.byteOffset, datos.byteOffset + datos.byteLength);
    assert.equal(await validarSTL(buffer, () => {}, { bytes: buffer.byteLength, caras: 1, vertices: 3, bloque: corte }), undefined, `corte ${corte}`);
  }
});

await probar('STL: el preflight de archivo corta tras la cabecera binaria inválida', async () => {
  const buffer = stlBinario(2);
  const todos = new Uint8Array(buffer);
  const archivo = archivoDesdeTrozos('limite.stl', [todos.slice(0, 84), todos.slice(84)]);
  await assertLimiteAsync(validarStlArchivo(archivo, { bytes: buffer.byteLength, caras: 1, vertices: 3 }), 'STL_CARAS');
  assert.equal(archivo.lecturas, 1, 'no debe leer el cuerpo tras rechazar la cabecera');
});

console.log(`\nOK: ${pruebas} grupos de límites y validadores.`);
