# Correcciones de la auditoría AdSense · 2026-11-24

## Alcance autorizado y límites

El propietario pide corregir los hallazgos del informe `docs/crecimiento/2026-11-24-auditoria-adsense-spam.md`. La captura anunciada aún no está adjunta. No atribuimos el rechazo a estos hallazgos, no solicitamos revisión y no desplegamos sin indicación.

Preservar cambios previos del propietario en `opencode.json`, `src/components/guia/Comprobacion.tsx`, `StepperEtapas.tsx`, `src/estilos/guia.css` y `src/routes/GuiaRoute.tsx`, así como los archivos previamente no rastreados. En `GuiaRoute.tsx` se permite exclusivamente el ajuste localizado del contador de exclusiones, conservando el resto del diff. No tocar configuración de agentes.

## Plan y propietarios de validación

- [x] Recolector: nueva captura raw de la ficha MK4S; ningún raw existente se modifica.
- [x] Cocinero: cotejo de los dos ejemplos de citas y enlace editorial de material; después incorporar evidencia MK4S nueva.
- [x] TDD: regresión de contenido que falla antes de corregir las guías.
- [x] Redactor: cambios mínimos en las dos guías desde cooked, sin leer raw.
- [x] Implementación catálogo/SEO: regresiones RED→GREEN focalizadas y cambios mínimos.
- [x] Designer: incertidumbre del catálogo, contadores y texto de privacidad, sin rediseño.
- [x] Revisor: informe nuevo de contraste de las correcciones editoriales contra raw.
- [x] Revisión técnica React/TypeScript y seguridad del alcance.
- [x] Validación final centralizada: build, lint, contenido, máquinas, regresiones nuevas y dist; navegador si está disponible.
- [x] Graphify actualizado y comparación final con baseline, sin alteraciones de raw previos.

Cada escritor ejecuta únicamente checks de su alcance, sin construir `dist` en paralelo. El orquestador integra y posee la validación final.

## Recolector: captura nueva MK4S

URL: `https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer-6/`.
Alternativa del mismo modelo: `https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer/`.

Guardar en un archivo nuevo de `wiki/raw/` con fecha 2026-11-24, URL, título, fecha de consulta y texto original relevante. Preservar «Max nozzle temperature 290 °C / 554 °F» y «Printer dimensions (without spool) ... 500×550×400 mm ... (X×Y×Z)» con contexto. No traducir ni reconstruir fragmentos de memoria. No sobrescribir `rasgos-visuales-mk4s-prusa-oficial.md`.

## Cocinero y redactor: corrección editorial limitada

Fuentes crudas existentes:

- `wiki/raw/despegue-a-mitad-bambu-wiki-warping-falling-off-collapsing.md`, fragmentos de correa (97–99) y adhesivo (223–226).
- Fuentes de `wiki/cooked/material.md`; el apartado de alcance ya remite temperaturas de boquilla a `temperatura-hotend`.

Material a actualizar, conservando el resto:

- `wiki/cooked/despegue-a-mitad.md`: añadir transcripciones exactas de los dos fragmentos, con localización, URL y alcance, diferenciándolas de los resúmenes.
- `wiki/cooked/material.md`: confirmar la salida editorial a la guía existente `src/content/guias/temperatura-hotend.ts`; no añadir cifras técnicas.
- Después de la nueva captura: `wiki/cooked/rasgos-visuales-mk4s.md`, añadir límite de boquilla y dimensiones con unidades y alcance «sin bobina».

Guías, solo redactor:

- `src/content/guias/despegue-a-mitad.ts`: corregir las citas de tarjetas `adhesivos` y `belts` desde cooked. Conservar comillas solo con texto literal respaldado. No inventar inglés a partir de una paráfrasis española.
- `src/content/guias/material.ts`: eliminar la afirmación de que no existe guía de temperatura de boquilla y enlazar a `temperatura-hotend` mediante el contrato ya existente.
- Fechas de revisión de estos dos cambios: 2026-11-24. No reescribir las guías, sus reglas ni el resto de tarjetas.

No cambiar el contrato de citas ni migrar las 34 guías: `Conocimiento.cita` ya exige cita exacta. La reparación de los ejemplos basta para este alcance. El revisor debe contrastar también contra raw, no solo contra cooked.

