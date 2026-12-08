/**
 * Versión síncrona para uso en scripts de verificación Node (lee archivo directamente).
 * NO se incluye en el bundle del navegador.
 */
import { readFileSync } from 'fs';
import { resolve } from 'path';
import type { ConfiguracionValidacion } from './tipos';
import { validarEvidencia } from './fixture.ts';

export function cargarEvidenciaSync(raizProyecto: string = process.cwd()): ConfiguracionValidacion {
  const ruta = resolve(raizProyecto, 'public/validacion/evidencia.json');
  const contenido = readFileSync(ruta, 'utf8');
  const data = JSON.parse(contenido);
  return validarEvidencia(data);
}