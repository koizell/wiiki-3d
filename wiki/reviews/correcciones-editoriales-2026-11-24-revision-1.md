# Revisión de las correcciones editoriales del 2026-11-24

**Veredicto: APROBADO** — exclusivamente los cambios delimitados abajo; sin fallos bloqueantes en ese alcance.
**Iteración:** 1 de 2 de este contraste limitado.
**Fecha:** 2026-11-24.
**Brief:** `docs/crecimiento/2026-11-24-brief-correcciones-adsense.md`, sección «Contraste editorial final», líneas 95–103.

## Alcance y método

Se revisaron las dos citas modificadas de `despegue-a-mitad`, la salida de `material` a `temperatura-hotend`, sus fechas, y las dimensiones, límite de boquilla MK4S y sustituciones de fuentes del catálogo. Se leyó el `git diff` ejecutado por el orquestador y entregado en `/tmp/opencode/adsense-2026-11-24/cambios-editoriales.diff` (141 líneas); sus cambios coinciden con los archivos leídos.

El cotejo no se limitó al cooked: se leyeron los fragmentos originales de los raw que respaldan cada cita, dimensión, límite y URL sustituida. Para la relación editorial de `material` se comprobó el registro efectivo y la guía de destino, no una fuente de fabricante, porque no se añade ninguna afirmación técnica.

No es una certificación completa de estas guías, de las fichas del catálogo ni de sus restantes afirmaciones o enlaces. Tampoco es una aprobación de AdSense, una comprobación jurídica, una autorización de despliegue ni una certificación de vigencia web. Build, lint, regresiones y validación técnica final pertenecen al orquestador y no se ejecutaron aquí.

## Comprobaciones

Los resultados de esta tabla se refieren únicamente al diff autorizado, no a la totalidad de los módulos.

| # | Comprobación | Resultado |
|---|---|---|
| 1 | Alcance, vigencia y pregunta | PASA — correcciones mínimas; CORE One identificada como original de 2024; MK4S sin bobina |
| 2 | Afirmaciones con respaldo localizable | PASA — dos citas literales, tres conversiones de dimensiones, límite MK4S y cuatro URLs cotejados contra raw |
| 3 | Atribución, contexto y grado de certeza | PASA — fuentes y modelos correctos; la nueva cita de correas no convierte «likely» en certeza |
| 4 | Coherencia y cobertura | PASA — dimensiones en cm; volumen en mm intacto; sin cambios de reglas ni de variables; salida de material conservada y completada |
| 5 | Enlaces, slugs, fechas y autoría | PASA — destino registrado; fechas con cambios reales; autoría centralizada intacta; URLs sustituidas presentes en raw |
| 6 | Valor original y relleno | PASA — las reparaciones eliminan citas no literales, un callejón sin salida y errores de unidad y especificación, sin añadir relleno |

## Evidencia del contraste

### 1 · Cita `adhesivos`

- **Dónde:** `src/content/guias/despegue-a-mitad.ts:429–446`, `conocimiento[id=adhesivos].cita.texto`.
- **Ahora dice:** «Glue Stick - The Emergency Adhesion Booster».
- **Cooked:** `wiki/cooked/despegue-a-mitad.md:133–161`, A-002, con transcripción y alcance.
- **Raw leído:** `wiki/raw/despegue-a-mitad-bambu-wiki-warping-falling-off-collapsing.md:218–229`. El texto nuevo es exactamente el subtítulo de la línea 223, incluido el guion. Las líneas 224–226 desarrollan la capa fina y uniforme y destacan ABS, ASA, PA y PC.
- **Atribución:** Bambu Lab, metadatos del raw, líneas 1–8; corresponde a la URL declarada en cooked.
- **Resultado:** cita literal verificada. Se aprueba la sustitución de la cita, no todo el contenido previo de la tarjeta.

### 2 · Cita `belts`

