import {
  LIMITE_3MF_BYTES,
  LIMITE_GCODE_BYTES,
  LIMITE_GCODE_LINEA_BYTES,
  LIMITE_GCODE_LINEAS,
  LIMITE_GCODE_MOVIMIENTOS,
  LIMITE_GENERICO_BYTES,
  LIMITE_OBJ_BYTES,
  LIMITE_OBJ_LINEA_BYTES,
  LIMITE_OBJ_LINEAS,
  LIMITE_OBJ_NORMALES,
  LIMITE_OBJ_SALIDA_VERTICES,
  LIMITE_OBJ_TRIANGULOS,
  LIMITE_OBJ_UVS,
  LIMITE_OBJ_VERTICES,
  LIMITE_STL_BYTES,
  errorConteo,
  errorTamano,
  type CodigoLimiteArchivo,
  type ConteoGcode,
  type ConteoObj,
  type LimitesGcode,
  type LimitesObj,
} from './limites-nucleo.ts';

export * from './limites-nucleo.ts';
export { leerZip3mfValidado, validarZip3mf, validarZip3mfArchivo } from './limites-zip.ts';
export { finBinarioSTL, validarSTL, validarStlArchivo, validarTamanoSTL } from './limites-stl.ts';

interface LineaArchivo {
  texto: string;
  bytes: number;
  nuevaLinea: boolean;
}

const VACIO: Uint8Array = new Uint8Array(0);

/** Comprueba el tamaño del archivo sin leerlo, según su extensión. */
export function validarTamanoArchivo(file: File): void {
  const nombre = file.name.toLowerCase();
  if (nombre.endsWith('.gcode') || nombre.endsWith('.gco')) {
    if (file.size > LIMITE_GCODE_BYTES) throw errorTamano('G-code', LIMITE_GCODE_BYTES, 'GCODE_TAMANO');
  } else if (nombre.endsWith('.3mf')) {
    if (file.size > LIMITE_3MF_BYTES) throw errorTamano('3MF', LIMITE_3MF_BYTES, 'ZIP_3MF_TAMANO');
  } else if (nombre.endsWith('.stl')) {
    if (file.size > LIMITE_STL_BYTES) throw errorTamano('STL', LIMITE_STL_BYTES, 'STL_TAMANO');
  } else if (nombre.endsWith('.obj')) {
    if (file.size > LIMITE_OBJ_BYTES) throw errorTamano('OBJ', LIMITE_OBJ_BYTES, 'OBJ_TAMANO');
  } else {
    if (file.size > LIMITE_GENERICO_BYTES) throw errorTamano('seleccionado', LIMITE_GENERICO_BYTES, 'ARCHIVO_NO_SOPORTADO');
  }
}

function tamanoGcode(file: File, limite: number): void {
  if (file.size > limite) throw errorTamano('G-code', limite, 'GCODE_TAMANO');
}

function tamanoObj(file: File, limite: number): void {
  if (file.size > limite) throw errorTamano('OBJ', limite, 'OBJ_TAMANO');
}

function unirBytes(inicio: Uint8Array, fin: Uint8Array): Uint8Array {
  if (inicio.length === 0) return fin;
  const resultado = new Uint8Array(inicio.length + fin.length);
  resultado.set(inicio);
  resultado.set(fin, inicio.length);
  return resultado;
}

/** Itera líneas físicas sin split global y con una cola acotada al límite de línea. */
async function* iterarLineasArchivo(
  file: File,
  maximoBytes: number,
  tipo: string,
  codigoLinea: 'GCODE_LINEA' | 'OBJ_LINEA',
): AsyncGenerator<LineaArchivo> {
  const lector = file.stream().getReader();
  const decoder = new TextDecoder();
  let pendiente: Uint8Array = VACIO;
  try {
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      let inicio = 0;
      while (inicio < value.length) {
        const salto = value.indexOf(10, inicio);
        const fin = salto === -1 ? value.length : salto;
        const segmento = value.subarray(inicio, fin);
        if (pendiente.length + segmento.length > maximoBytes) {
          throw errorConteo(tipo, 'bytes por línea', maximoBytes, codigoLinea);
        }
        pendiente = unirBytes(pendiente, segmento);
        if (salto === -1) break;
        yield { texto: decoder.decode(pendiente).replace(/\r$/, ''), bytes: pendiente.length, nuevaLinea: true };
        pendiente = VACIO;
        inicio = salto + 1;
      }
    }
    if (pendiente.length > 0) {
      yield { texto: decoder.decode(pendiente).replace(/\r$/, ''), bytes: pendiente.length, nuevaLinea: false };
    }
  } finally {
    lector.releaseLock();
  }
}

