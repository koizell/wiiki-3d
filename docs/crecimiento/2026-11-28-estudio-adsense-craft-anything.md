# Estudio AdSense con Craft Anything — 28 de noviembre de 2026

## Decisión

No construir doce artículos ni cinco páginas legales nuevas por cuota. La web ya tiene una base editorial amplia y las políticas de Google no establecen un mínimo universal de artículos, palabras, tráfico ni páginas About/Autor/FAQ.

El Build recomendado es pequeño y verificable: corregir una afirmación falsa sobre 3MF, aclarar la privacidad derivada, reforzar las regresiones y la cobertura de comprobaciones, y cerrar la verificación manual de consentimiento y exclusiones de Auto ads. Una página editorial nueva sobre el analizador solo tiene sentido si aporta experiencia original que hoy no exista.

## Método y límites

- OpenCode 2.4.2 y Craft Anything 0.6.1 funcionando en Clean Room.
- Capturas públicas de wiiki-3d.com a 1440, 768 y 390 px: portada, warping, autor, acerca de y contacto.
- Interacción real con la guía de warping mediante Playwright y Chromium 153.
- Referencia editorial con integración AdSense observable: 3D Printing Industry.
- Contraste con documentación oficial de Google y lectura acotada del código.
- No se accedió a cuentas, no se desplegó nada y no se solicitó revisión.
- Clean Room no conserva HTML, peticiones ni scripts. La evidencia de AdSense de la referencia procede de una inspección Chromium independiente.
- Las capturas no demuestran aprobación, cumplimiento total ni ingresos de la referencia.

## Lo que ya existe y funciona

### Contenido y navegación

- 34 guías, 43 páginas indexables y dos páginas `noindex` (`/historial` y `/proyectos`).
- La portada tiene un H1, explicación del analizador, tabla de temperaturas, enlaces por síntoma, índice de guías y cinco preguntas frecuentes.
- Las guías usan un motor diferencial por variables. En `/wiki/warping-pla/`, al seleccionar material, chapa, tamaño, cama, carcasa y corriente de aire, aparecen ocho acciones numeradas, tituladas, explicadas y enlazadas a sus fuentes.
- El pie compartido enlaza Acerca de, Contacto, Privacidad, Autor, Método y Máquinas.
- Las capturas a 1440, 768 y 390 px no muestran desplazamiento horizontal.
- La guía de warping usa un panel con scroll interno en escritorio; la captura de una sola vista no representa toda la página. La interacción específica confirmó el contenido renderizado.

### Confianza y autoría

- `/acerca-de/` explica alcance, límites y funcionamiento local.
- `/contacto/` ofrece un correo del dominio y una vía para corregir errores.
- `/autor/` declara una persona real, correo del dominio, vínculo con PrintElite3D, proceso editorial y lista de guías. No publica el nombre personal por decisión editorial.
- `/metodologia/` describe comprobaciones y una corrección real de warping.
- `/privacidad/` describe GA4, historial en IndexedDB, GitHub Pages y publicidad prevista.
- La ausencia de un nombre personal no es un requisito genérico de AdSense. Publicarlo puede mejorar rendición de cuentas, pero no debe inventarse ni añadirse sin decisión del responsable.

### Referencia: 3D Printing Industry

La referencia usa:

- Byline, fecha, categoría y breadcrumb en los artículos.
- Página About con misión, equipo y colaboradores.
- Contacto, privacidad y términos.
- Pruebas originales con imágenes propias y atribución al fabricante.
- Secciones temáticas, tabla, veredicto, etiquetas, caja de autor y navegación editorial.
- Anuncios AdSense integrados: `ca-pub-5764323228939929`, bloques `adsbygoogle` y peticiones a `googleads.g.doubleclick.net/pagead/ads`.
- `ads.txt`: `google.com, pub-5764323228939929, DIRECT, f08c47fec0942fa0`.

Esto demuestra integración publicitaria, no aprobación ni cumplimiento. La propia referencia tiene páginas legales antiguas y un enlace de política roto en su banner; copiar sus defectos no es una meta.

All3DP no se usó como prueba de AdSense directo: su implementación observada corresponde a Publift/Fuse y Google Ad Manager.

## Hallazgos accionables

### P0 — La página Acerca de afirma algo que el código no cumple

`src/routes/InfoRoute.tsx:92-99` dice que las STL y los 3MF no se analizan y no generan llamadas.

`src/state/AnalysisContext.tsx:127-160` hace lo siguiente:

1. Abre un 3MF de proyecto.
2. Extrae el G-code embebido.
3. Analiza sus metadatos y trayectoria.
4. Puede enviar metadatos al clasificador real.

