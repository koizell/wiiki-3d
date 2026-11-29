# Rediseño, journeys orgánicos y monetización — diseño

## Intención

Convertir wiiki-3d.com en una experiencia de diagnóstico 3D más clara, rápida y medible, sin perder el rigor editorial ni adelantar la monetización antes de cerrar consentimiento, cuenta y rendimiento. El usuario autorizó “tu encargate”; este documento fija las decisiones de diseño y los límites de ejecución.

## Evidencia de partida

- 34 guías y 44 URLs indexables en el sitemap; presencia no demuestra indexación ni tráfico.
- Auditoría visual: 18/18 rutas cargan; 0 overflow horizontal, 0 errores JS, 0 HTTP ≥400.
- La primera pregunta de una guía queda fuera del viewport: y=1068/1048/611 a 1440/768/390.
- La guía de escritorio usa dos scroll: `.canvas-area` 5464 px de contenido / 831 px visibles.
- Hay enlaces `<a href>` internos que recargan el documento y pierden `File`, metadata y precontestación.
- El buscador no indexa Pressure/Linear Advance porque `flow-rate.ts` tiene `campos: []`.
- GA4 sólo carga y configura; no hay `page_view` explícito ni eventos custom. La navegación SPA depende de Enhanced Measurement no verificado.
- No hay exportes reales de GSC/GA4, entrevistas ni pruebas con usuarios; los segmentos son hipótesis.
- Bundle inicial ≈2 MB; `RielWiki`/`Inicio` importan `GUIAS` estáticamente.
- CMP, Auto ads, cuenta AdSense y Core Web Vitals reales siguen pendientes.

## Objetivos

1. Llevar al visitante desde un síntoma o archivo hasta una acción comprensible y respaldada, sin perder contexto.
2. Reducir la carga visual y cognitiva de portada, guías y páginas de confianza.
3. Hacer medibles los journeys públicos con eventos mínimos, sin telemetría sensible.
4. Mejorar descubrimiento interno y rendimiento inicial.
5. Preparar una base de monetización segura, sin activar anuncios ahora.
6. Mantener un progreso 1–100% basado en evidencia, no en impresión.

## No objetivos

- No inventar identidad, credenciales, testimonios, fechas ni resultados de impresión.
- No generar tráfico, clics, impresiones, backlinks o rankings artificiales.
- No crear artículos por cuota ni páginas duplicadas para “sumar”.
- No activar AdSense, Auto ads, CMP de cuenta, pagos, deploy ni solicitud de revisión sin autorización expresa.
- No instalar MCPs comunitarios sin revisar propietario, dependencias, permisos y alcance.
- No añadir analytics a `/historial` o `/proyectos`.
- No convertir esta pasada en una reescritura total del motor de guías o del parser.

## Decisiones de diseño

### Dirección visual

- Conservar IBM Plex / identidad técnica oscura; no hacer un rediseño de marca.
- Portada symptom-first con dos acciones primarias: **Analizar mi G-code** y **Buscar un síntoma**.
- Titular claro: “¿Qué le pasa a tu impresión?” más una explicación de una línea.
- Jerarquía: síntoma → análisis → acción → confianza; una acción dominante por estado.
- Medida de lectura 55–68 caracteres; cuerpo 16–18 px; botones y objetivos táctiles ≥44 px.
- Sentence case; eliminar jerga visible y mayúsculas decorativas en títulos/botones.
- Ilustraciones sólo cuando aporten información; evitar duplicados y elementos vacíos.

### Guía

- Cabecera compacta (objetivo ≤260 px), stepper sticky bajo la cabecera.
- Primera pregunta visible antes de y≈600 en escritorio y y≈650 en tableta.
- Un único scroll de documento; el visor interno no debe atrapar la página.
- Colapsar el rail lateral por debajo de 1024 px.
- Variables y conocimiento progresivos; no mostrar todo el muro de una vez.
- Rail derecho como resumen sticky, no como duplicado del diagnóstico y montaje.
- Conservar el contrato de cuatro etapas: diferencial, variables, conocimiento, reglas.

### Shell y confianza

- Logo enlazado a `/`, skip link, landmarks y nombres de navegación explícitos.
- Plantilla compartida para acerca de, autor, contacto, privacidad y metodología: resumen, fecha de revisión, índice y cuerpo.
- Contacto: ruta guiada por email con campos mínimos para diagnóstico, sin prometer tiempos no demostrados.
- Footer sobrio con enlaces de confianza y estado de privacidad.

### Navegación y contexto

- Los enlaces de análisis a guía/acción deben usar `Link` y conservar `File`, metadata, trayectoria y precontestación.
- El HTML estático mantiene `href` real para no-JS.
- Una navegación interna no debe duplicar `page_view`.

### Medición

- Una `page_view` por ruta pública; cero en privadas.
- Verificar Enhanced Measurement antes de instrumentar SPA manualmente.
- Eventos mínimos: `wiki_search`, `guide_start`, `guide_variable_answer`, `guide_result_viewed`, `guide_next_step`, `source_link_click`, `file_import`, `analysis_complete/error`, `cost_calculated`, `machine_selected`.
- Nunca enviar filename, G-code, trayectoria, texto de búsqueda sensible ni datos de `/historial` y `/proyectos`.
- North star propuesta: sesiones orgánicas que alcanzan un resultado útil, con volumen, consentimiento y cobertura.

### Rendimiento

