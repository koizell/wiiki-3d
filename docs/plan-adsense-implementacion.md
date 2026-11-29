# Plan de implementación para aprobación de Google AdSense — wiiki-3d.com

**Fecha:** 2026-11-28
**Rol:** Arquitecto Web Senior y Especialista en Aprobación de AdSense
**Objetivo:** transformar wiiki-3d.com en un sitio elegible para AdSense, priorizando contenido textual original y sustancial que envuelva la herramienta, más infraestructura legal y de navegación.

> **Documento histórico, revisado el 2026-11-29.** Las fases, listas y casillas
> que siguen describen el plan original; no son requisitos vigentes ni evidencia
> del estado actual. Las metas de cantidad de artículos y longitud son
> editoriales históricas, no mínimos universales de AdSense. Este documento no
> acredita CMP, exclusiones de Auto ads, estado de cuenta, Enhanced Measurement
> de GA4 en producción ni Core Web Vitals. Los runbooks canónicos son
> [`docs/mapa-anuncios.md`](mapa-anuncios.md) y
> [`docs/medicion-setup.md`](medicion-setup.md).

## FASE 1: Auditoría y estructura de información

### Estado actual del repositorio

El sitio es una SPA React + Vite desplegada en GitHub Pages. Ya cuenta con una base sólida:

- **Herramienta:** analizador de G-code y 3MF, visor STL/OBJ/3MF, calculadora de coste.
- **Contenido:** 36 guías de diagnóstico por síntomas en `src/content/guias/`, cada una con fuentes.
- **Páginas de confianza:** `/acerca-de`, `/contacto`, `/privacidad`, `/autor`, `/metodologia`.
- **Legal:** política de privacidad con cláusulas RGPD, terceros y CMP; `ads.txt` con pub-ID; meta `google-adsense-account`.
- **Navegación:** menú principal (Inicio, Taller, Wiki 3D, Proyectos) + pie con enlaces a todas las páginas de confianza.

### Arquitectura de contenido propuesta

| Sección | Ruta | Rol |
|---|---|---|
| Herramienta | `/` | Portada con analizador + contenido estático |
| Taller | `/taller` | Calculadora de coste (ampliar a página de contenido real) |
| Wiki 3D | `/wiki` | Índice de guías de diagnóstico |
| Guía | `/wiki/:slug` | Diagnóstico interactivo con fuentes |
| Proyectos | `/proyectos` | Análisis guardados (noindex) |
| Acerca de | `/acerca-de` | Quién está detrás y por qué existe |
| Contacto | `/contacto` | Canal real: contacto@wiiki-3d.com |
| Privacidad | `/privacidad` | Política RGPD completa |
| Autor | `/autor` | Bio y credenciales |
| Método | `/metodologia` | Cómo se verifica una guía |
| Términos | `/terminos` | Términos de servicio (nuevo) |
| Máquinas | `/maquinas` | Catálogo comparado |

### Huecos detectados

- Falta la página de **Términos de servicio** → creada en esta implementación (`/terminos`).
- La portada de `/taller` es corta (~250 palabras) → pendiente de ampliación.
- No hay un blog/artículos de formato largo independientes de las guías de diagnóstico → se proponen 15 artículos (FASE 3).

## FASE 2: Páginas esenciales (confianza y legalidad)

Estado: la mayoría ya existen y son sustanciales. Se ha añadido **Términos de servicio** (`/terminos`) con secciones: qué ofrece, uso aceptable, propiedad intelectual, limitación de responsabilidad, servicios de terceros, cambios y contacto. Enlazado desde el pie en todas las rutas y registrado en SEO, routing y exportación estática.

Ver `docs/adsense-paginas.json` para la estructura completa.

## FASE 3 (histórica): Contenido de autoridad (plan de 15 artículos)

Lista histórica de los 15 artículos propuestos, con título y resumen de 2 líneas.
Era una meta editorial del plan, no un requisito de aprobación. Los 3 primeros
tuvieron borrador completo en `docs/articulos/`.

