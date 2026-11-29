import { unzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import {
  ErrorLimiteArchivo,
  LIMITE_3MF_BYTES,
  LIMITE_3MF_ENTRADAS,
  LIMITE_3MF_ENTRADA_BYTES,
  LIMITE_3MF_TOTAL_BYTES,
  errorConteo,
  errorTamano,
  errorZip,
  type LimitesZip3mf,
  type ValidacionZip3mf,
} from './limites-nucleo.ts';

const PLACA_GCODE = /^Metadata\/plate_(\d+)\.gcode$/;

function comoBytes(datos: ArrayBuffer | ArrayBufferView): Uint8Array {
  if (datos instanceof ArrayBuffer) return new Uint8Array(datos);
  return new Uint8Array(datos.buffer, datos.byteOffset, datos.byteLength);
}

function leerU16(datos: Uint8Array, offset: number): number {
  return datos[offset]! | (datos[offset + 1]! << 8);
}

function leerU32(datos: Uint8Array, offset: number): number {
  return (datos[offset]! | (datos[offset + 1]! << 8) | (datos[offset + 2]! << 16) | (datos[offset + 3]! << 24)) >>> 0;
}

function encontrarFinZip(datos: Uint8Array): number {
  const minimo = Math.max(0, datos.length - 22 - 65535);
  for (let offset = datos.length - 22; offset >= minimo; offset--) {
    if (leerU32(datos, offset) === 0x06054b50) return offset;
  }
  return -1;
}

function nombreZip(datos: Uint8Array, flags: number): string {
  if (flags & 0x800) return new TextDecoder().decode(datos);
  let nombre = '';
  for (let offset = 0; offset < datos.length; offset += 8192) {
    nombre += String.fromCharCode(...datos.subarray(offset, offset + 8192));
  }
  return nombre;
}

function nombreSeguro(nombre: string): boolean {
  const tieneControl = Array.from(nombre).some((caracter) => {
    const codigo = caracter.charCodeAt(0);
    return codigo < 32 || codigo === 127;
  });
  return nombre.length > 0 &&
    !nombre.startsWith('/') &&
    !/^[A-Za-z]:/.test(nombre) &&
    !nombre.includes('\\') &&
    !tieneControl &&
    !nombre.split('/').some((segmento) => segmento === '..');
}

function limitesZip(opciones: LimitesZip3mf): Required<LimitesZip3mf> {
  return {
    comprimido: opciones.comprimido ?? LIMITE_3MF_BYTES,
    entradas: opciones.entradas ?? LIMITE_3MF_ENTRADAS,
    total: opciones.total ?? LIMITE_3MF_TOTAL_BYTES,
    entrada: opciones.entrada ?? LIMITE_3MF_ENTRADA_BYTES,
  };
}

function validarDirectorioCentral(
  datos: Uint8Array,
  fin: number,
  cantidad: number,
  informacion: Array<{ name: string; size: number; originalSize: number; compression: number }>,
): void {
  let offset = leerU32(datos, fin + 16);
  for (let i = 0; i < cantidad; i++) {
    if (offset + 46 > fin || leerU32(datos, offset) !== 0x02014b50) {
      throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
    }
    const flags = leerU16(datos, offset + 8);
    const metodo = leerU16(datos, offset + 10);
    const comprimido = leerU32(datos, offset + 20);
    const original = leerU32(datos, offset + 24);
    const longitudNombre = leerU16(datos, offset + 28);
    const longitudExtra = leerU16(datos, offset + 30);
    const longitudComentario = leerU16(datos, offset + 32);
    const finEntrada = offset + 46 + longitudNombre + longitudExtra + longitudComentario;
    if (finEntrada > fin) throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
    const nombre = nombreZip(datos.subarray(offset + 46, offset + 46 + longitudNombre), flags);
    const info = informacion[i];
    if (!info || info.name !== nombre || info.size !== comprimido || info.originalSize !== original || info.compression !== metodo) {
      throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
    }
    const offsetLocal = leerU32(datos, offset + 42);
    if (offsetLocal + 30 > fin || leerU32(datos, offsetLocal) !== 0x04034b50) {
      throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
    }
    const flagsLocal = leerU16(datos, offsetLocal + 6);
    const metodoLocal = leerU16(datos, offsetLocal + 8);
    const comprimidoLocal = leerU32(datos, offsetLocal + 18);
    const originalLocal = leerU32(datos, offsetLocal + 22);
    const longitudNombreLocal = leerU16(datos, offsetLocal + 26);
    const longitudExtraLocal = leerU16(datos, offsetLocal + 28);
    const inicioDatos = offsetLocal + 30 + longitudNombreLocal + longitudExtraLocal;
    if (
      flagsLocal !== flags || metodoLocal !== metodo ||
      nombreZip(datos.subarray(offsetLocal + 30, offsetLocal + 30 + longitudNombreLocal), flagsLocal) !== nombre ||
      inicioDatos + comprimido > offset ||
      (!(flags & 0x08) && comprimidoLocal !== 0xffffffff && comprimidoLocal !== comprimido) ||
      (!(flags & 0x08) && originalLocal !== 0xffffffff && originalLocal !== original)
    ) {
      throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP con un tamaño declarado forjado o inválido.');
    }
    offset = finEntrada;
  }
  if (offset !== fin) throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
}

/** Preflight del ZIP: ninguna entrada se descomprime en esta pasada. */
export function validarZip3mf(
  contenido: ArrayBuffer | ArrayBufferView,
  opciones: LimitesZip3mf = {},
): ValidacionZip3mf {
  const limites = limitesZip(opciones);
  const datos = comoBytes(contenido);
  if (datos.length > limites.comprimido) throw errorTamano('3MF', limites.comprimido, 'ZIP_3MF_TAMANO');
  const fin = encontrarFinZip(datos);
  if (fin < 0 || fin + 22 > datos.length) {
    throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
  }
  const entradas = leerU16(datos, fin + 10);
  if (leerU16(datos, fin + 4) !== 0 || leerU16(datos, fin + 6) !== 0 || leerU16(datos, fin + 8) !== entradas) {
    throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
  }
  if (entradas > limites.entradas) throw errorConteo('3MF', 'entradas ZIP', limites.entradas, 'ZIP_3MF_ENTRADAS');
  const directorio = leerU32(datos, fin + 16);
  const tamanoDirectorio = leerU32(datos, fin + 12);
  if (directorio + tamanoDirectorio !== fin || fin + 22 + leerU16(datos, fin + 20) > datos.length) {
    throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
  }

  const nombres = new Set<string>();
  const placas: string[] = [];
  let total = 0;
  const informacion: Array<{ name: string; size: number; originalSize: number; compression: number }> = [];
  try {
    unzipSync(datos, {
      filter: (entrada) => {
        if (!nombreSeguro(entrada.name)) {
          throw errorZip('ZIP_3MF_NOMBRE_INSEGURO', 'El archivo 3MF contiene un nombre ZIP inseguro.');
        }
        if (nombres.has(entrada.name)) {
          throw errorZip('ZIP_3MF_DUPLICADO', 'El archivo 3MF contiene nombres ZIP duplicados.');
        }
        nombres.add(entrada.name);
        if (
          ![entrada.size, entrada.originalSize].every((valor) => Number.isSafeInteger(valor) && valor >= 0) ||
          ![0, 8].includes(entrada.compression) ||
          (entrada.compression === 0 && entrada.size !== entrada.originalSize)
        ) {
          throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
        }
        total += entrada.originalSize;
        if (entrada.originalSize > limites.entrada) {
          throw errorConteo('3MF', 'bytes en una entrada ZIP', limites.entrada, 'ZIP_3MF_ENTRADA');
        }
        if (total > limites.total) {
          throw errorConteo('3MF', 'bytes descomprimidos en total', limites.total, 'ZIP_3MF_TOTAL');
        }
        if (PLACA_GCODE.test(entrada.name)) placas.push(entrada.name);
        informacion.push({ name: entrada.name, size: entrada.size, originalSize: entrada.originalSize, compression: entrada.compression });
        return false;
      },
    });
  } catch (error) {
    if (error instanceof ErrorLimiteArchivo) throw error;
    throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
  }
  validarDirectorioCentral(datos, fin, entradas, informacion);
  placas.sort((a, b) => Number(PLACA_GCODE.exec(a)?.[1] ?? 0) - Number(PLACA_GCODE.exec(b)?.[1] ?? 0));
  return { entradas, total, placas };
}

/** Preflight de ZIP desde stream, sin invocar `arrayBuffer` ni extraer entradas. */
export async function validarZip3mfArchivo(file: File, opciones: LimitesZip3mf = {}): Promise<void> {
  const limites = limitesZip(opciones);
  if (file.size > limites.comprimido) throw errorTamano('3MF', limites.comprimido, 'ZIP_3MF_TAMANO');
  const datos = new Uint8Array(file.size);
  const lector = file.stream().getReader();
  let offset = 0;
  try {
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      if (offset + value.length > datos.length) {
        throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene un tamaño ZIP inválido.');
      }
      datos.set(value, offset);
      offset += value.length;
    }
  } finally {
    lector.releaseLock();
  }
  if (offset !== datos.length) throw errorZip('ZIP_3MF_METADATOS', 'El archivo 3MF tiene un tamaño ZIP inválido.');
  validarZip3mf(datos, limites);
}

/** Materializa el ZIP sólo después de haber superado el preflight. */
export async function leerZip3mfValidado(file: File, opciones: LimitesZip3mf = {}): Promise<Uint8Array<ArrayBuffer>> {
  await validarZip3mfArchivo(file, opciones);
  const buffer = await file.arrayBuffer();
  validarZip3mf(buffer, opciones);
  return new Uint8Array(buffer);
}
