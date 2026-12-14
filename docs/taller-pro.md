# Taller Pro: coste y ganancia de impresión 3D

## Qué es

La calculadora profesional de coste de una pieza impresa: filamento, electricidad,
amortización de máquina, mantenimiento, packaging, envío, fee de marketplace y diseño;
más la ganancia real si hay precio de venta, o el precio sugerido si hay margen objetivo.
Multi-moneda (40 monedas con formato nativo), con tasas que primero son una tabla local y
se sustituyen por las del BCE si el Worker está configurado.

## Decisiones

**Los gramos no se teclean si hay G-code.** Salen del archivo. Si el slicer no los
escribió, se dice y no se calcula nada: un coste sobre un número inventado pesaría igual
que uno medido. La excepción es el modo manual por URL (`/taller?filamentoG=…&tiempoSeg=…`),
que existe para reabrir un cálculo guardado sin su archivo; allí los números son los que
se guardaron, no unos tecleados ahora.

**El catálogo es del motor, no de la vista.** `src/lib/coste-pro/catalogos.ts` tiene las
impresoras con su consumo real y los filamentos con precio base EUR/kg, densidad,
temperaturas y secado. La vista no inventa cifras: elige del catálogo.

**Todo coste es una línea con su fórmula.** `ResultadoCalculo.conceptos` lleva cada
concepto con importe y detalle, y `lineaVerificacion` deja la cuenta del filamento a la
vista (`0.93g ÷ 1000 × 19.99 €/kg = 0,02 €`). Un resultado que no se puede comprobar a
mano no es un resultado.

**El fee de marketplace es un coste más.** Se aplica sobre el precio de venta y entra en
el coste total; la ganancia se calcula restando ese total, no el subtotal de producción.
Restarlo dos veces daría una ganancia más pesimista que la real.

**La moneda formatea, no convierte dos veces.** El motor calcula en EUR y convierte al
final con una única tasa, que se publica en el resultado (`meta.tasaCambio`). Guardar el
resultado ya convertido congelaría la tasa del día del cálculo, y por eso el historial
guarda los datos de entrada, no sólo el número final.

**Guardar es local y es opcional.** Los cálculos viven en `localStorage`
(`wiiki3d_taller_calculos`), validados al leer: una entrada corrupta se descarta y no
tumba la página. No hay cuentas ni servidor. Borrar los datos del sitio se lleva todo el
historial, y la política de privacidad lo dice.

## Arquitectura

```
src/lib/coste-pro/
├── tipos.ts           Contratos: Moneda, ConfigImpresora, PerfilFilamento, InputsCalculo, ResultadoCalculo, SavedCalculation
├── catalogos.ts       Impresoras, filamentos, tasas base, precios de electricidad por país
├── motor.ts           calcularCosteCompleto(): función pura, sin React
├── format.ts          Formateo de moneda con locale nativo, CSV del desglose, descarga
└── almacenamiento.ts  localStorage: lectura validada, versionado, restauración, CSV del historial
```

La vista (`src/routes/TallerProRoute.tsx`, `src/routes/CompararRoute.tsx`,
`src/routes/TallerHistorialRoute.tsx`) sólo compone: estado del formulario, URL y
componentes de `src/components/taller/`. El motor es puro y se puede probar sin DOM.

## Estados de `/taller`

| # | Estado | Qué se ve |
|---|--------|-----------|
| 1 | Sin archivo ni datos | «Sube un G-code para calcular el coste y ganancia real de tu pieza.» |
| 2 | Archivo que no es G-code | «El visor 3D no lleva datos de impresión.» |
| 3 | G-code sin gramos | «Tu slicer no escribió los gramos consumidos.» Y ningún resultado |
| 4 | Con gramos y sin precio | Panel de configuración y resultado con coste total, sin ganancia |
| 5 | Con precio o margen | Ganancia con margen % y ROI, o precio sugerido |
| 6 | Modo manual por URL | Como el 4, con «Datos manuales» en la cabecera |

## Comparar y historial

`/taller/comparar` pone lado a lado hacerlo tú, comprarlo hecho y encargarlo a un
servicio, con coste, tiempo y ventajas de cada opción, y exporta la tabla a CSV.

`/taller/historial` lista los cálculos guardados: búsqueda por nombre, etiqueta o nota,
orden por fecha, nombre o margen, filtro por etiqueta, recarga en el Taller (restaura
configuración, gramos y tiempo por URL), duplicado, borrado, exportación a CSV y
restauración de versiones anteriores como versión nueva (nunca destructiva).

## Exportar PDF

«Exportar PDF» abre el diálogo de impresión del navegador: el PDF lo genera él, sin
librería añadida. En papel se imprime sólo el informe (resultado y desglose), en negro
sobre blanco, con su cabecera y sin botones ni formulario; el resto de la página se
oculta con reglas `@media print` de `App.css`.

## Lo que no hace

- No lamina ni genera G-code.
- No mide consumo eléctrico: usa vatios medios del catálogo, no una medición de tu enchufe.
- No promete precios de mercado de filamento: el catálogo es una base de cálculo, editable en la ficha.
- No sincroniza el historial entre dispositivos.

## Verificación

- `scripts/verify/taller.mjs` (`verify:taller`): estados en cuatro anchos, aritmética autoconsistente, coma y punto, precios inválidos, moneda USD, desbordamiento horizontal y navegación.
- `verify:taller:navegacion`: el mismo script a través de un proxy que retiene los scripts externos.
- `verify:seo`: JSON-LD, canónicas y lectura sin JavaScript de las páginas exportadas.
