# Los 5 errores de G-code que arruinan tus primeras capas (y cómo evitarlos)

**Meta description:** Descubre los cinco errores más comunes en el G-code que causan fallos en la primera capa de impresión 3D, y cómo detectarlos antes de imprimir.

## Introducción

La primera capa es el cimiento de toda impresión 3D. Si falla, el resto no importa: la pieza se despega, se deforma o se convierte en un nido de filamento. Y aunque solemos culpar a la nivelación de la cama o a la temperatura, muchas veces el problema está en el G-code: el slicer ha generado instrucciones que, aunque técnicamente correctas, no son adecuadas para tu máquina o tu material. Estos son los cinco errores de G-code más frecuentes que destruyen la primera capa, y cómo detectarlos antes de pulsar imprimir.

## Error 1: Temperatura de cama incorrecta o ausente

El comando `M190 S60` le dice a la impresora que caliente la cama a 60 °C y espere. Si ese valor es incorrecto —por ejemplo, 50 °C para PETG cuando debería ser 75-85 °C— la primera capa no se adherirá. Pero el error más sutil es la **ausencia** del comando: algunos perfiles de slicer no incluyen `M190` en el start g-code, confiando en que la impresora ya tiene la cama caliente. Si no la tiene, la impresión empieza sobre una cama fría.

**Cómo detectarlo:** busca `M140` o `M190` en las primeras líneas del archivo. Si no aparece, o si el valor es claramente bajo para tu material, corrige el perfil del slicer. El analizador de wiiki-3d te muestra la temperatura de cama detectada en el panel de análisis.

## Error 2: Altura de la primera capa demasiado baja o demasiado alta

La altura de la primera capa (first layer height) determina cuánto material se deposita. Si es demasiado baja —por ejemplo, 0.1 mm cuando la boquilla es de 0.4 mm— la boquilla roza la cama y puede arrastrar el material. Si es demasiado alta —0.35 mm— el material no se aplasta y la adherencia falla.

En el G-code, la altura de la primera capa se ve en los comandos Z: la primera línea con movimiento será algo como `G1 Z0.2`. Ese 0.2 es la altura de la primera capa. Si tu slicer está configurado para 0.2 mm pero el G-code dice 0.3, hay una discrepancia entre el perfil y el resultado.

**Cómo detectarlo:** revisa el primer comando `G1 Z` del archivo. Compáralo con lo que configuraste. Si no coincide, revisa el perfil de altura de capa del slicer.

## Error 3: Velocidad de la primera capa excesiva

La mayoría de los slicers permiten configurar una velocidad específica para la primera capa, normalmente más lenta que el resto. Si esa velocidad es demasiado alta —por ejemplo, 60 mm/s cuando debería ser 20-30 mm/s— el material no tiene tiempo de adherirse a la cama antes de que el cabezal se mueva.

En el G-code, la velocidad aparece como `F` en los comandos G1: `G1 X10 Y10 F1200` significa 1200 mm/min (20 mm/s). Si todos los movimientos de la primera capa tienen valores altos de F, la velocidad no se ha reducido.

**Cómo detectarlo:** busca los primeros comandos G1 del archivo y mira el valor F. Si es mayor de 1800 mm/min (30 mm/s) en la primera capa, considera bajarlo. La diferencia entre una primera capa a 20 mm/s y una a 60 mm/s es visible en la calidad de adherencia.

## Error 4: Retracción activada en la primera capa

La retracción (retract) recoge el filamento antes de un movimiento de viaje (travel) para evitar stringing. Pero en la primera capa, la retracción puede causar dos problemas: si el filamento se retira demasiado, la extrusión inicial puede ser insuficiente (under-extrusion), y si se retira y reinserta bruscamente, puede dejar un hueco o una burbuja en la línea.

Muchos slicers tienen una opción "retract on first layer" que por defecto está activada. Para materiales como PETG o TPU, desactivarla en la primera capa mejora la adherencia.

**Cómo detectarlo:** busca `G10` (retract) o `G1 E-` en las primeras capas. Si aparecen muchos, considera desactivar la retracción en la primera capa en tu slicer. En PrusaSlicer está en "Print Settings > Retraction > Retract on layer change"; en Bambu Studio, en "Filament > Retraction".

## Error 5: Ausencia de skirt o brim

El skirt (falda) es una línea que se imprime alrededor de la pieza antes de empezarla. No forma parte de la pieza, pero sirve para purgar el nozzle (limpiar el material residual) y para verificar que la primera capa se adhiere correctamente antes de comprometer la pieza real.

Si tu G-code no tiene skirt, la primera línea de la pieza puede ser insuficiente o contener material degradado del nozzle. El brim (ala) es similar pero se adhiere a la pieza, mejorando la adherencia en piezas pequeñas.

**Cómo detectarlo:** busca en el G-code movimientos que formen un rectángulo o círculo alrededor de la pieza, antes de que empiece la pieza real. Si no hay, añade un skirt de 2-3 líneas en tu slicer. En Cura está en "Build Plate Adhesion > Skirt"; en PrusaSlicer, en "Print Settings > Skirt and brim".

## Cómo prevenir estos errores de forma sistemática

La mejor defensa es verificar el G-code antes de imprimir. Tres pasos:

1. **Revisa el preámbulo.** Temperatura de boquilla, temperatura de cama, altura de capa, tiempo estimado. Si algo no coincide con lo que configuraste, hay un error en el perfil.
2. **Inspecciona los primeros 50 comandos G1.** Verifica la altura Z, la velocidad F y la presencia de skirt.
3. **Usa una herramienta de análisis.** El analizador de wiiki-3d lee estos campos automáticamente y te los presenta en un panel: material, temperaturas, altura de capa, filamento y tiempo estimado. Sube tu archivo y comprueba en segundos si algo no cuadra.

## Conclusión

Los errores de G-code en la primera capa son silenciosos: el slicer no te avisa porque, desde su punto de vista, todo está correcto. La máquina hace exactamente lo que le dices, y si le dices algo incorrecto, el resultado es un fallo. Leer el archivo antes de imprimir —o dejar que una herramienta lo lea por ti— es la diferencia entre una impresión exitosa y un nido de filamento.

Sube tu G-code al **analizador de wiiki-3d** y comprueba en segundos si la temperatura de cama, la altura de capa y la velocidad de la primera capa coinciden con lo que esperabas. Es gratis y funciona en tu navegador.

## Fuentes

- Marlin G-code reference: https://marlinfw.org/meta/gcode/
- PrusaSlicer documentation: https://help.prusa3d.com/
- Bambu Studio wiki: https://wiki.bambulab.com/en/software/bambu-studio
- Cura documentation: https://support.ultimaker.com/
- OrcaSlicer: https://github.com/SoftFever/OrcaSlicer
