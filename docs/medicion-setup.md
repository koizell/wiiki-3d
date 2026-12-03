# Puesta en marcha de la medición

> Runbook de los pasos que **sólo puede hacer una persona con las cuentas**.
> GA4 y Consent Mode v2 están declarados en `index.html`; la etiqueta externa de
> AdSense permanece retirada temporalmente. El sitemap se genera solo en cada
> build. Esto es evidencia de código, no de comportamiento regional o de cuenta.
> Última revisión: **2026-11-29**.

## Lo que ya está hecho

| Pieza | Estado |
|---|---|
| Consent Mode v2: los cuatro parámetros | En `index.html`, declarados antes de cualquier etiqueta de Google: `denied` por defecto en EEE, Reino Unido y Suiza; fuera, `analytics_storage` pasa a `granted` y la publicidad sigue `denied`. Efecto real: **PENDIENTE** de captura humana |
| Etiqueta externa de AdSense (`adsbygoogle.js`) | **RETIRADA** temporalmente de `index.html` y del HTML exportado. La prueba pública del 2026-11-28 observó la descarga del script y una petición publicitaria con respuesta 200 **antes de retirarla**: es evidencia histórica de red, no del build actual, de la CMP, de la cuenta ni de un anuncio visible. Este build no añade bloques ni activa publicidad; la visualización efectiva y Auto ads siguen **PENDIENTES** de verificación humana y de cuenta |
| Etiqueta de GA4 (`G-6W0LKP3ETS`) | En `index.html`; el código concede analítica fuera de EEE, Reino Unido y Suiza. Transporte local de los page views manuales verificado; unicidad en producción y Enhanced Measurement: **PENDIENTES** de evidencia humana |
| `dist/sitemap.xml` con URLs canónicas y `lastmod` | Lo genera `scripts/export-static.mjs` en cada build |
| `dist/robots.txt` con la línea `Sitemap:` | Ya presente |
| Identidad de AdSense | Meta `google-adsense-account` en el `<head>` de `index.html` y el mismo ID de editor en `public/ads.txt`. Estado de la ficha en AdSense: **SIN COMPROBAR** |
| Search Console | Propiedad de dominio verificada **por CNAME**; sitemap enviado |

## Paso 1 · GA4 ✅

Hecho. Resumen por si hay que rehacerlo: cuenta y propiedad creadas (categoría
«Ordenadores y electrónica», zona horaria Madrid), flujo web `wiiki-3d.com`, y el ID
vive en `index.html` (`const GA_ID = 'G-6W0LKP3ETS'`). Comprobación: *Informes →
Tiempo real*.

## Page views y Enhanced Measurement

- **Verificado localmente:** `node scripts/verify/eventos-analitica.mjs` instrumenta
  `window.gtag` y comprueba el transporte manual: una `page_view` por ruta pública,
  cero en privadas y `page_location` canónico (`origin + pathname`, sin query ni
  hash). Esta prueba no carga la cuenta real de GA4 ni demuestra su configuración.
- **Límite conocido:** `send_page_view: false` desactiva el page view inicial
  automático, pero no los `page_view` que Enhanced Measurement genera por cambios
  de historial. La transición SPA y el `replaceState` del buscador podrían duplicar
  medición o enviar consultas si esa opción está activa en la cuenta.
- **PENDIENTE de evidencia humana:** en GA4 → Administrar → Flujos de datos → flujo
  web → Medición mejorada, capturar el estado de «Cambios de página según los
  eventos del historial del navegador». Con autorización del propietario,
  desactivarlo si se mantiene la estrategia manual. Después, verificar en DebugView
  y en la pestaña Red una transición SPA y una búsqueda `/wiki/?q=…`: sólo un
  `page_view` manual por ruta y ningún `page_location` con query. No declarar la
  garantía de producción hasta conservar esa evidencia.

### Regresiones que ejecuta el despliegue

| Comando | Qué comprueba | Límite de evidencia |
|---|---|---|
| `node scripts/verify/eventos-analitica.mjs` | Page views manuales, eventos mínimos y parámetros sin datos sensibles con `gtag` interceptado y red externa abortada. | No carga GA4 real ni demuestra Enhanced Measurement o unicidad en producción. |
| `node scripts/verify/rendimiento-inicial.mjs` | Bytes y gzip del bundle inicial y de los chunks de guía contra la baseline versionada. | Una delta de bundle no es una medición de Core Web Vitals; la evidencia de campo sigue **PENDIENTE**. |
| `npm run verify:rediseno-layout` | Portada y guía en los viewports y cortes del rediseño, incluido el HTML sin JavaScript. | No verifica consentimiento, cuenta ni entrega de anuncios. |

## Paso 2 · Search Console ✅

Hecho, con una particularidad que conviene no tocar:

1. Propiedad de tipo **Dominio** (`wiiki-3d.com`, sin `https://`).
2. La verificación de este dominio se apoya en un **CNAME que gestiona Search
   Console** (`4hs3jubjc3fb` → `gv-ve3w2ce72ka2ka.dv.googlehosted.com`), no en un
   TXT. **No borrarlo nunca**: GSC recomprueba la propiedad periódicamente.
   Si algún día hay que rehacerlo a mano, el respaldo clásico sigue siendo un TXT
   `google-site-verification=…` en `@`.
3. *Sitemaps*: `sitemap.xml` enviado y en *Correcto*.
4. *Inspección de URLs*: pedir indexación manual de las URLs que importan cada vez
   que se publique algo nuevo.

## Paso 3 · Las primeras cuatro semanas

De la investigación propia (`docs/investigacion-gsc-ga4-2026.md`), el calendario que da Google:

