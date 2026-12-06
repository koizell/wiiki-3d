import { Link } from 'react-router-dom';
import { GUIAS } from '../lib/guias';
import { AUTOR } from '../content/guias/autor';
import PaginaConfianza, { type SeccionConfianza } from '../components/PaginaConfianza';

/**
 * Páginas de información y transparencia: Acerca de, Contacto y Privacidad.
 *
 * ## Por qué el texto está dentro del código y no en ficheros sueltos
 *
 * Porque las tres son cortas y las tres comparten el mismo esqueleto —un título y
 * secciones con encabezado—, así que separarlas en tres ficheros `md` sólo
 * multiplicaría por tres el código de carga, el esqueleto y las reglas de estilo,
 * a cambio de tres párrafos de contenido. Cuando una de las tres crezca de
 * verdad, ésa se extrae.
 *
 * ## Lo que estas páginas no pueden hacer
 *
 * No pueden afirmar cosas que no sean ciertas. Concretamente, este archivo **no
 * dice que la aplicación no mande datos a nadie**, porque no es verdad: al subir un
 * G-code envía sólo el material, la temperatura de cama, la altura de capa y la
 * configuración de soportes y voladizos al clasificador de Jev. El nombre del
 * archivo y los demás metadatos no se envían. Tampoco promete ausencia de cookies:
 * GA4 puede instalarlas en rutas públicas. La etiqueta externa de AdSense permanece
 * retirada. Sí dice lo que no hay hoy, y lo que habría mañana, distinguiéndolo.
 */

/** Una sección de una de estas páginas. */
type Seccion = SeccionConfianza;

/**
 * Fecha real de la última pasada editorial documentada (2026-11-28), conservada
 * como fecha de contenido. No declara vigencia jurídica ni se renueva automáticamente.
 */
const FECHA_REVISION = '2026-11-28';

/**
 * El canal de contacto: `contacto@wiiki-3d.com`.
 *
 * ## Por qué el dominio y no una bandeja personal
 *
 * Lo que hay detrás es lo que nadie ve desde fuera; lo que se ve en la página es lo
 * que la gente responde, y por eso tiene que ser del dominio. Cloudflare Email
 * Routing reenvía a la bandeja real, y el buzón del dominio es lo único que se
 * escribe en el código.
 *
 * Un sitio que se va a monetizar y que enseña una dirección de correo personal en su
 * página de contacto manda una señal que la revisión de contenido no lee bien: que el
 * proyecto es de alguien suelto y no de una publicación.
 *
 * ## Esta constante y `scripts/verify/wiki.mjs`
 *
 * Las comprobaciones del contacto verifican que el enlace sea un `mailto:` con una
 * dirección dentro, que el texto coincida con él, y que la dirección se lea en el
 * cuerpo de la página. **Ninguna de ellas puede detectar que la dirección sea la
 * equivocada.** Una dirección bien formada que rebota es indistinguible de una que
 * funciona, y ahí es donde queda una página que parece resolver el requisito de
 * AdSense y en realidad no resuelve nada.
 *
 * Ya ha pasado: esta constante fue `hola@wiiki-3d.com` y el enrutado configurado en
 * Cloudflare es `contacto@wiiki-3d.com`. Cuatro comprobaciones automáticas en verde y
 * un `mailto:` que rebotaba.
 *
 * La única defensa que queda es escribirla una vez y contrastarla con la
 * configuración de enrutado antes de publicar. Está anotado en `docs/estado.md`.
 */
const CONTACTO = 'contacto@wiiki-3d.com';
const INSTAGRAM = 'https://www.instagram.com/printelite3d/';
const CUERPO_REPORTE = [
  'URL de la guía:',
  'Comportamiento esperado:',
  'Comportamiento observado:',
  'Material, chapa o máquina (si aplica):',
].join('\n');
const CORREO_REPORTE = `mailto:${CONTACTO}?subject=${encodeURIComponent(
  'Corrección de una guía'
)}&body=${encodeURIComponent(CUERPO_REPORTE)}`;

/** Las secciones de cada página, en el orden en que se leen. */
const PAGINAS: Record<
  'acerca-de' | 'contacto' | 'privacidad' | 'autor' | 'metodologia' | 'terminos',
  { titulo: string; resumen: string; secciones: Seccion[] }
