import { AUTOR } from '../content/guias/autor';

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

export const SEO_PAGINAS: Record<string, SeoPagina> = {
  '/': {
    path: '/', title: 'wiiki-3d: análisis de G-code y guías de impresión 3D',
    description: 'Analiza metadatos de G-code, consulta guías con fuentes sobre impresión 3D y calcula el coste de tus piezas. Visor local para modelos STL y 3MF.',
  },
  '/wiki': {
    path: '/wiki/', title: 'Diagnóstico de impresión 3D por síntomas | wiiki-3d',
    description: 'Encuentra tu problema de impresión por el síntoma que ves en la pieza: warping en PLA o separación entre capas. Cada guía termina con las acciones que aplican a tu montaje, con su fuente.',
  },
  '/taller': {
    path: '/taller/', title: 'Calculadora de coste de impresión 3D | wiiki-3d',
    description: 'Calcula el coste de filamento de una impresión 3D con los gramos extraídos de tu G-code y el precio por kilogramo. Cálculo local; no incluye electricidad ni mano de obra.',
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
      name: AUTOR.nombre,
      url: `${ORIGEN}/autor/`,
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
  '/validacion': {
    path: '/validacion/', title: 'Validación real del analizador: pruebas, casos y matriz de aciertos | wiiki-3d',
    description: 'Evidencia de primera parte: matriz de validación del analizador de G-code, casos reales con fotos, torres de temperatura y pruebas de impresión en impresoras y filamentos concretos. Sin promesas, solo datos.',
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

/**
 * Los metadatos de una guía.
 *
 * El marcado conservador es `WebPage`: las reglas dependen del montaje declarado
 * y no forman una secuencia universal. Publicarlas como pasos de un `HowTo`
 * borraría sus condiciones y presentaría acciones incompatibles como una receta.
 *
 * Sólo se publica la fecha real de revisión (`actualizado`) como `dateModified`.
 * No hay dato de primera publicación: `datePublished` se omite, no se inventa.
 * Tampoco se declara `totalTime`, que no corresponde a una `WebPage`.
 */
export function seoGuia(guia: {
  slug: string;
  titulo: string;
  sintoma: string;
  resumen: string;
  resumenExtra?: string;
  minutos: number;
  autor: { nombre: string; credencial?: string; perfil?: string };
  actualizado: string;
  reglas: Array<{ accion: string; valor?: string }>;
}): SeoPagina {
  const path = `/wiki/${guia.slug}/`;
  /*
   * La descripción sale del resumen **entero**: la primera frase y, si la hay, la
   * segunda. La tarjeta del índice sí lleva sólo la primera —tiene que caber en
   * tres líneas— pero la descripción no tiene ese problema, y una descripción de
   * nueve palabras no le dice a un buscador de qué trata la página.
   */
  const descripcion = [guia.resumen, guia.resumenExtra].filter(Boolean).join(' ');
  return {
    path,
    title: `${guia.sintoma} | ${guia.titulo} | wiiki-3d`,
    description: descripcion,
    lastmod: guia.actualizado,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `${guia.sintoma}: ${guia.titulo}`,
      description: descripcion,
      inLanguage: 'es',
      url: `${ORIGEN}${path}`,
      mainEntityOfPage: `${ORIGEN}${path}`,
      author: {
        '@type': 'Organization',
        name: guia.autor.nombre,
        url: ORIGEN,
      },
      publisher: { '@type': 'Organization', name: 'wiiki-3d' },
      dateModified: guia.actualizado,
    },
  };
}

/** Se usa en efectos; nunca durante el renderizado de la exportación estática. */
export function actualizarSeo(pagina: SeoPagina): void {
  document.title = pagina.title;
  const meta = (name: string, content: string) => {
    let nodo = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
    if (!nodo) {
      nodo = document.createElement('meta');
      nodo.name = name;
      document.head.append(nodo);
    }
    nodo.content = content;
  };
  meta('description', pagina.description);
  meta('robots', pagina.noindex ? 'noindex, follow' : 'index, follow');
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.append(canonical);
  }
  canonical.href = `${ORIGEN}${pagina.path}`;
  document.getElementById('wiki-schema')?.remove();
  if (pagina.schema) {
    const schema = document.createElement('script');
    schema.id = 'wiki-schema';
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify(pagina.schema);
    document.head.append(schema);
  }
}
