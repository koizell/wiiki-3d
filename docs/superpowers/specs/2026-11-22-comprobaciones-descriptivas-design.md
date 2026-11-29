# Comprobaciones descriptivas

## Encargo y decisión

El usuario delegó ejecutar por pasos mejoras de contenido y diseño orientadas a
visitas orgánicas, sin necesitar elegir cada detalle. Este lote es una decisión
del constructor, no una promesa de crecimiento ni una autorización de publicación.

Las auditorías editorial y visual coinciden: preguntas abiertas reciben Sí/No sin
explicar las opciones; la plantilla añade un diagnóstico categórico no justificado.
Evidencia: `docs/crecimiento/2026-11-21-auditoria-contenido.md` §1 y
`.superpowers/auditoria-diseno-2026-11-21.md` §1, con capturas en
`/tmp/opencode/organico-2026-11-21/`.

## Alternativas

- Cambiar «alguna» por «todas»: alinea dos frases, pero no fundamenta el diagnóstico.
- Corregir sólo el mensaje de salida: deja preguntas abiertas con respuestas ambiguas.
- Mostrar observaciones existentes y retirar certezas de plantilla: elegida; corrige
  comprensión sin revisar ni inventar contenido técnico.

## Diseño

Dos botones verticales muestran literalmente `comprobacion.si` y `.no`, antes y
después de seleccionar. La pregunta identifica el grupo. La opción seleccionada
tiene indicador visual, texto «Seleccionada» y `aria-pressed`; el foco se conserva.
Sin párrafo duplicado, veredicto genérico ni desplegable necesario para comprender.
Conservar claves internas `si`/`no`, callbacks, clases de botón usadas en tests y
ancla `diagnostico`. Las observaciones mantienen `.comprobacion-cara`.

Título: «Antes de cambiar ajustes: comprueba lo que ves».
Introducción: «Elige la descripción que mejor coincide con tu pieza. Puedes continuar sin responder.»
Salida: «También puedes consultar esta guía y comparar sus indicaciones.»
Paso del navegador: «Comprobar», no «Descártalo».

Mantener `some(no)` para ofrecer una alternativa, su destino/etiqueta y toda la guía
accesible. No interpretar esa condición como diagnóstico. Botones de altura
automática, texto sin recorte, foco visible y al menos 44 px de alto; una columna.
No cambiar la paleta global ni el resto del diseño.

## Fronteras y aceptación

No modificar módulos de guías, observaciones técnicas, cálculos, variables,
fuentes, URLs ni recomendaciones. Algunas observaciones ya son categóricas:
este lote sólo elimina certezas añadidas por la plantilla.

Verificar warping, torre de temperatura y ruta de calibración: opciones visibles
sin responder, una negativa, todas negativas, cambio de respuesta y teclado.
Mismas variables deben generar mismas acciones. Comprobar móvil 390 px, escritorio
1440 px y texto ampliado al 200 %. No ocultar opciones ni foco bajo barras fijas.
Sin datos de GSC/GA4, éxito significa comprensión funcional verificable, no aumento
demostrado de tráfico. No fusionar/publicar sin permiso.

## Ajuste tras la verificación

La prueba real warping → separaciones detectó que el proveedor conservaba
`diferencial` al cambiar de guía; ambas usan la clave `base`. La guía de destino
mostraba una respuesta y una alternativa sin intervención del lector.
Se amplía este lote únicamente para limpiar también esas respuestas al cambiar
de guía, conservándolas durante la interacción dentro de la misma guía.
La regresión debe comprobar también deselección, cada pareja de opciones y la
selección efectiva de variables. La ampliación de texto programática no se
presentará como prueba de zoom del navegador.
