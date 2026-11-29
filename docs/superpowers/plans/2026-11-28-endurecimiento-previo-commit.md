# Endurecimiento previo a commit — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cerrar los hallazgos aceptados de seguridad y código antes de volver a pedir autorización de commit/push.

**Architecture:** Cuatro carriles independientes —GA4 privado, límites de parseo, minimización de Jev y pruebas/CI/documentación— seguidas de una verificación y revisión final. Cada carril escribe sólo sus archivos y deja evidencia RED→GREEN.

**Tech Stack:** React 19, TypeScript 6, Vite 8, Playwright, Node 22, Cloudflare Worker, fflate/Three.js.

**Spec:** `docs/superpowers/specs/2026-11-28-endurecimiento-previo-commit-design.md`

## Global Constraints

- No commit, push, deploy, cambio de cuenta, solicitud de revisión de AdSense ni inicio/descarga de Laya.
- Preservar todos los cambios previos del propietario y no tocar `wiki/raw/`.
- No añadir dependencias, páginas, bins ni rediseño visual.
- TDD: primera evidencia de fallo antes de cambiar comportamiento; no debilitar pruebas para pasar.
- Límites decimales: 1 MB = 1 000 000 bytes; igualdad permitida, rechazo sólo si `actual > límite`.
- Los recursos huérfanos de `public/wiki/` no se stagean ni se borran.
- Después de cambios de código ejecutar `sh scripts/graphify.sh update .`.
- Cada tarea termina con comandos, exits reales y rutas de logs; si algo falla, detenerse con evidencia.

## Review Focus

- Carga directa y SPA hacia `/historial` o `/proyectos`: ninguna petición GA4, script, `dataLayer` ni `config`.
- Archivo límite y límite+1: rechazo antes de leer/parsear, alerta visible y estado anterior intacto.
- ZIP 3MF con entradas duplicadas, tamaño declarado forjado o descompresión total excesiva: error tipado, sin parseo parcial.
- Payload Jev: sólo los cinco campos necesarios; la privacidad enumera lo mismo y no promete retención no acreditada.
- Stepper con 2/3/4 preguntas y respuestas HTTP same-origin 4xx/5xx: contador correcto y E2E en rojo.

---

### Task 1: GA4 privado y navegación

**Files:**
- Modify: `index.html:132-170`
- Modify: `src/App.tsx:265,418-425`
- Modify: `src/components/Inicio.tsx:348`
- Modify: `src/components/Recientes.tsx:78`
- Modify: `src/routes/InfoRoute.tsx:21-22,261,298,352,409`
- Create: `src/components/AnalyticsRoute.tsx`
- Create: `scripts/verify/analitica.mjs`

**Interfaces:**
- Produce: `window.__cargarGA4?: () => void`; `AnalyticsRoute` sin props.
- Consume: `useLocation`, `useLayoutEffect` y `arrancarPreview` de `scripts/verify/probe.mjs`.

- [ ] **Step 1: Escribir `scripts/verify/analitica.mjs` con casos RED**
  - `/`: exige `gtag/js` una vez.
  - `/historial`, `/historial/`, `/historial?x=1`, `/proyectos`, `/proyectos/`: cero peticiones GA4, sin `script[data-ga4]`, `dataLayer` ni `config`.
  - SPA portada→historial: el marcador de documento cambia y el documento privado no carga GA4.
  - SPA privado→portada: el marcador no cambia y GA4 se carga una sola vez.
  - Los seis enlaces públicos→privado conservan `reloadDocument`.
- [ ] **Step 2: Ejecutar RED**
  Run: `npm run build && node scripts/verify/analitica.mjs`
  Expected: exit 1 en rutas privadas directas y SPA público→privado.
