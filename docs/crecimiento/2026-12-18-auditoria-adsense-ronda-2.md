# Auditoría AdSense, segunda ronda · 2026-12-18

**Caso:** segundo rechazo de wiiki-3d.com por «Contenido de poco valor», el 18/12/2026,
con el mismo aviso que el primero. Google no identifica páginas concretas.
**Alcance:** web publicada (46 URLs del sitemap, descargadas el 18/12/2026), texto
publicado, DNS/registro del dominio y prueba real de la herramienta en producción.
**Límite:** no tengo acceso a la cuenta de AdSense, a Search Console ni a datos de
tráfico. La causa exacta del rechazo no se puede conocer desde fuera; lo que sigue
separa lo medido de lo conjeturado.

## 1. Lo que la política pide (texto del aviso)

Del aviso de Google, tres criterios además de «contenido propio»:

1. Información, herramientas o servicios auténticos de alta calidad.
2. Una selección y un mantenimiento estructural continuos.
3. Un interés genuino por parte de los usuarios.

Y de las políticas de spam enlazadas: nada de contenido sin valor, palabras clave
repetidas, servicios que no existen, páginas puerta o afiliación sin valor original.

## 2. Lo medido (hechos, no opiniones)

| Medición | Resultado |
|---|---|
| URLs indexables | 46 (34 guías, portada, índice, catálogos, herramientas e información) |
| Longitud de las guías | 1.455–7.100 palabras de texto visible |
| Duplicación entre guías | 2–15 % de frases compartidas, casi todas chrome de interfaz |
| Páginas indexables cortas | `/taller/comparar` 194 · `/contacto` 231 · `/taller` 297 |
| Fuentes citadas | 357 enlaces externos, 25 dominios; Bambu Lab en 26/34 guías, Prusa en 23/34 |
| Dominio | Registrado el 23/07/2026 (5 meses). MX y SPF configurados en name.com |
| Marca y presencia | «PrintElite3D» + Instagram @printelite3d, declarados en `/contacto` |
| Herramienta en producción | **Funciona**: subido `analizador-sintetico-con-gramos.gcode`, detecta PLA, capa 0.2 mm, cama 60 °C |
| Recursos rotos | 2 `preload` de fuentes de Google Fonts devuelven 404 en todas las páginas |
| Títulos | Hasta 139 caracteres; descripciones meta hasta 352 |
| Schema JSON-LD | Ninguno en el HTML exportado |
| Affirmaciones exageradas | Revisadas: las guías atenúan («no un protocolo validado», «no es una probabilidad de fallo validada») |

También: `/validacion` quedó honesta y `noindex` (ya no es un cascarón que promete casos
inexistentes), `/taller/historial` `noindex`, y ninguna página indexable está casi vacía.

## 3. Hipótesis de causa (conjeturas, ordenadas por fuerza)

**H1 · Contenido derivado de documentación de fabricantes.** La wiki sintetiza, con
cita, las wikis de Bambu Lab y Prusa. Aunque esté bien hecha, un revisor puede verla
como una reescritura de fuentes ajenas. *Cómo se comprobaría:* revisar qué proporción de
cada guía añade datos que no están en sus fuentes (tablas propias, mediciones, casos).
*Qué haría:* publicar algo que solo este sitio tenga.

**H2 · Dominio nuevo, sin presencia ni interés medible.** Cinco meses, sin backlinks
conocidos y sin tráfico demostrable. Es el criterio que ningún cambio de código
resuelve. *Qué haría:* distribución real (comunidades de impresión 3D) y datos de
Search Console que enseñen demanda.

**H3 · La herramienta exige un G-code para demostrarse.** La portada dice «Prueba el
analizador con dos archivos de ejemplo» pero enlaza a `/acerca-de`, desde donde hay que
descargar un `.gcode` y volver a subirlo. Un revisor con prisa ve sobre todo prosa.
*Qué haría:* un botón «Probar con un ejemplo» en la portada que cargue el archivo del
propio sitio y enseñe el análisis en un clic.

**H4 · Páginas de herramienta finas.** `/taller/comparar` (194 palabras) y `/taller`
(297) anuncian funciones que solo existen con JavaScript, sin un ejemplo trabajado de
lo que calculan. *Qué haría:* un caso resuelto con números reales en cada una, o
`noindex` hasta que lo tengan.

**H5 · Señales de pulido.** Títulos y descripciones desproporcionados, dos fuentes con
404, marca dual wiiki-3d/PrintElite3D, `/validacion` huérfana. Cada una es menor; juntas
restan credibilidad.

**Descartado:** páginas vacías o de relleno masivo, duplicación entre guías, promesas de
validación sin datos (corregido), herramientas inexistentes (el analizador responde).

## 4. Plan priorizado

### P0 · Antes de reenviar

1. **Botón de ejemplo en la portada.** Cargar `/ejemplos/analizador-sintetico-con-gramos.gcode`
   sin descarga y enseñar el panel con el diagnóstico. Es lo que hace visible la
   herramienta única del sitio en un clic.
2. **Algo propio y verificable.** Al menos unos pocos casos reales del analizador
   (archivo → metadatos leídos → resultado) con fecha, o una tabla de mediciones
   propias. Es lo que distingue la wiki de un espejo de Bambu/Prusa. Si no hay casos,
   `/validacion` se queda fuera del índice.
3. **Consolidar `/taller/comparar` y `/taller`**: caso de ejemplo con cifras reales o
   `noindex`. No dejar páginas que solo describen lo que haría una herramienta.

### P1 · Trust y consistencia

4. Reparar o quitar los dos `preload` de fuentes que dan 404.
5. Acortar títulos a ≤65 caracteres conservando el síntoma, y descripciones a
   ≤160, sin perder el gancho.
6. Una sola identidad: decidir si la marca visible es wiiki-3d o PrintElite3D y usarla
   en todas partes (hoy conviven).
7. Quitar `/validacion` de la navegación o enlazarla desde algún sitio; hoy es huérfana.

### P2 · Lo que decide de verdad: interés de usuarios

8. Distribución real del analizador (foros/subreddits de impresión 3D, respuesta a
   dudas con enlaces a la guía correspondiente) y revisar Search Console a las semanas.
9. Volver a pedir revisión **solo después** de P0, no el mismo día: Google avisa de
   que reenviar sin cambios puede retrasar la revisión.

## 5. Lo que no recomiendo

- Añadir guías para llegar a una cifra: la longitud no es el problema medido.
- Alargar textos ni simular audiencia con agentes (MiroFish): produciría opiniones
  plausibles, no evidencia, y este repositorio prohíbe presentar lo inventado como dato.
- Reenviar hoy sin haber cambiado nada de fondo: es la ronda que ya falló dos veces.

## 6. Cómo se verificó

Descarga de las 46 URLs del sitemap el 18/12/2026 (`curl` + análisis de texto en
Python), conteo de duplicación por frases, agregación de enlaces externos por dominio,
`dig` sobre MX/SPF, RDAP de Verisign para la fecha de registro y subida real del
G-code de ejemplo a `https://wiiki-3d.com/` con Playwright (Chromium local).