Un 3MF de solo malla no se analiza, pero un 3MF de proyecto sí. La afirmación categórica es incorrecta y puede inducir a una persona a subir un archivo bajo una promesa de privacidad equivocada.

La política de privacidad (`src/routes/InfoRoute.tsx:266-283`) también describe el envío solo para G-code directo y debe aclarar el caso del G-code embebido en un 3MF de proyecto.

### P0 — Consentimiento y Auto ads no están verificados de extremo a extremo

En el estado **histórico** inspeccionado, `index.html:132-154` declaraba Consent
Mode v2 antes de las etiquetas:

- EEE, Reino Unido y Suiza: publicidad y analítica denegadas por defecto.
- Resto del mundo: analítica concedida y publicidad denegada.
- `wait_for_update: 500`.

En ese estado, `index.html:161-165` cargaba la etiqueta de AdSense en todas las
páginas. No se encontró una implementación local de CMP (`__tcfapi`, Google
Funding Choices o actualización de consentimiento). El comentario del código
esperaba que el aviso europeo de Google actualizara el estado, pero eso no se
verificó en una región afectada ni en la configuración de la cuenta. Tras el
smoke histórico, la etiqueta externa se retiró de `index.html`; el build actual
permanece sin ella, con `google-adsense-account`, `ads.txt`, Consent Mode y GA4
conservados.

Falta comprobar:

- Aparición del aviso y elección de aceptar/rechazar.
- Persistencia y retirada del consentimiento.
- Señal TCString/Consent Mode y peticiones/cookies resultantes.
- Estado por región.
- Exclusiones de Auto ads para `noindex`, 404, errores y pantallas sin contenido.

Esto es evidencia faltante, no prueba de incumplimiento. Debe cerrarse antes de activar anuncios.

### P1 — Las regresiones AdSense no forman parte de CI

Existen comprobaciones útiles, pero son nuevas y no están integradas:

- `scripts/verify/adsense-ui.mjs`: 17/17.
- `scripts/verify/adsense-contenido.mjs`: 4/4.
- `scripts/verify/seo-guia-selftest.mjs`: 3/3.

CI ejecuta lint, build, revisión, contenido, enlaces, SEO, redirects y wiki. No ejecuta estas tres comprobaciones, ni E2E, G-code, máquinas o comprobaciones descriptivas.

Además:

- `seo.mjs` no recorre `/`, `/taller` ni `/metodologia` en su bucle principal.
- El test del pie solo comprueba portada y cuatro enlaces, no todas las rutas ni Método/Máquinas.
- Algunas aserciones E2E son condicionales y pueden pasar sin comprobar el resultado esperado.
- La documentación de medición y anuncios ha quedado desalineada en varios puntos.

### P1 — Dos enlaces y una omisión menor

- Metodología enlaza “análisis de G-code” a `/taller`, que es una calculadora de costes.
- La FAQ de portada no menciona OBJ entre los formatos aceptados.
- El comentario que habla de seis preguntas frecuentes no coincide con las cinco visibles.

### P2 — Autoridad del analizador: oportunidad, no requisito

La portada ya explica el analizador. Una página dedicada solo aportaría valor si documentara un recorrido original concreto: formato de ejemplo, qué se extrae, cómo interpretar los resultados, límites, privacidad y preguntas frecuentes. No debe repetir la portada ni convertir especificaciones del producto en relleno.

## Evidencia Craft Anything

| Evidencia | Uso |
|---|---|
| `ev_9fef394aceae084ab0c0d247f904ec0ace9f514c5bc46f875f9d0d5673326ea5` | Portada a tres anchos |
| `ev_d49668ce8697ca800ca04b6a4e04026051d63244ceaf674ba84a02f05279176b` | Guía warping a tres anchos |
| `ev_1375a4e8ecc739ebcbd9768a59a7d6adb3f622e264954ee1a409455d0df9f6f5` | Página de autor |
| `ev_2a3424e19a8247048c8cf630fdd047977115b10defa1d48153c225806d536c43` | Acerca de |
| `ev_cd7ee2c867957d6d66ef68fee67b288aa72e6c0bdb99b7781028cd979d46b482` | Contacto |
| `ev_9d377f64ac5f0daac9de9bac5ecb5311f01988769330727e2ef78c53711319c0` | Portada 3DPI |
| `ev_d20eeda59248ed331b91bfe223bb0c694be9a5cf089c93b1cc7dd099d6961d5e` | Artículo 3DPI |

Hallazgos registrados: `fnd_1` a `fnd_7`. La supuesta falta de títulos en tres acciones de warping quedó descartada tras seleccionar las variables (`fnd_5`).

