# Mapa de anuncios y despliegue de la monetización

> Este build mantiene retirada la etiqueta externa de AdSense y no añade
> bloques de anuncios ni activa publicidad. Se puede verificar el sitio por
> meta y solicitar su revisión con la etiqueta retirada (§6). Las comprobaciones
> de consentimiento y exclusiones se reservan para una eventual reintroducción
> de la etiqueta y activación de publicidad (§§1, 2, 5 y 7).

## Estado del repositorio y de la evidencia de cuenta

- Etiqueta externa `adsbygoogle.js`: **RETIRADA** temporalmente de `index.html`
  y del HTML exportado.
- Este build no añade bloques de anuncios ni activa publicidad; la visualización
  efectiva y la configuración de Auto ads siguen **PENDIENTES** de verificación
  humana y de cuenta.
- **CMP: PENDIENTE; NO ACREDITADA.** Las exclusiones de Auto ads también están
  **PENDIENTES** de verificación humana en la cuenta y en cada región; su
  presencia en el repositorio no las demuestra.
- `public/ads.txt` (ruta `/ads.txt` en el build): `google.com, pub-1976099124866284, DIRECT, f08c47fec0942fa0`.
- Meta `google-adsense-account` en el `<head>` de `index.html`: `ca-pub-1976099124866284`.
- El estado actual de la ficha del sitio en AdSense está **SIN COMPROBAR**. La
  verificación de dominio de Search Console es independiente.

## 1 · Consentimiento antes de reintroducir la etiqueta o activar anuncios

