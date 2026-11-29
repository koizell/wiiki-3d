# Mapa de anuncios y despliegue de la monetización

> Este build no añade bloques de anuncios ni activa publicidad. La etiqueta
> externa de AdSense permanece retirada hasta que exista una gestión de
> consentimiento verificada y exclusiones de Auto ads comprobadas; la
> visualización efectiva de anuncios y la configuración de Auto ads siguen
> **PENDIENTES** de verificación humana y de cuenta. Este fichero es un checklist
> para los pasos manuales que siguen pendientes; servir el primer anuncio no debe
> saltarse ninguna comprobación de consentimiento, contenido o exclusión.

## Estado del repositorio (etiqueta externa retirada; verificación de cuenta pendiente)

- Etiqueta externa `adsbygoogle.js`: **RETIRADA** temporalmente de `index.html`
  y del HTML exportado.
- Este build no añade bloques de anuncios ni activa publicidad; la visualización
  efectiva y la configuración de Auto ads siguen **PENDIENTES** de verificación
  humana y de cuenta.
- **CMP: PENDIENTE; NO ACREDITADO.** Las exclusiones de Auto ads también están
  **PENDIENTES** de verificación humana en la cuenta y en cada región; su
  presencia en el repositorio no las demuestra.
- `ads.txt` en la raíz: `google.com, pub-1976099124866284, DIRECT, f08c47fec0942fa0`.
- Meta `google-adsense-account` (ca-pub) en `index.html`.
- Propiedad verificada (propiedad de dominio `wiiki-3d.com` en Search Console).

## 1 · Consentimiento — obligatorio antes de anuncios personalizados (EEE/UK/Suiza)

1. En AdSense, activar el **mensaje de la normativa europea** (la CMP certificada
   de Google), o integrar una CMP certificada de la
   [lista oficial](https://support.google.com/adsense/answer/13554116) con la
   versión TCF que Google exija para esta integración; verificarla en la consola
   antes de darla por configurada.
2. **Consent Mode v2** con los cuatro parámetros en `denied` por defecto,
   conservado en `index.html`. Si se reintroduce el script de anuncios, debe
   seguir declarado **antes** de ese script:

   ```html
   <script>
     gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied',
       ad_personalization: 'denied', analytics_storage: 'denied' });
   </script>
   ```

   La CMP debe actualizarlos al aceptar; el efecto real sigue **PENDIENTE** de
   captura humana.

> La CMP sigue **PENDIENTE; NO ACREDITADA**. Sin una CMP certificada no se
> reintroduce la etiqueta externa.

## 2 · La etiqueta externa — retirada temporalmente

La etiqueta externa de AdSense no está declarada en el `<head>` de `index.html`
ni en las páginas exportadas. No debe reintroducirse hasta que existan una CMP
verificada y exclusiones de Auto ads comprobadas.

Evidencia **histórica**, observada el **2026-11-28** en la portada pública antes
de retirarla: el script de AdSense, el script gestionado y una petición de anuncio
respondieron 200. No apareció un anuncio ni un aviso de consentimiento visibles.
Eso acredita entrega de red en esa prueba, no el estado actual del build, la CMP,
la configuración de Auto ads, la cuenta ni la exportación estática.

En una fase posterior, sólo después de cerrar esas puertas:

- [ ] **App:** reintroducir la etiqueta de forma controlada, abrir la portada y
  una guía, y comprobar en Red que se solicita una sola vez y antes de cualquier
  petición publicitaria.
- [ ] **Exportación estática:** generar el build y comprobar que la etiqueta está
  presente en el HTML exportado de la portada y de una guía, no sólo en el código
  fuente de la app.
- [ ] Guardar las URLs y capturas de ambas comprobaciones. Si falta en alguno de
  los dos entornos, dejarlo como fallo pendiente; no marcar la entrega como verificada.

> La presencia en `index.html` sería evidencia de código, no prueba de que la
> etiqueta llegue al HTML estático exportado.

## 3 · Dónde SÍ colocar anuncios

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
| Pop-ups, intersticiales, *sticky* / *anchor* en móvil | Lo que más rompe la revisión y lo que peor retiene. |

## 5 · Checklist de exclusiones de Auto ads

**noindex no excluye anuncios.** `/historial` y `/proyectos` pueden seguir sin
indexarse y aun así recibir Auto ads. La configuración de exclusiones pertenece
a la cuenta de AdSense: no se puede cambiar ni cerrar desde este repositorio y
sigue **PENDIENTE** de verificación humana. Para cada caso, guardar una captura de
la regla de la cuenta y una comprobación de que no se renderiza publicidad.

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

## 6 · Puerta previa a solicitar revisión

1. Activar y verificar la CMP (mensaje europeo de AdSense) + Consent Mode v2 (§1).
2. Configurar y verificar las exclusiones de Auto ads en la cuenta y capturar la
   evidencia (§5).
3. Sólo entonces reintroducir la etiqueta externa (§2) y verificar que llega a la
   app **y** a la exportación estática.
4. Guardar las capturas, URLs y resultados de las comprobaciones. Mientras falte
   evidencia, la puerta sigue **PENDIENTE** y no se solicita revisión.

## 7 · Después de aprobación, antes de activar o colocar anuncios

1. Definir y revisar los emplazamientos del mapa (§3); ninguno puede estar en
   los lugares prohibidos (§4).
2. Comprobar con **Tag Assistant** / DebugView que los emplazamientos previstos
   no interfieran con navegación, controles ni contenido.
3. Actualizar la política de privacidad («publicidad activa») **antes** de
   publicar.
4. Publicar y medir (analítica sin cookies primero; GA4 con CMP ya en marcha),
   conservando la evidencia de consentimiento, entrega y no interferencia.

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
