# Build mínimo para preparar la siguiente revisión de AdSense

> Estado: **propuesta para aprobación**. No autoriza desplegar, activar anuncios,
> enviar una revisión ni cambiar la identidad pública del autor.

## 1. Intención

Convertir el Study del 2026-11-28 en un cambio pequeño y verificable que mejore la
exactitud de lo que la web dice de sí misma y evite que esas correcciones se pierdan.
El sitio ya tiene 34 guías, 43 páginas indexables, páginas de confianza y una FAQ en
portada. Este build no intenta alcanzar una cuota de artículos, palabras o páginas
legales: Google no publica ese mínimo y añadir relleno empeoraría el problema de
contenido de poco valor.

El resultado esperado es un repo local con copy veraz, regresiones automatizadas y un
runbook manual claro para los dos riesgos que el código no puede cerrar solo: la CMP
regional y las exclusiones de Auto ads.

## 2. Evidencia que motiva el cambio

- `docs/crecimiento/2026-11-28-estudio-adsense-craft-anything.md` resume el Study en
  Clean Room, la referencia editorial y las políticas oficiales.
- `src/routes/InfoRoute.tsx:90-99` afirma que STL y 3MF no se analizan ni generan
  llamadas. `src/state/AnalysisContext.tsx:127-160` sí extrae y analiza G-code
  incorporado en un 3MF de proyecto, y ese análisis puede clasificar metadatos.
- `src/routes/InfoRoute.tsx:266-281` sólo describe el envío de metadatos para G-code
  directo; debe cubrir también el G-code extraído de un 3MF de proyecto.
- `src/routes/InfoRoute.tsx:577` enlaza «El análisis de G-code» a `/taller`, que es la
  calculadora de costes, no el analizador.
- `src/components/Inicio.tsx:134-196` contiene cinco preguntas, aunque el comentario
  dice seis. La respuesta de formatos omite OBJ y no distingue 3MF de malla de 3MF de
  proyecto con G-code.
- Las regresiones de AdSense existen, pero no están conectadas a `package.json` ni al
  workflow de despliegue. El E2E actual contiene aceptaciones condicionales que pueden
  pasar sin comprobar el flujo.
- Consent Mode v2 está declarado, pero no hay evidencia local del comportamiento real
  de una CMP regional. `noindex` no excluye una URL de Auto ads.

## 3. Objetivos

1. Hacer que Acerca de, Privacidad y la FAQ describan exactamente el análisis de
   archivos que implementa la aplicación.
2. Corregir el enlace de Metodología al analizador.
3. Añadir regresiones que fallen si vuelven las afirmaciones categóricas incorrectas.
4. Conectar las regresiones existentes al CI y endurecer los flujos E2E relacionados
   con formatos, 3MF y acciones de guías.
5. Actualizar los runbooks existentes con una matriz de verificación manual de CMP y
   exclusiones de anuncios, sin afirmar que ya están hechas.

## 4. No objetivos y anti-goals

- No crear artículos, guías, páginas legales, FAQ nuevas ni una página de autor nueva.
- No añadir texto para llegar a 800/1000 palabras ni copiar la estructura de 3DPI.
- No inventar un nombre personal, credenciales o fechas editoriales.
- No implementar o elegir una CMP, activar anuncios, modificar la cuenta de AdSense,
  desplegar, hacer commit/push o solicitar revisión.
- No tocar `wiki/raw/` ni reescribir la historia de `docs/plan-adsense.md`.
- Preservar los cambios locales previos de `InfoRoute.tsx` (marca PrintElite3D,
  Instagram y copy de GA4/publicidad); este build se superpone a ellos sólo en los
  párrafos de 3MF, Privacidad y el enlace de Metodología.
- No presentar una prueba local de scripts como prueba de consentimiento regional,
  elegibilidad publicitaria o aprobación de Google.

Sería un fracaso aunque los tests pasen: ocultar la diferencia entre 3MF de malla y
3MF de proyecto, marcar CMP/Auto ads como verificados sin evidencia de cuenta o
región, o añar contenido de relleno para consolar una métrica.

## 5. Enfoques considerados

| Enfoque | Qué construye | Ventaja | Coste / riesgo | Decisión |
|---|---|---|---|---|
| Build mínimo de exactitud y regresiones | Copy, enlaces, tests/CI y checklist manual | Ataca los defectos observados sin diluir el sitio | Deja CMP y Auto ads como puerta manual explícita | **Elegido por el usuario** |
| Añadir una guía original del analizador | Una página editorial nueva con fuentes | Más contexto y posible captación de búsquedas | Trabajo editorial completo y no cierra los defectos actuales | Diferido |
| Ejecutar la cuota original de 12 artículos + 5 páginas legales | Muchas páginas nuevas | Parece cumplir el plan inicial | Duplica contenido, inventa requisitos y aumenta riesgo de relleno | Descartado |

## 6. Alcance del build

### 6.1 Copy y navegación

- En Acerca de, distinguir tres casos: STL/OBJ se visualizan; un 3MF que sólo contiene
  malla se visualiza sin diagnóstico; un 3MF de proyecto con G-code incorporado se
  analiza como G-code y puede enviar los mismos metadatos que un G-code directo.
- En Privacidad, incluir el G-code extraído de un 3MF de proyecto en la descripción de
  metadatos enviados al clasificador configurado, manteniendo el caso sin análisis.
- En la FAQ de portada: añadir OBJ, explicar la diferencia de 3MF y corregir el
  comentario de cinco preguntas. Mantener la decisión de no publicar `FAQPage` hasta
  que el texto visible y el esquema puedan mantenerse iguales.