1. Para una eventual reintroducción, configurar el **mensaje de la normativa
   europea** en AdSense → **Privacidad y mensajes** (la CMP certificada de
   Google), o integrar una CMP certificada de la
   [lista oficial](https://support.google.com/adsense/answer/13554116) con la
   versión TCF que Google exija para esta integración; verificarla en la consola
   antes de darla por configurada.
2. Conservar **Consent Mode v2** antes de cualquier etiqueta de Google:
   los cuatro parámetros quedan en `denied` por defecto en EEE, Reino Unido y
   Suiza; fuera, `analytics_storage` queda en `granted` y los tres parámetros
   publicitarios siguen en `denied`.
3. Comprobar el aviso y el efecto de aceptar, rechazar y retirar según la matriz
   regional de [medición](medicion-setup.md). Si la prueba necesita la etiqueta
   externa, cargarla sólo en preproducción o en un entorno controlado sin
   tráfico público ni entrega de anuncios.

> La CMP sigue **PENDIENTE; NO ACREDITADA**. La prueba controlada no cambia el
> estado del sitio público.

## 2 · La etiqueta externa — retirada temporalmente

La etiqueta externa de AdSense no está declarada en el `<head>` de `index.html`
ni en las páginas exportadas. Para una eventual reintroducción pública, se
requieren evidencia de la CMP (§1) y las reglas de exclusión de Auto ads
comprobadas en la cuenta (§5).

Evidencia **histórica**, observada el **2026-11-28** en la portada pública antes
de retirarla: el script de AdSense, el script gestionado y una petición de anuncio
respondieron 200. No apareció un anuncio ni un aviso de consentimiento visibles.
Eso acredita entrega de red en esa prueba, no el estado actual del build, la CMP,
la configuración de Auto ads, la cuenta ni la exportación estática.

Si se prepara una reintroducción, completar estas comprobaciones en un entorno
controlado después de verificar la CMP y las reglas, y antes de publicar el cambio:

- [ ] **App:** abrir la portada y una guía, comprobar en Red que la etiqueta se
  solicita una sola vez y que los valores iniciales de consentimiento se
  declaran antes de la etiqueta.
- [ ] **Exportación estática:** generar el build y comprobar que la etiqueta está
  presente en el HTML exportado de la portada y de una guía, no sólo en el código
  fuente de la app.
- [ ] Guardar las URLs y capturas de ambas comprobaciones. Si falta en alguno de
  los dos entornos, dejarlo como fallo pendiente; no marcar la entrega como verificada.

> La presencia en `index.html` sería evidencia de código, no prueba de que la
> etiqueta llegue al HTML estático exportado.

## 3 · Emplazamientos previstos para una eventual activación

| Pantalla | Cantidad | Dónde |
|---|---|---|
| Guías | 1–2 | Tras la **etapa 1** (diferencial) y **después de la etapa 4** (acciones). Es donde el lector ya obtuvo valor. |
| `/` y `/taller/` | 1 | Tras el bloque de contenido estático; **nunca** sobre la zona de subida ni el formulario. |

## 4 · Dónde NUNCA

| Pantalla / práctica | Motivo |
|---|---|
| `/historial`, `/proyectos` | Datos privados del visitante; no es contenido del editor. |
| `/404` y cualquier pantalla sin contenido | Política de *dead end* / *screens without publisher-content*. |
| Anuncios que solapen el menú, botones o el contenido | *Better Ads Standards* + política de anuncios que interfieren. |
| Pop-ups, intersticiales, *sticky* / *anchor* en móvil | Interrumpen la lectura o reducen el espacio útil de navegación. |

## 5 · Checklist de exclusiones de Auto ads

**noindex no excluye anuncios.** `/historial` y `/proyectos` pueden seguir sin
indexarse y aun así recibir Auto ads. La configuración de exclusiones pertenece
a la cuenta de AdSense y sigue **PENDIENTE** de verificación humana. Antes de
reintroducir la etiqueta en el sitio público, comprobar y guardar una captura
de cada regla en la cuenta, sin activar Auto ads en producción. Antes de una
eventual activación, validar en una prueba controlada que las exclusiones
funcionan. La mera ausencia de anuncios con Auto ads desactivado no demuestra que
las reglas funcionen.

- [ ] `/historial`: excluir la URL y sus variantes con parámetros; contiene datos
  privados del visitante.
- [ ] `/proyectos`: excluir la URL y sus variantes con parámetros; contiene datos
  privados del visitante.
- [ ] `/404`: excluir la página de error y sus variantes; no ofrece contenido del
  editor.
- [ ] **errores:** excluir respuestas de error HTTP y pantallas de error de la app
  cuando no tengan contenido del editor.
- [ ] **estados vacíos:** excluir pantallas sin proyectos, resultados o contenido
  del editor, no sólo la ruta principal que las contiene.
- [ ] Repetir la comprobación después de cualquier cambio de rutas o de reglas y
  conservar la evidencia con fecha.

Esta lista es una puerta de verificación, no una afirmación de cumplimiento.

## 6 · Verificar el sitio y solicitar revisión sin etiqueta externa

La [ayuda oficial de AdSense](https://support.google.com/adsense/answer/7584263?hl=es)
permite verificar por meta en el `<head>`, `ads.txt` o fragmento de AdSense.
Para este sitio se usa la meta. La elección de CMP que ofrece ese flujo es
opcional y se presenta después de **Solicitar revisión**. La CMP, Auto ads y
la etiqueta externa no son requisitos para enviar esa solicitud.

1. En **AdSense → Sitios**, abrir la ficha existente de `wiiki-3d.com` y
   consultar su estado. Si está en revisión, no duplicar la solicitud.
2. Si se rechazó, leer el motivo en la misma ficha y corregir lo indicado
   antes de volver a solicitar revisión. No borrar ni volver a añadir el sitio.
3. Si no hay una revisión activa y el sitio está listo para solicitarla,
   comprobar que la meta del `<head>` público coincide con la de la ficha.
   Si la verificación está pendiente, elegir **Etiqueta meta**, marcar la
   casilla de confirmación y pulsar **Verificar**. A continuación, pulsar
   **Solicitar revisión** en la misma ficha si ofrece esa acción.

## 7 · Comprobaciones para una eventual activación

- Conservar la evidencia de consentimiento regional (§1), entrega de la
  etiqueta en app y exportación (§2) y funcionamiento de las exclusiones (§5).
- Comprobar visualmente que los emplazamientos previstos (§3) respetan las
  exclusiones del mapa (§4) y no interfieren con navegación, controles ni
  contenido.
- Antes de publicar cualquier cambio de monetización, comprobar que la política
  de privacidad refleja su comportamiento.

## 8 · Regresiones automáticas de despliegue

El workflow de despliegue ejecuta estas puertas después del build y antes de
publicar:

- `npm run verify:revision`: mantiene la etiqueta externa retirada, sin unidades
  ni iframes, y evita que la documentación reactive cuotas o la etiqueta.
- `npm run verify:rediseno-layout`: conserva la acción temprana, una lectura,
  los cortes responsivos y el HTML exportado sin JavaScript.
- `node scripts/verify/eventos-analitica.mjs`: intercepta `gtag` y comprueba el
  transporte local, los eventos mínimos y la ausencia de datos sensibles.
- `node scripts/verify/rendimiento-inicial.mjs`: compara el bundle inicial y los
  chunks de guía con la baseline versionada.

Estas regresiones no acreditan CMP, Auto ads, estado de cuenta, Enhanced
Measurement en producción ni Core Web Vitals. Esas puertas siguen requiriendo la
evidencia humana de los runbooks.
