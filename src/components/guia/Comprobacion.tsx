import type { Comprobacion as ComprobacionGuia } from '../../content/guias/tipos';

/**
 * Las observaciones explican las dos opciones antes de elegir y permanecen
 * disponibles después. La selección es opcional y no añade un diagnóstico:
 * los textos y las claves si/no siguen siendo los de la guía.
 */
export default function Comprobacion({
  comprobacion,
  respuesta,
  onResponder,
}: {
  comprobacion: ComprobacionGuia;
  /** La respuesta dada, o `undefined` si no se ha contestado. */
  respuesta?: 'si' | 'no';
  onResponder: (respuesta: 'si' | 'no') => void;
}) {
  return (
    <li className="comprobacion">
      <p className="comprobacion-mira">{comprobacion.mira}</p>

      <div className="comprobacion-botones" role="group" aria-label={`Responde a: ${comprobacion.mira}`}>
        {(['si', 'no'] as const).map((opcion) => {
          const seleccionada = respuesta === opcion;
          return (
            <button
              key={opcion}
              type="button"
              className={`comprobacion-boton comprobacion-boton--${opcion}${seleccionada ? ' comprobacion-boton--activo' : ''}`}
              aria-pressed={seleccionada}
              onClick={() => onResponder(opcion)}
            >
              <span className="comprobacion-cara">{comprobacion[opcion]}</span>
              <span className="comprobacion-seleccion" aria-hidden="true">
                {seleccionada ? '✓ Seleccionada' : ''}
              </span>
            </button>
          );
        })}
      </div>
    </li>
  );
}
