/**
 * Registro ligero de guías: slugs, orden editorial y lo que necesita la portada.
 *
 * La medición lo importa para validar URLs sin arrastrar el contenido pesado de
 * `lib/guias.ts`. El motor de guías y la exportación estática consumen esta misma
 * lista; `verify:guias` comprueba que no se desincronice del contenido real.
 *
 * ## Por qué está aquí también el síntoma y el dibujo
 *
 * La portada enseña doce guías con su dibujo, y hasta hace nada las sacaba del
 * registro completo: importar `lib/guias.ts` desde `Inicio` metía las 33 guías
 * enteras en el chunk de entrada, que es justo lo que el `lazy` de las rutas de
 * la wiki quiere evitar. Lo que la portada lee de una guía son cuatro campos
 * (`slug`, `síntoma`, `dibujo` y el recuento), así que se declaran aquí y el
 * contenido completo se queda en su chunk.
 *
 * Es una copia, y las copias se desincronizan: por eso `verify:guias` compara
 * esta tabla campo a campo con las guías reales y falla si una se edita en un
 * sitio y no en el otro. La lista de slugs ya se comprobaba así.
 */
import type { Dibujo } from './tipos.ts';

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

/** Lo que la portada necesita de cada guía, sin su cuerpo. */
export interface FichaLigera {
  sintoma: string;
  dibujo: Dibujo;
}

/**
 * Síntoma y dibujo de cada guía, para la portada.
 *
 * Se edita a mano cuando cambia el `sintoma` o el `dibujo` de una guía, y
 * `verify:guias` lo detecta si no.
 */
export const FICHAS_LIGERAS: Record<SlugGuia, FichaLigera> = {
  'altura-capa': { sintoma: 'Superficie con escalones, pieza que tarda demasiado o se rompe entre capas', dibujo: 'capas' },
  slicer: { sintoma: 'No sé de dónde sale el dato del slicer ni los valores del panel', dibujo: 'slicer' },
  'warping-pla': { sintoma: 'Las esquinas se levantan de la cama', dibujo: 'esquinas' },
  stringing: { sintoma: 'Hilos finos entre piezas o goteo de la boquilla', dibujo: 'hotend' },
  'ventilador-warping': { sintoma: 'El ventilador causa o agrava el warping', dibujo: 'capas' },
  'piezas-grandes-grietas': { sintoma: 'Piezas grandes que se alabean o se agrietan', dibujo: 'grieta' },
  'esquinas-petg': { sintoma: 'Esquinas levantadas en PETG', dibujo: 'esquinas' },
  'despegue-a-mitad': { sintoma: 'La pieza se despega o tumba a mitad', dibujo: 'colapso' },
  'enclosure-y-warping': { sintoma: 'Warping o heat creep con impresora cerrada', dibujo: 'camara' },
  'separaciones-entre-capas': { sintoma: 'Las capas se sueltan por dentro', dibujo: 'grieta' },
  'capas-desplazadas': { sintoma: 'Las capas se han corrido de su sitio', dibujo: 'capas' },
  'temperatura-cama': { sintoma: '¿Qué número de cama pongo?', dibujo: 'cama' },
  'temperatura-hotend': { sintoma: 'Piezas frágiles entre capas, hilos o superficie con rebabas', dibujo: 'hotend' },
  'torre-temperatura': { sintoma: 'No sé qué temperatura de boquilla usar para mi filamento', dibujo: 'hotend' },
  'adhesion-primera-capa': { sintoma: 'La base no se pega a la cama', dibujo: 'primera-capa' },
  material: { sintoma: 'Mi filamento no se comporta como debería', dibujo: 'rugosidad' },
  'secar-filamento': { sintoma: '¿Es humedad lo que me pasa?', dibujo: 'rugosidad' },
  'tpu-flexible': { sintoma: '¿Mi impresora puede con TPU?', dibujo: 'hotend' },
  'voladizos-y-soportes': { sintoma: 'Un voladizo cuelga, los soportes fallan o la cara apoyada sale rugosa', dibujo: 'voladizo' },
  'ruta-de-calibracion': { sintoma: 'Quiero calibrar mi impresora entera y no sé por dónde empezar', dibujo: 'slicer' },
  'flow-rate': { sintoma: 'Huecos o exceso de material en las líneas', dibujo: 'hotend' },
  'max-volumetric-speed': { sintoma: 'Subextrusión o atascos a alta velocidad', dibujo: 'hotend' },
  'brim-y-skirt': { sintoma: 'La pieza se despega por los bordes o la boquilla purga mal', dibujo: 'primera-capa' },
  'elephant-foot': { sintoma: 'La base sale más ancha que arriba', dibujo: 'primera-capa' },
  placas: { sintoma: 'La pieza no se pega (o no se puede despegar)', dibujo: 'cama' },
  'malla-de-cama': { sintoma: 'La primera capa se pega a trozos', dibujo: 'cama' },
  'agujeros-ovalados': { sintoma: 'Los agujeros salen más pequeños o elípticos', dibujo: 'slicer' },
  'tolerancias-y-encaje': { sintoma: 'La pieza no sale a medida o no encaja', dibujo: 'slicer' },
  'piezas-curvadas-z': { sintoma: 'Superficie curva con escalones o capas corridas en Z', dibujo: 'capas' },
  'orientacion-resistencia': { sintoma: 'Resistencia distinta según el eje o pieza que se rompe en una dirección', dibujo: 'capas' },
  'relleno-patrones': { sintoma: 'Pieza frágil, pesada o lenta por el relleno, o superficie con huecos o abultamientos', dibujo: 'slicer' },
  'paredes-y-perimetros': { sintoma: 'Pieza débil, superficie con huecos o abultamientos, o paredes delgadas que fallan', dibujo: 'capas' },
  'z-seam': { sintoma: 'Una línea vertical que sube por la pared', dibujo: 'capas' },
  'escala-stl': { sintoma: 'El STL aparece con un tamaño inesperado o no cabe', dibujo: 'slicer' },
};
