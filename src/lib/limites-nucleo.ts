/** Límites decimales: la igualdad se admite y sólo se rechaza `actual > límite`. */
export const LIMITE_GCODE_BYTES = 250_000_000;
export const LIMITE_GCODE_LINEAS = 5_000_000;
export const LIMITE_GCODE_MOVIMIENTOS = 1_000_000;
export const LIMITE_GCODE_LINEA_BYTES = 1_000_000;

export const LIMITE_3MF_BYTES = 300_000_000;
export const LIMITE_3MF_ENTRADAS = 10_000;
export const LIMITE_3MF_TOTAL_BYTES = 400_000_000;
export const LIMITE_3MF_ENTRADA_BYTES = 250_000_000;

export const LIMITE_STL_BYTES = 150_000_000;
export const LIMITE_STL_CARAS = 1_000_000;
export const LIMITE_STL_VERTICES = 3_000_000;

export const LIMITE_OBJ_BYTES = 100_000_000;
export const LIMITE_OBJ_VERTICES = 2_000_000;
export const LIMITE_OBJ_TRIANGULOS = 1_000_000;
export const LIMITE_OBJ_SALIDA_VERTICES = 3_000_000;
export const LIMITE_OBJ_LINEAS = 8_000_000;
export const LIMITE_OBJ_NORMALES = 2_000_000;
export const LIMITE_OBJ_UVS = 2_000_000;
export const LIMITE_OBJ_LINEA_BYTES = 1_000_000;
export const LIMITE_GENERICO_BYTES = 100_000_000;

export type CodigoLimiteArchivo =
  | 'GCODE_TAMANO'
  | 'GCODE_LINEAS'
  | 'GCODE_MOVIMIENTOS'
  | 'GCODE_LINEA'
  | 'ZIP_3MF_TAMANO'
  | 'ZIP_3MF_ENTRADAS'
  | 'ZIP_3MF_TOTAL'
  | 'ZIP_3MF_ENTRADA'
  | 'ZIP_3MF_DUPLICADO'
  | 'ZIP_3MF_NOMBRE_INSEGURO'
  | 'ZIP_3MF_METADATOS'
  | 'STL_TAMANO'
  | 'STL_CARAS'
  | 'STL_VERTICES'
  | 'OBJ_TAMANO'
  | 'OBJ_VERTICES'
  | 'OBJ_TRIANGULOS'
  | 'OBJ_SALIDA_VERTICES'
  | 'OBJ_LINEAS'
  | 'OBJ_NORMALES'
  | 'OBJ_UVS'
  | 'OBJ_LINEA'
  | 'ARCHIVO_NO_SOPORTADO';

/** Error presentable que identifica qué presupuesto de recursos se agotó. */
export class ErrorLimiteArchivo extends Error {
  readonly codigo: CodigoLimiteArchivo;

  constructor(codigo: CodigoLimiteArchivo, message: string) {
    super(message);
    this.name = 'ErrorLimiteArchivo';
    this.codigo = codigo;
  }
}

export interface LimitesGcode {
  bytes?: number;
  lineas?: number;
  movimientos?: number;
  linea?: number;
}

export interface LimitesZip3mf {
  comprimido?: number;
  entradas?: number;
  total?: number;
  entrada?: number;
}

export interface LimitesStl {
  bytes?: number;
  caras?: number;
  vertices?: number;
  bloque?: number;
}

export interface LimitesObj {
  bytes?: number;
  vertices?: number;
  triangulos?: number;
  salida?: number;
  lineas?: number;
  normales?: number;
  uvs?: number;
  linea?: number;
}

export interface ConteoGcode {
  lineas: number;
  movimientos: number;
}

export interface ConteoObj {
  vertices: number;
  triangulos: number;
  salida: number;
  lineas: number;
  normales: number;
  uvs: number;
}

export interface ValidacionZip3mf {
  entradas: number;
  total: number;
  placas: string[];
}

const formatoNumero = new Intl.NumberFormat('es-ES');

/** @internal Constructores compartidos de errores de límite. */
export function errorTamano(tipo: string, limite: number, codigo: CodigoLimiteArchivo): ErrorLimiteArchivo {
  return new ErrorLimiteArchivo(codigo, `El archivo ${tipo} supera el límite de ${formatoNumero.format(limite)} bytes.`);
}

export function errorConteo(tipo: string, unidad: string, limite: number, codigo: CodigoLimiteArchivo): ErrorLimiteArchivo {
  return new ErrorLimiteArchivo(codigo, `El archivo ${tipo} supera el límite de ${formatoNumero.format(limite)} ${unidad}.`);
}

export function errorZip(codigo: CodigoLimiteArchivo, message: string): ErrorLimiteArchivo {
  return new ErrorLimiteArchivo(codigo, message);
}
