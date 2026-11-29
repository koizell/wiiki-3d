import {
  ErrorLimiteArchivo,
  LIMITE_STL_BYTES,
  LIMITE_STL_CARAS,
  LIMITE_STL_VERTICES,
  errorConteo,
  errorTamano,
  type LimitesStl,
} from './limites-nucleo.ts';

const VACIO: Uint8Array = new Uint8Array(0);

function unirBytes(inicio: Uint8Array, fin: Uint8Array): Uint8Array {
  if (inicio.length === 0) return fin;
  const resultado = new Uint8Array(inicio.length + fin.length);
  resultado.set(inicio);
  resultado.set(fin, inicio.length);
  return resultado;
}

function limitesStl(opciones: LimitesStl): Required<LimitesStl> {
  return {
    bytes: opciones.bytes ?? LIMITE_STL_BYTES,
    caras: opciones.caras ?? LIMITE_STL_CARAS,
    vertices: opciones.vertices ?? LIMITE_STL_VERTICES,
    bloque: opciones.bloque ?? 65536,
  };
}

export function validarTamanoSTL(buffer: ArrayBuffer, opciones: LimitesStl = {}): void {
  const limite = opciones.bytes ?? LIMITE_STL_BYTES;
  if (buffer.byteLength > limite) throw errorTamano('STL', limite, 'STL_TAMANO');
}

function validarCarasStl(caras: number, vertices: number, limites: Required<LimitesStl>): void {
  if (caras > limites.caras) throw errorConteo('STL', 'caras', limites.caras, 'STL_CARAS');
  if (vertices > limites.vertices) throw errorConteo('STL', 'vértices', limites.vertices, 'STL_VERTICES');
}

/** Longitud binaria válida; una cabecera sobre límite ya es un error tipado. */
export function finBinarioSTL(buffer: ArrayBuffer, opciones: LimitesStl = {}): number | null {
  if (buffer.byteLength < 84) return null;
  const limites = limitesStl(opciones);
  const caras = new DataView(buffer).getUint32(80, true);
  const fin = 84 + caras * 50;
  if (caras === 0 || fin > buffer.byteLength) return null;
  validarCarasStl(caras, caras * 3, limites);
  return fin;
}

class LectorStlAscii {
  private token = '';
  private primero = '';
  private anterior = '';
  private facetas = 0;
  private vertices = 0;
  private cierra = false;
  private readonly limites: Required<LimitesStl>;

  constructor(limites: Required<LimitesStl>) {
    this.limites = limites;
  }

  alimentar(texto: string): void {
    for (const caracter of texto) {
      if (/\s/.test(caracter)) this.terminarToken();
      else if (this.token.length < 32) this.token += caracter;
    }
  }

  finalizar(): void {
    this.terminarToken();
    if (this.primero.toLowerCase() !== 'solid' || this.facetas === 0 || !this.cierra) {
      throw new Error('STL binario truncado o STL inválido');
    }
  }

  private terminarToken(): void {
    if (this.token.length === 0) return;
    const token = this.token.toLowerCase();
    this.token = '';
    if (this.primero.length === 0) this.primero = token;
    if (token === 'facet') {
      this.anterior = token;
      return;
    }
    if (this.anterior === 'facet' && token === 'normal') {
      this.facetas++;
      if (this.facetas > this.limites.caras) throw errorConteo('STL', 'caras', this.limites.caras, 'STL_CARAS');
    }
    this.anterior = '';
    if (token === 'vertex') {
      this.vertices++;
      if (this.vertices > this.limites.vertices) throw errorConteo('STL', 'vértices', this.limites.vertices, 'STL_VERTICES');
    }
    if (token === 'endsolid') this.cierra = true;
  }
}