> = {
  'acerca-de': {
    titulo: 'Acerca de wiiki-3d',
    resumen:
      'Qué analiza, qué conserva en tu navegador y cómo las guías convierten un síntoma en acciones con fuentes.',
    secciones: [
      {
        titulo: 'Qué es',
        cuerpo: (
          <>
            <p>
              wiiki-3d analiza archivos G-code y te dice qué lleva dentro: material,
              temperaturas, altura de capa, cuánto filamento consume y cuánto
              tarda. A eso añade una orientación sobre el montaje y un visor 3D.
              La demostración local usa un índice heurístico: no es una probabilidad de
              fallo validada, no verifica la necesidad de soportes ni garantiza el resultado.
            </p>
            <p>
              La lectura del archivo ocurre en tu navegador. El archivo completo
              no se envía para guardarlo. El historial conserva los resultados
              localmente y la aplicación no tiene cuentas ni registro.
            </p>
          </>
        ),
      },
      {
        titulo: 'Del G-code al coste: prueba el analizador',
        cuerpo: (
          <div id="ejemplo-analizador" tabIndex={-1}>
            <p>
              ¿Por qué puede aparecer el tiempo estimado aunque Taller no pueda calcular
              el coste? Compara dos archivos sintéticos de wiiki-3d que imitan los
              comentarios de PrusaSlicer. <strong>No son para imprimir:</strong> sólo
              contienen comentarios, así que el visor no tiene movimientos que dibujar.
            </p>
            <ul>
              <li>
                <a href="/ejemplos/analizador-sintetico-con-gramos.gcode" download>
                  Descargar ejemplo con gramos (.gcode)
                </a>
              </li>
              <li>
                <a href="/ejemplos/analizador-sintetico-sin-gramos.gcode" download>
                  Descargar ejemplo sin gramos (.gcode)
                </a>
              </li>
            </ul>
            <ol>
              <li>
                <strong>Lee los metadatos.</strong>{' '}
                <Link to="/">Abre el analizador en Inicio</Link> y carga el ejemplo con gramos.
                Si no hay ningún archivo abierto, pulsa <strong>Seleccionar Archivo</strong>;
                si ya tienes uno abierto, pulsa <strong>Subir Archivo</strong> en la barra superior.
                En «Metadatos de impresión» verás
                PrusaSlicer (por la firma simulada), PLA, 210 °C en el hotend, 60 °C en
                la cama, <code>0.2 mm</code> de altura de capa y <strong>1 h 30 min</strong>{' '}
                de tiempo estimado. La fila «Filamento» muestra <strong>37.5 g</strong>:
                el valor viene de <code>; filament used [g] = 37.5</code>.
              </li>
              <li>
                <strong>Comprueba la cuenta en Taller.</strong> Pulsa «Calcular el coste
                de filamento» en el resultado y escribe <strong>24</strong> en «Precio
                del filamento (€/kg)». Taller muestra <strong>0,90 €</strong>. Para
                comprobarlo por tu cuenta, convierte 37,5 g en 0,0375 kg y multiplica
                por 24 €/kg. La cifra sólo cubre el filamento; quedan fuera la
                electricidad, la máquina y la mano de obra.
              </li>
              <li>
                <strong>Compara qué pasa cuando falta un dato.</strong> Vuelve a Inicio
                con el primer archivo abierto y usa <strong>Subir Archivo</strong> en la barra
                superior para elegir el ejemplo sin gramos. Sólo se ha quitado el
                comentario de los gramos: sigues viendo el mismo tiempo y los
                mismos ajustes, pero «Filamento» muestra <strong>—</strong> y Taller
                explica que no puede calcular el coste. El guion indica que no hay un
                valor disponible; interpretarlo como 0 g daría un coste de 0 € sin base.
              </li>
            </ol>
            <p>
              Con un archivo real, trata el tiempo y el consumo como estimaciones del
              laminado. Los valores del panel no miden lo que ocurre en la impresora.
              Si faltan los gramos, comprueba el consumo en el resumen del programa con
              el que exportaste el archivo. La{' '}
              <Link to="/wiki/slicer/">guía del slicer</Link> explica de dónde salen
              los datos y cómo revisar lo que se exportó.
            </p>
          </div>
        ),
      },
      {
        titulo: 'Qué hace con tu archivo',
        cuerpo: (
          <p>
            Al leer un G-code, wiiki-3d extrae los metadatos. En demostración local
            no los envía a un clasificador. En modo real envía sólo el material, la
            temperatura de cama, la altura de capa y la configuración de soportes y
            voladizos al servicio de clasificación configurado. El archivo entero,
            el nombre del archivo y los demás metadatos no se envían. Las STL se
            visualizan en 3D y reciben una revisión local de la malla; los OBJ sólo se
            visualizan. Ninguno genera un diagnóstico de G-code ni llamadas al
            clasificador. Un 3MF que sólo contiene una malla se visualiza sin
            análisis. Un 3MF de proyecto con G-code incorporado se analiza como
            G-code y, en modo real, puede enviar esos mismos cinco campos al servicio
            configurado. Está detallado en la <Link to="/privacidad">política de privacidad</Link>.
          </p>
        ),
      },
      {
        titulo: 'La wiki',
        cuerpo: (
          <>
            <p>
              La wiki no son artículos largos. Cada guía se abre por{' '}
              <strong>el síntoma que ves en la pieza</strong> —las esquinas se levantan,
              las capas se sueltan por dentro— y lo primero que hace es comprobar que
              es ese problema y no el de al lado, porque warping y separación entre
              capas se parecen en la foto y no se arreglan con lo mismo.
            </p>
            <p>
              Después tú declaras tu montaje: material, chapa, tamaño, dónde está la
              impresora. Y la guía se estrecha con cada respuesta. Las cifras que no
              apliquen a lo que has marcado desaparecen, y la lista de acciones sale
              con el número concreto y la fuente de donde sale. Los enlaces del panel
              explican los factores de impresión, no validan el índice de la demo como
              probabilidad de fallo.
            </p>
            <p>
              Cada guía termina con lo que <strong>no</strong> resuelve, y con las
              fuentes de las que sale todo. Cuando dos fabricantes se contradicen, la
              guía enseña la contradicción en vez de elegir una y callar la otra.
            </p>
            <p>
              <Link to="/wiki">Empieza por el síntoma que tienes</Link>.
            </p>
          </>
        ),
      },
    ],
  },

  contacto: {
    titulo: 'Contacto',
    resumen:
      'Un buzón de dominio para errores, correcciones y dudas sobre la publicación.',
    secciones: [
      {
        titulo: 'Cómo escribirnos',
        cuerpo: (
          /*
           * El `?:` que había aquí se ha ido con el aviso que lo acompañaba. Con la
           * dirección puesta, una condición que puede ser falsa es una rama que
           * nadie va a ver nunca y que el compilador tiene que seguir comprobando.
           * Si algún día hay que volver a la versión sin canal, se vuelve a
           * escribir entera, y no a mantenerla encendida.
           *
           * El aviso «este canal no está configurado» era lo correcto cuando
           * `CONTACTO` estaba vacío y es incorrecto ahora: la página mentía al revés,
           * diciendo que no había forma de escribir cuando la hay.
           */
          <>
            <p>
              Escríbenos a{' '}
              <a href={`mailto:${CONTACTO}`}>
                <code>{CONTACTO}</code>
              </a>
              . Leemos todo lo que llega, y contestamos los errores de la wiki
              aunque no lleguemos a contestarlo todo lo demás.
            </p>
            <p>
              La marca de esta publicación es <strong>PrintElite3D</strong>. También
              puedes ver lo que publicamos en{' '}
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                Instagram (@printelite3d)
              </a>
              .
            </p>
          </>
        ),
      },
      {
        titulo: 'Reportar una corrección',
        cuerpo: (
          <div
            className="contacto-reporte"
            style={{
              padding: '1rem',
              background: 'var(--bg-panel)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radio-lg)',
            }}
          >
            <p>
              Abre el correo ya preparado e incluye estos datos para que la afirmación
              se pueda localizar y comprobar:
            </p>
            <ol>
              <li><strong>URL de la guía</strong> y apartado concreto.</li>
              <li><strong>Comportamiento esperado</strong> según la fuente o la documentación.</li>
              <li><strong>Comportamiento observado</strong> en la guía o en la herramienta.</li>
              <li><strong>Material, chapa o máquina</strong>, si el caso depende de ellos.</li>
            </ol>
            <a
              href={CORREO_REPORTE}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minWidth: 44,
                minHeight: 44,
                padding: '0.65rem 0.9rem',
                background: 'var(--accent)',
                color: '#fff',
                border: '1px solid var(--accent)',
                borderRadius: 'var(--radio-sm)',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Abrir correo de reporte
            </a>
          </div>
        ),
      },
      {
        titulo: 'Errores en una guía',
        cuerpo: (
          <p>
            Si una guía dice algo que sabes que está mal, dilo. Cada acción lleva la
            fuente de la que sale y cada ficha lleva sus fuentes al pie, así que se
            puede comprobar la afirmación concreta: una fuente que cambió, una cifra
            que se movió, un ajuste que dejó de ser recomendado. Es exactamente el
            tipo de cosa que hay que corregir, y con la URL del hilo o de la página
            llega antes.
          </p>
        ),
      },
    ],
  },

  privacidad: {
    titulo: 'Política de privacidad',
    resumen:
      'Qué ocurre con tus archivos y metadatos, qué se guarda localmente y cómo funcionan la medición y la publicidad prevista.',
    secciones: [
      {
        titulo: 'Responsable del tratamiento',
        cuerpo: (
          <p>
            El responsable de los datos es el titular de <strong>wiiki-3d</strong>. Para
            cualquier cuestión de privacidad escribe a{' '}
            <a href={`mailto:${CONTACTO}`}>{CONTACTO}</a>. Los datos no se venden a
            terceros ni se usan para tomar decisiones automatizadas con efectos
            jurídicos.
          </p>
        ),
      },
      {
        titulo: 'Finalidad y base legal',
        cuerpo: (
          <ul>
            <li>
              <strong>Analizar el archivo que subes</strong> y darte el diagnóstico:
              tu consentimiento al subirlo y la ejecución de lo que pides.
            </li>
            <li>
              <strong>Guardar el historial en tu navegador</strong> (IndexedDB): tu
              consentimiento; los datos no salen de tu dispositivo salvo que se
              envíen al clasificador.
            </li>
            <li>
              <strong>Servir y proteger el sitio</strong> (GitHub Pages): interés
              legítimo en entregar las páginas y evitar abusos.
            </li>
            <li>
              <strong>Medir la audiencia con Google Analytics</strong>, según el
              estado de consentimiento descrito en Cookies y seguimiento.
            </li>
            <li>
              <strong>Publicidad</strong>, si se activa: consentimiento, que podrás
              dar o retirar en el aviso.
            </li>
          </ul>
        ),
      },
      {
        titulo: 'Conservación',
        cuerpo: (
          <p>
            El historial permanece en tu navegador hasta que lo borres. Los plazos
            de conservación del proveedor del clasificador no están acreditados desde
            este repositorio. Los registros de conexión del alojamiento se conservan
            el tiempo que exijan la ley y la operación del servicio.
          </p>
        ),
      },
      {
        titulo: 'Qué guardamos',
        cuerpo: (
          <>
            <p>
              wiiki-3d guarda un historial local de los análisis completados en
              <strong> IndexedDB</strong>, una base de datos de tu navegador.
              Conserva el nombre y tamaño del archivo, su tipo, la fecha, los
              metadatos extraídos y el resultado de la clasificación. No guarda
              el archivo completo ni su geometría y no lo sincroniza con otros dispositivos.
            </p>
            <p>
              Cerrar la pestaña no borra ese historial. Puedes eliminar una entrada
              o vaciarlo desde <Link to="/historial" reloadDocument>Historial</Link>, o borrar los
              datos del sitio en tu navegador. El navegador también puede eliminar
              estos datos; si no permite el almacenamiento, el historial no funciona.
              No hay cuentas de usuario.
            </p>
          </>
        ),
      },
      {
        titulo: 'Qué sale de tu navegador',
        cuerpo: (
          <>
            <p>
              Al subir un <strong>G-code</strong> —o abrir un 3MF de proyecto que lo
              lleva incorporado—, la aplicación envía sólo el material, la
              temperatura de cama, la altura de capa y la configuración de soportes y
              voladizos a un servicio de análisis cuando está configurado el servicio
              real; en caso contrario, la clasificación se calcula localmente y no se
              hace ese envío.
            </p>
            <p>
              El envío se realiza primero a un servicio intermedio propio y de ahí al
              servicio de análisis. El nombre del archivo y los metadatos no
              relacionados con esos cinco campos no se envían. Los archivos que no se
              analizan no se envían al servicio de clasificación. Los 3MF de sólo
              malla y los OBJ no se analizan; los STL reciben una revisión local de
              malla. Ninguno de estos formatos se analiza como G-code ni se envía al
              servicio de clasificación.
            </p>
          </>
        ),
      },
      {
        titulo: 'Cookies y seguimiento',
        cuerpo: (
          <>
            <p>
              Este sitio mide audiencia con <strong>Google Analytics (GA4)</strong> a través de la etiqueta de Google. GA4 no se carga en las rutas <code>/historial</code> y <code>/proyectos</code>. En el <strong>Espacio Económico Europeo, Reino Unido y Suiza</strong> la configuración inicial de analítica tiene el <strong>consentimiento denegado por defecto</strong>. La etiqueta de medición se carga también en ese estado, que no equivale a ausencia de comunicaciones con Google. <strong>Fuera de esas regiones</strong> la medición se activa por defecto y GA4 puede instalar sus cookies de analítica (<code>_ga</code> y <code>_ga_*</code>) para distinguir visitas y sesiones; puedes borrarlas o bloquearlas desde los controles de tu navegador. El historial de análisis sigue en <strong>IndexedDB</strong>, no en cookies, y no hay cuentas de usuario.
            </p>
            <p>
              El sitio se sirve desde <strong>GitHub Pages</strong>, que como
              cualquier alojamiento puede registrar datos de conexión —dirección IP,
              agente de navegador y la página pedida— para servirla y proteger el servicio. Sobre cómo usa Google estos datos, consulta su <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">política de privacidad</a> y <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">cómo usa la información de sitios que usan sus servicios</a>.
            </p>
          </>
        ),
      },
      {
        titulo: 'Publicidad',
        cuerpo: (
          <>
            <p>
              <strong>Wiiki 3D no carga anuncios de AdSense.</strong> Antes de activar
              anuncios, comprobaremos el aviso de consentimiento y dónde pueden aparecer.
              También actualizaremos esta política.
            </p>
            <p>
              Si se activa AdSense, <strong>terceros —incluido Google— podrán colocar y leer cookies</strong>{' '}
              en tu navegador. Según el consentimiento aplicable, Google y sus socios
              podrían usar cookies e identificadores para mostrar y medir anuncios,
              incluso a partir de visitas a este y otros sitios. La publicidad puede
              implicar el tratamiento de la URL de la página, la dirección IP y datos
              del navegador. Los archivos que subas no se usarán con fines publicitarios.
              Consulta las{' '}
              <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
                políticas de publicidad de Google
              </a>{' '}y{' '}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
                cómo usa Google los datos de sitios que utilizan sus servicios
              </a>.
            </p>
          </>
        ),
      },
      {
        titulo: 'Tus opciones',
        cuerpo: (
          <>
            <p>
              Puedes elegir qué cookies admite tu navegador y ajustar la personalización
              de anuncios de Google en sus{' '}
              <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">
                ajustes de anuncios
              </a>
              . Para borrar los análisis guardados en este dispositivo, ve a{' '}
              <Link to="/historial" reloadDocument>Historial</Link>.
            </p>
            <p>
              Los ajustes de anuncios de Google no controlan las cookies de analítica.
              Puedes borrarlas o bloquearlas desde tu navegador por separado.
            </p>
          </>
        ),
      },
      {
        titulo: 'Destinatarios y transferencias internacionales',
        cuerpo: (
          <>
            <p>
              Google recibe datos de medición mediante Google Analytics, según el
              estado de consentimiento descrito en Cookies y seguimiento.
              GitHub Pages puede tratar datos de conexión para servir el sitio.
              Cuando el servicio real de análisis está activo, su proveedor recibe
              los metadatos indicados en esta política.
            </p>
            <p>
              Google puede tratar los datos de medición en servidores fuera del
              Espacio Económico Europeo. Consulta la{' '}
              <a href="https://policies.google.com/privacy/frameworks" target="_blank" rel="noopener noreferrer">
                información de Google sobre transferencias internacionales
              </a>
              .
            </p>
            <p>
              Si se activa la publicidad, <strong>Google y sus socios</strong>{' '}
              podrán recibir datos publicitarios y tratarlos fuera del Espacio
              Económico Europeo. Este uso futuro es distinto de la medición actual
              con Google Analytics.
            </p>
          </>
        ),
      },
      {
        titulo: 'Tus derechos',
        cuerpo: (
          <>
            <p>
              Puedes <strong>acceder, rectificar, suprimir, limitar u oponerte</strong>{' '}
              al tratamiento de tus datos, pedir su <strong>portabilidad</strong> y
              retirar el consentimiento cuando lo haya, escribiendo a{' '}
              <a href={`mailto:${CONTACTO}`}>{CONTACTO}</a>. Si no se atienden, puedes
              reclamar ante la{' '}
              <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
                Agencia Española de Protección de Datos (AEPD)
              </a>
              .
            </p>
            <p>
              Como el historial vive en tu navegador, el control más directo es local:
              bórralo desde <Link to="/historial" reloadDocument>Historial</Link>.
            </p>
          </>
        ),
      },
      {
        titulo: 'Cambios en esta política',
        cuerpo: (
          <p>
            Cuando se active la publicidad, o cambie la herramienta de analítica,
            esta página se actualizará para decirlo <strong>antes</strong> de que el
            cambio llegue al sitio publicado. Lo que lees aquí describe lo que el
            código hace hoy, no lo que podría llegar a hacer.
          </p>
        ),
      },
    ],
  },
  autor: {
    titulo: 'Quién escribe en wiiki-3d',
    resumen:
      'La firma editorial, el proceso de revisión y el catálogo de guías publicadas.',
    secciones: [
      {
        titulo: 'Quién está detrás',
        cuerpo: (
          <>
            <p>
              <strong>{AUTOR.nombre}</strong> es una publicación independiente sobre impresión 3D. Detrás hay una persona, no un equipo ni una redacción, y puedes escribirle a <a href={`mailto:${CONTACTO}`}>{CONTACTO}</a>, el buzón del dominio que llega a quien escribe. Si una guía se equivoca o una fuente cambia, ese correo es la vía directa para corregirlo, y se responde.</p>
            <p>
              No se oculta que haya alguien real detrás: la transparencia es que se puede contactar. Lo que no se publica es su nombre en cada ficha.
            </p>
            <p>
              La marca bajo la que se publica es <strong>PrintElite3D</strong>. Si
              quieres ver el trabajo fuera de esta wiki, está en{' '}
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                Instagram (@printelite3d)
              </a>
              . La firma de las guías sigue siendo <strong>{AUTOR.nombre}</strong>.
            </p>
          </>
        ),
      },
      {
        titulo: 'Cómo se hace cada guía',
        cuerpo: (
          <>
            <p>
              Cuatro pasos, y ninguno se salta. Se recogen fuentes primarias —fichas de
              fabricante y bases de conocimiento—; se extraen sólo las afirmaciones que
              esas fuentes respaldan; se redactan como un instrumento que calcula la
              recomendación según tu montaje; y se revisan contra las fuentes antes de
              publicar.
            </p>
            <p>
              Cuando dos fabricantes se contradicen, la guía enseña la contradicción en
              vez de elegir una y callar la otra. Ninguna cifra aparece sin la fuente de
              la que sale.
            </p>
            <p>
              El método completo —qué se comprueba, qué no se promete y cómo se corrige
              un error— está en <Link to="/metodologia">cómo se verifica una guía</Link>.
            </p>
          </>
        ),
      },
      {
        titulo: 'Las guías publicadas',
        cuerpo: (
          <ul className="autor-guias">
            {GUIAS.map((g) => (
              <li key={g.slug}>
                <Link to={`/wiki/${g.slug}`}>{g.sintoma}</Link> · {g.minutos} min
              </li>
            ))}
          </ul>
        ),
      },
    ],
  },
  metodologia: {
    titulo: 'Cómo se verifica una guía',
    resumen:
      'Cómo se seleccionan las fuentes, se declaran los límites y se corrigen los errores antes de publicar.',
    secciones: [
      {
        titulo: 'Qué puedes esperar',
        cuerpo: (
          <>
            <p>
              Cada afirmación técnica de <Link to="/wiki">una guía</Link> apunta a la fuente de la que sale: una
              ficha de fabricante, una base de conocimiento o, cuando no hay nada mejor,
              un foro identificado como tal. La guía no copia la fuente: extrae lo que
              sostiene y declara su alcance.
            </p>
            <p>
              Cuando dos fuentes se contradicen, se muestran las dos y se explica el
              matiz. Cuando ninguna responde, la guía lo dice en vez de rellenar el hueco
              con una recomendación inventada.
            </p>
          </>
        ),
      },
      {
        titulo: 'Qué no encontrarás aquí',
        cuerpo: (
          <>
            <p>
              Esta publicación no tiene un laboratorio propio ni presenta como prueba una
              fotografía que no haya hecho. Tampoco publica cifras de máquinas que no
              haya podido contrastar con su ficha.
            </p>
            <p>
              Eso significa que una guía puede ser correcta y, aun así, no cubrir tu caso:
              la impresora, la versión del slicer y el lote de filamento cambian el
              resultado. Los límites se declaran en cada guía en vez de prometer una
              precisión que no existe.
            </p>
          </>
        ),
      },
      {
        titulo: 'Cómo se comprueba antes de publicar',
        cuerpo: (
          <>
            <p>
              La revisión tiene seis comprobaciones, y una guía no se publica si falla
              una:
            </p>
            <ol>
              <li>Que la pregunta y el alcance estén claros: qué problema resuelve y qué deja fuera.</li>
              <li>Que cada afirmación se pueda localizar en una fuente, con archivo y fecha.</li>
              <li>Que la atribución sea correcta: qué dice el fabricante, qué dice un foro y qué es inferencia.</li>
              <li>Que las reglas no se apliquen fuera de su material o su máquina.</li>
              <li>Que los enlaces, los slugs y las fechas sean reales.</li>
              <li>Que haya valor propio y no relleno.</li>
            </ol>
          </>
        ),
      },
      {
        titulo: 'Un error real, corregido',
        cuerpo: (
          <>
            <p>
              En la revisión de <Link to="/wiki/warping-pla/">la guía de warping</Link> se encontraron dos citas entre comillas
              que no eran literales y una regla que recomendaba abrir la cámara también
              para ABS y PC, cuando esas fuentes piden lo contrario.
            </p>
            <p>
              Se corrigieron las tres cosas, se añadieron las fuentes que faltaban y la
              guía se volvió a revisar antes de publicarse. El informe de la primera
              revisión y el de la segunda se conservan y se pueden pedir por correo. Un método que no
              enseña sus correcciones no es un método: es una promesa.
            </p>
          </>
        ),
      },
      {
        titulo: 'Cómo se corrige hoy',
        cuerpo: (
          <>
            <p>
              Si una guía se equivoca, escribe a{' '}
              <a href={`mailto:${CONTACTO}`}>{CONTACTO}</a>. La corrección se aplica, se
              cambia la fecha de actualización y se dice qué cambió. No se reescribe una
              guía entera para tapar un error: se corrige el punto y se deja rastro.
            </p>
            <p>
              Las fechas no se renuevan por renovar. Una guía mantiene su fecha mientras el
              contenido siga siendo cierto; cuando cambia una recomendación, cambia la
              fecha.
            </p>
          </>
        ),
      },
      {
        titulo: 'La herramienta también declara sus límites',
        cuerpo: (
          <>
            <p>
              <Link to="/">El análisis de G-code</Link> se ejecuta en tu navegador y lee lo que el archivo
              dice: material, temperaturas, altura de capa, filamento y tiempo. No adivina
              la marca de la máquina ni la calidad de la impresión.
            </p>
            <p>
              La calculadora de coste usa los gramos del archivo y el precio que tú
              indicas; no incluye electricidad, mano de obra ni amortización. Son límites
              del cálculo, no letra pequeña.
            </p>
          </>
        ),
      },
    ],
  },
  terminos: {
    titulo: 'Términos de servicio',
    resumen:
      'Condiciones de uso, propiedad, límites y servicios de terceros.',
    secciones: [
      {
        titulo: 'Qué ofrece wiiki-3d',
        cuerpo: (
          <>
            <p>
              wiiki-3d es una aplicación web para analizar archivos G-code y archivos
              3MF con G-code incorporado, visualizar modelos STL, 3MF y OBJ, calcular el
              coste de material a partir de los gramos del archivo y consultar guías de
              impresión 3D con sus fuentes. Se ofrece tal cual está, sin garantía de
              disponibilidad continua ni de ausencia de errores.
            </p>
            <p>
              El análisis se ejecuta en tu navegador. El archivo completo no se envía
              para guardarlo. En modo real se envían sólo cinco campos al servicio de
              clasificación, como se detalla en la{' '}
              <Link to="/privacidad">política de privacidad</Link>.
            </p>
          </>
        ),
      },
      {
        titulo: 'Uso aceptable',
        cuerpo: (
          <>
            <p>
              Puedes usar la herramienta para tus propios archivos y fines personales o
              profesionales. No puedes usarla para intentar vulnerar el servicio, enviar
              archivos maliciosos, realizar ingeniería inversa del clasificador ni
              automatizar peticiones de forma que degrade el servicio para otros.
            </p>
            <p>
              Los resultados del análisis son una orientación basada en los metadatos
              del archivo. No sustituyen la verificación de tu impresora, tu slicer ni
              tus ajustes. La decisión final de imprimir, y sus consecuencias, son tuyas.
            </p>
          </>
        ),
      },
      {
        titulo: 'Propiedad intelectual',
        cuerpo: (
          <>
            <p>
              El código de la aplicación, el diseño y las guías de la wiki son propiedad
              de wiiki-3d. Puedes citar fragmentos de las guías con atribución y enlace
              a la fuente. Las guías incluyen citas de terceros (fabricantes y foros)
              que pertenecen a sus autores y se reproducen con fines informativos.
            </p>
            <p>
              Los archivos que subes siguen siendo tuyos. wiiki-3d no reclama derechos
              sobre ellos y no los almacena.
            </p>
          </>
        ),
      },
      {
        titulo: 'Limitación de responsabilidad',
        cuerpo: (
          <>
            <p>
              wiiki-3d no se hace responsable de los daños derivados del uso de la
              herramienta, de la interpretación de sus resultados ni de las decisiones de
              impresión tomadas a partir de ellos. Tampoco responde de la pérdida de
              datos locales, ya que el historial vive en tu navegador y puede borrarse
              por acción tuya o del propio navegador.
            </p>
            <p>
              Las guías declaran sus fuentes y sus límites. Cuando una guía se equivoca,
              se corrige y se actualiza la fecha, pero no se garantiza que todo el
              contenido esté completo o libre de errores en todo momento.
            </p>
          </>
        ),
      },
      {
        titulo: 'Servicio de terceros',
        cuerpo: (
          <>
            <p>
              La aplicación puede usar servicios de terceros (alojamiento, analítica,
              clasificación) sujetos a sus propios términos. El uso de esos servicios se
              rige por sus condiciones, además de por esta política. La lista de
              destinatarios está en la{' '}
              <Link to="/privacidad">política de privacidad</Link>.
            </p>
          </>
        ),
      },
      {
        titulo: 'Cambios y contacto',
        cuerpo: (
          <>
            <p>
              Estos términos pueden actualizarse. Los cambios significativos se
              reflejarán en esta página antes de que entren en vigor. Para cualquier
              consulta o reclamación, escribe a{' '}
              <a href={`mailto:${CONTACTO}`}>{CONTACTO}</a>.
            </p>
            <p>
              Estos términos se rigen por la legislación española. Para cualquier
              controversia, las partes se someten a los juzgados y tribunales que
              correspondan.
            </p>
          </>
        ),
      },
    ],
  },
};

const FECHAS_REVISION: Partial<Record<keyof typeof PAGINAS, string>> = {
  'acerca-de': '2026-12-05',
  privacidad: '2026-12-03',
};

export default function InfoRoute({ pagina }: { pagina: keyof typeof PAGINAS }) {
  const { titulo, resumen, secciones } = PAGINAS[pagina];

  return (
    <PaginaConfianza
      titulo={titulo}
      resumen={resumen}
      fechaRevision={FECHAS_REVISION[pagina] ?? FECHA_REVISION}
      secciones={secciones}
    />
  );
}
