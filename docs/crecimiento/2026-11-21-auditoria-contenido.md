# Auditoría editorial orgánica · 2026-11-21

**Estado:** propuesta; no se ha implementado ni publicado ningún cambio.
**Encargo:** `.superpowers/crecimiento-organico-2026-11-21.md`.
**Base de evidencia:** catálogo, guías, material cocinado e informes locales. Las prioridades son editoriales, no una clasificación por tráfico.

## Límites y método

- El encargo declara que no hay exportaciones actuales verificadas de GSC/GA4 (`.superpowers/crecimiento-organico-2026-11-21.md:35-37`). No se dispone de consultas, impresiones, clics, CTR, posiciones, sesiones ni eventos con periodo verificable para estas oportunidades. No se les asigna demanda.
- `docs/investigacion-crecimiento-2026-11-13.md:200-245` propone agrupaciones por intención y condiciona la selección por rendimiento a obtener datos. `docs/informe-adsense-crecimiento-2026-11-14.md:142-159,183-192` recoge comprobaciones históricas de indexación y pendientes de medición; no demuestra el rendimiento actual de ninguna guía.
- La búsqueda local por nombres de GSC/GA4 encontró `docs/investigacion-gsc-ga4-2026.md`, una guía operativa, no un export. No se afirma haber descartado todo fichero de datos posible del repositorio.
- Antes de leer código se consultó la salida de Graphify ejecutada por el padre: `/tmp/opencode/organico-2026-11-21-graphify.txt:1-18,41-50`. La salida está truncada; se utilizó para localizar registro, índice y verificadores, no como prueba editorial.
- Se comprobaron los destinos contra `src/lib/guias.ts:14-46,85` y el sitemap local `dist/sitemap.xml:24-25,31-32`. La presencia en el sitemap no prueba indexación, visitas ni correspondencia con el despliegue actual.
- No se consultaron SERP, cuentas ni nuevas fuentes externas. No se hizo auditoría visual ni ejecución de pruebas en navegador. Las observaciones sobre comportamiento se deducen del código señalado; su reproducción se especifica abajo.
- Quedan fuera STL, escala y los dos enlaces de warping ya publicados. Tampoco se propone crear una página de metodología: ya figura en `dist/sitemap.xml:10`. No se reabren planes completados ni se crean nuevas URLs.

## Orden propuesto

Se antepone la fidelidad de la respuesta a la optimización de captación. Después se valora si basta con hacer visible contenido que ya existe. «Alta» en respaldo significa evidencia local suficiente para delimitar el cambio, no una nueva validación de las fuentes originales.

| Orden | Decisión | Demanda | Respaldo local | Distancia a lo existente | Esfuerzo | Riesgo de canibalización o generalización |
|---|---|---|---|---|---|---|
| 1 | Evitar un descarte categórico en la torre de temperatura | Sin dato | Alta: texto de guía y plantilla se contradicen | Baja: mensajes, no procedimiento nuevo | Bajo para texto; medio si exige separar comportamientos | Bajo manteniendo URL; medio si se cambia la plantilla indiscriminadamente |
| 2 | Ajustar la promesa de temperatura de hotend y dar salida a la prueba | Sin dato | Alta para el desajuste; revisión técnica pendiente | Baja: alcance y enlace a guía existente | Medio: requiere revisión editorial técnica | Bajo si se separa consulta de rangos de calibración práctica |
| 3 | Hacer encontrable Pressure/Linear Advance dentro de flow-rate | Sin dato | Alta: contenido ya publicado y campos de búsqueda explícitos | Baja: resumen | Bajo | Bajo: se conserva una sola guía; no se abre una variante |
| 4 | Aclarar qué ofrece la ruta de calibración y qué orden muestra | Sin dato | Alta para la incoherencia interna | Baja para presentación; alta si se pretende cambiar el método | Bajo para presentación, medio para revisión | Medio: evitar presentar una secuencia como universal |

No es una orden de implementación. El padre debe cruzar estas propuestas con la auditoría visual independiente y elegir un primer lote acotado.

