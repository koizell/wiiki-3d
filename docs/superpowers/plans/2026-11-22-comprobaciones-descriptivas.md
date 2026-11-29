# Comprobaciones descriptivas Implementation Plan

**Goal:** Permitir elegir observaciones comprensibles sin diagnóstico categórico añadido.
**Architecture:** Cambio acotado de presentación compartida; datos y motor intactos.
**Tech Stack:** React, TypeScript, CSS, Playwright existente.
**Spec:** `docs/superpowers/specs/2026-11-22-comprobaciones-descriptivas-design.md`.

## Global Constraints

- Rama `feat/crecimiento-organico-2026-11-21`; sin push ni merge.
- Preservar configuración, raw, imágenes y archivos ajenos.
- Sin dependencias nuevas ni modificaciones de `src/content/guias/`.
- Designer implementa; padre revisa copy/artefactos y ejecuta validación final.

## Review Focus

1. Texto largo: sin elipsis ni scroll interno en opciones a 390 px y texto 200 %.
2. Respuesta opcional: no bloquear variables ni acciones.
3. Cambiar opción: un solo `aria-pressed=true`, ambas observaciones permanecen visibles.
4. Torre/calibración: no declarar demostrado otro problema por respuesta negativa.
5. Compatibilidad: destinos, claves, clases útiles de tests y resultados intactos.

## Task 1 — Presentación y regresión

**Files:**
- Modify: `src/components/guia/Comprobacion.tsx`
- Modify: `src/components/guia/StepperEtapas.tsx`
- Modify: `src/routes/GuiaRoute.tsx`
- Modify: `src/estilos/guia.css`
- Test: `scripts/verify/comprobaciones.mjs` (nuevo, ejecutable con node)
- Existing checks: `scripts/verify/wiki.mjs`, `scripts/verify/animacion.mjs`

**Interfaces:** conservar firma y callback `onResponder(respuesta: 'si' | 'no')`,
`respuesta?: 'si' | 'no'`, identificadores y salidas del diferencial existentes.

- [ ] Añadir test Playwright con servidor propio/cierre en finally siguiendo scripts
  existentes; sin dependencias. En tres guías probar opciones con texto de los datos
  reales antes de responder, después de `no` y al volver a `si`; estado accesible,
  ausencia de veredictos genéricos y destino correcto. Cubrir los cinco Review Focus.
- [ ] Ejecutar `node scripts/verify/comprobaciones.mjs`: registrar rojo por opciones
  ocultas/texto ambiguo actual, no por fallo de infraestructura.
- [ ] Implementar diseño mínimo de la spec; actualizar comentarios obsoletos dentro
  de archivos tocados. Mantener asserts útiles existentes; no eliminar cobertura.
- [ ] Ejecutar test dirigido verde y capturar 390/1440 y texto 200 %; registrar
  comandos/códigos/rutas en `.superpowers/comprobaciones-implementacion.md`.
- [ ] Padre revisa diff, evidencia y copy. Tras reconciliación ejecuta una vez:
  lint, build, verify:guias, verify:wiki, verify:teclado, verify:animacion.
- [ ] Actualizar Graphify, comprobar scope y diff, commit explícito del lote.

No incluir búsqueda, tabla, ilustraciones ni reescritura editorial en esta tarea.
