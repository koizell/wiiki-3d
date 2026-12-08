import { buildArticleSchema, buildBreadcrumbSchema } from './schema-templates';
import type { Guia } from '../content/guias/tipos';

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
export function seoGuia(guia: Guia): {
  path: string;
  title: string;
  description: string;
  lastmod: string;
  schema: Record<string, unknown>;
} {
  const descripcion = [guia.resumen, guia.resumenExtra].filter(Boolean).join(' ');
  
  // Crear objeto compatible con GuiaCompleta para el schema
  const guiaCompleta = {
    slug: guia.slug,
    titulo: guia.titulo,
    tituloSEO: `${guia.sintoma} | ${guia.titulo} | wiiki-3d`,
    sintoma: guia.sintoma,
    resumen: guia.resumen,
    resumenExtra: guia.resumenExtra,
    minutos: guia.minutos,
    autor: { nombre: guia.autor.nombre, credencial: guia.autor.credencial, perfil: guia.autor.perfil },
    actualizado: guia.actualizado,
    reglas: guia.reglas.map(r => ({ accion: r.accion, valor: r.valor })),
    fuentes: guia.fuentes.map(f => ({ url: f.url, titulo: f.quien, fechaAcceso: '' })),
    faqs: [],
    pasos: guia.prueba ? [{ titulo: guia.prueba.titulo, descripcion: guia.prueba.pasos.join(' '), imagen: undefined }] : [],
    cluster: '',
    imagenPortada: guia.ilustracion ? { url: guia.ilustracion.src, alt: guia.ilustracion.alt } : undefined,
    tieneHowTo: !!guia.prueba,
    fechaCreacion: guia.actualizado,
    ultimaActualizacion: guia.actualizado,
    tags: guia.vocabulario || [],
    herramientas: [],
    costoEstimado: undefined,
    tiempoEstimado: undefined,
  };

  const schema = buildArticleSchema(guiaCompleta as any);
  const breadcrumbSchema = buildBreadcrumbSchema(`/wiki/${guia.slug}/`);
  
  // Combinar schemas
  const combinedSchema = {
    '@graph': [schema, breadcrumbSchema]
  };

  return {
    path: `/wiki/${guia.slug}/`,
    title: `${guia.sintoma} | ${guia.titulo} | wiiki-3d`,
    description: descripcion,
    lastmod: guia.actualizado,
    schema: combinedSchema
  };
}