## 1 · Torre de temperatura: la interfaz no debe convertir una comprobación en diagnóstico

**Página:** `/wiki/torre-temperatura/`.
**Intención atendida:** preparar una comparación de temperaturas e interpretar el resultado, no identificar una causa única por el aspecto.

**Evidencia local**

- `src/content/guias/torre-temperatura.ts:7-12,17-40` explica que la torre compara resultados y que los síntomas no confirman una causa única. Incluso la salida a `flow-rate` se rotula como prueba separada, «no diagnóstico por descarte».
- Sin embargo, la plantilla dice «Si las tres dicen que no, no es este problema» (`src/routes/GuiaRoute.tsx:430-435`) y muestra «Si has contestado “no”, el problema es otro» al cumplirse `algunaNo` (`:454-458`).
- La promesa del índice también generaliza la confirmación del problema a cada guía (`src/routes/WikiIndexRoute.tsx:78-81,134-140`), aunque la propia ruta de calibración declara que no diagnostica (`src/content/guias/ruta-de-calibracion.ts:25-26`).

**Laguna:** el texto de navegación contradice las cautelas que ya ofrece el contenido. Además, el criterio explicado al lector —todas negativas— no coincide con la condición que muestra la salida —alguna negativa—.

**Cambio mínimo propuesto:** revisar los mensajes de descarte en la presentación de esta guía para que ofrezcan una comprobación o lectura alternativa, sin afirmar que un «no» demuestra otro problema. Ajustar la promesa general del índice a la diversidad real de guías. No cambiar las reglas térmicas, ni la lógica diagnóstica del resto del catálogo a ciegas.

**Impacto hipotético:** reducir salidas prematuras a otra guía y expectativas diagnósticas que la torre no puede cumplir. No implica mejora demostrada de retención o posicionamiento.

**Verificación sin cuentas:** entrar sin archivo; contestar «no» sólo a hilos y luego a todas las comprobaciones; contrastar texto, salida y permanencia del contenido. Repetir con `ruta-de-calibracion` y una guía de diagnóstico antes de aceptar cualquier cambio compartido. El enlace debe seguir apuntando a `flow-rate`, registrado en `src/lib/guias.ts:18,85`. No se ha ejecutado esta prueba en esta auditoría.

**Dato pendiente:** GA4 con navegación/eventos de guía validados para observar si la salida se utiliza y si vuelve atrás quien la sigue. A 28 días de un eventual cambio, comparar uso de la guía con el periodo anterior; sin instrumentación válida, limitar el éxito a la coherencia editorial y la prueba de navegación.

## 2 · Temperatura de hotend: distinguir rango de referencia de temperatura ya calibrada

**Página:** `/wiki/temperatura-hotend/`.
**Intención atendida:** consultar rangos atribuidos a fabricantes y reconocer cuándo hace falta otra comprobación.

**Evidencia local**

- `src/content/guias/temperatura-hotend.ts:6-10` promete «la temperatura que toca a tu material» y atribuye los síntomas normalmente a la boquilla, «no el filamento». El diferencial afirma «Es temperatura baja» y «No es temperatura alta» (`:21-30`).
- La propia guía distingue rangos por fabricante (`:73-83`) y ofrece una selección genérica de material y comparación con el rango (`:41-69`), no una medición de la temperatura óptima de esa bobina.
- El material cocinado conserva causas alternativas para los hilos (`wiki/cooked/temperatura-hotend.md:57-77`) y otras explicaciones de grietas (`:141-149`). Esto permite señalar el exceso de certeza sin inventar una explicación técnica nueva.
- No hay destino interno `torre-temperatura` ni `stringing` en esta guía: se revisaron sus enlaces y su bloque completo de exclusiones (`src/content/guias/temperatura-hotend.ts:268-299`). La palabra stringing aparece como contenido o fuente externa, no como enlace a la guía local.
- La guía `torre-temperatura` sí presenta la prueba y sus límites (`src/content/guias/torre-temperatura.ts:5-12`).

