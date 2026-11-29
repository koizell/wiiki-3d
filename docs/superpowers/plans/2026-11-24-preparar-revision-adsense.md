# Preparar la revisión inicial de AdSense — Plan de ejecución

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Comprobar las correcciones publicadas y los requisitos pendientes antes de recomendar una nueva solicitud de aprobación inicial de wiiki-3d.com.

**Architecture:** Reutilizar las correcciones locales y sus pruebas; no repetir la auditoría completa ni añadir contenido para alcanzar una cuota. Contrastar primero el aviso real y el consentimiento. Publicar solo con autorización y cerrar con evidencia de la web pública.

**Tech Stack:** Sitio React/TypeScript/Vite con exportación estática, GitHub Pages, verificadores locales, navegador y consola de AdSense del propietario.

**Spec:** `docs/crecimiento/2026-11-24-auditoria-adsense-spam.md` y `docs/crecimiento/2026-11-24-brief-correcciones-adsense.md`.

## Restricciones globales

- Este plan no autoriza ejecución, commit, push, despliegue ni solicitud de revisión.
- No atribuir el rechazo a un defecto concreto: la captura confirma «Contenido de poco valor», pero no identifica páginas ni errores específicos.
- Preservar los cambios previos del propietario y los raw existentes; no incluirlos en un commit por arrastre.
- No instalar dependencias ni sustituir una CMP sin aprobación del cambio concreto.
- No confundir Consent Mode con una CMP ni una política escrita con el comportamiento del navegador.
- No inventar requisitos de tráfico, número de artículos, palabras ni plazos de aprobación.
- Reutilizar los resultados locales mientras el código comprobado no cambie. No afirmar cobertura porcentual.
- Registrar evidencia y límites en el seguimiento del informe existente, sin guardar credenciales ni identificadores personales de la cuenta.

## Focos de revisión

1. Aviso distinto del supuesto: cambiar el alcance si la cuenta señala otro requisito.
2. Versión local distinta de la publicada: comprobar cambios concretos en producción.
3. Consentimiento ausente, rechazado o retirado: observar cada estado sin deducirlo de las etiquetas.
4. Datos de consentimiento de una sesión anterior: probar en un perfil limpio y tras recargar.
5. Pantallas sin contenido: comprobar exclusiones si se habilitan anuncios; `noindex` no las sustituye.

---

## Estado de partida

Ya aprobados localmente: build, lint, contenido, catálogo y regresiones nuevas; E2E 8/8. Distribución revalidada: enlaces 309/309, SEO 480/480, wiki 222/222 y redirecciones 5/5. Contraste editorial limitado aprobado. Evidencia: `/tmp/opencode/adsense-2026-11-24/final/resultados.md`.

Aviso confirmado mediante captura: «Contenido de poco valor»; propiedad del sitio verificada. Pendientes: evidencia de resolución de ese motivo, consentimiento real, autorización de publicación y verificación pública. Existe una advertencia no bloqueante de tamaño del bundle; no iniciar una refactorización de rendimiento salvo que las pruebas públicas revelen un problema que afecte al uso.

## Tarea 1: Confirmar el rechazo

**Responsable:** propietario aporta el aviso; orquestador lo contrasta.
**Entrada:** AdSense → Sitios web → wiiki-3d.com → detalles del problema.
**Salida:** motivo exacto y requisitos pendientes identificados.
**Archivos:** añadir evidencia no sensible a `docs/crecimiento/2026-11-24-auditoria-adsense-spam.md`.

- [x] Obtener una captura completa o el texto literal del aviso; no transcribir identificadores de cuenta.
- [x] Distinguir problemas de contenido, acceso/verificación y otros requisitos que indique la cuenta.
- [x] Vincular cada requisito con una corrección comprobada o una tarea pendiente. Ajuste comunicado: el motivo es valor del contenido, no una infracción específica de spam; las reparaciones de fiabilidad no acreditan por sí solas su resolución. Publicación y evaluación de la versión pública pendientes.

**Aceptación:** conocemos qué pide Google; no confundimos esta aprobación inicial con una reconsideración de acciones manuales de Search Console.

## Tarea 2: Comprobar consentimiento y anuncios

**Responsable:** propietario verifica la configuración de AdSense; especialista de navegador comprueba el sitio.
**Entrada:** configuración real y sitio accesible; puede avanzar en paralelo con la tarea 1.
**Salida:** evidencia por estado y región, o un bloqueo explícito si no se puede comprobar.
**Archivos de referencia:** `index.html` y `src/routes/InfoRoute.tsx`. No modificarlos por defecto.

