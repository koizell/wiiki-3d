# Análisis de temperaturas: por qué los datos de Bambu Lab y Prusa difieren para el PETG

**Meta description:** Compara las temperaturas de boquilla y cama recomendadas por Bambu Lab y Prusa para PETG, y entiende por qué difieren y cómo elegir la correcta para tu impresora.

## Introducción

Si buscas en internet la temperatura ideal para imprimir PETG, encontrarás valores que van de 220 °C a 260 °C para la boquilla y de 70 °C a 90 °C para la cama. Esa variación no es un error: refleja que los fabricantes miden con métodos distintos, usan filamentos propios con formulaciones diferentes, y calibran para máquinas específicas. En este artículo comparamos los datos oficiales de Bambu Lab y Prusa para PETG, explicamos por qué difieren, y cómo usar esa información para elegir la temperatura correcta en tu impresora.

## Lo que dice Bambu Lab

Bambu Lab publica una tabla de parámetros por material en su wiki. Para PETG (su filamento propio, Bambu PETG Basic), recomienda:

- **Temperatura de boquilla:** 230-260 °C
- **Temperatura de cama:** 70-80 °C
- **Velocidad de impresión:** hasta 200 mm/s (en sus máquinas, con el sistema de refrigeración de la X1/P1)
- **Ventilador de capa:** 30-60 % (no 100 %, para evitar delaminación)

Estos valores están calibrados para las máquinas de Bambu (X1, P1, A1) con su sistema de gestión térmica. La X1 tiene una cámara cerrada que mantiene la temperatura ambiente elevada, lo que permite imprimir PETG a temperaturas de boquilla más altas sin problemas de warping.

## Lo que dice Prusa

Prusa Research publica su guía de materiales en su base de conocimiento. Para PETG (Prusament PETG), recomienda:

- **Temperatura de boquilla:** 230-250 °C
- **Temperatura de cama:** 80-90 °C
- **Velocidad de impresión:** 40-60 mm/s (para la MK4/MK3S+)
- **Ventilador de capa:** 30-50 %

Prusa calibra para máquinas abiertas (MK3S+, MK4) sin cámara cerrada. La temperatura de cama más alta (80-90 °C vs 70-80 °C de Bambu) compensa la pérdida de calor en un entorno abierto.

## Por qué difieren: tres razones

### 1. La máquina, no sólo el material

Un mismo filamento se comporta distinto en una máquina cerrada y en una abierta. En una cámara cerrada (Bambu X1), el ambiente se mantiene a 35-45 °C, lo que reduce el warping y permite temperaturas de boquilla más altas sin que el material se degrade. En una máquina abierta (Prusa MK4), la temperatura ambiente es la del taller, y la cama necesita más calor para compensar.

### 2. La formulación del filamento

Bambu PETG y Prusament PETG no son el mismo producto. Cada fabricante ajusta su formulación (aditivos, carga de glicol, colorantes) para optimizar el rendimiento en sus propias máquinas. Un colorante negro puede requerir una temperatura distinta que un transparente, incluso dentro de la misma marca.

### 3. El método de medición

Bambu mide la temperatura con un termistor en la boquilla, y calibra para que el valor mostrado sea el real en la punta. Prusa usa un método similar pero con tolerancias distintas. La diferencia de 10-20 °C entre dos termistores es normal y no indica un error.

## Cómo elegir la temperatura correcta para tu impresora

No copies ciegamente la tabla de otro fabricante. Sigue este proceso:

1. **Empieza por la recomendación del fabricante de tu filamento.** Si usas Bambu PETG en una Bambu, usa la tabla de Bambu. Si usas Prusament en una Prusa, usa la de Prusa.
2. **Si mezclas (PETG de otra marca en tu máquina), empieza por el punto medio.** Para PETG genérico, 235 °C de boquilla y 80 °C de cama es un buen punto de partida.
3. **Haz una torre de temperatura.** Imprime una torre de temperatura (temperature tower) con tu filamento y tu máquina. Es el único método que te da la temperatura óptima para tu combinación específica. La guía de torre de temperatura de wiiki-3d te explica cómo interpretarla.
4. **Ajusta la cama según el resultado.** Si la primera capa no se adhiere, sube la cama 5 °C. Si el material se deforma (elephant foot), bájala 5 °C.

## La trampa de copiar temperaturas entre fabricantes

El error más común es tomar la tabla de Bambu (70-80 °C de cama) e aplicarla a una Prusa abierta. El resultado: la primera capa no se adhiere porque la cama está 10 °C por debajo de lo necesario. Lo mismo ocurre en sentido inverso: poner 90 °C de cama en una Bambu X1 puede causar que el material se deforme por exceso de calor en una cámara ya caliente.

La regla es: **la temperatura de cama depende tanto del material como de la máquina.** No hay una respuesta única.

## Conclusión

Las diferencias entre Bambu Lab y Prusa para PETG no son un error ni una contradicción: son el resultado de calibrar para máquinas distintas con filamentos distintos. La tabla de cada fabricante es correcta para su ecosistema, pero no necesariamente para el tuyo.

La mejor forma de encontrar tu temperatura óptima es imprimir una torre de temperatura con tu filamento y tu máquina. Y si quieres verificar qué temperaturas tiene configurado tu G-code antes de imprimir, el **analizador de wiiki-3d** extrae automáticamente la temperatura de boquilla y de cama del archivo y te las muestra en el panel. Sube tu G-code y comprueba en segundos si coinciden con lo que esperabas.

## Fuentes

- Bambu Lab filament guide: https://wiki.bambulab.com/en/filament-acc
- Prusa material guide: https://help.prusa3d.com/category/materials_220
- Bambu Studio temperature settings: https://wiki.bambulab.com/en/software/bambu-studio
- PrusaSlicer temperature settings: https://help.prusa3d.com/
