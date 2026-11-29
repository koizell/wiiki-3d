/*
 * El 3MF de proyecto: la malla y el G-code en un solo archivo.
 *
 * ## Por qué esto importa
 *
 * Porque un 3MF de proyecto —lo que exportan Bambu Studio, OrcaSlicer y
 * PrusaSlicer— lleva dentro **la malla y el G-code que la máquina va a
 * ejecutar**, y los dos están en **coordenadas de cama**. La pieza y la
 * trayectoria vienen alineadas por construcción: no hay que emparejar dos
 * archivos ni medir nada.
 *
 * Es el caso bueno del visor, y es el que evita el problema de verdad: un STL
 * exportado desde un CAD cualquiera no tiene marco de cama, así que su G-code no
 * se puede alinear con fiabilidad. Un 3MF de proyecto sí.
 *
 * ## El ZIP
 *
 * Un 3MF es un ZIP, y `three` **ya trae** `fflate` dentro —es lo que usa su propio
 * `3MFLoader` para abrirlo—. Importarlo de ahí no añade ninguna dependencia al
 * proyecto: el unzip va a vivir en el chunk del visor, que ya es `lazy`.
 *
 * Y el unzip es **filtrado**: sólo se descomprime el G-code, no la malla. Un
 * 3MF de proyecto con la malla laminada pesa decenas de megabytes, y la malla
 * la sabe abrir `three` sin que nosotros la toquemos.
 */
import { unzip, unzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import { ErrorLimiteArchivo, validarZip3mf } from '../lib/limites-archivo.ts';

/** Lo que se ha encontrado dentro de un 3MF. */
export interface Proyecto3mf {
  /**
   * El G-code de la primera placa, o `null` si el archivo no lleva ninguno.
   *
   * Un 3MF de **malla** —el que exporta un CAD, o el que genera un slicer sin
   * laminar— no lleva G-code, y eso no es un fallo: es un 3MF de otro tipo.
   */
  gcode: string | null;
  /** Las placas que trae el archivo, por su nombre dentro del ZIP. */
  placas: string[];
}

/**
 * Abre un 3MF y busca su G-code.
 *
 * @param datos El contenido del archivo.
 */
export function leerProyecto3mf(datos: ArrayBuffer): Proyecto3mf {
  const validacion = validarZip3mf(datos);
  const primera = validacion.placas[0];
  if (!primera) return { gcode: null, placas: [] };
  try {
    const zip = unzipSync(new Uint8Array(datos), { filter: (fichero) => fichero.name === primera });
    return delPrimeraPlaca(zip, validacion.placas, primera);
  } catch (error) {
    throw errorZip(error);
  }
}

/**
 * Abre un 3MF **sin bloquear** y busca su G-code.
 *
 * El unzip descomprime en el hilo principal, y un 3MF de proyecto con la malla
 * laminada pesa lo que pesa. Por eso:
 *
 * - se descomprime **sólo** el G-code, con un filtro: la malla la sabe abrir
 *   `three` por su cuenta y aquí no hace falta;
 * - y se hace **por trozos**, con la API asíncrona de `fflate`.
 *
 * @param datos El contenido del archivo.
 */
export function leerProyecto3mfAsync(datos: ArrayBuffer): Promise<Proyecto3mf> {
  const validacion = validarZip3mf(datos);
  const primera = validacion.placas[0];
  if (!primera) return Promise.resolve({ gcode: null, placas: [] });
  return new Promise((resolver, rechazar) => {
    unzip(new Uint8Array(datos), { filter: (fichero) => fichero.name === primera }, (error, zip) => {
      if (error) {
        rechazar(errorZip(error));
        return;
      }
      try {
        resolver(delPrimeraPlaca(zip, validacion.placas, primera));
      } catch (error) {
        rechazar(errorZip(error));
      }
    });
  });
}

/** Decodifica sólo la primera placa; las demás quedan como nombres declarados. */
function delPrimeraPlaca(
  zip: Record<string, Uint8Array>,
  placas: string[],
  primera: string,
): Proyecto3mf {
  const datos = zip[primera];
  if (!datos) throw new ErrorLimiteArchivo('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
  return { gcode: new TextDecoder().decode(datos), placas };
}

function errorZip(error: unknown): ErrorLimiteArchivo {
  if (error instanceof ErrorLimiteArchivo) return error;
  return new ErrorLimiteArchivo('ZIP_3MF_METADATOS', 'El archivo 3MF tiene metadatos ZIP inválidos.');
}