1. **Cómo interpretar el G-code de tu impresora 3D: más allá del tiempo de impresión** — Explica qué comandos importan (M104, M109, M140, M190, G1, G28, M84), dónde están los metadatos en el preámbulo y por qué el tiempo estimado no es fiable por sí solo. Enlace de vuelta al analizador.
2. **Los 5 errores de G-code que arruinan tus primeras capas (y cómo evitarlos)** — Temperatura de cama incorrecta, altura de primera capa errónea, velocidad excesiva, retracción en primera capa y ausencia de skirt/brim. Cómo detectarlos en el archivo.
3. **Análisis de temperaturas: por qué los datos de Bambu Lab y Prusa difieren para el PETG** — Compara las tablas oficiales de Bambu y Prusa para PETG, explica las tres razones de la diferencia y cómo elegir la temperatura correcta.
4. **Qué hacer cuando tu slicer genera un G-code con 'Z-Wobble'** — Identifica el patrón en el G-code, causas mecánicas y de software, y cómo corregirlo sin cambiar de impresora.
5. **Probamos el analizador de wiiki-3d con 50 archivos: esto es lo que aprendimos sobre los tiempos estimados** — Estudio propio: comparación entre tiempo estimado y tiempo real, desviaciones por tipo de pieza.
6. **G-code para PLA: temperaturas, velocidades y retracción recomendadas** — Guía de referencia con parámetros típicos de PLA, con fuentes de fabricantes.
7. **Cómo leer el preámbulo de un G-code: los metadatos que tu slicer esconde** — Desglose campo por campo del bloque de comentarios inicial en PrusaSlicer, Bambu Studio, Cura y OrcaSlicer.
8. **Retracción en G-code: cómo detectar y corregir el stringing** — Comandos G10/G11, parámetros y cómo verificar en el archivo si la retracción está activada.
9. **Comparativa de slicers: qué G-code genera cada uno para la misma pieza** — Diferencias en el G-code de PrusaSlicer, Bambu Studio, Cura y OrcaSlicer.
10. **Soportes en G-code: cómo verificar que se generarán correctamente** — Cómo detectar soportes en el G-code y evaluar densidad y patrón.
11. **Altura de capa variable: cuándo usarla y cómo se ve en el G-code** — Adaptive layer height: qué es, cuándo mejora la calidad y cómo se refleja en los comandos Z.
12. **Velocidad de impresión en G-code: F, aceleración y jerk** — Cómo se expresan velocidad, aceleración y jerk, y por qué el tiempo real difiere del estimado.
13. **G-code para PETG: parámetros clave y errores frecuentes** — Temperaturas, velocidad, retracción y ventilador para PETG, con diferencias entre máquinas abiertas y cerradas.
14. **Cómo detectar un G-code corrupto o incompleto antes de imprimir** — Señales de archivo truncado: final sin M84, líneas incompletas, checksums erróneos.
15. **Del modelo 3D al G-code: qué cambia en cada paso del slicer** — Pipeline de slicing: malla, perfiles, trayectorias, post-procesado y exportación.

### Borradores completos (muestra)

Los 3 primeros artículos están redactados en español con título SEO, meta description, cuerpo con H2/H3 y conclusión que enlaza de vuelta a la herramienta:

- `docs/articulos/01-como-interpretar-gcode.md` (1.087 palabras)
- `docs/articulos/02-errores-gcode-primera-capa.md` (1.102 palabras)
- `docs/articulos/03-temperaturas-bambu-prusa-petg.md` (911 palabras)

## FASE 4: Integración y navegación

- Menú principal ya enlaza a las 4 secciones principales.
- Pie de página enlaza a Acerca de, Contacto, Privacidad, Autor, Método, Máquinas y Términos.
- La portada (`/`) ya incluye contenido estático real (`Inicio.tsx`).
- `/taller/` pendiente de ampliación a página de contenido (~700 palabras).
- Sitemap generado automáticamente en build; incluye páginas indexables.

## Checklist histórico pre-solicitud de AdSense

> Fotografía del plan del 2026-11-28. Una casilla marcada aquí no sustituye la
> evidencia humana que exigen los runbooks canónicos.

- [x] Sitio desplegado y rutas del sitemap responden 200 con contenido sin JS
- [x] robots.txt con directiva Sitemap activa
- [x] sitemap.xml con lastmod
- [x] Páginas de confianza accesibles desde el pie
- [x] Política de privacidad con cláusulas de cookies de terceros, RGPD y CMP
- [x] Términos de servicio publicados (`/terminos`)
- [x] Página de autor con bio y credenciales
- [x] Página de metodología explicando fuentes y verificación
- [ ] Meta editorial histórica (no requisito de AdSense): 12-15 artículos de 800+ palabras con utilidad real (3 borradores listos)
- [ ] Imágenes propias (fotos o diagramas) en los artículos
- [x] ads.txt en la raíz con pub-ID correcto
- [x] Meta google-adsense-account en el head
- [x] Consent Mode v2 con los 4 parámetros en denied por defecto
- [ ] CMP certificada con TCF v2.3 publicada (acción del titular)
- [x] npm run lint, build y verify:* en verde
- [x] Ninguna página con contenido escaso o 'en construcción'
- [x] Sin anuncios en /historial, /proyectos ni /404

## Estado vigente de la puerta

- La etiqueta externa de AdSense permanece **RETIRADA**; este build no añade
  bloques ni activa publicidad.
- **CMP: PENDIENTE; NO ACREDITADA.** Las exclusiones de Auto ads y la
  verificación de la cuenta también siguen **PENDIENTES** de evidencia humana.
- GA4 tiene transporte local manual verificado; la unicidad en producción y
  Enhanced Measurement siguen **PENDIENTES** de evidencia en la cuenta.
- La baseline de bundle no acredita Core Web Vitals: la evidencia de campo sigue
  **PENDIENTE**.

La secuencia y las capturas necesarias para cerrar esas puertas están en
`docs/mapa-anuncios.md` §6 y `docs/medicion-setup.md`.

## Notas

- No se inventaron datos técnicos: las afirmaciones sobre temperaturas citan las tablas oficiales de Bambu Lab y Prusa.
- Los artículos se publicarán siguiendo el pipeline editorial del repo (recolector → cocinero → redactor → revisor), no de golpe.
- La página de Términos de servicio se ha implementado en código y verificado con build + lint + adsense-ui.
