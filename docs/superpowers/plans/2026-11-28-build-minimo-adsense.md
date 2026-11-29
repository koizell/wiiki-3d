# Build mínimo AdSense Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corregir el copy y la privacidad sobre STL/OBJ/3MF, integrar regresiones AdSense en CI, endurecer tres flujos E2E y dejar runbooks manuales verificables, sin añadir páginas ni activar publicidad.

**Architecture:** El sitio React/Vite sigue siendo la única aplicación; no hay páginas ni componentes nuevos. Las regresiones SSR existentes comprueban el texto público, el workflow ejecuta esas regresiones y el E2E existente, y los runbooks separan la evidencia de código de las comprobaciones que requieren cuenta o región.

**Tech Stack:** React 19, TypeScript 6, Vite 8, React Router 7, Playwright 1.63, Node 22 en CI.

**Spec:** `docs/superpowers/specs/2026-11-28-build-minimo-adsense-design.md`

## Global Constraints

- Preserve los cambios locales existentes; sólo modificar los archivos y rangos nombrados en este plan.
- No tocar `wiki/raw/`; `git diff -- wiki/raw/` debe quedar vacío.
- No crear páginas, binarios, fixtures con G-code real ni identidad personal nuevos.
- No implementar CMP, exclusiones de cuenta, activación publicitaria, commit, push, despliegue ni solicitud de revisión.
- No cambiar la identidad editorial `wiiki-3d` ni la jerarquía visual.
- Ejecutar `sh scripts/graphify.sh update .` después de los cambios de código.
- Todo comando de verificación debe conservar estado de salida y el fallo relevante cuando falle.

## Review Focus

- Un 3MF de sólo malla no debe describirse como analizado; un 3MF de proyecto con G-code sí puede analizarse y enviar metadatos. Lo fija la Task 1 con SSR.
- STL y OBJ deben seguir siendo visualización, no diagnóstico; el 3MF de proyecto debe llegar a análisis real. Lo fijan las Tasks 1 y 3.
- La guía no puede aprobar un E2E dejando variables sin seleccionar o acciones en cero. Lo fija la Task 3.
- CI debe poder ejecutar las regresiones con fixtures sintéticos y red externa bloqueada. Lo fijan las Tasks 2 y 3.
- Los runbooks no pueden confundir `noindex` con exclusión de Auto ads ni dar por verificada una región sin evidencia. Lo fija la Task 4.

---

### Task 1: Copy público exacto y regresiones SSR

**Files:**
- Modify: `src/routes/InfoRoute.tsx:89-100`
- Modify: `src/routes/InfoRoute.tsx:265-283`
- Modify: `src/routes/InfoRoute.tsx:572-587`
- Modify: `src/components/Inicio.tsx:134-163`
- Test: `scripts/verify/adsense-ui.mjs:61-149`

**Interfaces:**
- Consume: `render(Componente, props)`, `texto(html)` y `seccion(html, titulo)` de `scripts/verify/adsense-ui.mjs`.
- Produce: SSR de `InfoRoute` para `acerca-de`, `privacidad` y `metodologia`; SSR de `Inicio` con `interactivo: false`.

- [ ] **Step 1: Añadir pruebas rojas a `adsense-ui.mjs`**

Cargar `Inicio` junto a los módulos existentes y añadir estas comprobaciones al final del bloque `try`:

```js
const { default: Inicio } = await vite.ssrLoadModule('/src/components/Inicio.tsx');
const acerca = texto(render(Info, { pagina: 'acerca-de' }));
const privacidadTexto = texto(render(Info, { pagina: 'privacidad' }));
const metodologia = render(Info, { pagina: 'metodologia' });
const inicio = texto(render(Inicio, { interactivo: false }));

comprobar('formatos: STL/OBJ visualizan y 3MF distingue malla de proyecto', () => {
  assert.match(acerca, /Las STL y los OBJ se visualizan en 3D/);
  assert.match(acerca, /3MF que sólo contiene una malla se visualiza sin análisis/);
  assert.match(acerca, /3MF de proyecto con G-code incorporado se analiza como G-code/);
  assert.doesNotMatch(acerca, /Las STL y los 3MF no se analizan/);
});

comprobar('privacidad: incluye el G-code extraído de un 3MF de proyecto', () => {
  assert.match(privacidadTexto, /G-code —o abrir un 3MF de proyecto que lo lleva incorporado—/);
  assert.match(privacidadTexto, /Los 3MF de sólo malla, STL y OBJ no se analizan/);
});

comprobar('portada: FAQ declara OBJ y el comportamiento de 3MF', () => {
  assert.match(inicio, /STL, OBJ y 3MF/);
  assert.match(inicio, /3MF de proyecto con G-code incorporado se analiza como G-code/);
  assert.match(inicio, /3MF de sólo malla sólo se visualiza/);
  assert.equal((render(Inicio, { interactivo: false }).match(/class="inicio-pregunta"/g) ?? []).length, 5);
});

comprobar('metodología: el enlace del analizador apunta a la portada', () => {
  assert.match(metodologia, /<a href="\/">El análisis de G-code<\/a>/);
  assert.doesNotMatch(metodologia, /<a href="\/taller">El análisis de G-code<\/a>/);
});
```

