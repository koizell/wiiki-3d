/**
 * Persistencia local de los cálculos del Taller.
 *
 * Los cálculos guardados viven en `localStorage`, en el navegador de quien los
 * guardó: no hay cuentas, no se sube nada y no se sincroniza entre dispositivos.
 * Este módulo es el único sitio que conoce la clave y el formato, para que la
 * ventana de guardado (`SaveCalculation`) y la página de historial lean y
 * escriban lo mismo.
 *
 * ## Lo guardado se valida al leer
 *
 * `localStorage` es texto que cualquiera puede haber tocado: una versión vieja
 * de la aplicación, una entrada a medio escribir o una edición a mano. Por eso
 * `getCalculosGuardados` no hace `JSON.parse` y confía: comprueba que cada
 * entrada tenga lo mínimo para dibujarse y descarta las que no. Una entrada rota
 * no puede tumbar la página entera.
 */
import type { SavedCalculation } from './tipos';

export const CLAVE_ALMACEN = 'wiiki3d_taller_calculos';

function esCalculoValido(valor: unknown): valor is SavedCalculation {
  if (!valor || typeof valor !== 'object') return false;
  const c = valor as Partial<SavedCalculation>;
  return (
    typeof c.id === 'string' &&
    typeof c.nombre === 'string' &&
    typeof c.fecha === 'string' &&
    !!c.datos &&
    typeof c.datos === 'object' &&
    !!c.datos.resultado &&
    typeof c.datos.resultado.costeTotal === 'number'
  );
}

/** Rellena los campos que las entradas antiguas no tenían (versionado). */
function normalizarCalculo(calculo: SavedCalculation): SavedCalculation {
  return {
    ...calculo,
    version: calculo.version ?? 1,
    versionHistory: calculo.versionHistory ?? [],
  };
}

export function getCalculosGuardados(): SavedCalculation[] {
  if (typeof window === 'undefined') return [];
  try {
    const guardado = localStorage.getItem(CLAVE_ALMACEN);
    if (!guardado) return [];
    const datos: unknown = JSON.parse(guardado);
    if (!Array.isArray(datos)) return [];
    return datos.filter(esCalculoValido).map(normalizarCalculo);
  } catch {
    return [];
  }
}

export function guardarCalculos(calculos: SavedCalculation[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(calculos));
  } catch (e) {
    console.error('Error guardando cálculos:', e);
  }
}

export function generarIdCalculo(): string {
  return `calc_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Margen de un cálculo guardado, para ordenar por rentabilidad.
 *
 * `-1` cuando no hay ni ganancia ni precio sugerido: así esos cálculos quedan
 * al final en vez de colarse como si tuvieran margen 0.
 */
export function margenDeCalculo(calculo: SavedCalculation): number {
  const resultado = calculo.datos.resultado;
  if (resultado.ganancia) return resultado.ganancia.margenPorcentaje;
  return resultado.precioSugerido !== undefined ? 0 : -1;
}

/**
 * Restaura una entrada del historial de versiones como versión nueva.
 *
 * No destruye nada: la versión actual se apunta como anterior y la restaurada
 * pasa a ser la vigente con un número mayor. Deshacer es restaurar otra vez.
 */
export function restaurarVersion(calculo: SavedCalculation, indice: number): SavedCalculation {
  const entrada = calculo.versionHistory?.[indice];
  if (!entrada) return calculo;

  const ahora = new Date().toISOString();
  const nuevaVersion = calculo.version + 1;
  return {
    ...calculo,
    datos: {
      ...calculo.datos,
      ...entrada.datosAnteriores,
      extras: entrada.datosAnteriores.extras ?? calculo.datos.extras,
      resultado: entrada.datosAnteriores.resultado ?? calculo.datos.resultado,
    },
    fecha: ahora,
    version: nuevaVersion,
    versionHistory: [
      ...(calculo.versionHistory ?? []),
      {
        version: nuevaVersion,
        fecha: ahora,
        cambios: `Restaurada la versión ${entrada.version}`,
        datosAnteriores: calculo.datos,
      },
    ],
  };
}

/** Una fila de CSV por cálculo, con el desglose resumido y los totales. */
export function calculosACsv(calculos: SavedCalculation[]): string {
  const headers = [
    'Nombre', 'Fecha', 'Versión', 'Impresora', 'Filamento principal', 'Filamento soporte',
    'Moneda', 'Gramos', 'Tiempo (min)', 'Coste total', 'Precio venta', 'Margen %', 'ROI %',
    'Precio sugerido', 'Etiquetas', 'Notas',
  ];
  const filas = calculos.map((c) => {
    const r = c.datos.resultado;
    return [
      c.nombre,
      c.fecha,
      String(c.version),
      c.datos.impresoraId,
      c.datos.filamentoPrincipalId,
      c.datos.filamentoSoporteId ?? '',
      c.datos.moneda,
      String(c.datos.filamentoPrincipalG),
      String(Math.round(c.datos.tiempoImpresionSeg / 60)),
      r.costeTotal.toFixed(2),
      r.ganancia?.precioVenta.toFixed(2) ?? '',
      r.ganancia?.margenPorcentaje.toFixed(1) ?? '',
      r.ganancia?.roi.toFixed(1) ?? '',
      r.precioSugerido?.toFixed(2) ?? '',
      (c.tags ?? []).join('; '),
      c.notas ?? '',
    ];
  });
  return [headers, ...filas]
    .map((fila) => fila.map((celda) => `"${String(celda).replace(/"/g, '""')}"`).join(','))
    .join('\n');
}