function bytesCaracter(codigo: number): number {
  if (codigo <= 0x7f) return 1;
  if (codigo <= 0x7ff) return 2;
  if (codigo >= 0xd800 && codigo <= 0xdbff) return 3;
  return 3;
}

/** Itera un texto ya en memoria sin materializar un array de líneas. */
function* iterarLineasTexto(
  texto: string,
  maximoBytes: number,
  tipo: string,
  codigoLinea: 'GCODE_LINEA' | 'OBJ_LINEA',
): Generator<LineaArchivo> {
  let inicio = 0;
  let bytes = 0;
  for (let i = 0; i < texto.length; i++) {
    const codigo = texto.charCodeAt(i);
    if (codigo === 10) {
      if (bytes > maximoBytes) throw errorConteo(tipo, 'bytes por línea', maximoBytes, codigoLinea);
      yield { texto: texto.slice(inicio, i).replace(/\r$/, ''), bytes, nuevaLinea: true };
      inicio = i + 1;
      bytes = 0;
      continue;
    }
    if (codigo >= 0xd800 && codigo <= 0xdbff && i + 1 < texto.length) {
      const siguiente = texto.charCodeAt(i + 1);
      if (siguiente >= 0xdc00 && siguiente <= 0xdfff) {
        bytes += 4;
        i++;
        continue;
      }
    }
    bytes += bytesCaracter(codigo);
  }
  if (inicio < texto.length) {
    if (bytes > maximoBytes) throw errorConteo(tipo, 'bytes por línea', maximoBytes, codigoLinea);
    yield { texto: texto.slice(inicio).replace(/\r$/, ''), bytes, nuevaLinea: false };
  }
}

interface MovimientoGcode {
  op: string;
  parametros: Map<string, number>;
}

function parsearMovimiento(linea: string): MovimientoGcode | null {
  const movimiento = /^([Gg][0-3])\b(.*)$/.exec(linea);
  if (!movimiento) return null;
  const parametros = new Map<string, number>();
  const patron = /([A-Za-z])\s*(-?\d*\.?\d+)/g;
  let coincidencia;
  while ((coincidencia = patron.exec(movimiento[2] ?? '')) !== null) {
    parametros.set(coincidencia[1]?.toUpperCase() ?? '', Number(coincidencia[2]));
  }
  return { op: movimiento[1]?.toUpperCase() ?? '', parametros };
}

function esMovimiento(movimiento: MovimientoGcode | null): boolean {
  return !!movimiento && ['X', 'Y', 'Z', 'E'].some((parametro) => movimiento.parametros.has(parametro));
}

function crearContadorGcode(limites: Required<LimitesGcode>) {
  let cantidadLineas = 0;
  let movimientos = 0;
  let bytes = 0;
  return {
    linea(linea: LineaArchivo): void {
      cantidadLineas++;
      if (cantidadLineas > limites.lineas) throw errorConteo('G-code', 'líneas', limites.lineas, 'GCODE_LINEAS');
      if (linea.bytes > limites.linea) throw errorConteo('G-code', 'bytes por línea', limites.linea, 'GCODE_LINEA');
      bytes += linea.bytes + (linea.nuevaLinea ? 1 : 0);
      if (bytes > limites.bytes) throw errorTamano('G-code', limites.bytes, 'GCODE_TAMANO');
      if (esMovimiento(parsearMovimiento(linea.texto))) {
        movimientos++;
        if (movimientos > limites.movimientos) {
          throw errorConteo('G-code', 'movimientos', limites.movimientos, 'GCODE_MOVIMIENTOS');
        }
      }
    },
    resultado(): ConteoGcode {
      return { lineas: cantidadLineas, movimientos };
    },
  };
}