- [ ] **Step 2: Ejecutar y confirmar fallo**

Run: `node scripts/verify/adsense-ui.mjs`

Expected: exit 1; al menos fallan las cuatro comprobaciones nuevas por copy, formato o destino de enlace.

- [ ] **Step 3: Aplicar el copy mínimo**

- En Acerca de, sustituir la frase categórica por: “Las STL y los OBJ se visualizan en 3D, pero no generan un diagnóstico ni llamadas al clasificador. Un 3MF que sólo contiene una malla se visualiza sin análisis. Un 3MF de proyecto con G-code incorporado se analiza como G-code y, en modo real, puede enviar los mismos metadatos —incluido el nombre del archivo— al servicio configurado.”
- En Privacidad, cambiar el inicio del primer párrafo por “Al subir un G-code —o abrir un 3MF de proyecto que lo lleva incorporado—” y añadir al segundo: “Los 3MF de sólo malla, STL y OBJ no se analizan ni se envían al servicio de clasificación.”
- En la FAQ de formatos, usar “STL, OBJ y 3MF” y añadir: “Un 3MF de proyecto con G-code incorporado se analiza como G-code; uno de sólo malla sólo se visualiza.”
- En la FAQ de subida, aclarar que los metadatos pueden salir de un G-code directo o del G-code extraído de un 3MF de proyecto.
- Cambiar “Seis” por “Cinco” en el comentario de `PREGUNTAS`.
- En Metodología, cambiar `<Link to="/taller">` por `<Link to="/">`.

- [ ] **Step 4: Ejecutar y confirmar verde**

Run: `node scripts/verify/adsense-ui.mjs`

Expected: exit 0; 21/21 comprobaciones, 0 fallos.

### Task 2: Aliases y puertas de CI

**Files:**
- Modify: `package.json:39-44`
- Modify: `.github/workflows/deploy.yml:102-122`

**Interfaces:**
- Consume: los scripts existentes `adsense-contenido.mjs`, `adsense-ui.mjs`, `seo-guia-selftest.mjs` y `e2e.mjs`.
- Produce: aliases `verify:adsense-contenido`, `verify:adsense-ui`, `verify:seo-guia-selftest`; pasos CI previos a `Subir artefacto`.

- [ ] **Step 1: Escribir una comprobación roja de configuración**

Run:

```sh
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
assert.equal(pkg.scripts['verify:adsense-contenido'], 'node --experimental-strip-types scripts/verify/adsense-contenido.mjs');
assert.equal(pkg.scripts['verify:adsense-ui'], 'node scripts/verify/adsense-ui.mjs');
assert.equal(pkg.scripts['verify:seo-guia-selftest'], 'node scripts/verify/seo-guia-selftest.mjs');
const ci = readFileSync('.github/workflows/deploy.yml', 'utf8');
for (const script of ['verify:adsense-contenido', 'verify:adsense-ui', 'verify:seo-guia-selftest', 'verify:e2e']) {
  assert.match(ci, new RegExp(`run: npm run ${script}`));
}
assert.ok(ci.indexOf('run: npm run verify:e2e') < ci.indexOf('- name: Subir artefacto'));
NODE
```

Expected: exit 1 por el primer alias ausente.

- [ ] **Step 2: Añadir aliases y pasos**

Añadir a `package.json`:

```json
"verify:adsense-contenido": "node --experimental-strip-types scripts/verify/adsense-contenido.mjs",
"verify:adsense-ui": "node scripts/verify/adsense-ui.mjs",
"verify:seo-guia-selftest": "node scripts/verify/seo-guia-selftest.mjs",
```