- **Dónde:** `src/content/guias/despegue-a-mitad.ts:476–491`, `conocimiento[id=belts].cita.texto`.
- **Ahora dice:** «A properly tensioned belt feels like a guitar string — firm, with a slight spring.»
- **Cooked:** `wiki/cooked/despegue-a-mitad.md:105–131`, A-001.
- **Raw leído:** `wiki/raw/despegue-a-mitad-bambu-wiki-warping-falling-off-collapsing.md:97–99`: «your belts are likely loose. A properly tensioned belt / feels like a guitar string — firm, with a slight spring.»
- **Resultado:** la frase citada coincide literalmente al unir el salto de línea entre 98 y 99; conserva verbo, mayúscula, raya y punto. Se refiere a la sensación de una correa correctamente tensada. No cita ni reformula como certeza la oración anterior, que dice «likely». No se ha vuelto a auditar el cuerpo previo de la tarjeta ni la regla de correas.

### 3 · Salida editorial de `material`

- **Dónde:** `src/content/guias/material.ts:315–319`, `fueraDeAlcance`, síntoma «Temperatura de boquilla específica».
- **Ahora dice:** «La temperatura de boquilla concreta para cada material está en la guía de temperatura de hotend.» y `guia: 'temperatura-hotend'`.
- **Cooked:** `wiki/cooked/material.md:125–151`, separación de temperaturas específicas y salida editorial confirmada.
- **Destino comprobado:** `src/lib/guias.ts:32,85` importa `temperaturaHotend` y lo incorpora a `GUIAS`; el mapa se deriva de esos objetos. `src/content/guias/temperatura-hotend.ts:4–7` declara el slug `temperatura-hotend` y un resumen sobre temperatura de boquilla según material.
- **Resultado:** la salida existe en el registro, corresponde al tema excluido y no añade rangos técnicos a `material`. No se certifican aquí las cifras del destino.

### 4 · Dimensiones exteriores del catálogo

El contrato `src/content/maquinas/tipos.ts:53–60` establece dimensiones exteriores en cm, volumen útil en mm y temperatura máxima de boquilla en °C.

| Ubicación en `src/content/maquinas/catalogo.ts` | Valor corregido | Cooked | Evidencia raw leída |
|---|---|---|---|
| A1, línea 111 | `[46.5, 41, 43]` cm | `wiki/cooked/rasgos-visuales-a1.md:21–22` | `wiki/raw/rasgos-visuales-a1-bambulab-tech-specs.md:50–53`: «Dimensions: \| 465mm*410mm*430mm» |
| P1S, línea 136 | `[38.9, 38.9, 45.8]` cm | `wiki/cooked/rasgos-visuales-p1s.md:20–21` | `wiki/raw/rasgos-visuales-p1s-bambulab-store-oficial.md:47`: columna P1S, «389 * 389 * 458 mm³», dentro de «Physical Dimensions»; no confundir con P1P ni embalaje |
| MK4S, línea 160 | `[50, 55, 40]` cm, comentario «Sin bobina» | `wiki/cooked/rasgos-visuales-mk4s.md:44–65`, A-002 | `wiki/raw/rasgos-visuales-mk4s-prusa-oficial-2026-11-24.md:18`: «Printer dimensions (without spool)» → «7 kg, 500×550×400 mm; 19.6×21.6×15.7 in (X×Y×Z)» |

**Resultado:** las tres conversiones dividen cada longitud por diez, sin alterar el orden de los valores. El raw P1S utiliza «mm³» en una fila de tres dimensiones físicas; aquí se interpretan sus tres longitudes, no un volumen escalar ni el volumen de impresión. El diff conserva intactos los tres campos `vol`. La condición «sin bobina» de MK4S se conserva en el comentario del dato.

### 5 · Límite de boquilla MK4S

