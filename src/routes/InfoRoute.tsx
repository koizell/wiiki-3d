import { Link } from 'react-router-dom';
import { GUIAS } from '../lib/guias';
import { AUTOR } from '../content/guias/autor';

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
 * G-code envía sus metadatos —incluido el nombre del archivo— al clasificador de
 * Jev. Tampoco dice que no habrá cookies, porque en cuanto haya publicidad las
 * habrá: puesto el script de AdSense, algunas dejan de ser nuestras. Sí dice lo que
 * no hay hoy, y lo que habría mañana, distinguiéndolo.
 */

/** Una sección de una de estas páginas. */
interface Seccion {
  titulo: string;
  cuerpo: React.ReactNode;
}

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

/** Las secciones de cada página, en el orden en que se leen. */
const PAGINAS: Record<'acerca-de' | 'contacto' | 'privacidad' | 'autor' | 'metodologia', { titulo: string; secciones: Seccion[] }> = {
  'acerca-de': {
    titulo: 'Acerca de wiiki-3d',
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
        titulo: 'Qué hace con tu archivo',
        cuerpo: (
          <p>
            Al leer un G-code, wiiki-3d extrae los metadatos. En demostración local
            no los envía a un clasificador. En modo real envía <strong>sólo esos
            metadatos</strong> al servicio de clasificación configurado. El archivo
            entero no se envía, pero <strong>el nombre del archivo sí forma parte
            del envío en modo real</strong>. Las
            STL y los 3MF no se analizan y no generan ninguna llamada. Está
            detallado en la <Link to="/privacidad">política de privacidad</Link>.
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
            El historial permanece en tu navegador hasta que lo borres. Los metadatos
            enviados al clasificador se usan para responder y no se conservan con fines
            propios más allá de esa respuesta. Los registros de conexión del
            alojamiento se conservan el tiempo que exijan la ley y la operación del
            servicio.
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
              o vaciarlo desde <Link to="/historial">Historial</Link>, o borrar los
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
              Al subir un archivo <strong>G-code</strong>, la aplicación envía sus
              metadatos de impresión —material, temperaturas, altura de capa, tiempo
              y filamento— a un servicio de análisis cuando está configurado el servicio real; en
              caso contrario, la clasificación se calcula localmente y no se
              hace ese envío.
            </p>
            <p>
              El envío se realiza primero a un servicio intermedio propio y de ahí al
              servicio de análisis. Dos cosas conviene que sepas: <strong>el
              nombre del archivo forma parte de los metadatos enviados</strong>, y{' '}
              <strong>los archivos que no se analizan no se envían al servicio de clasificación</strong>.
            </p>
          </>
        ),
      },
      {
        titulo: 'Cookies y seguimiento',
        cuerpo: (
          <>
            <p>
              Este sitio mide audiencia con <strong>Google Analytics (GA4)</strong> a través de la etiqueta de Google. En el <strong>Espacio Económico Europeo, Reino Unido y Suiza</strong> la configuración inicial de analítica tiene el <strong>consentimiento denegado por defecto</strong>. La etiqueta de medición se carga también en ese estado, que no equivale a ausencia de comunicaciones con Google. <strong>Fuera de esas regiones</strong> la medición se activa por defecto y GA4 puede instalar sus cookies de analítica (<code>_ga</code> y <code>_ga_*</code>) para distinguir visitas y sesiones; puedes borrarlas o bloquearlas desde los controles de tu navegador. El historial de análisis sigue en <strong>IndexedDB</strong>, no en cookies, y no hay cuentas de usuario.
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
              <strong>Hoy esta aplicación no muestra publicidad.</strong> El sitio
              está en revisión de Google AdSense y ya carga su etiqueta. Cargarla
              no sustituye la configuración ni la comprobación de la gestión del
              consentimiento antes de activar anuncios.
            </p>
            <p>
              Está previsto publicitar mediante <strong>Google AdSense</strong>. Si
              se activa, <strong>Google y sus socios</strong> actuarán como terceros
              y podrán usar cookies —incluida la de DoubleClick— para mostrarte
              anuncios según tus visitas anteriores a este y a otros sitios, según el
              consentimiento aplicable. Los anuncios pueden procesar la URL de la
              página, la dirección IP y datos del navegador. No se enviará el archivo
              subido como dato publicitario. Antes de activar anuncios se actualizará
              esta política y se configurará la gestión del consentimiento que
              corresponda. Consulta las{' '}
              <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
                políticas de publicidad de Google
              </a>.
            </p>
          
            <p>
              Con los anuncios activos, <strong>terceros —incluido Google— podrán colocar y leer cookies</strong> en tu navegador, junto con identificadores de terceros, para servir y medir los anuncios según tu consentimiento.
              Puedes revisar cómo usa Google los datos de los sitios que usan sus servicios en{' '}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">«Cómo usa Google la información de sitios y aplicaciones que utilizan sus servicios»</a>.
            </p></>
        ),
      },
      {
        titulo: 'Tus opciones',
        cuerpo: (
          <>
            <p>
              Puedes gestionar qué permite Google con tu actividad publicitaria en{' '}
              <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">
                los ajustes de anuncios de Google
              </a>
              , y qué cookies acepta este sitio desde los controles de tu navegador.
              Borrar el historial local no depende de ningún servidor: está en{' '}
              <Link to="/historial">Historial</Link>.
            </p>
            <p>
              Lo que un editor tiene que declarar sobre el consentimiento está en{' '}
              <a href="https://support.google.com/adsense/answer/1348695" target="_blank" rel="noopener noreferrer">
                la ayuda de AdSense sobre el consentimiento
              </a>
              .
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
              bórralo desde <Link to="/historial">Historial</Link>.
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
              <Link to="/taller">El análisis de G-code</Link> se ejecuta en tu navegador y lee lo que el archivo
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
};

export default function InfoRoute({ pagina }: { pagina: keyof typeof PAGINAS }) {
  const { titulo, secciones } = PAGINAS[pagina];

  return (
    <article className="wiki-info">
      <h1>{titulo}</h1>
      {secciones.map((s) => (
        <section key={s.titulo}>
          <h2>{s.titulo}</h2>
          {s.cuerpo}
        </section>
      ))}
    </article>
  );
}
