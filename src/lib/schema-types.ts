/**
 * Tipos para los templates de Schema.org
 * Separados para evitar imports circulares
 */

export interface GuiaCompleta {
  slug: string;
  titulo: string;
  tituloSEO: string;
  sintoma: string;
  resumen: string;
  resumenExtra?: string;
  minutos: number;
  autor: { nombre: string; credencial?: string; perfil?: string };
  actualizado: string;
  reglas: Array<{ accion: string; valor?: string }>;
  fuentes: Array<{ url: string; titulo: string; fechaAcceso: string }>;
  faqs: Array<{ pregunta: string; respuesta: string }>;
  pasos?: Array<{ titulo: string; descripcion: string; imagen?: string }>;
  cluster: string;
  imagenPortada?: { url: string; alt: string };
  tieneHowTo: boolean;
  fechaCreacion: string;
  ultimaActualizacion: string;
  tags: string[];
  path: string;
  herramientas: Array<{ nombre: string }>;
  costoEstimado?: number;
  tiempoEstimado?: number;
}