- **Dónde:** `src/content/maquinas/catalogo.ts:163`, `tNozMax: 290`.
- **Cooked:** `wiki/cooked/rasgos-visuales-mk4s.md:25–42`, A-001.
- **Raw leído:** `wiki/raw/rasgos-visuales-mk4s-prusa-oficial-2026-11-24.md:1–18`, ficha Original Prusa MK4S. En «Technical Parameters» → «Max. operating temperature»: «Max nozzle temperature» → «290 °C / 554 °F».
- **Resultado:** 290 °C está respaldado como máximo de boquilla del modelo, no como recomendación de impresión. La captura es del 2026-11-24 y no declara versión de firmware ni fecha de revisión técnica del fabricante; la aprobación no inventa esa vigencia.

### 6 · Sustituciones de fuentes del catálogo

| Ubicación | URL nueva y respaldo local |
|---|---|
| AD5X, línea 92 | `https://www.flashforge.com/products/flashforge-ad5x-3d-printer`, coincide con `wiki/raw/rasgos-visuales-ad5x-flashforge-oficial.md:2–7`; el cuerpo identifica AD5X y «Stable Core-XY Motion System» en líneas 15,28–30 |
| AD5X, línea 93 | `https://wiki.flashforge.com/en/ad5x/manual/intro`, coincide con `wiki/raw/rasgos-visuales-ad5x-flashforge-wiki-oficial.md:2–7`; «CoreXY Structure», tres husillos e IFS en líneas 23–34,61–66 respaldan el título del enlace |
| P1S, línea 147 | `https://us.store.bambulab.com/products/p1s`, coincide con `wiki/raw/rasgos-visuales-p1s-bambulab-store-oficial.md:2–7`; es la tienda oficial y contiene la columna P1S utilizada para las dimensiones |
| CORE One, línea 195 | `https://blog.prusa3d.com/introducing-prusa-core-one-fully-enclosed-corexy-3d-printer-with-active-temperature-control_105477/`, coincide con `wiki/raw/rasgos-visuales-core-one-prusa-blog-oficial.md:2–11`; presentación del 19 de noviembre de 2024 |

Los cooked correspondientes identifican estas fuentes en sus cabeceras. `wiki/cooked/rasgos-visuales-core-one.md:16–18` limita el artículo a la CORE One original. El título nuevo del catálogo dice expresamente «presentación de la CORE One original (2024)»: no se presenta como ficha comercial actual ni se sustituye el modelo por CORE One+.

El raw CORE One atribuye las dimensiones `415×444×555 mm` a un comentarista (líneas 81–82); no se han importado al catálogo: `dims` sigue en `null`, con origen `P`. AD5X conserva `familia: 'corexy-cerrada'` como familia gráfica interna, `cerrada: null` y ambos orígenes `P`, sin convertir el accesorio de cerramiento en una afirmación de abierta o cerrada.

### 7 · Fechas y autoría

`despegue-a-mitad.ts:17` y `material.ts:12` pasan a `2026-11-24`, fecha del brief, acompañadas de cambios efectivos en citas y remisión editorial. No son actualizaciones de fecha sin contenido. Ambas mantienen `autor: AUTOR`, importado de `src/content/guias/autor.ts`; ese módulo declara la publicación `wiiki-3d`, sin introducir una identidad inventada.

## Fallos

Ninguno en los cambios examinados.

## Límites que no deben perderse al integrar

- Cambiar una URL no acredita automáticamente todos los campos previos con origen `F`. En particular, el blog histórico de CORE One no se usa aquí para certificar velocidades, límites térmicos, extrusor o nivelación ya presentes y sin cambios en el diff.
- Las dos citas corregidas son literales; esto no equivale a una revisión integral de las tarjetas, de las demás citas ni de las reglas anteriores.
- Se verificó respaldo local, no disponibilidad HTTP actual de los enlaces. No se usó internet para este dictamen.
- La única escritura de esta revisión es este informe nuevo. No se modificaron guías, catálogo, cooked, raw ni registro.
