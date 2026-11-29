# Rediseño, journeys orgánicos y monetización — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mejorar la experiencia de diagnóstico y descubrimiento orgánico de wiiki-3d.com con una base medible y segura para monetización posterior, sin activar anuncios ni alterar la identidad editorial.

**Architecture:** Se conserva React 19/Vite 8 con exportación estática y el motor tipado de guías. Las mejoras se dividen en journeys con contexto, rediseño UI delegado a diseño, medición/rendimiento, documentación de investigación y una verificación final cruzada. La monetización queda como puerta futura, no como código activo.

**Tech Stack:** React, TypeScript, React Router, Vite, Playwright, SSR estático, GA4/Consent Mode existentes, Graphify.

**Spec:** `docs/superpowers/specs/2026-11-29-rediseno-monetizacion-design.md`

## Global Constraints

- No commit, push, deploy, activación de anuncios, cambios de cuenta ni solicitud de revisión sin autorización expresa.
- No tocar `wiki/raw/`; cada afirmación técnica mantiene fuente y contradicciones visibles.
- No inventar identidad, credenciales, testimonios, fechas ni resultados de impresión.
- No generar tráfico/clics/impresiones/backlinks artificiales ni usar scraping de SERPs.
- No añadir dependencias nuevas sin decisión explícita.
- Preservar los cambios previos; excluir del staging los 15 activos huérfanos de `public/wiki/*/ilustracion.*`, los tres `scripts/verify/debug-shots*.mjs` y `result.json`.
- Toda UI/UX la implementa o revisa `designer`; el orquestador no diseña.
- Después de cambios de código ejecutar `sh scripts/graphify.sh update .`.
- Cada tarea termina con evidencia de comandos, exits y artefactos; no basta el resumen del subagente.

## Review Focus

- **Contexto de archivo:** un enlace de análisis a guía/acción no debe recargar el documento ni perder `File`, metadata o precontestación.
- **Medición SPA:** una ruta pública genera exactamente un `page_view`; una privada genera cero; no hay duplicados ni telemetría sensible.
- **Primer viewport:** la primera pregunta de la guía debe ser visible en 1440 y 768 sin sacrificar H1, fuente ni navegación.
- **HTML no-JS:** los cambios de `Link`/layout conservan `href` real y contenido exportado.
- **Monetización:** ningún anuncio, tag o Auto ad aparece en estados privados, vacíos, de error, upload, controles o canvas.

---

### Task 1: Journeys con contexto y búsqueda de vocabulario

**Files:**
- Modify: `src/components/Preflight.tsx:55-66`
- Modify: `src/components/guia/TarjetaConocimiento.tsx:90-104`
- Modify: `src/components/guia/ReadoutAccion.tsx:90-104`
- Modify: `src/components/VisorTrayectoria.tsx:356-370`
- Modify: `src/content/guias/flow-rate.ts`
- Test: `scripts/verify/e2e.mjs`
- Test: `scripts/verify/guias.mjs`

**Interfaces:**
- Consume: `File`/metadata de `AnalysisContext`; `Link` de React Router.
- Produce: navegación SPA con contexto y búsqueda por `pressure advance`/`linear advance`.

- [ ] **Step 1: Añadir regresiones rojas**

Añadir a `verify:e2e` dos escenarios:
1. Subir G-code sintético, abrir el enlace de preflight/acción y afirmar que el documento no se sustituye, el nombre del archivo sigue visible y la guía conserva la precontestación.
2. Abrir `/wiki/?q=pressure%20advance` y `/wiki/?q=linear%20advance`; afirmar que `flow-rate` aparece y que el estado sin resultados ofrece siguientes pasos.

- [ ] **Step 2: Ejecutar RED**

Run: `npm run build && npm run verify:e2e`
Expected: los nuevos escenarios fallan por recarga completa o búsqueda sin resultados.

- [ ] **Step 3: Cambiar enlaces internos a `Link`**

Sustituir los cuatro `<a href>` internos por `<Link to>`; mantener `href` real en SSR. No cambiar enlaces externos ni de fuentes.

- [ ] **Step 4: Indexar vocabulario**

Añadir a `flow-rate.ts` campos explícitos `pressure advance` y `linear advance` sin alterar el contenido técnico.

