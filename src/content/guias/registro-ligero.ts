/**
 * Registro ligero de guías: sólo slugs y orden editorial.
 *
 * La medición lo importa para validar URLs sin arrastrar el contenido pesado de
 * `lib/guias.ts`. El motor de guías y la exportación estática consumen esta misma
 * lista; `verify:guias` comprueba que no se desincronice del contenido real.
 */
export const SLUGS_GUIAS = [
  'altura-capa',
  'slicer',
  'warping-pla',
  'stringing',
  'ventilador-warping',
  'piezas-grandes-grietas',
  'esquinas-petg',
  'despegue-a-mitad',
  'enclosure-y-warping',
  'separaciones-entre-capas',
  'capas-desplazadas',
  'temperatura-cama',
  'temperatura-hotend',
  'torre-temperatura',
  'adhesion-primera-capa',
  'material',
  'secar-filamento',
  'tpu-flexible',
  'voladizos-y-soportes',
  'ruta-de-calibracion',
  'flow-rate',
  'max-volumetric-speed',
  'brim-y-skirt',
  'elephant-foot',
  'placas',
  'malla-de-cama',
  'agujeros-ovalados',
  'tolerancias-y-encaje',
  'piezas-curvadas-z',
  'orientacion-resistencia',
  'relleno-patrones',
  'paredes-y-perimetros',
  'z-seam',
  'escala-stl',
] as const;

export type SlugGuia = (typeof SLUGS_GUIAS)[number];

const SLUGS_CONOCIDOS = new Set<string>(SLUGS_GUIAS);

/** Sólo un slug que identifica una guía escrita es válido para medición. */
export function esSlugGuia(slug: string): slug is SlugGuia {
  return SLUGS_CONOCIDOS.has(slug);
}