- En Metodología, enlazar «El análisis de G-code» a `/`, el analizador de portada.
- No cambiar la identidad `wiiki-3d` del autor ni el resto de la jerarquía visual.

### 6.2 Regresiones y CI

- Ampliar `scripts/verify/adsense-ui.mjs` con pruebas SSR para: presencia de OBJ en la
  FAQ, distinción de 3MF en Acerca de/Privacidad/FAQ, ausencia de la afirmación
  categórica anterior y destino `/` del enlace de Metodología.
- Añadir aliases npm para las tres regresiones ya existentes:
  `adsense-contenido.mjs`, `adsense-ui.mjs` y `seo-guia-selftest.mjs`.
- Ejecutar esos aliases como pasos independientes en `.github/workflows/deploy.yml`,
  antes de publicar el artefacto. Mantener el workflow actual y sus comprobaciones.
- Endurecer `scripts/verify/e2e.mjs` sólo en los flujos que prueban este build:
  - La guía selecciona las variables necesarias y exige acciones numeradas visibles,
    en lugar de aceptar que no haya variables.
  - Un 3MF de proyecto con G-code incorporado llega a un estado de análisis real,
    no a un placeholder genérico.
  - Un OBJ llega al visor 3D sin confundirse con un diagnóstico de G-code.
- Ejecutar `verify:e2e` en CI después del build y antes de subir el artefacto. Usar
  `crear3mfSintetico` y `crearGcodeSintetico`, ya presentes en la suite, y construir
  un OBJ mínimo en memoria; no hacen falta binarios versionados nuevos ni G-code real
  de usuario.
- No ampliar esta tanda a history restore, preflight o machine-selector: sus tests
  flojos quedan registrados para otra pasada.

### 6.3 Runbooks manuales

Actualizar los documentos existentes, sin crear otra capa de planes:

- `docs/medicion-setup.md`: matriz de regiones EEE/UK/CH y fuera, con qué observar para
  aviso, aceptar, rechazar, retirar, persistencia, red/cookies y Consent Mode. Dejar
  explícito que la evidencia sigue pendiente hasta que una persona la capture.
- `docs/mapa-anuncios.md`: checklist de exclusiones de Auto ads para `/historial`,
  `/proyectos`, 404, errores y estados vacíos; recordar que `noindex` no sirve como
  exclusión de anuncios. Registrar que la configuración pertenece a la cuenta y no se
  puede cerrar desde el repo.
- `docs/crecimiento/2026-11-28-estudio-adsense-craft-anything.md`: añadir al cierre el
  estado del build y los riesgos que siguen abiertos, sin reescribir el Study.

No se activa la CMP ni se cambia la cuenta. El checklist es una puerta de verificación,
no una afirmación de cumplimiento.

## 7. Criterios de aceptación

1. El copy distingue STL/OBJ, 3MF de malla y 3MF de proyecto con G-code en los tres
   lugares indicados.
2. El enlace de Metodología lleva a `/`; la FAQ menciona OBJ y su comentario dice cinco.
3. Las nuevas regresiones fallan antes del cambio y pasan después. Los resultados
   guardan comandos, estados de salida y fallos relevantes.
4. `package.json` y el workflow ejecutan las regresiones de AdSense y el E2E; el job de
   deploy sigue dependiendo del job de build.
5. Los runbooks separan «implementado», «verificado» y «pendiente de cuenta/región».
6. `npm run build`, `npm run verify:revision`, `npm run verify:contenido`,
   `npm run verify:dist`, `npm run verify:e2e`, `npm run lint` y las regresiones AdSense
   terminan en verde sobre el estado final.
7. `sh scripts/graphify.sh update .` se ejecuta tras los cambios de código y
   `git diff -- wiki/raw/` está vacío.
8. No hay commit, push, despliegue, activación publicitaria ni solicitud de revisión.

## 8. Validación

Orden previsto:

1. Escribir pruebas rojas para copy, enlace, formatos y flujos 3MF/OBJ/guía.
2. Confirmar el fallo y guardar el fragmento que lo demuestra.
3. Aplicar el cambio mínimo de implementación.
4. Ejecutar las pruebas focalizadas hasta verde.
5. Ejecutar lint, build y verificaciones del contenido/revisión/distribución.
6. Ejecutar E2E y revisar capturas o estados DOM relevantes.
7. Actualizar Graphify y revisar el diff final, incluido `wiki/raw/`.
8. Entregar un informe con comandos, exits y pendientes manuales. No declarar «listo
   para revisión» mientras falten CMP regional o exclusiones de Auto ads.

## 9. Decisiones del constructor

- Los alias npm usarán nombres `verify:adsense-contenido`, `verify:adsense-ui` y
  `verify:seo-guia-selftest` para encajar con los scripts actuales.
- El E2E se integrará en el job `build` existente, no en un workflow nuevo.
- `docs/plan-adsense.md` se conserva como registro histórico; los runbooks vivos son
  `medicion-setup.md`, `mapa-anuncios.md` y el nuevo Study.
- Si una prueba existente resulta incompatible con CI, se corrige la prueba o se
  documenta un blocker; no se elimina silenciosamente para poner el workflow verde.

## 10. Revisión de constructor

Una revisión independiente de `code-architect` (2026-11-28) no encontró preguntas ni obstáculos que cambien la planificación. El diseño queda listo para aprobación humana.

## 11. Fuera de alcance hasta una decisión posterior

- Implementación de CMP y evidencia regional real.
- Configuración de exclusiones en la cuenta de AdSense.
- Activación de anuncios y actualización posterior de la política de privacidad.
- Nueva guía editorial, identidad personal, fechas y credenciales.
- Despliegue, commit/push y solicitud de revisión.