## Catálogo

Fuentes cocinadas:

- `wiki/cooked/rasgos-visuales-a1.md`: dimensiones 465×410×430 mm.
- `wiki/cooked/rasgos-visuales-p1s.md`: dimensiones 389×389×458 mm.
- `wiki/cooked/rasgos-visuales-mk4s.md`: dimensiones 500×550×400 mm sin bobina; temperatura solo después de nueva ingestión.
- `wiki/cooked/rasgos-visuales-ad5x.md` y `rasgos-visuales-core-one.md`.

Mantener centímetros en `Maquina.dims`: A1 `[46.5, 41, 43]`, P1S `[38.9, 38.9, 45.8]`, MK4S `[50, 55, 40]`. El volumen de impresión continúa en mm. MK4S: boquilla 290 °C después de la ingestión.

Reemplazos exactos recuperados de raw y comprobados GET 200 el 24/11/2026:

- P1S: `https://us.store.bambulab.com/products/p1s`.
- AD5X producto: `https://www.flashforge.com/products/flashforge-ad5x-3d-printer`.
- AD5X wiki: `https://wiki.flashforge.com/en/ad5x/manual/intro`.
- CORE One original: `https://blog.prusa3d.com/introducing-prusa-core-one-fully-enclosed-corexy-3d-printer-with-active-temperature-control_105477/`.

El blog de CORE One sirve de fuente histórica para sus afirmaciones explícitas, no de ficha comercial actual ni de prueba de todos los campos. No sustituir por CORE One+. No usar dimensiones de un comentario como dato del fabricante. Mantener los orígenes pendientes donde falte evidencia.

AD5X: conservar familia gráfica interna y `cerrada: null`; no declarar abierta o cerrada sin respaldo. El UI debe respetar el origen pendiente. No ampliar alcance a velocidades u otras fichas no auditadas.

## SEO

`src/lib/seo.ts`: evitar presentar ocho acciones condicionales como una secuencia universal. Usar `WebPage` conservador, conservar URL, descripción, autor y fecha real de revisión. No añadir requisitos de rich results ni fechas inventadas. Adaptar expectativas de `scripts/verify/seo.mjs` y cubrir `seoGuia` con regresión directa.

## UI y privacidad

Designer conserva estilos y disposición:

- `MaquinasRoute.tsx`: origen pendiente de familia visible; cerramiento independiente, a partir de `cerrada` y su origen.
- `GuiaRoute.tsx`: contador de exclusiones derivado del array; no tocar los cambios previos ni reintroducir introducciones ya corregidas localmente.
- `InfoRoute.tsx`: Google Analytics es destinatario actual de datos de medición. Separarlo de publicidad futura. No afirmar anonimato, ausencia de solicitudes, eficacia de CMP ni garantías jurídicas no comprobadas.
- Evitar afirmar que cargar la etiqueta AdSense garantiza mostrar una CMP. No cambiar etiquetas, consentimiento ni activar anuncios.

Referencia de redacción para destinatarios: «Google recibe datos de medición mediante Google Analytics, según el estado de consentimiento descrito en Cookies y seguimiento. GitHub Pages puede tratar datos de conexión para servir el sitio. Cuando el servicio real de análisis está activo, su proveedor recibe los metadatos indicados en esta política.» Distinguir las posibles transferencias actuales de Google de la futura publicidad y enlazar las políticas del proveedor sin certificar su encaje legal.

## Evidencia y cierre

Registrar comandos, estados de salida y logs de RED/GREEN. No instalar dependencias ni navegadores sin autorización. Los scripts locales de Playwright pueden tener un navegador disponible aunque el MCP no lo tenga: comprobar la instalación existente antes de declarar bloqueo.

Pruebas base disponibles: `npm run verify:maquinas`, `npm run verify:contenido`, `npm run lint`, `npm run build`, `npm run verify:dist`. Registrar fallos previos por separado de regresiones nuevas.

## Contraste editorial final: alcance del revisor

Revisar los cambios, no certificar de nuevo las guías enteras:

- `src/content/guias/despegue-a-mitad.ts`: dos citas corregidas, frente a las transcripciones de `wiki/cooked/despegue-a-mitad.md` y el raw indicado arriba.
- `src/content/guias/material.ts`: salida a `temperatura-hotend`, frente a `wiki/cooked/material.md` y la guía de destino registrada.
- `src/content/maquinas/catalogo.ts`: dimensiones corregidas, límite MK4S y reemplazos de fuentes, frente a los cooked enumerados en este brief y sus raw. Para MK4S, incluir `wiki/raw/rasgos-visuales-mk4s-prusa-oficial-2026-11-24.md`.

Guardar un informe nuevo en `wiki/reviews/`, con fecha y vuelta no usada. No sobrescribir informes ni modificar guías, catálogo, cooked o raw. Distinguir una aprobación de estos cambios de una auditoría exhaustiva o una aprobación de AdSense.

## Regresiones focalizadas

| Comprobación | Antes | Después | Evidencia |
|---|---|---|---|
| Contenido: enlace y dos citas | 4 fallos, salida 1 | 4 aprobadas, salida 0 | `scripts/verify/adsense-contenido.mjs`; `/tmp/opencode/adsense-contenido-green.log` |
| SEO: marcado y metadatos | 3 fallos, salida 1 | 3 aprobadas, salida 0 | `/tmp/opencode/seo-guia-red.log`, `seo-guia-green.log` |
| UI y privacidad | 16 fallos, salida 1 | 17 aprobadas, salida 0 | `/tmp/opencode/adsense-2026-11-24/ui-red.log`, `ui-green.log` |
| Catálogo: dimensiones y fuentes | 11 fallos, salida 1 | 0 fallos, salida 0 | `/tmp/opencode/catalogo-adsense-red.log`, `catalogo-adsense-green.log` |
| Catálogo: límite MK4S | 1 fallo, salida 1 | 0 fallos, salida 0 | `/tmp/opencode/catalogo-mk4s-red.log`, `catalogo-mk4s-green.log` |

El redactor no pudo ejecutar shell por sus permisos. El orquestador ejecutó la regresión de contenido tras leer el diff; la validación central incluye `verify:guias` dentro de `verify:contenido`. Estos resultados no prueban el despliegue ni la configuración real de consentimiento.

## Revisión y primera validación integrada

El revisor aprobó exclusivamente el diff editorial en `wiki/reviews/correcciones-editoriales-2026-11-24-revision-1.md`, contrastado con raw. Las revisiones técnicas React, TypeScript y de los dos scripts de regresión no encontraron defectos accionables en su alcance.

La primera secuencia integrada consta en `/tmp/opencode/adsense-2026-11-24/final/comandos-exit.tsv`: ocho comandos con salida 0, incluido build y E2E (8/8). `verify:dist` terminó con salida 1: `verify:enlaces` pasó 309/309, pero `verify:seo` aún exigía la palabra «descártalo». El baseline anterior a estas correcciones ya usa otro encabezado en `#diagnostico`; se corrige la aserción, no el texto del propietario. `verify:wiki` y `verify:redirecciones` quedaron sin ejecutar por el encadenamiento con `&&`. Pendiente repetir `verify:dist` tras reparar esa prueba.

Build emitió una advertencia por el chunk inicial de 1.978,08 kB minificado. No bloqueó la construcción; la optimización del bundle queda fuera de esta corrección editorial. No se ha medido cobertura porcentual.

### Cierre de la revalidación

Tras sustituir la aserción de copy por comprobaciones DOM de la sección, preguntas y ambas respuestas completas, la revisión TypeScript no encontró defectos accionables. `npm run verify:dist` terminó con salida 0: enlaces 309/309, SEO 480/480, wiki 222/222 y redirecciones 5/5. `npm run lint` volvió a terminar con salida 0. Logs: `final/10-dist-revalidado.log` y `final/11-lint-revalidado.log` bajo `/tmp/opencode/adsense-2026-11-24/`.

No se repitieron build ni E2E porque la reparación solo cambió la prueba; los archivos de producción y el `dist` comprobado permanecieron iguales. Se conserva el fallo inicial en el informe de ejecución. Graphify terminó con salida 0 y la comparación con baseline confirmó los 211 raw anteriores y los cambios protegidos intactos, salvo el contador autorizado. Captura de AdSense, comprobación de CMP y publicación siguen pendientes.
