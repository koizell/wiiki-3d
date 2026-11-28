---
titulo: Rasgos visuales — Original Prusa MK4S
tema: rasgos-visuales-mk4s
brief: docs/crecimiento/2026-11-24-brief-correcciones-adsense.md
fuentes:
  - wiki/raw/rasgos-visuales-mk4s-prusa-oficial.md
  - wiki/raw/rasgos-visuales-mk4s-prusa-oficial-2026-11-24.md
cocinado: 2026-11-24
revision: 2
estado: parcial
---

# Rasgos visuales: MK4S

> **Reprocesado.** La review de terceros que respaldaba parte del material anterior se
> ha borrado del repo; sus afirmaciones se han retirado (ver `## Descartado`). Queda la
> ficha oficial de Prusa, que es fuente primaria y suficiente para la estructura.

## Afirmaciones

Incorporación limitada del 2026-11-24: los dos datos siguientes se cotejan
contra la nueva captura. Se conserva la evidencia anterior y lo que sigue
sin verificar; la incorporación no constituye la revisión final del revisor.

### A-001 · Temperatura máxima de boquilla de la MK4S

- **Dice:** etiqueta «Max nozzle temperature»; celda «290 °C / 554 °F».
  [Temperatura máxima de boquilla: 290 °C / 554 °F.]
- **Fuente:** `wiki/raw/rasgos-visuales-mk4s-prusa-oficial-2026-11-24.md`
- **URL:** https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer-6/
- **Localización:** sección «Technical Parameters», tabla HTML, bloque
  «Max. operating temperature», fila «Max nozzle temperature»; línea 18
  del raw. Las citas transcriben por separado la etiqueta y su celda de valor.
- **Tipo:** hecho de fabricante.
- **Alcance:** máximo de boquilla declarado para Original Prusa MK4S;
  no es temperatura recomendada por material ni temperatura de cama o cámara.
  La ficha no indica versión de firmware.
- **Vigencia:** sin fecha visible de publicación o actualización y sin
  versión de firmware declarada. Captura del 2026-11-24; la fecha de captura
  no es una fecha de revisión técnica del fabricante.
- **Confianza:** alta para la extracción: etiqueta, valor y unidades constan
  en la tabla de la ficha oficial.

### A-002 · Dimensiones de la MK4S sin bobina, en orden X×Y×Z

- **Dice:** etiqueta «Printer dimensions (without spool)»; celda
  «7 kg, 500×550×400 mm; 19.6×21.6×15.7 in (X×Y×Z)».
  [Dimensiones de la impresora sin bobina: 7 kg, 500×550×400 mm;
  19.6×21.6×15.7 pulgadas (X×Y×Z).]
- **Fuente:** `wiki/raw/rasgos-visuales-mk4s-prusa-oficial-2026-11-24.md`
- **URL:** https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer-6/
- **Localización:** sección «Technical Parameters», tabla HTML, bloque
  «Measurements», fila «Printer dimensions (without spool)»; línea 18
  del raw. Las citas transcriben por separado la etiqueta y su celda de valor.
- **Tipo:** hecho de fabricante.
- **Alcance:** dimensiones de Original Prusa MK4S **sin bobina**:
  **500×550×400 mm**, en orden **X×Y×Z**. La celda incluye también la masa;
  las dimensiones no son el volumen de impresión ni el espacio requerido con
  bobina o accesorios. Confirma el dato ya conservado en `## Estructura`;
  es otra captura de la misma ficha, no una corroboración independiente.
- **Vigencia:** sin fecha visible de publicación o actualización y sin
  versión de firmware declarada. Captura del 2026-11-24; la fecha de captura
  no es una fecha de revisión técnica del fabricante.
- **Confianza:** alta para la extracción: la fila conserva explícitamente
  la condición «without spool», las unidades y el orden de los ejes.

## Estructura
- **Diseño abierto**: «The open "bed-slinger" design is the result of a 10-year evolution», con el acceso más fácil a todas las piezas sin desmontaje largo — `rasgos-visuales-mk4s-prusa-oficial.md`
- **Sin piezas soldadas ni pegadas**: todo se puede desmontar con un juego de llaves Allen — `rasgos-visuales-mk4s-prusa-oficial.md`
- **Estructura de extrusiones y marco de aluminio** (fila «Frame» de la tabla comparativa oficial) — `rasgos-visuales-mk4s-prusa-oficial.md`
- Cinemática **cartesiana** (fila «Kinematics» de la misma tabla) — `rasgos-visuales-mk4s-prusa-oficial.md`
- Volumen de impresión **250 × 210 × 220 mm** — `rasgos-visuales-mk4s-prusa-oficial.md`
- Dimensiones **500 × 550 × 400 mm (X×Y×Z) y 7 kg, «without spool»**: las dimensiones oficiales se dan sin la bobina — `rasgos-visuales-mk4s-prusa-oficial.md`
- **Sin cámara de impresión**: la fila «Chamber» dice «No (optional Enclosure as a separate add-on)» — `rasgos-visuales-mk4s-prusa-oficial.md`
- La temperatura máxima de cámara es de **45 °C, y sólo dentro del Enclosure** — `rasgos-visuales-mk4s-prusa-oficial.md`