async function validarAsciiStl(
  bytes: Uint8Array,
  check: () => void,
  limites: Required<LimitesStl>,
): Promise<number | undefined> {
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const lector = new LectorStlAscii(limites);
  let valido = true;
  let bloques = 0;
  for (let offset = 0; offset < bytes.length; offset += limites.bloque) {
    check();
    let texto: string;
    try {
      texto = decoder.decode(bytes.subarray(offset, offset + limites.bloque), { stream: offset + limites.bloque < bytes.length });
    } catch {
      valido = false;
      break;
    }
    // eslint-disable-next-line no-control-regex
    if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(texto)) {
      valido = false;
      break;
    }
    lector.alimentar(texto);
    bloques++;
    if (bloques % 16 === 0 && offset + limites.bloque < bytes.length) {
      await new Promise<void>((resolver) => setTimeout(resolver, 0));
    }
  }
  check();
  if (valido) {
    try {
      lector.alimentar(decoder.decode());
      lector.finalizar();
    } catch (error) {
      if (error instanceof ErrorLimiteArchivo) throw error;
      valido = false;
    }
  }
  if (!valido) throw new Error('STL binario truncado o STL inválido');
  return undefined;
}

/** Validación STL incremental usada por visor y motor de reparación. */
export async function validarSTL(
  buffer: ArrayBuffer,
  check: () => void,
  opciones: LimitesStl = {},
): Promise<number | undefined> {
  validarTamanoSTL(buffer, opciones);
  if (buffer.byteLength < 15) throw new Error('STL vacío o inválido');
  const fin = finBinarioSTL(buffer, opciones);
  if (fin !== null) return fin;
  return validarAsciiStl(new Uint8Array(buffer), check, limitesStl(opciones));
}

/** Preflight de STL desde stream: la cabecera binaria se rechaza antes del cuerpo. */
export async function validarStlArchivo(
  file: File,
  opciones: LimitesStl = {},
  check: () => void = () => {},
): Promise<number | undefined> {
  const limites = limitesStl(opciones);
  if (file.size > limites.bytes) throw errorTamano('STL', limites.bytes, 'STL_TAMANO');
  if (file.size < 15) throw new Error('STL vacío o inválido');
  const lector = file.stream().getReader();
  let cabecera: Uint8Array = VACIO;
  let resto: Uint8Array = VACIO;
  let completo = false;
  try {
    while (cabecera.length < 84 && !completo) {
      check();
      const { done, value } = await lector.read();
      if (done) completo = true;
      else {
        const necesario = 84 - cabecera.length;
        cabecera = unirBytes(cabecera, value.subarray(0, necesario));
        resto = value.subarray(necesario);
      }
    }
    check();
    if (cabecera.length === 84) {
      const caras = new DataView(cabecera.buffer, cabecera.byteOffset, cabecera.byteLength).getUint32(80, true);
      const fin = 84 + caras * 50;
      if (caras > 0 && fin <= file.size) {
        validarCarasStl(caras, caras * 3, limites);
        return fin;
      }
    }

    const decoder = new TextDecoder('utf-8', { fatal: true });
    const ascii = new LectorStlAscii(limites);
    const inicial = unirBytes(cabecera, resto);
    let offset = inicial.length;
    let bloques = 1;
    let valido = true;
    try {
      const texto = decoder.decode(inicial, { stream: !completo });
      // eslint-disable-next-line no-control-regex
      if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(texto)) valido = false;
      else ascii.alimentar(texto);
    } catch (error) {
      if (error instanceof ErrorLimiteArchivo) throw error;
      valido = false;
    }

    while (valido && !completo) {
      check();
      const { done, value } = await lector.read();
      if (done) {
        completo = true;
        break;
      }
      let texto: string;
      try {
        texto = decoder.decode(value, { stream: true });
      } catch {
        valido = false;
        break;
      }
      offset += value.length;
      if (offset > file.size) throw new Error('STL binario truncado o STL inválido');
      // eslint-disable-next-line no-control-regex
      if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(texto)) {
        valido = false;
        break;
      }
      ascii.alimentar(texto);
      bloques++;
      if (bloques % 16 === 0) await new Promise<void>((resolver) => setTimeout(resolver, 0));
    }
    check();
    if (!valido || offset > file.size) throw new Error('STL binario truncado o STL inválido');
    try {
      ascii.alimentar(decoder.decode());
      ascii.finalizar();
    } catch (error) {
      if (error instanceof ErrorLimiteArchivo) throw error;
      throw new Error('STL binario truncado o STL inválido', { cause: error });
    }
    return undefined;
  } finally {
    lector.releaseLock();
  }
}