- [ ] Revisar en AdSense si la configuración exige una CMP certificada para EEE, Reino Unido y Suiza, y confirmar cuál está configurada.
- [ ] En un perfil limpio y con una región aplicable acreditada, comprobar el mensaje, las opciones disponibles y el comportamiento de solicitudes/almacenamiento antes de elegir.
- [ ] Probar aceptación, rechazo y retirada o cambio de elección; recargar y comprobar persistencia. No interpretar cualquier solicitud a Google como prueba automática de incumplimiento: distinguir finalidad, almacenamiento y estado de consentimiento.
- [ ] Comparar comportamiento observado con privacidad. Si difiere, proponer una corrección delimitada, su regresión y revisión antes de publicarla.
- [ ] Si se muestran o activarán anuncios, comprobar configuración de exclusiones de errores, historial, proyectos y pantallas sin contenido. Si no están activos, dejar registrada la condición pendiente antes de activarlos.

**Aceptación:** no hay discrepancias conocidas entre configuración, comportamiento y política. Si falta evidencia regional o acceso a la cuenta, no marcar esta tarea como aprobada.

## Tarea 3: Publicar la versión revisada

**Responsable:** propietario autoriza; ejecutor confirma el mecanismo de despliegue existente.
**Dependencias:** tareas 1 y 2 cerradas o ajustes expresamente acordados.
**Salida:** versión pública identificable y plan de reversión.
**Archivos:** ninguna modificación nueva prevista; inspeccionar el flujo de despliegue existente al ejecutar.

- [ ] Revisar el diff y separar los cambios previos del propietario. Confirmar exactamente qué se publicará y cómo se revertiría.
- [ ] Si hubo reparaciones adicionales, ejecutar primero su regresión RED→GREEN y revisión especializada; repetir solo los checks afectados más los obligatorios para publicar.
- [ ] Pedir autorización explícita antes de commit, push o despliegue. No adivinar comandos de publicación.
- [ ] Publicar mediante el mecanismo existente y registrar versión, resultado y URL.

**Aceptación:** la publicación autorizada terminó y sabemos qué versión sirve el dominio.

## Tarea 4: Verificar la web pública

**Responsable:** especialista de navegador; orquestador reconcilia evidencia.
**Dependencia:** tarea 3.
**Salida:** comprobación pública aprobada o defectos concretos que impiden recomendar el reenvío.

- [ ] Comprobar catálogo: dimensiones corregidas, MK4S 290 °C, fuentes y cerramiento pendiente de AD5X.
- [ ] Comprobar citas de `despegue-a-mitad`, enlace de `material` a `temperatura-hotend`, contadores, privacidad y JSON-LD `WebPage`.
- [ ] Verificar acceso HTTP, robots, sitemap, canonical y lectura sin JavaScript de una muestra representativa; no imponer `noindex` a contenido que debe revisar Google.
- [ ] Probar móvil y escritorio: navegación, subida/análisis con archivos de prueba no sensibles, calculadora y acciones de una guía; revisar errores de consola y desbordamiento.
- [ ] Repetir la comprobación de consentimiento sobre el dominio publicado y documentar cualquier limitación.

**Aceptación:** las correcciones están visibles y los flujos representativos funcionan en producción, no solo en `dist` local.

## Tarea 5: Decidir y solicitar revisión

**Responsable:** orquestador recomienda; propietario realiza o autoriza el envío.
**Dependencias:** requisitos reales resueltos y tareas anteriores aprobadas.
**Salida:** solicitud enviada, o lista corta de bloqueos con evidencia.

- [ ] Revisar que cada requisito del aviso tenga evidencia de resolución y que no queden fallos bloqueantes de las tareas anteriores.
- [ ] Si falta alguna condición, explicar cuál y no presentar el sitio como listo. No seguir añadiendo artículos sin una necesidad concreta.
- [ ] Si todo está comprobado, recomendar el envío desde AdSense → Sitios web → wiiki-3d.com → Solicitar revisión, completando las tareas que muestre la cuenta.
- [ ] Registrar fecha y estado tras el envío. Mientras esté en preparación, no eliminar y volver a añadir el sitio. No prometer aprobación ni plazo.

## Autorrevisión del plan

- Cubre los tres pendientes de la conversación: aviso, consentimiento y publicación comprobada.
- Cada tarea tiene responsable, entrada, evidencia de salida y condición de aceptación.
- Las posibles reparaciones de código quedan condicionadas a hallazgos reales y a pruebas; no se inventa una integración CMP.
- La ejecución recomendada es híbrida: propietario para cuenta y autorizaciones, especialistas solo para comprobaciones técnicas acotadas.
- Primer desbloqueo: aportar el aviso exacto. No hace falta repetir las correcciones locales ya verificadas.

## Ejecución autorizada

El propietario pide ejecutar el plan y se ofrece a iniciar sesión personalmente si abrimos un navegador visible, preferentemente dentro de VS Code.

- Tarea 1: cerrada con captura aportada por el propietario; motivo «Contenido de poco valor» y propiedad verificada.
- Tarea 2: pendiente de inspección de la cuenta y navegador.
- Tareas 3–5: pendientes de sus condiciones de aceptación. No se ha publicado ni solicitado revisión.

