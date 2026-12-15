import { Link } from 'react-router-dom';
import '../estilos/validacion.css';

/**
 * Ruta de validación: todavía sin evidencia.
 *
 * Esta página existió como un cascarón con datos vacíos: anunciaba «casos
 * reales con fotos» y una matriz de aciertos, pero no había un solo caso
 * detrás. Aquí no se inventan: mientras no haya casos documentados, la
 * página dice eso y nada más —qué se recogerá, con qué protocolo y con
 * qué límites— y queda fuera del índice (ver `noindex` en `src/lib/seo.ts`).
 *
 * Cuando un caso real exista, se añadirá con su flujo completo
 * (entrada → análisis → resultado) y sus fotos, y esta página pasará a
 * describir datos que existen.
 */
interface ValidacionRouteProps {
  exportEstatico?: boolean;
}

export default function ValidacionRoute({ exportEstatico = false }: ValidacionRouteProps) {
  // El texto es el mismo con y sin JavaScript: no se carga nada.
  void exportEstatico;

  return (
    <article className="validacion">
      <header>
        <h1>Validación del analizador</h1>
        <p>
          Todavía no hay casos reales publicados en esta página, así que tampoco
          hay una matriz de aciertos que enseñar. El analizador es una
          herramienta de demostración: extrae los metadatos que el slicer
          escribió en el G-code y sugiere la guía que explica cada síntoma.
          Presentarlo como validado sería inventar una evidencia que no existe.
        </p>
      </header>

      <section aria-labelledby="validacion-que-contra">
        <h2 id="validacion-que-contra">Qué tendría que cumplir un caso para publicarse aquí</h2>
        <ul>
          <li>
            <strong>Entrada declarada:</strong> el material y el síntoma tal como
            los reportó quien imprimió, con impresora, filamento, slicer y fecha.
          </li>
          <li>
            <strong>Análisis tal como salió:</strong> qué metadatos leyó el
            analizador del archivo y qué guías sugirió, sin corregirlos después.
          </li>
          <li>
            <strong>Resultado real:</strong> qué pasó en la impresión de verdad,
            con foto cuando exista. Si falló, el caso se publica como fallo.
          </li>
        </ul>
        <p>
          La <Link to="/metodologia">metodología</Link>{' '}
          es la que ya se aplica a las guías: cada afirmación con su fuente,
          las contradicciones a la vista y los límites declarados.
        </p>
      </section>

      <section aria-labelledby="validacion-limitaciones">
        <h2 id="validacion-limitaciones">Limitaciones ya conocidas</h2>
        <ul>
          <li>
            <strong>El índice de riesgo es orientativo.</strong> En modo de
            demostración no es una probabilidad de fallo validada ni sustituye
            a laminar y supervisar la primera capa.
          </li>
          <li>
            <strong>El entorno no está controlado.</strong> Temperatura
            ambiente, humedad, secado del filamento y calibración dependen de
            cada usuario y cambian el resultado.
          </li>
          <li>
            <strong>Los casos de uso real no son un laboratorio.</strong> Aunque
            se publiquen, serán observaciones sin repeticiones estadísticas:
            ilustran el flujo entrada → análisis → resultado, no generalizan a
            todas las impresoras, filamentos ni geometrías.
          </li>
        </ul>
      </section>

      <p>
        ¿Tienes un caso documentado —con fotos y ajustes— que quieras aportar?
        Escríbenos a{' '}
        <a href="mailto:contacto@wiiki-3d.com">contacto@wiiki-3d.com</a>{' '}
        siguiendo la plantilla de{' '}
        <Link to="/contacto">correcciones de las guías</Link>. Sin caso real, esta
        página seguirá diciendo que no lo hay.
      </p>
    </article>
  );
}
