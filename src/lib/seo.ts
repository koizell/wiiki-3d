/** Metadatos compartidos entre la navegación y la exportación estática. */
export const ORIGEN = 'https://wiiki-3d.com';

export interface SeoPagina {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  schema?: Record<string, unknown>;
  /** Fecha de contenido real (ISO), sólo si se puede declarar sin inventarla. Para el `<lastmod>` del sitemap. */
  lastmod?: string;
}

export const SEO_PAGINAS: Record<string, { title: string; description: string; path: string; noindex?: boolean; schema?: Record<string, unknown> }> = {
  '/': {
    path: '/', title: 'wiiki-3d: análisis de G-code y guías de impresión 3D',
    description: 'Analiza metadatos de G-code, consulta guías con fuentes sobre impresión 3D y calcula el coste de tus piezas. Visor local para modelos STL y 3MF.',
  },
  '/wiki': {
    path: '/wiki/', title: 'Diagnóstico de impresión 3D por síntomas | wiiki-3d',
    description: 'Encuentra tu problema de impresión por el síntoma que ves en la pieza: warping en PLA o separación entre capas. Cada guía termina con las acciones que aplican a tu montaje, con su fuente.',
  },
  '/taller': {
    path: '/taller/', title: 'Taller Pro: Calculadora de coste y ganancia de impresión 3D | wiiki-3d',
    description: 'Calcula el coste real completo (filamento, electricidad, amortización, mantenimiento, packaging, envío, fees) y la ganancia de tus impresiones 3D. Multi-moneda (50+), tasas ECB tiempo real. Precio sugerido por margen objetivo. Exporta CSV.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Taller Pro - Calculadora Coste y Ganancia Impresión 3D',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      featureList: [
        'Coste filamento desde G-code real (gramos, tiempo)',
        'Electricidad, amortización máquina, mantenimiento',
        'Multi-moneda 50+ con tasas ECB tiempo real',
        'Ganancia real y precio sugerido por margen objetivo',
        'Packaging, envío, fees marketplace, diseño',
        'Exportación CSV/PDF, línea verificación audible',
      ],
    },
  },
  '/taller/comparar': {
    path: '/taller/comparar/', title: 'Comparativa Hacer vs Comprar vs Encargar impresión 3D | wiiki-3d',
    description: 'Compara coste, tiempo y ventajas de imprimir tú mismo vs comprar hecho vs encargar a servicio. Calcula coste real con tu impresora vs precios mercado vs servicios industriales. Multi-moneda, exporta CSV.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Comparativa Hacer vs Comprar vs Encargar Impresión 3D',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      featureList: [
        'Comparativa Hacer (tu impresora) vs Comprar (mercado) vs Encargar (servicios)',
        'Coste real con tu impresora vs precios mercado vs servicios industriales',
        'Tiempo estimado: impresión vs envío vs lead time servicio',
        'Ventajas/desventajas de cada opción con recomendación automática',
        'Multi-moneda 50+, exportación CSV',
      ],
    },
  },
  '/taller/historial': {
    path: '/taller/historial/', title: 'Historial de cálculos del Taller | wiiki-3d',
    description: 'Consulta, busca y ordena los cálculos de coste de impresión 3D guardados en tu navegador. Recarga un cálculo en el Taller, duplica, restaura versiones anteriores y exporta todo a CSV.',
  },
  '/acerca-de': {
    path: '/acerca-de/', title: 'Acerca de wiiki-3d: análisis y wiki de impresión 3D',
    description: 'Conoce wiiki-3d, sus herramientas de análisis local y su wiki de impresión 3D. Los artículos citan fuentes y explican sus discrepancias.',
  },
  '/contacto': {
    path: '/contacto/', title: 'Contacto y correcciones de la wiki | wiiki-3d',
    description: 'Contacta con wiiki-3d para comunicar errores en las guías de impresión 3D, aportar fuentes y enviar consultas sobre la aplicación.',
  },
  '/privacidad': {
    path: '/privacidad/', title: 'Política de privacidad (RGPD) e historial local | wiiki-3d',
    description: 'Política de privacidad (RGPD) de wiiki-3d: qué se guarda en tu navegador, finalidad y base legal, tus derechos, conservación, la analítica de Google Analytics y la publicidad de AdSense, con su responsable.',
  },
  '/autor': {
    path: '/autor/', title: 'Quién está detrás de wiiki-3d | wiiki-3d',
    description: 'Quién está detrás de wiiki-3d: una publicación independiente sobre impresión 3D con un buzón de contacto directo. Cómo se construye cada guía y las guías publicadas.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'wiiki-3d',
      url: 'https://wiiki-3d.com/autor/',
    },
  },
  '/metodologia': {
    path: '/metodologia/', title: 'Cómo se verifica una guía de impresión 3D | wiiki-3d',
    description: 'El método de wiiki-3d: fuentes primarias, citas literales, alcance declarado, contradicciones a la vista, correcciones con fecha y límites explícitos. Sin pruebas inventadas.',
  },
  '/terminos': {
    path: '/terminos/', title: 'Términos de servicio | wiiki-3d',
    description: 'Términos de servicio de wiiki-3d: uso aceptable de la herramienta de análisis de G-code, propiedad intelectual, limitación de responsabilidad y contacto.',
  },
  '/maquinas': {
    path: '/maquinas/', title: 'Catálogo de impresoras 3D comparadas | wiiki-3d',
    description: 'Catálogo de ocho impresoras 3D habituales con el origen de cada cifra —fabricante, terceros o pendiente de fichar—. Elige un filamento y ve compatibilidad, cámara y warping.',
  },
  '/filamentos': {
    path: '/filamentos/', title: 'Catálogo de filamentos 3D: precio, densidad y temperaturas | wiiki-3d',
    description: 'Perfiles de filamento con precio base por kilo, densidad, temperaturas de boquilla y cama y si piden secado: PLA, PETG, ABS, ASA, TPU, PC, PA y soportes. Elige uno y se abre en el Taller con él cargado.',
  },
  '/validacion': {
    path: '/validacion/', title: 'Validación real del analizador: pruebas, casos y matriz de aciertos | wiiki-3d',
    description: 'Evidencia de primera parte: matriz de validación del analizador de G-code, casos reales con fotos, torres de temperatura y pruebas de impresión en impresoras y filamentos concretos. Sin promesas, solo datos.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Validación real del analizador: pruebas, casos y matriz de aciertos',
      description: 'Evidencia de primera parte: matriz de validación del analizador de G-code, casos reales con fotos, torres de temperatura y pruebas de impresión en impresoras y filamentos concretos. Sin promesas, solo datos.',
      inLanguage: 'es',
      url: 'https://wiiki-3d.com/validacion/',
      mainEntityOfPage: 'https://wiiki-3d.com/validacion/',
      author: {
        '@type': 'Organization',
        name: 'wiiki-3d',
        url: 'https://wiiki-3d.com'
      },
      publisher: { '@type': 'Organization', name: 'wiiki-3d' },
      dateModified: '2025-01-15',
      hasPart: {
        '@type': 'Dataset',
        name: 'Matriz de validación del analizador',
        description: 'Matriz de confusión del analizador de G-code con condiciones reales vs predichas',
        variableMeasured: 'Precisión del analizador por condición de impresión',
        measurementTechnique: 'Validación cruzada con casos reales de impresión 3D'
      }
    }
  },
  '/historial': {
    path: '/historial/', title: 'Historial local de análisis | wiiki-3d',
    description: 'Consulta y elimina los análisis guardados en este navegador. Los archivos completos no se almacenan ni se sincronizan entre dispositivos.', noindex: true,
  },
  '/proyectos': {
    path: '/proyectos/', title: 'Proyectos: tus análisis guardados | wiiki-3d',
    description: 'Guarda un análisis con nombre propio para volver a consultarlo sin subir el archivo otra vez. Los datos viven sólo en este navegador.', noindex: true,
  },
};

