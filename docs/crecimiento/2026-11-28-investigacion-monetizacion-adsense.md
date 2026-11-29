# Investigación de monetización AdSense — wiiki-3d.com

> **Documento histórico · 2026-11-28.** Esta investigación se conserva como
> evidencia de una revisión anterior, pero su dictamen y su siguiente acción
> están superados. Para el estado actual usa el
> [Estudio AdSense](2026-11-28-estudio-adsense-craft-anything.md),
> [medición](../medicion-setup.md) y
> [mapa de anuncios](../mapa-anuncios.md). La etiqueta externa permanece retirada
> temporalmente y la CMP, Auto ads y la revisión de cuenta siguen pendientes de
> verificación humana y de cuenta.

Fecha: 2026-11-28. Objetivo único: qué falta para pasar la aprobación de AdSense.
Método: HTTP público, `sitemap.xml`, análisis del texto visible de las 43 URLs, comprobación
de cabeceras y `robots.txt`/`ads.txt`, y navegación real con Firefox aislado
(perfil temporal, sin datos del propietario). No se solicitó revisión ni se cambió código.

## Dictamen histórico (superado)

La conclusión preliminar de entonces era favorable a solicitar revisión con dos
salvedades: el inventario registraba 43 páginas indexables, ~116.976 palabras, mediana
de 2.627 palabras por página, fuentes localizables y herramientas reales. Las salvedades
eran la evidencia regional de la CMP y la ausencia de métricas de PageSpeed. **Ese
dictamen ya no es una recomendación actual**: contenido y fuentes no acreditan la CMP,
Auto ads ni el estado de la cuenta.

## Evidencia recogida

- `sitemap.xml`: 43 URLs; las 43 devuelven HTTP 200, tienen un único `<h1>`, canonical,
  y ninguna lleva `noindex`.
- Volumen: 116.976 palabras visibles; mediana 2.627. Ninguna guía baja de 1.269 palabras;
  la mayoría está entre 1.500 y 7.000.
- Fuentes: mediana de 23 enlaces a fuentes por página (máximo 61). Las guías declaran
  contradicciones y alcance en vez de rellenar huecos.
- Duplicado: la frase de pie repetida aparece en 39 páginas, pero las ocho frases de
  interfaz reutilizadas suman sólo el 0,8–5,0 % de las palabras en seis guías muestreadas.
  No hay parejas de páginas con Jaccard > 0,25. No es un caso de contenido duplicado.
- Técnico: `robots.txt` permite todo y declara el sitemap; `ads.txt` declara
  `google.com, pub-1976099124866284, DIRECT, f08c47fec0942fa0`; la etiqueta de AdSense
  y el Consent Mode v2 están en `index.html`.
- Navegación real (Firefox aislado): portada y `/wiki/warping-pla/` cargan sin errores de
  consola ni respuestas HTTP ≥ 400; sin desbordamiento horizontal a 500 px de ancho.
- Correcciones del lote aislado ya visibles en público tras el despliegue de
  `68a4ae3` (`Deploy a GitHub Pages` 46175492827, success): `/wiki/material/` enlaza
  `temperatura-hotend` y ya no dice «aún no tiene guía escrita»; `/maquinas/` muestra
  «290 °C»; las guías llevan JSON-LD `WebPage`.

## Riesgos ordenados por prioridad

### 1. Evidencia regional de la CMP (media, sin prueba de fallo)

En AdSense está publicado el mensaje «Reglamentos europeos» para `wiiki-3d.com`
(español + 1 idioma, modificado el 7 de agosto de 2026). Desde una sesión limpia en
Colombia, con `?fc=alwaysshow&fctype=gdpr`, no apareció el aviso ni `googlefc`/`__tcfapi`.
La documentación de Google indica que esos parámetros fuerzan la vista previa, pero el
mensaje debe estar publicado y la etiqueta debe poder servirlo; en un sitio todavía en
revisión eso no está garantizado. **No es prueba de incumplimiento**: es falta de
evidencia desde una región aplicable. Para cerrarlo haría falta un perfil limpio cuya
salida sea EEE/Reino Unido/Suiza, o que tú veas el aviso en tu navegador habitual con
`?fc=alwaysshow&fctype=gdpr`. Si no se muestra ahí, el fallo a corregir sería la
configuración del mensaje en AdSense, no el código del sitio.

### 2. Rendimiento sin medir (media, información ausente)

PageSpeed Insights devolvió HTTP 429 (límite sin clave) para la portada y
`/wiki/warping-pla/`. No hay LCP/CLS/INP verificables. El bundle de la build tiene una
advertencia de tamaño ya conocida. No afirmo que sea lento; afirmo que no lo he podido
comprobar. Si pasas un informe de PageSpeed o ejecutas Lighthouse, se cierra esta línea.

### 3. Páginas cortas de utilidad (baja, no rellenar)

`/contacto/` (126 palabras), `/taller/` (278), `/acerca-de/` (361) y `/metodologia/`
(522) son cortas, pero no están vacías: contienen instrucciones reales, el buzón
`contacto@wiiki-3d.com` y una descripción honesta del método. Cumplen la función que
Google pide de «información de contacto y navegación clara». Ampliarlas con párrafos
sin dato concreto empeoraría el sitio; sólo tiene sentido añadir contenido verificable
(por ejemplo, un ejemplo numérico calculado en el taller o una guía de qué incluir en
un aviso de error). No aplicar `noindex`: son páginas de confianza y navegación.

### 4. Señales de autoría (baja, opcional)

La página de autor explica que hay una persona real y da correo, pero no publica nombre.
Google valora identidad del autor; publicar un nombre o seudónimo estable y enlazarlo
desde las guías reforzaría E-E-A-T. Es una decisión editorial tuya, no un requisito
literal ni un bloqueo.

### 5. Meta descripciones largas (muy baja, cosmético)

28 de 43 descripciones están fuera del rango 70–160 caracteres y algunas superan 350.
No afecta a la decisión de monetización; se puede dejar para una pasada de SEO.

## Lo que NO conviene hacer

- No añadir artículos nuevos «por añadir»: el aviso no pidió un número mínimo y el sitio
  ya supera con holgura el volumen razonable.
- No eliminar y volver a añadir el sitio en AdSense; la guía oficial lo desaconseja.
- No marcar `noindex` en las guías ni en las páginas de navegación para «limpiar» el
  sitemap: Google debe poder ver las correcciones.
- No automatizar el acceso a la cuenta de AdSense ni reutilizar el perfil personal del
  propietario desde un navegador controlado.

## Estado que sustituye al dictamen

No solicites revisión basándote en este documento. La etiqueta externa de AdSense
permanece retirada temporalmente; la CMP, las exclusiones de Auto ads y el estado de
cuenta/revisión siguen **PENDIENTES** de verificación humana y de cuenta. El estudio
actual y los runbooks enlazados arriba son la referencia para decidir los siguientes
pasos.