- [ ] **Step 3: Implementar loader y puente**
  - `index.html`: Consent Mode + `window['ga-disable-G-6W0LKP3ETS'] = true`; `__cargarGA4` idempotente; normaliza slash/query/hash; privado retorna antes de crear `dataLayer`/`gtag`/script/config; público crea `script[data-ga4]` una vez.
  - `AnalyticsRoute`: `useLayoutEffect(() => window.__cargarGA4?.(), [pathname])`.
  - `App.tsx`: montar tras `<RouteSeo />` dentro de `BrowserRouter`.
  - Añadir `reloadDocument` a los seis enlaces indicados.
  - `InfoRoute.tsx`: declarar que GA4 no se carga en esas dos rutas; corregir comentarios obsoletos de etiqueta/CMP.
- [ ] **Step 4: Ejecutar GREEN**
  Run: `node scripts/verify/analitica.mjs`
  Expected: exit 0, todos los casos.
- [ ] **Step 5: Verificación focalizada**
  Run: `npm run lint && npm run build`
  Expected: exits 0.

### Task 2: Límites de archivo, ZIP, G-code, STL y OBJ

**Files:**
- Create: `src/lib/limites-archivo.ts`
- Create: `scripts/verify/limites-archivo.mjs`
- Modify: `src/state/AnalysisContext.tsx:61-81,127-174`
- Modify: `src/services/ParserService.ts:38,60-110,344-353`
- Modify: `src/services/GcodeTrayectoria.ts:199-303,341-610`
- Modify: `src/services/ThreeMfProyecto.ts:42-94`
- Modify: `src/components/Viewer3D.tsx:217-235,328-335,442-547`
- Modify: `src/lib/stl-binario.ts:2-37`
- Modify: `src/state/useRevisionMalla.ts:6-8,32,57-63,92-98`
- Modify: `src/components/AnalysisPanel.tsx:163-178`

**Interfaces:**
- Produce: `ErrorLimiteArchivo extends Error` con `codigo`; `validarTamanoArchivo(file)`; `validarZip3mf`; `validarObjTexto`; constantes de límite.
- Consume: tipos actuales de `File`, `ArrayBuffer`, `ProjectMetadata` y trayectoria.