**Cambio mínimo propuesto:** acotar entrada y resumen a rangos de referencia con atribución, no a un ajuste ya resuelto; revisar las conclusiones categóricas del diferencial contra el material existente. Añadir una salida contextual hacia `torre-temperatura` con una etiqueta que identifique la comparación mediante prueba, sin copiar su procedimiento. Mantener la URL y las diferencias entre fabricantes.

**Impacto hipotético:** quien busca un valor podría distinguir entre consultar una referencia y medir su montaje, y encontrar el siguiente paso. La separación editorial de ambas páginas no demuestra ni resuelve canibalización en Google.

**Verificación sin cuentas:** cotejar cada matiz técnico con cooked y revisión contra las fuentes crudas existentes por el circuito editorial; no añadir cifras ni reglas desde este informe. Comprobar la lectura sin selección y con PLA, el enlace a la torre y la coherencia entre tarjeta, entrada y descripción generada. `src/lib/seo.ts:105-115` deriva la descripción de los resúmenes: no son superficies independientes.

**Límite de ejecución:** el enlace y la delimitación de alcance pueden plantearse sin cuentas. Cambiar diagnósticos o recomendaciones requiere revisión técnica del pipeline, aunque no haga falta recolectar nuevas fuentes. Esta auditoría no aprueba una reescritura técnica.

**Dato pendiente:** export GSC por consulta y página para distinguir intención de tabla/rango frente a calibración; GA4 para comprobar el recorrido entre ambas. A 28 días, revisar CTR y clics de las mismas consultas junto a posición, país y dispositivo, sin atribuir causalidad automática al cambio.

## 3 · Flow-rate: el contenido sobre Pressure Advance existe, pero su ficha no lo anuncia

**Página:** `/wiki/flow-rate/`, accesible desde `/wiki/`.
**Intención atendida:** localizar el procedimiento de flujo o de control de presión que la guía ya contiene.

**Evidencia local**

- Título, síntoma y resúmenes sólo anuncian flujo, cantidad de material y diferencias slicer/firmware (`src/content/guias/flow-rate.ts:12-18`); el diferencial tampoco incluye Pressure/Linear Advance (`:27-29`) y `campos` está vacío (`:873`).
- La búsqueda del índice usa precisamente esos campos, no las tarjetas de conocimiento (`src/routes/WikiIndexRoute.tsx:47-55`). Por inspección, buscar «pressure advance» o «linear advance» no incorpora esta guía al resultado.
- La guía sí contiene concepto, ensayo Klipper y patrón Marlin (`src/content/guias/flow-rate.ts:290-305,350-384,404-418`); la cobertura también está en `wiki/cooked/flow-rate.md:224-237`.
- `ruta-de-calibracion` ya apunta a ella con «Calibrar el Pressure Advance» (`src/content/guias/ruta-de-calibracion.ts:447-454`). Por tanto, no falta una URL nueva ni hace falta repetir ese enlace.

**Cambio mínimo propuesto:** hacer explícita la cobertura de Pressure Advance y Linear Advance en el resumen existente, conservando la distinción entre flujo y presión. No incorporar valores, procedimientos nuevos ni términos sólo para captación. No partir la página.

**Impacto hipotético:** permitir encontrar una respuesta ya publicada mediante los nombres que usa esa propia respuesta. Es una mejora verificable de búsqueda interna, no evidencia de demanda externa ni un diagnóstico de CTR bajo.

**Verificación sin cuentas:** probar `/wiki/?q=pressure%20advance` y `/wiki/?q=linear%20advance` antes y después; la ficha de `flow-rate` debe aparecer y explicar por qué es pertinente. Confirmar que «flujo» sigue encontrándola y revisar tarjeta y metadescripción, porque `src/routes/WikiIndexRoute.tsx:164-166` y `src/lib/seo.ts:105-115` reutilizan el resumen. La predicción está verificada contra los campos locales, no mediante una sesión de navegador.