## Pantalla
- **Pantalla LCD gráfica a color de 3,5″ (65 000 colores) con control táctil** — `rasgos-visuales-mk4s-prusa-oficial.md`
- La única iluminación propia de la máquina es la **barra de estado RGB de la pantalla** (fila «Built-in Lighting»): no hay luz de cámara ni de cama — `rasgos-visuales-mk4s-prusa-oficial.md`
- Posición y orientación de la pantalla: sin verificar.

## Filamento y bobina
- Las dimensiones oficiales se dan **sin bobina**, lo que la ficha afirma de forma explícita — `rasgos-visuales-mk4s-prusa-oficial.md`
- Filamentos que maneja: **PLA, PETG, ASA, filamentos con carga de carbono y TPU flexible** — `rasgos-visuales-mk4s-prusa-oficial.md`
- Sensores avanzados: sensor de filamento y **monitorización de RPM de los motores de los ventiladores** — `rasgos-visuales-mk4s-prusa-oficial.md`
- Dónde se engancha exactamente la bobina (lateral, trasera o soporte del marco): sin verificar.
- Conectividad: **receptor NFC**, módulo Wi-Fi ESP opcional incluido con la impresora; medio de impresión: unidad USB — `rasgos-visuales-mk4s-prusa-oficial.md`

## Extrusor
- **Nextruder de accionamiento directo**, compatible con E3D V6 mediante adaptador — `rasgos-visuales-mk4s-prusa-oficial.md`
- Sistema de transmisión por **engranajes planetarios con relación 10:1** — `rasgos-visuales-mk4s-prusa-oficial.md`
- Boquilla **high-flow Prusa Nozzle brass CHT de 0,4 mm** — `rasgos-visuales-mk4s-prusa-oficial.md`
- Ventilador de refrigeración de **turbina de alto rendimiento con sistema de 360°** — `rasgos-visuales-mk4s-prusa-oficial.md`
- Forma de la carcasa del Nextruder y por dónde orienta el aire el ventilador de 360°: sin verificar.

## Ventilación y detalles
- **Sin cámara integrada**: la cámara es un extra opcional y una solución independiente, no va dentro — `rasgos-visuales-mk4s-prusa-oficial.md`
- **El cerramiento (Enclosure) es un accesorio aparte**, no parte de la máquina — `rasgos-visuales-mk4s-prusa-oficial.md`
- La fila «Advanced sensors» de la MK4S **no incluye sensor de puerta**, que sí aparece en la columna de la CORE One — `rasgos-visuales-mk4s-prusa-oficial.md`
- Para sacar todo el partido a los materiales, la propia ficha recomienda **alojar la MK4S en un Enclosure** — `rasgos-visuales-mk4s-prusa-oficial.md`

## Descartado
- «Flujo volumétrico de 24 mm³ con Prusament PLA, un 50 % más que los 16 mm³ del MK4» — salía de una review de terceros **borrada del repo**. Era además un dato de rendimiento, no un rasgo visible.
- «A new 360 fan freezes the filament into a more precise shape» — misma review borrada. El ventilador de 360° sigue afirmado por la ficha oficial.
- «Placa flexible de acero PEI» — misma review borrada; la ficha oficial viva no la menciona, así que pasa a `Sin verificar`.

## Sin verificar
- **Posición de la pantalla**: la ficha da tamaño y tipo, no dónde está montada.
- **Punto exacto de montaje de la bobina**: la ficha sólo permite saber que va aparte, no si es lateral, trasera o superior.
- **Forma del cabezal del Nextruder** y la orientación del ventilador de 360°.
- **Si hay paneles o cubiertas visibles** sobre las extrusiones de aluminio.
- **Situación y forma de la barra de estado RGB** de la pantalla.
- **Color de la máquina**: ninguna fuente lo menciona.
- **Tipo de placa de impresión** (la ficha viva no la describe; la anterior la daba por lámina flexible de acero PEI y se ha retirado).

## Contradicciones
Ninguna. Queda una sola fuente viva (la ficha oficial, ahora en dos capturas). La nueva captura confirma las dimensiones anteriores y aporta el máximo de boquilla, sin discrepancia identificada en estos dos datos. La tabla comparativa que publica en su propia página nombra la columna central «Prusa CORE One» aunque el encabezado actual del sitio hable de CORE One+ (Gen 2); eso afecta al nombre del modelo, no a ningún rasgo de la MK4S.