- [ ] **Step 1: Añadir pruebas unitarias RED con límites escalados**
  - Tamaño exacto/+1 para G-code, 3MF, STL y OBJ.
  - ZIP entradas/total/unidad exactos/+1, duplicados, nombre inseguro y metadatos inválidos.
  - G-code líneas/movimientos exactos/+1, comentarios no cuentan, última línea sin salto.
  - OBJ vértices/triángulos exactos/+1, quad/n-gon, continuación `\`, `l/p`.
  - STL binario/ASCII caras/vértices exactos/+1 y marcadores partidos entre chunks.
  - Afirmar `codigo` + mensaje, no sólo `instanceof`.
- [ ] **Step 2: Ejecutar RED**
  Run: `node --experimental-strip-types scripts/verify/limites-archivo.mjs`
  Expected: exit 1 por API/validadores ausentes.
- [ ] **Step 3: Implementar límites y validadores puros**
  - Añadir constantes y `ErrorLimiteArchivo`.
  - `validarZip3mf`: primera pasada `unzip`/`unzipSync` con filtro siempre falso; contar entradas, suma declarada, unidad, duplicados y nombres inseguros.
  - `validarObjTexto`: iteración incremental, sin `split` global; contar `v/vn/vt`, triángulos emitidos y presupuesto de salida.
  - STL: preflight binario `84 + faces*50 <= bytes`; validación ASCII incremental de facetas/vértices.
- [ ] **Step 4: Integrar antes de lectura/parseo**
  - `AnalysisContext.loadFile`: tamaño antes de `setFile`; preservar archivo previo; `status: 'error'`.
  - G-code: contar líneas y movimientos antes de asignar tramos; iteración incremental; `resultado()` en una pasada.
  - 3MF: tamaño/ZIP antes de `arrayBuffer`; extraer sólo el primer G-code de placa; errores de límite como `error`.
  - Viewer: tamaño + STL/OBJ/ZIP antes de `FileReader`/loaders; mostrar `ErrorLimiteArchivo.message`.
  - `AnalysisPanel`: mostrar `error`, no ignorarlo como `unsupported`.
- [ ] **Step 5: GREEN unitaria**
  Run: `node --experimental-strip-types scripts/verify/limites-archivo.mjs`
  Expected: exit 0.
- [ ] **Step 6: Integración RED→GREEN**
  - `scripts/verify/subida-ui.mjs`: oversize en selector/drop, alerta, archivo previo intacto, cero lecturas.
  - `scripts/verify/gcode.mjs`: 1 000 001 movimientos, mensaje específico, sin trayectoria parcial.
  - `scripts/verify/e2e.mjs`: 3MF con 10 001 entradas diminutas, OBJ n-gon sobre 1 000 000 triángulos.
  - `scripts/verify/reparacion-stl.mjs`: STL binario de 1 000 001 caras y espías que prueban cero `STLLoader.parse`/`Worker.postMessage`.
  Run: `npm run build && npm run verify:subida && npm run verify:gcode && npm run verify:e2e && npm run verify:reparacion-stl`
  Expected: exits 0.

### Task 3: Jev mínimo, Worker y privacidad exacta

**Files:**
- Modify: `src/services/JevService.ts:111-183,499-527`
- Modify: `src/routes/InfoRoute.tsx:93-103,240-244,266-288`
- Modify: `worker/src/index.ts:145-186`
- Create: `scripts/verify/jev.mjs`

**Interfaces:**
- Produce: `JevRequestPayload.state` como `Pick<ProjectMetadata, 'material' | 'bedTemp' | 'layerHeight' | 'hasOverhangs' | 'overhangAngle'>`; `buildJevPayload(metadata)`.
- Worker: `413` si el cuerpo supera 32 768 bytes.

- [ ] **Step 1: Pruebas RED**
  - Payload contiene sólo los cinco campos; excluye `filename`, `slicer`, `printTime`, `filamentUsed`, `filamentWeight`, `hotendTemp`.
  - Body de 32 768 bytes pasa la comprobación de tamaño; 32 769 devuelve 413 sin llamar upstream.
  - SSR exige enumeración exacta y ausencia de la promesa de no conservación.
- [ ] **Step 2: Ejecutar RED**
  Run: `node --experimental-strip-types scripts/verify/jev.mjs && node scripts/verify/adsense-ui.mjs`
  Expected: exit 1.
- [ ] **Step 3: Implementar**
  - `buildJevPayload`: construir `state` con sólo cinco campos, sin mutar `metadata`.
  - Worker: comprobar `Content-Length` y bytes reales ≤32 KiB antes de reenviar.
  - `InfoRoute`: Acerca de/Envío/Conservación enumeran los cinco campos; eliminar “no se conservan con fines propios más allá de esa respuesta”; indicar que los plazos del proveedor no están acreditados desde este repositorio.
- [ ] **Step 4: GREEN**
  Run: `node --experimental-strip-types scripts/verify/jev.mjs && node scripts/verify/adsense-ui.mjs && npm run verify:revision`
  Expected: exits 0.

### Task 4: UI, CI, E2E y documentación

**Files:**
- Modify: `src/components/guia/StepperEtapas.tsx:41`
- Modify: `src/routes/GuiaRoute.tsx:43-44,210-229`
- Modify: `src/routes/UploadRoute.tsx:188-194`
- Modify: `scripts/verify/comprobaciones.mjs:18,1594-1599`
- Modify: `scripts/verify/e2e.mjs:77-90`
- Modify: `scripts/verify/revision.mjs:320-321`
- Modify: `src/lib/files.ts:30-31`
- Modify: `package.json`
- Modify: `.github/workflows/deploy.yml`
- Modify: `docs/crecimiento/2026-11-28-investigacion-monetizacion-adsense.md`
- Modify: `docs/superpowers/plans/2026-11-28-build-minimo-adsense.md:239-240`
- Modify: `docs/medicion-setup.md:18`
- Modify: `docs/crecimiento/2026-11-24-auditoria-adsense-spam.md:105`

**Interfaces:**
- Produce: `StepperEtapas({ totalPreguntas }: { totalPreguntas: number; ... })`; aliases `verify:analitica`, `verify:limites`, `verify:jev`, `verify:comprobaciones`.

- [ ] **Step 1: Pruebas RED de contador/UI/HTTP**
  - `comprobaciones.mjs`: casos `escala-stl → tolerancias-y-encaje` y `tolerancias-y-encaje → warping-pla`; assert `.guia-paso-estado` = `${guia.diferencial.comprobaciones.length} preguntas`.
  - SSR/subida: la pantalla contiene `OBJ: visor 3D`.
  - E2E: una respuesta same-origin 404/500 provoca fallo del escenario.
- [ ] **Step 2: Ejecutar RED**
  Run: `node --experimental-strip-types scripts/verify/comprobaciones.mjs && npm run verify:subida && npm run verify:e2e`
  Expected: exit 1 hasta añadir casos y corregir UI/listener.
- [ ] **Step 3: Implementar**
  - Stepper recibe `totalPreguntas`; GuiaRoute pasa `guia.diferencial.comprobaciones.length`.
  - UploadRoute añade OBJ.
  - E2E registra respuestas same-origin `status >= 400`; mantiene abortos externos ignorados.
  - Añadir aliases y pasos independientes en deploy antes de `Subir artefacto`.
  - Marcar investigación de monetización como histórica/superada; actualizar plan y runbooks; “pagos completos” → PENDIENTE; redactar ruta local; corregir comentarios obsoletos en `GuiaRoute`, `revision.mjs` y `files.ts`.
- [ ] **Step 4: GREEN**
  Run: `npm run verify:comprobaciones && npm run verify:subida && npm run verify:e2e && npm run lint`
  Expected: exits 0.

### Task 5: Verificación final, revisión y preparación de staging

**Files:**
- Modify: `docs/crecimiento/2026-11-28-estudio-adsense-craft-anything.md` con resultados finales y límites residuales.
- No modificar recursos huérfanos; sólo registrar exclusiones de staging.

**Interfaces:**
- Consume: todos los aliases de Tasks 1–4.

- [ ] **Step 1: Graphify y formato**
  Run: `sh scripts/graphify.sh update . && git diff --check && git diff --quiet -- wiki/raw/`
  Expected: exits 0.
- [ ] **Step 2: Suite completa**
  Run: `npm run lint && npm run build && npm run verify:revision && npm run verify:revision-selftest && npm run verify:contenido && npm run verify:dist && npm run verify:e2e && npm run verify:analitica && npm run verify:limites && npm run verify:jev && npm run verify:comprobaciones && npm run verify:adsense-contenido && npm run verify:adsense-ui && npm run verify:seo-guia-selftest && npm run verify:gcode && npm run verify:maquinas && npm run verify:subida && npm run verify:reparacion-stl && npm run verify:ui && npm run verify:layout && npm run verify:teclado && npm run verify:overlay`
  Expected: todos exit 0; registrar counts y avisos.
- [ ] **Step 3: Revisión final**
  - Empaquetar diff tracked + untracked, excluyendo los 15 recursos huérfanos.
  - Un revisor de código y uno de seguridad verifican sólo hallazgos Critical/Important y regresiones nuevas.
  - Si aparece un hallazgo bloqueante, corregir y re-revisar una vez; si no, registrar residuos.
- [ ] **Step 4: Cerrar evidencia**
  - Actualizar Study con comandos/exits, payload Jev mínimo, GA4 privado, límites y residuos (Laya/CMP/cuenta/CI remoto).
  - Confirmar `result.json` ignorado y recursos huérfanos fuera del paquete.
  - Pedir autorización explícita de commit/push; no ejecutarla antes.