- [ ] **Step 5: Ejecutar GREEN**

Run: `npm run build && npm run verify:e2e && npm run verify:guias`
Expected: 15+ E2E aprobados; guías verdes.

- [ ] **Step 6: Graphify y diff**

Run: `sh scripts/graphify.sh update . && git diff --check && git diff --quiet -- wiki/raw/`

### Task 2: Shell, navegación, confianza y accesibilidad

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/SiteFooter.tsx`
- Modify: `src/routes/InfoRoute.tsx`
- Create: `src/components/SkipLink.tsx`
- Create: `src/components/PaginaConfianza.tsx` (sólo si el diseñador lo considera necesario para evitar duplicación)
- Test: `scripts/verify/ui.mjs`
- Test: `scripts/verify/teclado.mjs`
- Test: `scripts/verify/adsense-ui.mjs`

**Interfaces:**
- Consume: estructura actual de `AppShell`, `InfoRoute` y `SiteFooter`.
- Produce: skip link, logo enlazado, navs nombradas, plantilla de confianza con resumen/fecha/TOC y objetivos táctiles.

- [ ] **Step 1: Delegar el diseño a `designer`**

Entregar el spec, la auditoría `/tmp/opencode/wiiki-audit/auditoria-rediseno.md` y los hallazgos P0/P1/P2. El diseñador propone y aplica cambios visuales; el orquestador no modifica estilos.

- [ ] **Step 2: Añadir pruebas de comportamiento**

Extender `verify:ui`/`verify:teclado` para exigir skip link, primer tabulación al contenido principal, logo a `/`, nombres de nav, foco visible y objetivos ≥44 px.

- [ ] **Step 3: Ejecutar RED**

Run: `npm run verify:ui && npm run verify:teclado`
Expected: fallan las nuevas comprobaciones de shell/accesibilidad.

- [ ] **Step 4: Implementar shell y template de confianza**

Aplicar navegación accesible y una plantilla común a las cinco páginas de confianza sin reescribir su contenido técnico. Añadir fecha de revisión sólo con fecha real; no inventar vigencia jurídica.

- [ ] **Step 5: Ejecutar GREEN**

Run: `npm run verify:ui && npm run verify:teclado && npm run build && npm run verify:adsense-ui`
Expected: 0 fallos; una H1 por ruta; privacy mantiene disclosures.

- [ ] **Step 6: Graphify y diff**

Run: `sh scripts/graphify.sh update . && git diff --check && git diff --quiet -- wiki/raw/`

### Task 3: Rediseño de portada y guía

**Files:**
- Modify: `src/components/Inicio.tsx`
- Modify: `src/routes/GuiaRoute.tsx`
- Modify: `src/components/guia/StepperEtapas.tsx`
- Modify: `src/App.css`
- Modify: `src/estilos/guia.css`
- Modify: `src/Estatico.css`
- Create: `scripts/verify/rediseno-layout.mjs`
- Modify: `package.json`
- Test: `scripts/verify/comprobaciones.mjs`
- Test: `scripts/verify/barrido.mjs`
- Test: `scripts/verify/ui.mjs`
- Test: `scripts/verify/teclado.mjs`
- Test: `scripts/verify/rediseno-layout.mjs`

**Interfaces:**
- Consume: motor de guías y auditoría visual.
- Produce: portada symptom-first con dos CTA; guía con cabecera compacta, stepper sticky, un scroll, rail colapsable y primera pregunta visible.

- [ ] **Step 1: Añadir regresiones de layout**

Crear `scripts/verify/rediseno-layout.mjs` con `arrancarPreview` de `scripts/verify/probe.mjs` y un alias `verify:rediseno-layout`. Medir en 1440/768/390:
- Primera pregunta visible antes de y=650 en escritorio/tableta.
- Un único scroll de documento; sin `.canvas-area` con scroll interno atrapante.
- Dos CTA en portada y estado vacío con acción.
- Sin duplicación de diagnóstico/ilustración en rail y cuerpo.

- [ ] **Step 2: Ejecutar RED**

Run: `npm run build && npm run verify:rediseno-layout`
Expected: fallan las nuevas métricas de primer viewport/scroll.

- [ ] **Step 3: Aplicar rediseño visual con `designer`**

El diseñador implementa la dirección del spec: cabecera compacta, stepper sticky, una columna de lectura, rail resumen, progressive disclosure y portada symptom-first. Conservar identidad IBM Plex y contrato de cuatro etapas.

- [ ] **Step 4: Verificar interacciones**

Run: `npm run verify:comprobaciones && npm run verify:ui && npm run verify:teclado`
Expected: 20+ casos de guía; teclado y UI verdes.

- [ ] **Step 5: Verificar métricas visuales**

Run: `npm run build && npm run verify:rediseno-layout && npm run verify:layout`
Expected: primera pregunta dentro del objetivo; sin scroll interno; 29 viewports sin overflow/errores.

- [ ] **Step 6: Graphify y diff**

Run: `sh scripts/graphify.sh update . && git diff --check && git diff --quiet -- wiki/raw/`

### Task 4: Medición por ruta y línea base de rendimiento

**Files:**
- Modify: `src/components/AnalyticsRoute.tsx`
- Modify: `index.html`
- Modify: `src/lib/analitica.ts` (crear si no existe)
- Test: `scripts/verify/analitica.mjs`
- Create: `scripts/verify/eventos-analitica.mjs`
- Create: `scripts/verify/rendimiento-inicial.mjs`
- Test: `scripts/verify/e2e.mjs`

**Interfaces:**
- Consume: `window.__cargarGA4`, `useLocation`, GA4 actual.
- Produce: `page_view` único por ruta pública; cero en privadas; eventos mínimos sin PII; métrica de bundle inicial.

- [ ] **Step 1: Fijar una única estrategia de page view**

Adoptar instrumentación manual: configurar `send_page_view:false` en `gtag('config', GA_ID)` para desactivar el page view automático y registrar exactamente uno desde `AnalyticsRoute` en rutas públicas. La evidencia de GA4 sobre “Page changes based on browser history events” queda como comprobación humana posterior; el código no depende de ella para evitar duplicados.

- [ ] **Step 2: Añadir pruebas rojas**

Crear `eventos-analitica.mjs` con un `window.dataLayer` instrumentado en Playwright:
- `/` → una página; `/wiki/warping-pla/` → una página; transición SPA → sin duplicado.
- `/historial` y `/proyectos` → cero páginas/eventos.
- `wiki_search`, `guide_start`, `guide_variable_answer`, `guide_result_viewed`, `guide_next_step`, `source_link_click`, `file_import`, `analysis_complete/error`, `cost_calculated`, `machine_selected` no contienen filename/G-code/trayectoria/texto sensible.

- [ ] **Step 3: Ejecutar RED**

Run: `npm run build && node scripts/verify/eventos-analitica.mjs`
Expected: faltan `page_view`/eventos o hay duplicados/telemetría privada.

- [ ] **Step 4: Implementar medición mínima**

Añadir un wrapper `registrarEvento(nombre, parametros)` que valide nombre y sanitice parámetros. Instrumentar sólo rutas/eventos del spec. No instrumentar rutas privadas.

- [ ] **Step 5: Medir rendimiento inicial**

Crear `rendimiento-inicial.mjs` que ejecute el build y registre bytes/gzip del chunk inicial y de los chunks de guía. No declarar mejora sin baseline; si el chunk sigue ≈2 MB, abrir una tarea P1 de registro ligero, no una reescritura no planificada.

- [ ] **Step 6: Ejecutar GREEN**

Run: `npm run build && npm run verify:analitica && node scripts/verify/eventos-analitica.mjs && node scripts/verify/rendimiento-inicial.mjs`
Expected: una página/pública, cero/privada, eventos mínimos, métricas guardadas.

- [ ] **Step 7: Graphify y diff**

Run: `sh scripts/graphify.sh update . && git diff --check && git diff --quiet -- wiki/raw/`

### Task 5: Historias, investigación, monetización y progreso

**Files:**
- Create: `docs/crecimiento/2026-11-29-historias-y-journeys.md`
- Create: `docs/crecimiento/2026-11-29-progreso-rediseno.md`
- Modify: `docs/mapa-anuncios.md`
- Modify: `docs/medicion-setup.md`
- Modify: `docs/adsense-paginas.json` (sólo si contiene cuotas obsoletas)
- Modify: `docs/plan-de-contenido.md` (sólo apartados con cuotas)
- Modify: `.env.example:16-18`
- Modify: `docs/estado.md` (estado real de analítica/empty screens)

**Interfaces:**
- Consume: spec, auditorías y hallazgos de los tres revisores.
- Produce: HU-01…HU-09, protocolo cualitativo, reglas anti-manipulación, runbook de monetización y rubrica 1–100%.

- [ ] **Step 1: Escribir historias y protocolo**

Documentar HU-01…HU-09 con aceptación observable. Incluir plan piloto 1 + dos rondas de 5, consentimiento, compensación y criterios 4/5.

- [ ] **Step 2: Corregir documentación operativa**

- Auto ads: eliminar la suposición de que las exclusiones de página admiten query/fragment.
- CMP/Auto ads/cuenta: mantener PENDIENTE hasta evidencia humana.
- `.env.example`: explicar que Jev usa demo salvo `VITE_JEV_USE_MOCK=false` + proxy.
- Cuotas de palabras/artículos: marcarlas como no requeridas por Google.
- `docs/estado.md`: actualizar analítica y estados vacíos.

- [ ] **Step 3: Crear rubrica de progreso**

Registrar baseline 52/100 con evidencia enlazada. Cada actualización debe incluir comando, captura, métrica o resultado de investigación. No convertir el porcentaje en probabilidad de aprobación.

- [ ] **Step 4: Verificar documentación**

Run: `git diff --check && npm run verify:adsense-ui && npm run verify:revision`
Expected: sin afirmaciones categóricas de publicidad/CMP; privacy y revision verdes.

- [ ] **Step 5: Graphify**

Run: `sh scripts/graphify.sh update .`

### Task 6: Verificación final y revisión cruzada

**Files:**
- Modify: `docs/crecimiento/2026-11-29-progreso-rediseno.md` con resultados finales.
- Review package temporal bajo `/tmp/opencode/rediseno-final-2026-11-29/`.

**Interfaces:**
- Consume: todas las tareas anteriores.
- Produce: evidencia final, review de código/seguridad/UI y actualización de progreso.

- [ ] **Step 1: Ejecutar suite completa**

Run: `npm run lint && npm run build && npm run verify:revision && npm run verify:revision-selftest && npm run verify:contenido && npm run verify:dist && npm run verify:e2e && npm run verify:analitica && npm run verify:limites && npm run verify:jev && npm run verify:comprobaciones && npm run verify:gcode && npm run verify:maquinas && npm run verify:subida && npm run verify:reparacion-stl && npm run verify:ui && npm run verify:layout && npm run verify:teclado && npm run verify:overlay`
Expected: todos exit 0; guardar `.log`/`.exit`.

- [ ] **Step 2: Auditoría visual y accesibilidad**

Ejecutar `browser-qa` en 1440/768/390, axe cuando esté disponible, teclado y zoom. Sin baseline visual previa, el veredicto de regresión visual es INCONCLUSIVE; evaluar contra el spec y capturas nuevas.

- [ ] **Step 3: Medir rendimiento**

Ejecutar Lighthouse/CWV móvil y escritorio contra preview local autorizado. Registrar LCP/CLS/INP; no afirmar mejora sin baseline comparable.

- [ ] **Step 4: Revisión cruzada**

Despachar un `designer` para revisar visual/interacción, un `code-reviewer` para correctness y un `security-reviewer` para privacidad/analítica/rendimiento. Corregir load-bearing findings y re-revisar una vez.

- [ ] **Step 5: Actualizar progreso y límites**

Actualizar `progreso-rediseno.md` con porcentaje por dimensión, evidencia, pendientes humanos/regionales/cuenta y próximos pasos. No declarar “listo para AdSense” mientras CMP/Auto ads/CWV/cuenta sigan pendientes.

- [ ] **Step 6: Cierre**

Run: `sh scripts/graphify.sh update . && git diff --check && git diff --quiet -- wiki/raw/`
Expected: exit 0. No commit/push/deploy/cuenta/revisión sin autorización.