function contarGcode(lineas: Iterable<LineaArchivo>, limites: Required<LimitesGcode>): ConteoGcode {
  const contador = crearContadorGcode(limites);
  for (const linea of lineas) contador.linea(linea);
  return contador.resultado();
}

async function contarGcodeArchivo(lineas: AsyncIterable<LineaArchivo>, limites: Required<LimitesGcode>): Promise<ConteoGcode> {
  const contador = crearContadorGcode(limites);
  for await (const linea of lineas) contador.linea(linea);
  return contador.resultado();
}

function limitesGcode(opciones: LimitesGcode): Required<LimitesGcode> {
  return {
    bytes: opciones.bytes ?? LIMITE_GCODE_BYTES,
    lineas: opciones.lineas ?? LIMITE_GCODE_LINEAS,
    movimientos: opciones.movimientos ?? LIMITE_GCODE_MOVIMIENTOS,
    linea: opciones.linea ?? LIMITE_GCODE_LINEA_BYTES,
  };
}

/** Cuenta líneas y movimientos antes de que el lector de trayectoria asigne tramos. */
export function validarGcodeTexto(texto: string, opciones: LimitesGcode = {}): ConteoGcode {
  const limites = limitesGcode(opciones);
  return contarGcode(iterarLineasTexto(texto, limites.linea, 'G-code', 'GCODE_LINEA'), limites);
}

export async function validarGcodeArchivo(file: File, opciones: LimitesGcode = {}): Promise<ConteoGcode> {
  const limites = limitesGcode(opciones);
  tamanoGcode(file, limites.bytes);
  return contarGcodeArchivo(iterarLineasArchivo(file, limites.linea, 'G-code', 'GCODE_LINEA'), limites);
}

/** Iterador incremental reutilizado por el lector de trayectoria. */
export async function* iterarLineasGcodeArchivo(
  file: File,
  maximoBytes = LIMITE_GCODE_LINEA_BYTES,
): AsyncGenerator<string> {
  for await (const linea of iterarLineasArchivo(file, maximoBytes, 'G-code', 'GCODE_LINEA')) yield linea.texto;
}

export function* iterarLineasGcodeTexto(
  texto: string,
  maximoBytes = LIMITE_GCODE_LINEA_BYTES,
): Generator<string> {
  for (const linea of iterarLineasTexto(texto, maximoBytes, 'G-code', 'GCODE_LINEA')) yield linea.texto;
}

class ContadorObj {
  private readonly limites: Required<LimitesObj>;
  private token = '';
  private tokenLargo = false;
  private comando: string | null = null;
  private referencias = 0;
  private ignorado = false;
  readonly conteo: ConteoObj = { vertices: 0, triangulos: 0, salida: 0, lineas: 0, normales: 0, uvs: 0 };

  constructor(limites: Required<LimitesObj>) {
    this.limites = limites;
  }

  linea(linea: LineaArchivo): void {
    this.conteo.lineas++;
    if (this.conteo.lineas > this.limites.lineas) throw errorConteo('OBJ', 'líneas', this.limites.lineas, 'OBJ_LINEAS');
    if (linea.bytes > this.limites.linea) throw errorConteo('OBJ', 'bytes por línea', this.limites.linea, 'OBJ_LINEA');
    const continuacion = linea.texto.endsWith('\\');
    this.alimentar(continuacion ? linea.texto.slice(0, -1) : linea.texto);
    if (!continuacion) this.finalizar();
  }

  private alimentar(texto: string): void {
    for (const caracter of texto) {
      if (/\s/.test(caracter)) {
        this.terminarToken();
      } else if (!this.tokenLargo) {
        this.token += caracter;
        if (this.token.length > 64) {
          this.token = this.token.slice(0, 64);
          this.tokenLargo = true;
        }
      }
    }
  }

