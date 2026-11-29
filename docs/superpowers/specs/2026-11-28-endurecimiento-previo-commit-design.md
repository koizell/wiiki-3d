# Endurecimiento previo a commit — diseño

## Intención

Cerrar todos los hallazgos aceptados de la revisión final de seguridad y código antes de volver a pedir autorización para commit/push. El resultado debe reducir exposición real, hacer que las comprobaciones fallen cuando el comportamiento incumple y eliminar afirmaciones públicas sin evidencia.

## Alcance autorizado

El usuario eligió **“Corregir todo ahora”**. Esto autoriza cambios locales en código, pruebas, documentación y configuración. No autoriza commit, push, despliegue, cambios de cuenta, solicitud de revisión de AdSense ni inicio/descarga de Laya.

## Decisiones

### 1. GA4 no se carga en rutas privadas

- Crear un cargador GA4 idempotente en `index.html`, detrás de `id="ga4-loader"`.
- Considerar privadas exactamente `/historial` y `/proyectos`, con o sin barra final, query o hash.
- En una carga directa privada no se crea `dataLayer`, no se llama `gtag`, no se inserta el script y no se envía `config`.
- En una ruta pública se carga una sola vez. Al entrar por SPA desde público a privado, todos los enlaces públicos→privado usan `reloadDocument` para sustituir el documento; IndexedDB conserva el historial.
- Una prueba Playwright debe cubrir carga directa, query/hash, barra final, SPA público→privado y privado→público.

### 2. Límites de recursos antes de leer o analizar

Crear `src/lib/limites-archivo.ts` con límites decimales y `ErrorLimiteArchivo`. Los límites son:

- G-code: 250 MB, 5 000 000 líneas, 1 000 000 movimientos, línea de 1 MB.
- 3MF: 300 MB comprimido, 10 000 entradas, 400 MB descomprimido total, 250 MB por entrada.
- STL: 150 MB, 1 000 000 caras, 3 000 000 vértices.
- OBJ: 100 MB, 2 000 000 vértices fuente, 1 000 000 triángulos emitidos, 3 000 000 vértices de salida, 8 000 000 líneas.

Las validaciones ocurren antes de `arrayBuffer`, `FileReader`, `split`, parseo, Worker o publicación de estado parcial. Un error de límite es `status: 'error'`, nunca `unsupported`.

### 3. Minimizar datos de Jev y corregir privacidad

- `buildJevPayload` envía sólo `material`, `bedTemp`, `layerHeight`, `hasOverhangs` y `overhangAngle`.
- No envía nombre de archivo, slicer, tiempo ni filamento. Una regresión lo demuestra.
- La privacidad enumera exactamente esos campos y deja de prometer una conservación no verificada.
- El Worker rechaza cuerpos de más de 32 KiB, el máximo documentado por Jev. La autorización basada sólo en `Origin` queda registrada como riesgo residual, no como resuelta.

### 4. Pruebas y CI

- Añadir `verify:analitica`, `verify:limites` y `verify:comprobaciones` a `package.json` y al workflow antes de subir el artefacto.
- El stepper usa `guia.diferencial.comprobaciones.length`, no un tres fijo.
- La pantalla de subida menciona OBJ.
- E2E falla también con respuestas same-origin HTTP 4xx/5xx, no sólo con `requestfailed`.
- Añadir casos de stepper de 2 y 4 preguntas.

### 5. Documentación y staging

- Marcar la investigación de monetización del 2026-11-28 como histórica/superada; el runbook actual es `docs/mapa-anuncios.md`.
- Cambiar “pagos completos” a PENDIENTE de verificación en cuenta.
- Corregir comentarios obsoletos y la ruta local expuesta en la auditoría del 2026-11-24.
- No stagear los 15 recursos huérfanos enumerados por la revisión; no borrarlos. `result.json` permanece ignorado.

## No objetivos

- Implementar una CMP o cambiar AdSense.
- Arrancar o descargar Laya/Jev.
- Migrar todo el parseo a un Worker.
- Reescribir el diseño visual.
- Ejecutar CI remoto, commit, push o despliegue.

## Aceptación

1. Todas las pruebas nuevas pasan por RED antes de la implementación cuando corresponde.
2. La suite final termina con `FINAL_EXIT=0`.
3. Ninguna ruta privada directa o alcanzada por SPA carga GA4.
4. Ningún archivo por encima de los límites se lee/parsea ni deja estado parcial.
5. El payload de Jev no contiene campos ajenos a la clasificación y la privacidad coincide con él.
6. Los recursos huérfanos no entran en el staging.
7. La revisión final no encuentra hallazgos Critical/Important nuevos.
8. Commit/push siguen pendientes de una autorización explícita posterior.