| Semana | Mirar |
|---|---|
| 1 | Indexación (cobertura), sitemap leído |
| 2 | Rendimiento: impresiones, clics, CTR por consulta |
| 3 | Core Web Vitals (LCP sobre todo: aquí el bundle del visor pesa) |
| 4 | Consultas reales, país, enlaces |

## Matriz de evidencia regional

Todas las observaciones están **PENDIENTES** hasta que una persona las capture.
Los valores declarados en `index.html` indican qué comprobar, no qué ha ocurrido ya.
El Study (`docs/crecimiento/2026-11-28-estudio-adsense-craft-anything.md`) no
accedió a cuentas y Clean Room no conservó HTML, peticiones ni scripts; no aporta
evidencia regional de CMP.

| Región | Aviso | Aceptar/rechazar | Retirar | Persistencia | Red/cookies | Consent Mode | Estado de evidencia |
|---|---|---|---|---|---|---|---|
| EEE | PENDIENTE — aparición, texto y ámbito | PENDIENTE — ambos controles y su efecto | PENDIENTE — acceso y resultado | PENDIENTE — recarga y sesión nueva | PENDIENTE — peticiones y cookies antes y después | PENDIENTE — estado inicial, TCString y actualización al elegir | **PENDIENTE** |
| Reino Unido | PENDIENTE — aparición, texto y ámbito | PENDIENTE — ambos controles y su efecto | PENDIENTE — acceso y resultado | PENDIENTE — recarga y sesión nueva | PENDIENTE — peticiones y cookies antes y después | PENDIENTE — estado inicial, TCString y actualización al elegir | **PENDIENTE** |
| Suiza | PENDIENTE — aparición, texto y ámbito | PENDIENTE — ambos controles y su efecto | PENDIENTE — acceso y resultado | PENDIENTE — recarga y sesión nueva | PENDIENTE — peticiones y cookies antes y después | PENDIENTE — estado inicial, TCString y actualización al elegir | **PENDIENTE** |
| Fuera de EEE, Reino Unido y Suiza | PENDIENTE — confirmar ausencia en condiciones normales | PENDIENTE — confirmar si no hay elección; capturarla si aparece | PENDIENTE — identificar la vía, si existe | PENDIENTE — recarga y sesión nueva | PENDIENTE — peticiones y cookies antes y después | PENDIENTE — contrastar `analytics_storage: granted` y publicidad `denied` con `dataLayer` y red | **PENDIENTE** |

Captura mínima por región: fecha, país/región, capturas del aviso y de los
controles, estado de `dataLayer`, TCString cuando exista, y peticiones/cookies
antes y después de aceptar, rechazar y retirar. Si el aviso no existe, capturar
su ausencia y registrar «no aplica» en la columna de aviso. Si no existen
controles de aceptar, rechazar o retirar, registrar «no aplica» en esas casillas
con la evidencia correspondiente. Probar primero en la región natural. Con el
mensaje de Google, si hace falta forzar el aviso, usar en incógnito
`?fc=alwaysshow&fctype=gdpr` en el entorno donde se prueba la CMP. Si la prueba
requiere cargar la etiqueta externa, usar preproducción o un entorno controlado
sin tráfico público ni entrega de anuncios. La URL forzada no sustituye la
comprobación regional natural ni demuestra la configuración de la cuenta.

## Puertas de AdSense

- **Verificación y solicitud de revisión:** consultar la ficha existente en
  **AdSense → Sitios** y seguir el flujo por meta del
  [mapa de anuncios](mapa-anuncios.md) (§6). La solicitud no requiere la CMP,
  Auto ads ni reintroducir la etiqueta externa.
- **Eventual reintroducción pública o activación:** comprobar primero la CMP y
  Consent Mode con la matriz regional, y verificar las reglas de exclusión en
  la cuenta. Comprobar en un entorno controlado la entrega en app y exportación,
  y validar las exclusiones antes de plantear una activación. El
  [mapa de anuncios](mapa-anuncios.md) (§§1, 2, 5 y 7) recoge las comprobaciones
  de emplazamientos, interferencias y privacidad. La etiqueta externa y los
  anuncios siguen desactivados en el build actual.

## La regla que conecta esto con el contenido

**Las guías siguientes salen de las consultas reales, no del plan.** El plan
(`docs/plan-de-contenido.md`) decidió el orden con criterio editorial cuando no
había datos; cuando GSC lleve un mes dando consultas, la pregunta «¿qué guía
escribimos?» se responde con las búsquedas que ya traen impresiones sin
clic. Hasta entonces, producir una guía más del plan sigue siendo la mejor
estimación disponible.

## Lo que falta y no es automático

- **El mensaje europeo de consentimiento (CMP): PENDIENTE; NO ACREDITADO.** Se
  configura a mano en AdSense → «Privacidad y mensajes» (la CMP de Google está en
  la lista de certificadas y su mensaje usa la versión TCF que corresponda a la
  integración; verificarla en la consola). El código declara los cuatro
  parámetros en `denied` para EEE, Reino Unido y Suiza, con
  `wait_for_update: 500`; fuera de esas regiones concede `analytics_storage` y
  mantiene `denied` los tres parámetros de publicidad. Por tanto, fuera no es
  correcto decir que la medición queda limitada. La etiqueta externa permanece
  retirada; la meta, `ads.txt` y estos valores por defecto no demuestran que la
  CMP esté configurada ni que actualice el consentimiento con *advanced mode*:
  ambos comportamientos siguen **PENDIENTES** de captura humana. Completar la
  matriz regional bajo las condiciones de prueba descritas arriba.
- **DMARC** (no es medición, pero vive en el mismo cuaderno): falta el registro
  `_dmarc` con `p=none` en el DNS de Name.com.
- **Recargar la API de Jev** (el clasificador real sigue en modo demo). No
  tiene que ver con la medición, pero el badge DEMO que arreglamos depende de
  ello.
