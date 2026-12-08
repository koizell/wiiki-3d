/**
 * Configuración de clusters temáticos para la wiki
 * Define la nueva arquitectura de información organizada en clusters temáticos
 */

export interface Cluster {
  slug: string;
  titulo: string;
  descripcion: string;
  icono: string;
  orden: number;
  guias: string[]; // slugs de las guías que pertenecen a este cluster
}

export const CLUSTERS: Cluster[] = [
  {
    slug: 'calidad-impresion',
    titulo: 'Calidad de Impresión',
    descripcion: 'Soluciona problemas visibles en tus piezas: warping, elephant foot, stringing, separaciones, etc.',
    icono: '🔧',
    orden: 1,
    guias: [
      'warping',
      'warping-abs-asa',
      'elephant-foot',
      'adhesion-primera-capa',
      'brim-y-skirt',
      'despegue-a-mitad',
      'esquinas-petg',
      'ventilador-warping',
      'separaciones',
      'separaciones-entre-capas',
      'capas-desplazadas',
      'enclosure-y-warping'
    ]
  },
  {
    slug: 'separaciones-capas',
    titulo: 'Separaciones entre Capas',
    descripcion: 'Diagnostica y soluciona delaminación, cracking y problemas de adhesión entre capas.',
    icono: '📐',
    orden: 2,
    guias: [
      'separaciones',
      'separaciones-entre-capas',
      'capas-desplazadas',
      'enclosure-y-warping'
    ]
  },
  {
    slug: 'calibracion',
    titulo: 'Calibración',
    descripcion: 'Ajusta tu impresora para obtener resultados perfectos: temperaturas, flow, altura, velocidad.',
    icono: '⚙️',
    orden: 3,
    guias: [
      'temperatura-cama',
      'temperatura-hotend',
      'altura-capa',
      'flow-rate',
      'torre-temperatura',
      'max-volumetric-speed',
      'ruta-de-calibracion'
    ]
  },
  {
    slug: 'materiales',
    titulo: 'Materiales',
    descripcion: 'Conoce tus filamentos: propiedades, temperaturas, secado, compatibilidad y trucos.',
    icono: '🧪',
    orden: 4,
    guias: [
      'material',
      'pla',
      'petg',
      'abs-asa',
      'tpu-flexible',
      'composites',
      'secado-filamento'
    ]
  },
  {
    slug: 'calidad-superficial',
    titulo: 'Calidad Superficial',
    descripcion: 'Mejora el acabado: stringing, z-seam, elephant foot, tolerancias, orientación.',
    icono: '✨',
    orden: 5,
    guias: [
      'stringing',
      'elephant-foot',
      'z-seam',
      'paredes-y-perimetros',
      'relleno-patrones',
      'tolerancias-y-encaje',
      'orientacion-resistencia'
    ]
  },
  {
    slug: 'mecanica-mantenimiento',
    titulo: 'Mecánica y Mantenimiento',
    descripcion: 'Mantén tu impresora a punto: ajustes mecánicos, lubricación, calibración, troubleshooting.',
    icono: '🔩',
    orden: 6,
    guias: [
      'agujeros-ovalados',
      'capas-desplazadas',
      'piezas-curvadas-z',
      'piezas-grandes-grietas',
      'malla-de-cama',
      'ventilador-warping',
      'secado-filamento'
    ]
  },
  {
    slug: 'avanzado',
    titulo: 'Avanzado',
    descripcion: 'Técnicas avanzadas: multi-material, alta temperatura, composites, multi-extrusión.',
    icono: '🚀',
    orden: 7,
    guias: [
      'multi-material',
      'high-temp',
      'composites',
      'multi-extrusion'
    ]
  },
  {
    slug: 'diagnostico',
    titulo: 'Diagnóstico',
    descripcion: 'Herramientas de diagnóstico: índice de síntomas, árbol de decisión, casos reales.',
    icono: '🔍',
    orden: 8,
    guias: [
      'indice-sintomas',
      'arbol-decision',
      'casos-reales'
    ]
  }
];

export const GUIA_A_CLUSTER: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  CLUSTERS.forEach(cluster => {
    cluster.guias.forEach(guia => {
      map[guia] = cluster.slug;
    });
  });
  return map;
})();

export function getClusterForGuia(guiaSlug: string): Cluster | undefined {
  const clusterSlug = GUIA_A_CLUSTER[guiaSlug];
  return clusterSlug ? CLUSTERS.find(c => c.slug === clusterSlug) : undefined;
}

export function getGuiasByCluster(clusterSlug: string): string[] {
  const cluster = CLUSTERS.find(c => c.slug === clusterSlug);
  return cluster?.guias || [];
}