## Qué no hacer

- No añadir artículos hasta alcanzar una cifra arbitraria.
- No convertir páginas legales cortas en textos largos sin información real.
- No duplicar la página de autor que ya existe.
- No crear una FAQ genérica separada si la FAQ de portada ya responde preguntas reales.
- No afirmar que una recomendación de “listo para pedir revisión” garantiza aprobación.
- No desplegar ni enviar revisión sin autorización explícita.

## Próximo paso

Elegir entre:

1. **Build mínimo recomendado:** exactitud y privacidad, regresiones/CI, enlaces y comprobación manual de consentimiento/Auto ads.
2. **Build mínimo + una guía original del analizador:** lo anterior más una página editorial nueva con experiencia propia, ejemplos y límites.
3. **Plan original de doce artículos y páginas legales:** no recomendado; duplica trabajo existente y añade riesgo de contenido de poco valor.

La opción 1 no requiere diseñar una interfaz nueva. La opción 2 sí requiere una pasada de diseño antes de implementar. Ninguna opción incluye despliegue ni solicitud de revisión.

## Cierre del build mínimo — 2026-11-28

### Implementado

- Copy y privacidad: la FAQ de portada, la explicación de STL/OBJ/3MF —incluida la revisión local de malla de STL—, el comentario y el enlace de Metodología, y el tratamiento de cookies y transferencias están implementados.
- Regresión e integración: están implementados los aliases y pasos de CI, con E2E antes de generar el artefacto. La suite tiene diez escenarios que cubren flujos de archivo —G-code, 3MF, OBJ e historial— y de guía, además de taller y preferencias.
- Consentimiento y publicidad: están implementados el Consent Mode v2 con estado regional y la matriz de exclusiones de Auto ads. Después del smoke histórico se retiró la etiqueta externa de AdSense; la renderización efectiva, Auto ads y la CMP siguen pendientes de evidencia humana y de cuenta.

### Verificado localmente

- Copy y privacidad verificados mediante `verify:adsense-ui` (SSR) y `verify:revision` (comprobaciones exportadas). La suite E2E cubre flujos de archivo y guía y terminó con 10 pruebas aprobadas y 0 fallos; no es la evidencia atribuible al copy y la privacidad.
- Los aliases y el orden de las puertas se comprobaron en el workflow. Esto acredita la configuración local, **no** una ejecución remota de CI.
- Graphify se ejecutó con exit 0. Tras la ola de fixes, los pendientes y las correcciones finales, la última reconstrucción sustantiva produjo 1610 nodos, 3235 aristas y 94 comunidades. `git diff --check` no detectó errores de formato. `git diff -- wiki/raw/` estuvo vacío para archivos seguidos; eso no demuestra la preservación completa de archivos no seguidos.
- Última verificación completa: `FINAL_EXIT=0` con 20 casos de comprobaciones, 13 E2E aprobados, 18/18 revision, 18/18 revision-selftest, 16 grupos de límites, 11 analítica, 8 Jev, 29 viewports layout, dist 309/309 + 480/480 + 222/222 + 5/5, lint 0, build 0 y Graphify 0. El build mantiene el aviso no bloqueante del chunk de más de 500 kB.

| Comando final | Exit |
|---|---:|
| `sh scripts/graphify.sh update .` | 0 |
| `git diff --check` | 0 |
| `git diff -- wiki/raw/` | 0 |
| `npm run lint` | 0 |
| `npm run build` | 0 |
| `npm run verify:revision` | 0 |
| `npm run verify:contenido` | 0 |
| `npm run verify:dist` | 0 |
| `npm run verify:e2e` | 0 |
| `npm run verify:adsense-contenido` | 0 |
| `npm run verify:adsense-ui` | 0 |
| `npm run verify:seo-guia-selftest` | 0 |

El build local emitió un aviso de chunk mayor de 500 kB, sin fallo. Los resultados locales no sustituyen la revisión humana ni acreditan el comportamiento regional o el estado de una cuenta de AdSense.

### Pendiente de evidencia humana, regional y de cuenta

