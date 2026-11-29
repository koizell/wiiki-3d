/**
 * Medición pública mínima. El wrapper es el único punto que puede escribir en
 * dataLayer: valida el nombre, conserva parámetros controlados y bloquea rutas
 * privadas. No recibe filename, G-code, trayectoria ni texto de búsqueda.
 */

import { esSlugGuia } from '../content/guias/registro-ligero.ts';

export type ParametroEvento = string | number | boolean;
export type ParametrosEvento = Record<string, ParametroEvento>;

export const NOMBRES_EVENTO = [
  'page_view',
  'wiki_search',
  'guide_start',
  'guide_variable_answer',
  'guide_result_viewed',
  'guide_next_step',
  'source_link_click',
  'file_import',
  'analysis_complete',
  'analysis_error',
  'cost_calculated',
  'machine_selected',
] as const;

export type NombreEvento = (typeof NOMBRES_EVENTO)[number];

const ESQUEMAS: Record<NombreEvento, readonly string[]> = {
  page_view: ['page_path', 'page_location'],
  wiki_search: ['results_count'],
  guide_start: ['guide_slug'],
  guide_variable_answer: ['guide_slug', 'variable_id', 'option_id'],
  guide_result_viewed: ['guide_slug', 'action_count'],
  guide_next_step: ['guide_slug', 'step'],
  source_link_click: ['guide_slug', 'source_host'],
  file_import: ['file_type'],
  analysis_complete: ['file_type'],
  analysis_error: ['file_type', 'error_kind'],
  cost_calculated: ['currency'],
  machine_selected: ['machine_slug'],
};

const RUTAS_FIJAS_PUBLICAS = new Set([
  '/',
  '/taller',
  '/wiki',
  '/maquinas',
  '/acerca-de',
  '/contacto',
  '/privacidad',
  '/autor',
  '/metodologia',
  '/terminos',
]);

/** Quita query, hash y barras finales sin tocar el resto de la ruta. */
export function normalizarRuta(ruta: string): string {
  return ruta.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
}

/** Lista cerrada: una ruta nueva es privada para medición hasta declararse aquí. */
export function esRutaPublica(ruta: string): boolean {
  const normalizada = normalizarRuta(ruta);
  if (RUTAS_FIJAS_PUBLICAS.has(normalizada)) return true;
  const slug = /^\/wiki\/([^/]+)$/.exec(normalizada)?.[1];
  return slug !== undefined && esSlugGuia(slug);
}

function limpiarSlug(valor: unknown): string | undefined {
  return typeof valor === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/.test(valor)
    ? valor
    : undefined;
}

function limpiarSlugGuia(valor: unknown): string | undefined {
  const slug = limpiarSlug(valor);
  return slug !== undefined && esSlugGuia(slug) ? slug : undefined;
}

/** IDs internos controlados: Unicode, camelCase, números, guion y guion bajo. */
function limpiarIdControlado(valor: unknown): string | undefined {
  return typeof valor === 'string' && /^[\p{L}\p{N}][\p{L}\p{N}_-]{0,79}$/u.test(valor)
    ? valor
    : undefined;
}

function limpiarConteo(valor: unknown): number | undefined {
  return typeof valor === 'number' && Number.isSafeInteger(valor) && valor >= 0 && valor <= 1_000_000
    ? valor
    : undefined;
}

function limpiarPagePath(valor: unknown): string | undefined {
  if (typeof valor !== 'string') return undefined;
  const ruta = normalizarRuta(valor);
  return esRutaPublica(ruta) ? ruta : undefined;
}

function limpiarPageLocation(valor: unknown): string | undefined {
  if (typeof valor !== 'string') return undefined;
  try {
    const url = new URL(valor);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return undefined;
    const ruta = normalizarRuta(url.pathname);
    return esRutaPublica(ruta) ? `${url.origin}${ruta}` : undefined;
  } catch {
    return undefined;
  }
}

function limpiarHost(valor: unknown): string | undefined {
  if (typeof valor !== 'string') return undefined;
  const host = valor.toLowerCase();
  return host.length <= 253 && /^[a-z0-9][a-z0-9.-]*[a-z0-9]$/.test(host) && !host.includes('..')
    ? host
    : undefined;
}

function limpiarEnum(valores: readonly string[]) {
  return (valor: unknown): string | undefined =>
    typeof valor === 'string' && valores.includes(valor) ? valor : undefined;
}

const LIMPIADORES: Record<string, (valor: unknown) => ParametroEvento | undefined> = {
  page_path: limpiarPagePath,
  page_location: limpiarPageLocation,
  results_count: limpiarConteo,
  action_count: limpiarConteo,
  guide_slug: limpiarSlugGuia,
  variable_id: limpiarIdControlado,
  option_id: limpiarIdControlado,
  machine_slug: limpiarSlug,
  source_host: limpiarHost,
  step: limpiarEnum(['actions', 'guide']),
  file_type: limpiarEnum(['gcode', '3mf', 'stl', 'obj', 'unknown']),
  error_kind: limpiarEnum(['size', 'limit', 'parse', 'project', 'unknown']),
  currency: limpiarEnum(['EUR']),
};

/** Copia sólo claves declaradas y valores que pasan su validador específico. */
export function sanitizarParametros(
  nombre: string,
  parametros: Record<string, unknown> = {},
): ParametrosEvento {
  if (!NOMBRES_EVENTO.includes(nombre as NombreEvento)) return {};
  if (!parametros || typeof parametros !== 'object' || Array.isArray(parametros)) return {};

  const permitidas = ESQUEMAS[nombre as NombreEvento];
  return Object.entries(parametros).reduce<ParametrosEvento>((salida, [clave, valor]) => {
    if (!permitidas.includes(clave)) return salida;
    const limpio = LIMPIADORES[clave]?.(valor);
    return limpio === undefined ? salida : { ...salida, [clave]: limpio };
  }, {});
}

/** No hace nada sin GA4, fuera del navegador o en una ruta no declarada pública. */
export function registrarEvento(
  nombre: string,
  parametros: Record<string, unknown> = {},
): boolean {
  if (
    typeof window === 'undefined' ||
    !NOMBRES_EVENTO.includes(nombre as NombreEvento) ||
    !esRutaPublica(window.location.pathname) ||
    typeof window.gtag !== 'function'
  ) {
    return false;
  }

  const saneados = sanitizarParametros(nombre, parametros);
  window.gtag('event', nombre, saneados);
  return true;
}

declare global {
  interface Window {
    __cargarGA4?: () => void;
    gtag?: (...args: unknown[]) => void;
  }
}