- Separar un registro ligero de guías (slug, título, síntoma, resumen, palabras clave) del contenido pesado.
- Cargar el módulo completo de una guía sólo cuando se visita.
- No sacrificar HTML no-JS ni el contrato editorial.
- Medir LCP/CLS/INP en móvil y escritorio antes de declarar mejora.

### Monetización

- Estado actual: **NO-GO para anuncios**.
- Mantener la etiqueta externa retirada.
- Sin bloques en upload, visor, analizador, taller, historial, proyectos, 404, errores, estados vacíos, páginas legales, modales, navegación, formularios ni canvas.
- Después de aprobación y autorización: un único bloque manual in-flow en una cohorte pequeña de guías, después de la etapa de acciones; Auto ads off; etiqueta “Publicidad”; altura reservada; holdout.
- Sponsorship/afiliación sólo con divulgación e independencia editorial.

## Historias de usuario y aceptación

### HU-01 — Reconocer un síntoma sin jerga

Dado un fallo real, el visitante identifica su síntoma y abre una guía pertinente sin conocer el término técnico.

- Aceptación: portada ofrece síntomas legibles; clic lleva a una guía con H1 y salida a la guía correcta.

### HU-02 — Obtener una acción condicional respaldada

Dado un material/placa/máquina declarados, el usuario recibe acciones numeradas y fuentes.

- Aceptación: al seleccionar PLA + Cool Plate hay ≥6 acciones visibles, numeradas y con fuente; no se promete éxito.

### HU-03 — Encontrar Pressure/Linear Advance con su vocabulario

Dado `/wiki/?q=pressure%20advance` o `q=linear advance`, el usuario encuentra `flow-rate`.

- Aceptación: ambos términos devuelven `flow-rate`; el estado sin resultados ofrece siguientes pasos.

### HU-04 — Analizar sin perder contexto ni exagerar el diagnóstico

Dado un G-code o 3MF sintético, el usuario abre una guía desde preflight/acción y conserva el archivo y la precontestación.

- Aceptación: navegación SPA; `File` y metadata siguen disponibles; una sola `page_view`; el modo demo se distingue.

### HU-05 — Calcular coste honesto

Dado un G-code con gramos o sin gramos, el usuario obtiene un coste de filamento con fórmula visible y exclusiones.

- Aceptación: aritmética correcta; no incluye energía, desgaste, fallos ni mano de obra.

### HU-06 — Comparar sin inventar certeza

Dado ABS y una máquina abierta o de cerramiento desconocido, el usuario ve el nivel de certeza y la advertencia correcta.

- Aceptación: máquina abierta bloquea por cámara; desconocida sólo advierte; no se infiere cerramiento.

### HU-07 — Restaurar y borrar historial local sin GA4

Dado un análisis guardado, el usuario restaura metadata, entiende que el archivo/visor no vuelve y puede borrarlo.

- Aceptación: cero GA4 en historial/proyectos; estado vacío útil; borrado confirmado.

### HU-08 — Confiar y corregir con evidencia

Dado una guía, el usuario llega a fuentes, metodología, autor y contacto de corrección.

- Aceptación: enlaces reales; fecha de revisión; no hay afirmaciones sin fuente; email de dominio.

### HU-09 — Acceder con teclado, lector de pantalla y zoom

El usuario completa el journey crítico sin ratón ni pérdida de foco.

- Aceptación: skip link, orden lógico, foco visible, nombres accesibles, 44 px, sin overflow a 200% y sin errores críticos de accesibilidad.

## Investigación y crecimiento orgánico

- Piloto 1 persona; dos rondas cualitativas de 5 (A: impresores con fallos reales; B: G-code/3MF/calibración, incluir 2 usuarios de tecnología de asistencia cuando sea posible).
- Tareas: distinguir warping/separación; declarar montaje y explicar acción/fuente; buscar Pressure/Linear Advance; subir G-code sintético y abrir guía sin perder contexto; verificar coste; restaurar historial; comparar ABS; recorrido de teclado.
- Criterio: 4/5 por grupo completa tareas críticas sin ayuda; todos distinguen demo de resultado validado; todos explican acción/alcance; cero bloqueadores críticos de accesibilidad.
- Compensación fija y divulgada; grabación sólo con consentimiento específico; archivos sintéticos.
- Mejorar URLs existentes antes de crear variantes. Una acción principal por estado. Fuentes y alcance siempre visibles. Cierre de loop con resultados reales voluntarios.

## Progreso 1–100%

Rubrica ponderada: UX/visual 25%, contenido/confianza 25%, journeys orgánicos 20%, medición/SEO 15%, monetización 15%.

Baseline provisional: **52/100** (UX 3/5, contenido 4/5, journeys 2/5, medición 2/5, monetización 1/5). No es una probabilidad de aprobación. Cada actualización exige evidencia enlazada.

## Roadmap

- **P0 — Base útil y segura:** navegación con contexto, buscador, rediseño home/guía, accesibilidad shell, template de confianza, rendimiento inicial, GA4 por ruta, documentación de progreso.
- **P1 — Medición y aprendizaje:** eventos mínimos, baseline GSC/GA4, investigación cualitativa, Core Web Vitals, mejoras editoriales basadas en evidencia.
- **P2 — Monetización controlada:** tras aprobación y autorización, un slot manual con holdout; después evaluar sponsorship/afiliación/soporte.

## Restricciones

- Sin cambios de identidad o autoría sin decisión del propietario.
- Sin tocar `wiki/raw/`.
- Sin dependencias nuevas salvo decisión explícita.
- Sin commit/push/deploy/cuenta/revisión hasta autorización.
- Preservar cambios previos y excluir activos huérfanos/debug del staging.