Decisión de ejecución: empezar con navegación e inspección de solo lectura. El propietario introduce sus credenciales; no se solicitan ni se guardan contraseñas, cookies o tokens. Confirmar el alcance exacto antes de publicar o enviar la solicitud, conforme a las puertas del plan.

Limitación inicial: el navegador MCP no arranca porque espera Chrome en `/opt/google/chrome/chrome`. Se comprueba una alternativa con las herramientas ya instaladas; no se instala software ni se modifican sus configuraciones.

Acceso preparado: Chromium visible ya abierto con Playwright instalado y una sesión temporal separada, sin reutilizar el perfil habitual. La navegación llegó a `https://accounts.google.com`, pendiente de inicio de sesión manual. No hay puente disponible desde OpenCode al navegador integrado de VS Code; se comunicó y se abrió una ventana externa. Si Google rechaza el navegador, no se intentará eludir la restricción. No se han capturado pantallas ni leído datos de la cuenta.

Bloqueo confirmado por el propietario: Google rechaza el acceso desde el navegador automatizado. Se cerró esa ventana y se abrió la URL de AdSense con el navegador habitual mediante `xdg-open` (salida 0). No se intentó sortear el bloqueo ni conectar la automatización al perfil personal. La tarea 1 espera el texto o captura del aviso que el propietario consulte en su navegador habitual; la inspección automatizada de la cuenta no está disponible.

Comprobación pública durante la ejecución: las cuatro páginas consultadas devolvieron HTTP 200, pero `/wiki/material/` todavía contiene «aún no tiene guía escrita» y no incluye `temperatura-hotend`. En el HTML del catálogo tampoco aparecen la nueva URL de P1S ni los valores corregidos buscados. Esto acredita que no podemos dar por publicadas las reparaciones; no sustituye la comprobación completa de la tarea 4.

Captura recibida después del bloqueo de acceso: AdSense indica «Tu sitio web no está listo para mostrar anuncios», «Hemos detectado algunas infracciones de las políticas» y el motivo «Contenido de poco valor». La propiedad aparece verificada. Pide información, herramientas o servicios auténticos de alta calidad, selección y mantenimiento estructural continuos e interés genuino de usuarios. No señala páginas concretas ni fija mínimos numéricos. Los enlaces a las políticas de spam son recursos de ayuda; no demuestran una categoría adicional de infracción. La configuración CMP no aparece en esta pantalla y sigue sin comprobarse.

Mecanismo de publicación contrastado en `.github/workflows/deploy.yml`: un push a `main` dispara build y verificaciones; Pages publica únicamente `dist` después de su éxito. La ejecución manual también usa código comprometido en GitHub, no el árbol local. La rama local actual es `feat/crecimiento-organico-2026-11-21`; las correcciones aún no tienen commit. No se ha comprobado la referencia remota actual ni la versión desplegada. Reversión propuesta: revertir el commit aislado por el mismo flujo, sin reset ni force-push.

Puerta de alcance: hay ediciones previas del propietario y un archivo compartido (`GuiaRoute.tsx`). Preparar solo las reparaciones exige aislar el diff frente al baseline y validar ese conjunto; las pruebas del árbol completo no certifican automáticamente un subconjunto. No usar `git add .`. Se pide autorización explícita del alcance y de commit/push/publicación; comprobar CMP y valorar la web pública seguirán pendientes antes del reenvío.

Actualización 2026-11-28: el propietario autorizó commit y push. El lote aislado de 18 archivos se publicó en `main` como `68a4ae3cb84b97080db4856b931868d54b03ae5e` mediante GitHub MCP (el push por CLI falló por falta de credenciales locales). El workflow `Deploy a GitHub Pages` 46175492827 terminó en `success`. En la web pública ya se comprueban el enlace de `/wiki/material/` a `temperatura-hotend`, la desaparición de «aún no tiene guía escrita», «290 °C» en `/maquinas/` y el JSON-LD `WebPage`. El inventario de las 43 URLs (116.976 palabras, mediana 2.627, 0 `noindex`) y el análisis de riesgos están en `docs/crecimiento/2026-11-28-investigacion-monetizacion-adsense.md`.

Tarea 2 queda con limitación registrada, no aprobada: en AdSense existe el mensaje europeo publicado para el sitio, pero desde un perfil limpio en Colombia no se pudo ver con `?fc=alwaysshow&fctype=gdpr`; no hay evidencia de región aplicable ni de fallo de la CMP. PageSpeed Insights devolvió 429, así que tampoco hay métricas de rendimiento. Ninguna de las dos cosas se presenta como incumplimiento. La tarea 5 sigue pendiente del clic del propietario en «Solicitar revisión»; no se ha enviado nada.
