# Auditoría de spam y preparación para AdSense · 2026-11-24

**Caso:** rechazo durante la aprobación inicial de wiiki-3d.com en AdSense, confirmado por el propietario. Falta el texto exacto del rechazo.
**Resultado:** encontré defectos editoriales que conviene corregir antes de reenviar. La muestra no permite afirmar una infracción de spam ni atribuir el rechazo a un problema concreto.
**Alcance:** auditoría de la web publicada y lectura del repositorio. No cambié la web, no publiqué correcciones ni solicité revisión.

## 1. Política y procedimiento aplicables

La [política facilitada](https://support.google.com/publisherpolicies/answer/11035931?hl=es) prohíbe servir anuncios de Google en pantallas que infrinjan las [políticas de spam de Google Search](https://developers.google.com/search/docs/essentials/spam-policies?hl=es). Destaca palabras clave repetidas sin valor, servicios que no existen, páginas puerta y afiliación sin contenido original.

Google define el abuso de contenido a gran escala por su finalidad de manipular y su escaso valor, con independencia del método de creación. Compartir una plantilla o usar IA no basta para demostrarlo. Tampoco considera spam el contenido plegable o las ayudas para lectores de pantalla por el hecho de ocultarse en ciertos estados.

La aprobación de AdSense incluye otros criterios: [contenido propio y calidad](https://support.google.com/adsense/answer/9724?hl=es), navegación y experiencia. La [política sobre pantallas sin contenido del editor](https://support.google.com/publisherpolicies/answer/11112688?hl=es) también cubre contenido de poco valor, pantallas en construcción y errores. Son criterios distintos de una acusación de spam.

En este caso corresponde **AdSense → Sitios web → wiiki-3d.com**, no una reconsideración en Search Console. Google explica el reenvío en [Qué hacer si su sitio no está listo para mostrar anuncios](https://support.google.com/adsense/answer/12176698?hl=es). La reconsideración de Search Console corresponde a acciones manuales o problemas de seguridad; el propietario no ha comunicado ninguno.

## 2. Correcciones prioritarias

Las prioridades siguientes expresan mi recomendación editorial. No son una clasificación de infracciones emitida por Google.

### Alta: cifras del catálogo que contradicen sus fuentes

En [el catálogo](https://wiiki-3d.com/maquinas/) comprobé:

| Modelo | Publicado | Contraste |
|---|---|---|
| Bambu A1 | 465×410×430 cm, atribuido al fabricante | La ficha enlazada dice 465×410×430 **mm**. |
| Prusa MK4S | 500×550×400 cm, atribuido al fabricante | La ficha enlazada dice 500×550×400 **mm**. |
| Prusa MK4S | Boquilla máxima 300 °C, atribuido al fabricante | La ficha enlazada dice **290 °C**. |

Fuentes públicas consultadas: [Bambu A1](https://bambulab.com/en/a1/tech-specs) y [Prusa MK4S](https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer-6/).

La P1S presenta el mismo patrón de unidades: 389×389×458 cm. La fuente cruda local conserva esas medidas en mm (`wiki/raw/rasgos-visuales-p1s-bambulab-store-oficial.md:47`), aunque la página pública enlazada devolvió 404 en esta auditoría.

Referencias: `src/routes/MaquinasRoute.tsx:39–42`; `src/content/maquinas/catalogo.ts:111,136,160,163`; contrato en centímetros en `src/content/maquinas/tipos.ts:53–54`.

**Corrección y aceptación:** normalizar las unidades de los datos, sin cambiar a mm la etiqueta de todo el catálogo porque otras fichas ya usan cm. Contrastar la temperatura de la MK4S y verificar los valores en el HTML publicado. Mantener intactas las fuentes crudas; si hace falta incorporar evidencia nueva, seguir el circuito editorial.

### Alta: datos pendientes que aparecen como confirmados

La AD5X figura como `corexy-cerrada`, aunque su cerramiento sigue sin verificar y el origen de la familia es `P`. La interfaz muestra «CoreXY cerrada» sin la etiqueta pendiente.

Referencias: `src/content/maquinas/catalogo.ts:70–75,90`; `src/routes/MaquinasRoute.tsx:59,83`.

**Corrección y aceptación:** separar la cinemática del cerramiento y mostrar la incertidumbre. No deducir que una impresora está cerrada por ser CoreXY.

### Alta editorial: paráfrasis con apariencia de cita literal

`src/components/guia/TarjetaConocimiento.tsx:86–90` entrecomilla cualquier `cita.texto`. Encontré un ejemplo en `src/content/guias/despegue-a-mitad.ts:486–488`: «a properly tensioned belt should feel firm, like a guitar string, with a slight bounce».

El original archivado dice «A properly tensioned belt feels like a guitar string — firm, with a slight spring» (`wiki/raw/despegue-a-mitad-bambu-wiki-warping-falling-off-collapsing.md:97–99`). El significado es cercano, pero la transcripción no es literal.

**Corrección y aceptación:** distinguir citas literales, traducciones y paráfrasis. Revisar esos ejemplos mediante el circuito editorial; la diferencia de redacción no demuestra que el dato técnico sea falso.

### Media: fuentes deterioradas o de otro producto

El auditor web obtuvo estos resultados mediante GET el 24/11/2026, hacia las 16:03 UTC:

- `https://bambulab.com/en/p1s`: 404.
- `https://www.flashforge.com/product-detail/adventurer-5x-series`: 404.
- `https://wiki.flashforge.com/en/flashforge/adventurer-5x-series`: 404.
- `https://www.prusa3d.com/product/prusa-core-one-6/`: 200, pero su título corresponde a «Prusa CORE One+ (Gen 2) Advanced Filtration BUNDLE», mientras el catálogo la atribuye a CORE One.

**Corrección y aceptación:** buscar fuentes vigentes para el modelo exacto y comprobar las cifras antes de sustituir enlaces. Un HTTP 200 no demuestra que el documento respalde la ficha.

### Media: cobertura y textos de plantilla desactualizados

- [Material](https://wiiki-3d.com/wiki/material/) dice que la temperatura de boquilla «aún no tiene guía escrita», pero existe [Temperatura de hotend](https://wiiki-3d.com/wiki/temperatura-hotend/).
- [Escala STL](https://wiiki-3d.com/wiki/escala-stl/) anuncia tres preguntas y muestra dos.
- La introducción «Los tres motivos» aparece con cuatro exclusiones en material y cinco en stringing.

**Corrección y aceptación:** actualizar las salidas a guías existentes y derivar los contadores de los datos. Estos restos no prueban contenido escalado abusivo, pero contradicen la promesa de revisión editorial.

### Media: aclarar destinatarios actuales en privacidad

[Privacidad](https://wiiki-3d.com/privacidad/) sí declara GA4. Sin embargo, su apartado de destinatarios limita los tratamientos actuales al clasificador y al alojamiento, y describe la recepción de datos por Google como futura, ligada a la publicidad.

Referencias: `index.html:171–179` configura GA4; `src/routes/InfoRoute.tsx:345–358` contiene ese apartado.

**Corrección y aceptación:** explicar los tratamientos y destinatarios actuales de la analítica, con las condiciones reales de consentimiento. No concluyo una infracción jurídica ni el envío efectivo de datos en cada región a partir del código.

## 3. Qué no justifica una acusación de spam

La muestra presenta guías con preguntas diferenciales, variables de montaje, recomendaciones condicionadas, límites y fuentes. No encontré evidencia suficiente de páginas puerta, afiliación sin valor, palabras clave ocultas para manipular ni contenido masivo sin utilidad.

El registro contiene 34 guías. El auditor web encontró categorías con 6, 8 y 20 entradas, sin categorías vacías visibles. La lectura detallada cubrió nueve guías, no la corrección técnica íntegra de las 34.

La firma «wiiki-3d» y el correo de contacto identifican una responsabilidad editorial organizacional. Publicar una identidad o experiencia verificable podría reforzar la confianza; no demostré que un nombre personal sea requisito universal de AdSense. No encontré credenciales inventadas.

No recomiendo publicar más guías para alcanzar una cifra arbitraria ni alargar textos para cumplir un supuesto mínimo de palabras de Google.

## 4. Verificación pendiente antes del reenvío

- Obtener el texto exacto del rechazo y distinguir el motivo que Google comunica de estas recomendaciones.
- Corregir, revisar y desplegar los defectos seleccionados; después comprobar la versión pública, no solo el repositorio.
- Probar la calculadora, la subida de archivos y las acciones de las guías en navegador. Esta auditoría no certifica su funcionamiento.
- Verificar en AdSense la CMP y su comportamiento donde corresponde. `index.html:137–154` declara estados iniciales de consentimiento, pero eso no acredita una CMP efectiva.
- Si se activan anuncios automáticos, comprobar las exclusiones de pantallas vacías, errores, historial y proyectos. `noindex` no impide mostrar publicidad. La etiqueta global de AdSense no demuestra que hoy aparezcan anuncios allí.
- Revisar el marcado de instrucciones: `src/lib/seo.ts:106–110` convierte reglas condicionales en pasos sin expresar sus condiciones. Es higiene de datos estructurados, no causa demostrada del rechazo.

## 5. Cobertura y evidencias

El auditor web comunicó 43/43 URLs de sitemap con GET 200, 45 destinos internos con HEAD 200 y 28 imágenes con HEAD 200. No detectó anclas locales rotas. Encontró `noindex, follow` en historial y proyectos, y un 404 real en una ruta inexistente.

Archivo técnico de inventario inspeccionado: ruta local temporal redactada. Contiene resultados HTTP, títulos, canonical, robots y fuentes de las páginas; los totales de los otros checks proceden del informe del auditor.

Contrasté por lectura directa el catálogo, privacidad, autor y material publicados, la ficha oficial de Prusa y los fragmentos de implementación citados para unidades, AD5X, GA4, destinatarios y citas.

La consulta Graphify se ejecutó en la revisión de código. Prowl no tenía workspace y no lo inicializamos. Firecrawl no estaba instalado, por lo que usamos HTTP/webfetch. El intento de navegador MCP falló porque faltaba Chrome en `/opt/google/chrome/chrome`; no instalé software. No ejecuté build ni tests: no cambié código.

No accedí a AdSense, Search Console, datos de tráfico ni configuración de anuncios. No comprobé originalidad contra todas las fuentes, todos los enlaces externos, entrega del correo, cookies reales ni posibles diferencias de contenido según usuario.

## 6. Solicitar revisión después de corregir

1. Entrar en **AdSense → Sitios web → wiiki-3d.com** y leer el problema completo.
2. Comprobar que las correcciones ya aparecen en la web pública y que Google puede acceder a ella.
3. Completar las tareas de verificación que indique la cuenta y pulsar **Solicitar revisión**, cuando esté disponible.
4. Mientras figure en preparación, no eliminar y volver a añadir el sitio: [Google indica que puede retrasar el proceso](https://support.google.com/adsense/answer/12170222?hl=es).

Ninguna corrección de esta lista garantiza la aprobación. No debe afirmarse en una solicitud que hemos corregido problemas que todavía no se han implementado y comprobado.

## Autoevaluación del informe

| Eje | Nota / 5 | Evidencia y límite |
|---|---|---|
| Exactitud | 4 | Contrastes públicos y referencias de código; falta validación de ejecución y no conocemos el aviso. |
| Cobertura | 4 | Política, web, código y vía de reenvío; la lectura técnica profunda cubre una muestra. |
| Claridad | 4 | Separo hechos, recomendaciones e incertidumbres; el detalle queda en este informe. |
| Utilidad | 4 | Incluyo correcciones y criterios de aceptación; el propietario debe aportar el motivo exacto. |
| Concisión | 4 | El informe conserva evidencia; el resumen al propietario evita repetirla entera. |

**Media: 4,0/5.** La mejora de mayor impacto sería contrastar el aviso de rechazo y ejecutar las pruebas de navegador pendientes. El propietario debería valorar el informe como una auditoría preparatoria, no como una certificación de cumplimiento ni una solución ya desplegada.

## Seguimiento: correcciones locales del 24/11/2026

Este apartado corresponde a la implementación autorizada después de la auditoría. Los apartados anteriores conservan lo observado en la web pública y los límites de aquella revisión.

### Cambios aplicados

- Catálogo: dimensiones de A1, P1S y MK4S convertidas a cm; máximo de boquilla MK4S corregido a 290 °C tras una nueva captura oficial y su procesamiento. Volúmenes de impresión en mm sin cambios. Cuatro enlaces de fuentes reparados, con CORE One identificada como modelo original de 2024.
- Catálogo visible: cinemática y cerramiento separados. AD5X conserva los datos pendientes; no afirmamos que esté abierta o cerrada.
- Guías: dos citas de `despegue-a-mitad` sustituidas por fragmentos literales; `material` enlaza a la guía existente de temperatura de hotend. El contador de exclusiones procede del contenido de cada guía.
- Privacidad: destinatarios actuales de medición separados de publicidad futura; eliminadas garantías no comprobadas sobre comunicaciones, anonimato o CMP. Sin cambios en etiquetas ni consentimiento.
- SEO: marcado `WebPage` con metadatos y fecha real de revisión, sin convertir acciones condicionadas en pasos universales.

El brief y la evidencia RED→GREEN están en `docs/crecimiento/2026-11-24-brief-correcciones-adsense.md`. El revisor contrastó el diff editorial con raw y lo aprobó en `wiki/reviews/correcciones-editoriales-2026-11-24-revision-1.md`. La aprobación se limita a esos cambios; no certifica las guías completas ni AdSense.

### Verificación integrada

La primera ejecución figura en el directorio local de evidencia de esa auditoría, con comandos, salidas y nueve logs:

| Comando | Resultado inicial |
|---|---|
| `node --experimental-strip-types scripts/verify/adsense-contenido.mjs` | Salida 0; 4/4 |
| `node scripts/verify/seo-guia-selftest.mjs` | Salida 0; 3/3 |
| `node scripts/verify/adsense-ui.mjs` | Salida 0; 17/17 |
| `npm run verify:maquinas` | Salida 0; sin fallos |
| `npm run verify:contenido` | Salida 0; motor 1169/1169 y texto 6/6 |
| `npm run lint` | Salida 0 |
| `npm run build` | Salida 0; 45 páginas exportadas |
| `npm run verify:dist` | Salida 1; aserción obsoleta de texto en SEO |
| `npm run verify:e2e` | Salida 0; 8/8 |

El fallo de distribución exigía «descártalo» aunque el encabezado del diagnóstico ya había cambiado antes de estas correcciones. La prueba ahora compara la sección, las preguntas y ambas respuestas con los datos de la guía. El control focal sobre HTML sin JavaScript pasó y rechazó la eliminación de preguntas, respuestas o sección.

La revalidación integrada terminó con salida 0: enlaces 309/309, SEO 480/480, wiki 222/222 y redirecciones 5/5. Lint volvió a terminar con salida 0. Logs: `final/10-dist-revalidado.log` y `final/11-lint-revalidado.log` dentro del directorio de evidencia. No repetimos build ni E2E: la reparación posterior solo afectó a la prueba y comprobamos el mismo `dist`.

E2E comprobó subida y análisis de G-code y 3MF, preflight móvil, restauración del historial, calculadora y persistencia de máquina. No generó capturas ni probó cookies/CMP reales. Build avisó de un chunk inicial de 1.978,08 kB minificado; no bloqueó la construcción. No medimos cobertura porcentual.

Comprobación de preservación: 211 raw anteriores mantienen su SHA-256; los cuatro archivos protegidos permanecen idénticos al baseline. En `GuiaRoute.tsx`, el único cambio frente a ese baseline es el contador autorizado. Evidencia: el log local de preservación de esa auditoría. Graphify terminó con salida 0; última actualización en el log correspondiente del mismo directorio.

### Pendiente fuera del repositorio

La captura anunciada no aparece adjunta. Falta contrastar el aviso exacto de AdSense, publicar y comprobar la versión pública. También quedan la comprobación de CMP en las regiones correspondientes y, si se activan anuncios, las exclusiones de pantallas sin contenido. No hemos desplegado, enviado una solicitud ni confirmado la causa del rechazo.

### Autoevaluación del seguimiento

| Eje | Nota / 5 | Evidencia y mejora pendiente |
|---|---|---|
| Exactitud | 4 | Contraste raw y regresiones aprobadas; falta comprobar la publicación. |
| Cobertura | 4 | Correcciones delimitadas y E2E; falta el aviso exacto y la prueba de CMP. |
| Claridad | 4 | Auditoría histórica separada de implementación; el detalle exige consultar el brief. |
| Utilidad | 4 | Código y pruebas listos para publicar; no podemos cerrar el rechazo sin el aviso. |
| Concisión | 4 | Resumen de cambios y resultados; los logs completos quedan fuera del documento. |

**Media: 4,0/5.** Mejoras por impacto: contrastar la captura, comprobar consentimiento real y verificar el despliegue. El propietario debería considerar terminada la corrección local delimitada, con la preparación de la solicitud aún pendiente.

## Aviso real recibido durante la preparación de la solicitud

El propietario aportó una captura de los detalles de AdSense. Confirma **«Contenido de poco valor»** y muestra la propiedad del sitio verificada. Google pide información, herramientas o servicios auténticos de alta calidad, selección y mantenimiento estructural continuos e interés genuino de usuarios. La pantalla no identifica páginas concretas ni establece cifras mínimas de tráfico o contenido.

Los enlaces a las políticas de spam aparecen entre los recursos de ayuda. No bastan para afirmar que Google haya detectado una infracción específica de spam, ni para atribuir el rechazo a los errores técnicos encontrados. Las reparaciones locales mejoran fiabilidad y coherencia; no acreditan por sí solas la resolución de «Contenido de poco valor».

La comprobación HTTP posterior sigue encontrando el texto obsoleto de `material` y no encuentra el enlace corregido a `temperatura-hotend` en producción. Antes de recomendar el reenvío debemos publicar la versión autorizada, comprobar sus flujos y contenido público y cerrar la comprobación de consentimiento. Esta captura no informa sobre CMP. No se ha marcado la confirmación de problemas resueltos ni enviado una solicitud.

El acceso automatizado a la cuenta quedó bloqueado por Google. Cerramos el navegador temporal sin intentar eludir esa restricción; el propietario consultó la cuenta en su navegador habitual. No transcribimos identificadores de cuenta ni almacenamos credenciales.