Añadir en `.github/workflows/deploy.yml`, después de `Wiki renderizada` y antes de `Subir artefacto`, pasos independientes para ejecutar `npm run verify:adsense-contenido`, `npm run verify:adsense-ui`, `npm run verify:seo-guia-selftest` y `npm run verify:e2e`.

- [ ] **Step 3: Repetir la comprobación de configuración**

Ejecutar exactamente el comando Node del Step 1.

Expected: exit 0.

- [ ] **Step 4: Ejecutar las regresiones nuevas**

Run:

```sh
npm run verify:adsense-contenido
npm run verify:adsense-ui
npm run verify:seo-guia-selftest
```

Expected: exits 0; 4/4, 21/21 y 3/3 respectivamente.

### Task 3: E2E no vacío para guía, 3MF de proyecto y OBJ

**Files:**
- Modify: `scripts/verify/e2e.mjs:108-158`
- Test: `scripts/verify/e2e.mjs`

**Interfaces:**
- Consume: `crear3mfSintetico`, `crearGcodeSintetico`, `arrancarPreview(5291)` y el contexto Playwright con red externa bloqueada.
- Produce: aserciones obligatorias sobre `.accion`, `.accion-titulo`, `.file-name`, `.analisis-principal`, `.preflight` y `.viewer-3d-container canvas`.

- [ ] **Step 1: Reemplazar las aserciones condicionales**

- Mantener el enlace del panel a una guía en el flujo completo, pero quitar el clic condicional de variables. Añadir un escenario independiente que abra `/wiki/warping-pla/` y seleccione, en este orden, las opciones cuyo texto contenga: `PLA`, `Cool Plate`, `Grande y plana`, `Baja o sin cama`, `Sí cerrada` y `Con corriente de aire cerca`. Cada selector debe encontrar exactamente una opción visible.
- Esperar `#recomendacion .accion` y exigir al menos una acción; comprobar que cada acción visible tiene `.accion-titulo` no vacío y `.accion-orden` consecutivo desde `01`.
- En 3MF, mantener `crear3mfSintetico(crearGcodeSintetico())`, esperar `.file-name` y exigir que incluya `proyecto-sintetico.3mf · placa 1`; exigir `.panel-body`, `.analisis-principal`, `.preflight` y `.viewer-3d-container canvas`. La trayectoria del 3MF se dibuja sobre la malla; no exigir `.visor-trayectoria-lienzo`, que pertenece al G-code suelto.
- Añadir un escenario OBJ con un triángulo mínimo en memoria (`v 0 0 0`, `v 10 0 0`, `v 0 10 0`, `f 1 2 3`), esperar `.viewer-3d-container canvas`, exigir que no haya `.canvas-placeholder` ni `.file-info`, y conservar la aserción de consola limpia.
- Mantener sin cambios history restore, preflight y machine-selector.

- [ ] **Step 2: Ejecutar el E2E de caracterización**

Run: `npm run build && npm run verify:e2e`

Expected: exit 0. Si ya pasa, registrar que es caracterización de comportamiento existente; no inventar un fallo. Si falla, guardar el nombre del escenario y el mensaje antes de tocar implementación.

- [ ] **Step 3: Corregir sólo una regresión real revelada**

Si el E2E falla, localizar el selector o estado que no representa el comportamiento prometido y aplicar el cambio mínimo en `src` o en el test, sin ampliar el flujo. Si el test era incorrecto, corregirlo y explicar por qué.

- [ ] **Step 4: Repetir el E2E**

Run: `npm run verify:e2e`

Expected: exit 0; el escenario de guía no puede pasar con cero acciones y los escenarios 3MF/OBJ no pueden pasar por un placeholder genérico.

### Task 4: Runbooks manuales sin afirmaciones ficticias

**Files:**
- Modify: `docs/medicion-setup.md:1-83`
- Modify: `docs/mapa-anuncios.md:1-69`

**Interfaces:**
- Consume: comportamiento observado en `index.html` y límites del Study.
- Produce: matriz regional pendiente de evidencia y checklist de exclusiones de Auto ads por URL/estado.

- [ ] **Step 1: Escribir comprobaciones rojas de documentación**

Run:

```sh
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const medicion = readFileSync('docs/medicion-setup.md', 'utf8');
const mapa = readFileSync('docs/mapa-anuncios.md', 'utf8');
assert.match(medicion, /Matriz de evidencia regional/);
assert.match(medicion, /Fuera de EEE, Reino Unido y Suiza/);
assert.match(mapa, /noindex no excluye anuncios/);
for (const ruta of ['/historial', '/proyectos', '/404', 'errores', 'estados vacíos']) {
  assert.ok(mapa.includes(ruta), `falta checklist para ${ruta}`);
}
NODE
```

Expected: exit 1 por la matriz o el checklist ausente.

- [ ] **Step 2: Actualizar `medicion-setup.md`**

- Actualizar la fecha de revisión a **2026-11-28**.
- Añadir “Matriz de evidencia regional” con filas EEE, Reino Unido, Suiza y Fuera de EEE, Reino Unido y Suiza; columnas aviso, aceptar/rechazar, retirar, persistencia, red/cookies, Consent Mode y estado de evidencia.
- Dejar todas las evidencias regionales como **PENDIENTE** hasta captura humana; incluir la URL de prueba `?fc=alwaysshow&fctype=gdpr`.
- Corregir la afirmación de que fuera de esas regiones la medición queda limitada: el código concede `analytics_storage` fuera de esas regiones y mantiene la publicidad denegada.

- [ ] **Step 3: Actualizar `mapa-anuncios.md`**

- Corregir el estado actual: la etiqueta externa de AdSense permanece retirada temporalmente de `index.html` y del HTML exportado; no se muestra publicidad y la CMP/Auto ads siguen pendientes de verificación.
- Cambiar el paso de “insertar el script” por “mantener la retirada temporal hasta verificar la CMP y las exclusiones de Auto ads; sólo entonces valorar su reintroducción”.
- Añadir el checklist de exclusiones para `/historial`, `/proyectos`, `/404`, errores y estados vacíos; indicar que `noindex no excluye anuncios`.
- Marcar la configuración de exclusiones como perteneciente a la cuenta de AdSense y pendiente de verificación humana.

- [ ] **Step 4: Repetir la comprobación documental**

Ejecutar exactamente el comando Node del Step 1.

Expected: exit 0.

### Task 5: Verificación final y cierre del Study

**Files:**
- Modify: `docs/crecimiento/2026-11-28-estudio-adsense-craft-anything.md:143-151`
- Generated: `graphify-out/` mediante el wrapper del proyecto.

**Interfaces:**
- Consume: Tasks 1–4 y resultados de comandos.
- Produce: cierre con “implementado”, “verificado” y “pendiente de cuenta/región”, más comandos y exits.

- [ ] **Step 1: Actualizar el grafo y revisar alcance**

Run:

```sh
sh scripts/graphify.sh update .
git diff --check
git diff -- wiki/raw/
```

Expected: exits 0; `git diff -- wiki/raw/` sin salida.

- [ ] **Step 2: Ejecutar la verificación final**

Run:

```sh
npm run lint
npm run build
npm run verify:revision
npm run verify:contenido
npm run verify:dist
npm run verify:e2e
npm run verify:adsense-contenido
npm run verify:adsense-ui
npm run verify:seo-guia-selftest
```

Expected: todos exit 0. Revisar cualquier fallo antes de reparar; no eliminar aserciones para obtener verde.

- [ ] **Step 3: Actualizar el cierre del Study**

Añadir una sección de cierre con:

- Copy y privacidad: implementado y verificado por SSR/E2E.
- CI: aliases y pasos verificados en el workflow; no confundir verde local con ejecución remota.
- CMP regional y exclusiones de Auto ads: **PENDIENTE** de evidencia humana.
- Comandos finales y exits exactos.
- Sin commit, push, despliegue, activación publicitaria ni solicitud de revisión.

- [ ] **Step 4: Revisar el diff final**

Run: `git diff --check && git status --short`

Expected: exit 0; sólo cambian los archivos previstos, los artefactos Graphify esperados y el cierre del Study. No hay cambios en `wiki/raw/`.

## Self-review

- La Task 1 cubre copy, privacidad, FAQ/OBJ, comentario y enlace de Metodología.
- La Task 2 cubre aliases y todas las puertas CI, incluido E2E antes del artefacto.
- La Task 3 cubre los tres flujos E2E y no amplía history/preflight/machine-selector.
- La Task 4 cubre matriz regional, estado real del script y exclusiones Auto ads.
- La Task 5 cubre Graphify, raw, checks finales y estado pendiente en el Study.
- No se incluye commit porque el diseño aprobado lo prohíbe explícitamente.