export { seoGuia } from './seo-guia';
export { buildArticleSchema, buildBreadcrumbSchema } from './schema-templates';
export type { Guia } from '../content/guias/tipos';

/**
 * Actualiza las meta etiquetas del documento con los datos SEO dados.
 * Usa el objeto SeoPagina para establecer title, description, canonical,
 * robots (noindex), structured data (JSON-LD) y lastmod.
 */
export function actualizarSeo(data: SeoPagina): void {
  if (typeof document === 'undefined') return;

  // Title
  document.title = data.title;

  // Description
  setOrRemoveMeta('name', 'description', data.description);

  // Canonical
  const canonicalUrl = `${ORIGEN}${data.path}`;
  setOrRemoveLink('canonical', canonicalUrl);

  // Robots (noindex). `follow` y no `nofollow`: la página no se indexa, pero sus
  // enlaces sí se siguen, igual que decide la exportación estática.
  if (data.noindex) {
    setOrRemoveMeta('name', 'robots', 'noindex, follow');
  } else {
    setOrRemoveMeta('name', 'robots', 'index, follow');
  }

  // Structured data (JSON-LD). Sin schema se retira el de la ruta anterior: si no,
  // navegar de una guía a una página sin marcado deja el Article de la guía pegado.
  if (data.schema) {
    setOrRemoveScript('application/ld+json', JSON.stringify(data.schema));
  } else {
    document.querySelector('script[type="application/ld+json"]')?.remove();
  }

  // lastmod (for sitemap reference, not rendered in HTML)
  if (data.lastmod) {
    setOrRemoveMeta('property', 'article:modified_time', data.lastmod);
  }
}

function setOrRemoveMeta(attr: string, name: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (el) {
    el.content = content;
  } else {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    el.content = content;
    document.head.appendChild(el);
  }
}

function setOrRemoveLink(rel: string, href: string): void {
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (el) {
    el.href = href;
  } else {
    el = document.createElement('link');
    el.rel = rel;
    el.href = href;
    document.head.appendChild(el);
  }
}

function setOrRemoveScript(type: string, content: string): void {
  // Remove existing script of this type
  const existing = document.querySelector(`script[type="${type}"]`);
  if (existing) existing.remove();

  // Add new one
  const script = document.createElement('script');
  script.type = type;
  script.textContent = content;
  document.head.appendChild(script);
}