**Dato pendiente:** GSC consulta×URL para saber si esos nombres ya generan impresiones y cuál es su intención; no basta con exportar consultas y páginas como tablas separadas. A 28 días de publicación, evaluar CTR/clics de ese grupo sólo si hay muestra y posición comparables. La mejora funcional de búsqueda interna no necesita esperar al export.

## 4 · Ruta de calibración: anunciar una decisión, no sólo la existencia de contradicciones

**Página:** `/wiki/ruta-de-calibracion/`.
**Intención atendida:** decidir por dónde empezar y localizar las pruebas existentes.

**Evidencia local**

- El síntoma expresa esa necesidad, pero el título «dos rutas que se contradicen y un tramo» y el resumen centran la entrada en la comparación de fuentes (`src/content/guias/ruta-de-calibracion.ts:19-26`).
- La entrada elige mostrar el método de Control3D y lo justifica parcialmente por sus dependencias (`:26`); una tarjeta atribuye a OrcaSlicer el razonamiento explícito de cada paso (`:160-175`). El material cocinado distingue ambos tipos de justificación (`wiki/cooked/ruta-de-calibracion.md:47-101`).
- Las acciones siguen una secuencia concreta y ya enlazan a las pruebas (`src/content/guias/ruta-de-calibracion.ts:425-494`). No falta construir otro itinerario ni duplicar contenido.
- La fuente enlazada es `control3d.net` (`:571-575`). No se debe aplicar a ese dominio la observación histórica sobre `control3d.com` del informe del 13 de noviembre (`docs/investigacion-crecimiento-2026-11-13.md:142-145`).

**Cambio mínimo propuesto:** alinear título/resumen con la consulta del orden y los límites de aplicación; reducir la entrada a explicar qué secuencia se muestra, de quién es y dónde están las alternativas. Mantener visibles los desacuerdos. No sustituir el orden por otro ni declarar un método superior desde esta auditoría.

**Impacto hipotético:** facilitar que una persona sepa qué decisión le permite tomar la página antes de leer el detalle documental. No se asegura mayor captación ni que esa sea la consulta con más demanda.

**Verificación sin cuentas:** comprobar que título, resumen, entrada y lista de acciones describen el mismo alcance; conservar la atribución de cada método y los enlaces ya existentes a `torre-temperatura`, `flow-rate`, `max-volumetric-speed`, `stringing`, `tolerancias-y-encaje` y `voladizos-y-soportes`, todos importados y registrados en `src/lib/guias.ts:17-20,33-36,85`. Revisión visual independiente de la entrada en móvil. Si se decide alterar el orden o sus fundamentos, devolverlo al pipeline técnico.

**Dato pendiente:** GSC para separar consultas de orden general de las de un slicer o firmware; GA4 para identificar qué prueba se visita desde la ruta. A 28 días, revisar el uso de esos enlaces si existe medición fiable; no convertir los clics salientes externos en evidencia de navegación interna.

## Verificación de esta auditoría y puerta de salida

- Se leyeron los fragmentos citados, el registro y el sitemap local; las oportunidades señalan desajustes observables, no déficits de tráfico supuestos.
- Los destinos propuestos existen. Se distinguieron los enlaces que faltan de los que ya están: no se vuelve a proponer el enlace de ruta de calibración a Pressure Advance.
- No se verificó la corrección técnica completa de las guías ni se releyeron fuentes crudas. Cooked sirve aquí para acotar el hallazgo; no sustituye la revisión independiente contra raw.
- No se ejecutaron build, tests ni comprobaciones de producción. Para un lote posterior, los scripts disponibles incluyen `verify:guias`, `verify:contenido`, `verify:seo`, `verify:enlaces` y `verify:wiki` (`package.json:19-25,31,42-44`); no sustituyen las pruebas editoriales específicas descritas arriba.
- Único artefacto escrito por esta auditoría: este informe. No se tocaron guías, código, fuentes, imágenes ni configuración.
- El padre inspecciona el artefacto, contrasta la auditoría visual independiente y autoriza el primer lote. Sin cuentas pueden verificarse claridad, fidelidad y navegación; sin exports e instrumentación comprobada no puede declararse éxito orgánico.