- **CMP regional: PENDIENTE; NO ACREDITADO.** Falta evidencia humana desde las regiones cubiertas y de las interacciones reales de consentimiento. La prueba de navegador descrita abajo no mostró un aviso visible; por tanto no se puede afirmar que la gestión de consentimiento esté lista para una revisión en EEE, Reino Unido o Suiza.
- **Exclusiones de Auto ads: PENDIENTE.** Falta evidencia humana en la interfaz y en la configuración de una cuenta real; el contador y la matriz locales no acreditan el estado remoto.
- **Cuenta y revisión de AdSense: PENDIENTE.** No se ha comprobado el estado de la cuenta ni se ha solicitado revisión. Los hallazgos locales no equivalen a una aprobación.
- **Etiqueta externa de AdSense: RETIRADA temporalmente.** El build actual no la incluye. La renderización efectiva de anuncios y la configuración de Auto ads siguen pendientes de verificación humana y de cuenta; la ausencia de un anuncio visible en el smoke no demuestra el estado de la cuenta.
- **Revisión final de rama: EJECUTADA Y APROBADA.** La revisión de toda la rama encontró correcciones Important y Minor; se aplicó una única ola de fixes y la re-revisión de alcance obtuvo **PASS**: los cinco hallazgos Important y los cinco Minor quedaron resueltos, sin rotura nueva de carga. El veredicto se limita a la ola local; la evidencia externa sigue pendiente.
- **Entrega histórica de etiquetas: OBSERVADA ANTES DE LA RETIRADA, CON LÍMITES.** Una prueba Playwright contra la portada pública con `?fc=alwaysshow&fctype=gdpr` obtuvo HTTP 200, cargó la etiqueta de AdSense y GA4 con HTTP 200 y registró una petición de anuncio con HTTP 200. El iframe publicitario quedó oculto y no apareció un aviso de consentimiento visible en ninguno de los dos contextos de navegador. Esto acredita entrega de red en esa prueba histórica, no el build actual, la región efectiva de Google, la interacción de consentimiento ni el estado de la cuenta.

### Seguimiento de pendientes técnicos — 2026-11-28

- La aserción negativa amplia `/STL[^.]*no se analizan/i` se sustituyó por una comprobación literal exacta del antiguo absoluto; una frase futura válida como «Los STL no se analizan como G-code» ya no la haría fallar.
- La privacidad pública local dejó de afirmar «Hoy esta aplicación no muestra publicidad». Ahora distingue que este build no añade bloques ni activa publicidad de la visualización efectiva y Auto ads, que siguen pendientes de verificación humana y de cuenta.
- La regresión SSR de esa ola pasó por RED esperado (21/22) y GREEN (22/22), y el comentario que acompañaba la etiqueta AdSense en `index.html` se alineó con esa distinción. La retirada posterior eliminó ese script y su comentario, y actualizó la regresión para exigir que la etiqueta externa permanezca retirada y que el copy mantenga la verificación humana y de cuenta pendiente.
- `docs/plan-adsense.md`, `docs/revision-adsense-2026-10-19.md` y `docs/investigacion-adsense-2026.md` llevan ahora un aviso de fecha: su contenido se conserva como histórico y no sustituye a los runbooks actuales.
- Evidencia del navegador aislado: `/tmp/opencode/adsense-consent-smoke/report.json`, con contextos de navegador europeos y estadounidenses, respuestas de red, estados de Consent Mode, iframes y capturas. La ubicación de red efectiva no se pudo acreditar.

### Seguimiento de revisiones finales — 2026-11-28

- Las revisiones finales de código y seguridad se ejecutaron sobre el árbol pendiente. No hay hallazgos Critical; la seguridad deja un High condicionado preexistente en el Worker de Jev (autorización sólo por `Origin`).
- Se corrigieron hallazgos Important: `AnalysisContext` ya no borra metadatos o trayectoria válidos al rechazar un archivo por límite; las extensiones desconocidas quedan sujetas a un límite genérico de 100 MB; `Viewer3D` no repite la validación completa tras el preflight incremental.
- Se corrigieron hallazgos Minor: línea de FAQ desalineada, comentarios obsoletos y ruta local redactada en la auditoría anterior.
- Residuos documentados, no bloqueantes para el commit local: GA4 fuera de EEE/Reino Unido/Suiza concede `analytics_storage` por defecto mientras no exista CMP verificada; la ausencia de GA4 en rutas privadas depende de `reloadDocument`; el Worker de Jev no tiene límites de tasa más allá del tamaño del cuerpo; `opencode.json` depende de CLIs locales no versionados; los 15 activos huérfanos y tres scripts `debug-shots*.mjs` deben quedar fuera del commit; `result.json` está ignorado. La suciedad de Graphify se espera.
- Laya no está en marcha en `127.0.0.1:8080`; no se inició ni descargó ningún componente. La verificación de Jev/Laya sigue pendiente de una decisión manual.

### Límites de ejecución

No se ejecutó CI remoto, commit, push, despliegue, activación publicitaria, cambio de cuenta ni solicitud de revisión de AdSense. Task 5 no ejecutó la revisión final de rama; esa revisión se ejecutó después y dio lugar a la ola de fixes aquí registrada.