  private terminarToken(): void {
    if (this.token.length === 0) return;
    const token = this.token;
    this.token = '';
    this.tokenLargo = false;
    if (this.comando === null) {
      this.comando = token;
      this.ignorado = token.startsWith('#');
      if (token === 'v') this.incrementar('vertices', this.limites.vertices, 'OBJ_VERTICES', 'vértices fuente');
      if (token === 'vn') this.incrementar('normales', this.limites.normales, 'OBJ_NORMALES', 'normales');
      if (token === 'vt') this.incrementar('uvs', this.limites.uvs, 'OBJ_UVS', 'coordenadas UV');
      return;
    }
    if (this.ignorado || !['f', 'l', 'p'].includes(this.comando)) return;
    this.referencias++;
    if (this.comando === 'f') {
      if (this.referencias <= 2) return;
      this.conteo.triangulos++;
      this.conteo.salida += 3;
      if (this.conteo.triangulos > this.limites.triangulos) {
        throw errorConteo('OBJ', 'triángulos emitidos', this.limites.triangulos, 'OBJ_TRIANGULOS');
      }
    } else {
      this.conteo.salida++;
    }
    if (this.conteo.salida > this.limites.salida) {
      throw errorConteo('OBJ', 'vértices de salida', this.limites.salida, 'OBJ_SALIDA_VERTICES');
    }
  }

  private incrementar(
    clave: 'vertices' | 'normales' | 'uvs',
    limite: number,
    codigo: CodigoLimiteArchivo,
    unidad: string,
  ): void {
    this.conteo[clave]++;
    if (this.conteo[clave] > limite) throw errorConteo('OBJ', unidad, limite, codigo);
  }

  private finalizar(): void {
    this.terminarToken();
    this.comando = null;
    this.referencias = 0;
    this.ignorado = false;
  }
}

function limitesObj(opciones: LimitesObj): Required<LimitesObj> {
  return {
    bytes: opciones.bytes ?? LIMITE_OBJ_BYTES,
    vertices: opciones.vertices ?? LIMITE_OBJ_VERTICES,
    triangulos: opciones.triangulos ?? LIMITE_OBJ_TRIANGULOS,
    salida: opciones.salida ?? LIMITE_OBJ_SALIDA_VERTICES,
    lineas: opciones.lineas ?? LIMITE_OBJ_LINEAS,
    normales: opciones.normales ?? LIMITE_OBJ_NORMALES,
    uvs: opciones.uvs ?? LIMITE_OBJ_UVS,
    linea: opciones.linea ?? LIMITE_OBJ_LINEA_BYTES,
  };
}

function crearContadorObj(limites: Required<LimitesObj>) {
  const contador = new ContadorObj(limites);
  let bytes = 0;
  return {
    linea(linea: LineaArchivo): void {
      contador.linea(linea);
      bytes += linea.bytes + (linea.nuevaLinea ? 1 : 0);
      if (bytes > limites.bytes) throw errorTamano('OBJ', limites.bytes, 'OBJ_TAMANO');
    },
    resultado(): ConteoObj {
      return { ...contador.conteo };
    },
  };
}

function contarObj(lineas: Iterable<LineaArchivo>, limites: Required<LimitesObj>): ConteoObj {
  const contador = crearContadorObj(limites);
  for (const linea of lineas) contador.linea(linea);
  return contador.resultado();
}

async function contarObjArchivo(lineas: AsyncIterable<LineaArchivo>, limites: Required<LimitesObj>): Promise<ConteoObj> {
  const contador = crearContadorObj(limites);
  for await (const linea of lineas) contador.linea(linea);
  return contador.resultado();
}

/** Preflight lineal del OBJ, incluidos n-gons, continuación y referencias f/l/p. */
export function validarObjTexto(texto: string, opciones: LimitesObj = {}): ConteoObj {
  const limites = limitesObj(opciones);
  return contarObj(iterarLineasTexto(texto, limites.linea, 'OBJ', 'OBJ_LINEA'), limites);
}

export async function validarObjArchivo(file: File, opciones: LimitesObj = {}): Promise<ConteoObj> {
  const limites = limitesObj(opciones);
  tamanoObj(file, limites.bytes);
  return contarObjArchivo(iterarLineasArchivo(file, limites.linea, 'OBJ', 'OBJ_LINEA'), limites);
}

