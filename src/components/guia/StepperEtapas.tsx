import { motion } from 'motion/react';
import { useMovimiento } from '../../lib/movimiento';

/**
 * Las cuatro etapas de la guía, con su estado.
 *
 * Antes eran cuatro botones que saltaban por ancla: un enlace a `#diagnostico`,
 * `#montaje`… Un enlace no dice dónde estás, sólo te lleva. Y el contador —«2 de 3
 * variables, 3 acciones»— estaba en el carril derecho, que en el tramo de 768 a
 * 1199 px cae al final de la página, a miles de píxeles del control que lo provoca.
 *
 * Ahora el recorrido **está en la guía** y cada etapa dice su estado. Es la misma
 * información que había, puesta donde se usa.
 *
 * Los enlaces conservan el ancla para poder compartir cada etapa de la guía.
 */
export default function StepperEtapas({
  contestadas,
  totalPreguntas,
  totalVariables,
  acciones,
  tarjetas,
  activa,
  catalogoAcciones = false,
}: {
  contestadas: number;
  totalPreguntas: number;
  totalVariables: number;
  acciones: number;
  tarjetas: number;
  /** La etapa en la que se está leyendo ahora. */
  activa: number;
  /**
   * En el HTML exportado no hay montaje marcado, así que `acciones` es el catálogo
   * completo y no un filtro. El calificador evita que «0 acciones» parezca el
   * resultado de la guía cuando en realidad es la ausencia de respuestas.
   */
  catalogoAcciones?: boolean;
}) {
  const { animar, entrada } = useMovimiento();

  /*
   * Las etapas y su ancla.
   *
   * Son **enlaces** y no botones, porque el destino tiene que ser la URL: quien
   * recibe un enlace con `#conocimiento` tiene que llegar a la etapa 3, y un
   * botón que moviera el scroll sin tocar la URL dejaría de poder enlazarse.
   */
  const etapas = [
    { numero: '1', titulo: 'Comprobar', estado: `${totalPreguntas} preguntas`, ancla: 'diagnostico' },
    { numero: '2', titulo: 'Tu montaje', estado: `${contestadas} de ${totalVariables}`, ancla: 'montaje' },
    { numero: '3', titulo: 'Saber', estado: `${tarjetas} tarjetas`, ancla: 'conocimiento' },
    {
      numero: '4',
      titulo: 'Acciones',
      estado: catalogoAcciones ? `${acciones} acciones posibles` : `${acciones} acciones`,
      ancla: 'recomendacion',
    },
  ];

  return (
    <motion.nav
      className="guia-recorrido"
      aria-label="Recorrido de la guía"
      initial={animar ? "oculto" : false}
      animate="visible"
      variants={entrada}
    >
      <ol className="guia-recorrido-lista">
        {etapas.map((etapa, indice) => {
          const esActiva = indice === activa;
          return (
          <li key={etapa.numero}>
            <a
              className={`guia-paso${esActiva ? ' guia-paso--activo' : ''}`}
              href={`#${etapa.ancla}`}
              data-etapa={etapa.ancla}
              aria-label={`${etapa.titulo}: ${etapa.estado}`}
              aria-current={esActiva ? 'step' : undefined}
            >
              <span className="guia-paso-numero" aria-hidden="true">
                {etapa.numero}
              </span>
              <span className="guia-paso-texto">
                <span className="guia-paso-titulo">{etapa.titulo}</span>
                <span className="guia-paso-estado">{etapa.estado}</span>
              </span>
            </a>
          </li>
          );
        })}
      </ol>
    </motion.nav>
  );
}
