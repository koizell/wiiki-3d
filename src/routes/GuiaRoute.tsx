import { useEffect, useMemo, useRef } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import DibujoSintoma from '../components/DibujoSintoma';
import DiagnosticoGuia from '../components/DiagnosticoGuia';
import { Negrita } from '../components/Negrita';
import TuArchivo from '../components/TuArchivo';
import EsquemaTorreTemperatura from '../components/EsquemaTorreTemperatura';
import Comprobacion from '../components/guia/Comprobacion';
import ReadoutAccion from '../components/guia/ReadoutAccion';
import StepperEtapas from '../components/guia/StepperEtapas';
import TarjetaConocimiento from '../components/guia/TarjetaConocimiento';
import TarjetaVariable from '../components/guia/TarjetaVariable';
import { etiquetaCampo } from '../lib/tu-archivo';
import { registrarEvento } from '../lib/analitica';
import { actualizarSeo, seoGuia } from '../lib/seo';
import { fechaLarga } from '../lib/formato';
import {
  compararValor,
  conocimientoVisible,
  guiaPorSlug,
  precontestar,
  reglasQueSalen,
  variablesEnOrden,
} from '../lib/guias';
import { useAnalysis } from '../state/useAnalysis';
import { useGuiaEstado } from '../state/useGuia';
import { useInicioGuia, useResultadoGuiaVisto } from '../state/useMedicionGuia';
import { ContextoMovimiento } from '../state/movimiento-contexto';
import { useEtapaActiva } from '../state/useEtapaActiva';
import type { Guia, Regla, Variable } from '../content/guias/tipos';
import type { ProjectMetadata } from '../services/types';

/**
 * Guía interactiva de cuatro etapas. En exportación estática se publica el
 * recetario completo, sin movimiento y con los desplegables abiertos.
 */
export default function GuiaRoute({ exportEstatico = false }: { exportEstatico?: boolean } = {}) {
  const { slug } = useParams();
  const { hash } = useLocation();
  const guia = guiaPorSlug(slug);
  const slugAnterior = useRef<string | undefined>(undefined);
  const { metadata } = useAnalysis();
  const {
    elegidas,
    alternar: alternarVariable,
    setElegidas,
    limpiar,
    diferencial,
    alternarDiferencial,
  } = useGuiaEstado();

  /*
   * Limpia al cambiar de guía y precontesta una vez con los metadatos de entrada.
   * `metadata` no es dependencia para no reescribir decisiones del usuario.
   */
  useEffect(() => {
    if (slugAnterior.current !== slug) {
      slugAnterior.current = slug ?? undefined;
      limpiar();
    }
    setElegidas(guia ? precontestar(guia, metadata) : {});
    // `metadata` se lee pero no se sigue a propósito: ver el comentario de arriba.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, guia]);

  useInicioGuia(guia, exportEstatico);
  useEffect(() => {
    actualizarSeo(
      guia
        ? seoGuia(guia)
        : {
            path: `/wiki/${slug ?? ''}/`,
            title: 'Guía no encontrada | wiiki-3d',
            description:
              'Esta guía no existe. Vuelve al índice para ver los problemas que sí están cubiertos.',
            noindex: true,
          }
    );
  }, [guia, slug]);
  // La guía puede llegar después del hash por lazy loading. Antes de desplazar,
  // abre sólo los desplegables que contienen el destino para que no quede oculto.
  useEffect(() => {
    if (!hash || !guia) return;
    const frame = requestAnimationFrame(() => {
      const destino = document.getElementById(hash.slice(1));
      if (!destino) return;
      let detalles = destino.closest('details');
      while (detalles) {
        detalles.open = true;
        detalles = detalles.parentElement?.closest('details') ?? null;
      }
      destino.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, guia]);
  const reglas = useMemo(() => (guia ? reglasQueSalen(guia, elegidas) : []), [guia, elegidas]);
  // Sin ninguna respuesta no hay caso que filtrar: se enseña el catálogo
  // completo (las tarjetas y las acciones, con sus condiciones), igual que
  // en la exportación estática. Filtrar con el estado vacío dejaba la
  // etapa 4 en «no sale ninguna acción» y la 3 en un subconjunto: la
  // primera vista con JavaScript era más pobre que la sin él, y quien
  // llega desde un buscador o un revisor no ha marcado nada todavía.
  const sinRespuestas = Object.keys(elegidas).length === 0;
  const tarjetas = useMemo(
    () => (guia ? (sinRespuestas ? guia.conocimiento : conocimientoVisible(guia, elegidas)) : []),
    [guia, elegidas, sinRespuestas]
  );
  /**
   * En qué etapa se está leyendo.
   *
   * El recorrido de arriba no sólo dice dónde está cada etapa: dice **dónde
   * estás**, que con cuatro etapas apiladas es lo que se pierde al bajar.
   *
   * **El hook va antes del `return` de guía inexistente**, y no por gusto: los
   * hooks se llaman en el mismo orden en cada render, y aquí el orden depended
   * de si la guía ha llegado. La guía puede llegar después por lazy loading, así
   * que ese `return` sí se puede cruzar entre dos renders: con el hook debajo,
   * React vería un render con un hook y el siguiente sin él, y lo que eso
   * produce es un error de «los hooks se han llamado en un orden distinto» en
   * mitad de la lectura, no una pantalla en blanco.
   *
   * Los cuatro `id` son los de las cuatro etapas del contrato y **son los mismos
   * en todas las guías**, así que el hook puede llamarse sin mirar la guía.
   */
  const etapaActiva = useEtapaActiva(['diagnostico', 'montaje', 'conocimiento', 'recomendacion']);
  if (!guia) {
    return (
      <div className="guia guia--vacia">
        <div className="guia-caja">
          <h1>Esa guía no existe</h1>
          <p>
            El enlace que has seguido no lleva a ninguna guía escrita.{' '}
            <Link className="guia-enlace" to="/wiki">
              Vuelve al índice
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const contestadas = guia.variables.filter((v) => elegidas[v.id] !== undefined).length;

  const contenido = (
    <div className="guia guia--rediseno" key={guia.slug}>
      <Cabecera guia={guia} />

      {/*
        El recorrido con los contadores.

        Son **enlaces**, no botones: el destino sigue siendo `#diagnostico`,
        `#montaje`…, y quien recibe un enlace con un ancla llega al mismo sitio que
        quien está interactuando. Un botón que moviera el scroll sin cambiar la URL
        dejaría de poder enlazarse a una etapa.
      */}
      <StepperEtapas
        contestadas={contestadas}
        totalPreguntas={guia.diferencial.comprobaciones.length}
        totalVariables={guia.variables.length}
        acciones={exportEstatico || sinRespuestas ? guia.reglas.length : reglas.length}
        tarjetas={tarjetas.length}
        activa={etapaActiva}
        catalogoAcciones={exportEstatico || sinRespuestas}
      />

      <EtapaDiferencial
        guia={guia}
        diferencial={diferencial}
        onResponder={alternarDiferencial}
      />

      <details className="guia-contexto guia-contexto--despues">
        <summary>Entender el problema</summary>
        {guia.resumenExtra && <p className="guia-contexto-extra">{guia.resumenExtra}</p>}
        <p className="guia-entrada">{guia.entrada}</p>
        {guia.ilustracion && (
          <figure className="guia-ilustracion guia-ilustracion--opcional">
            <img
              src={guia.ilustracion.src}
              alt={guia.ilustracion.alt}
              loading="lazy"
              decoding="async"
            />
          </figure>
        )}
      </details>

      <TuArchivo guia={guia} />

      <EtapaVariables
        guia={guia}
        elegidas={elegidas}
        alternar={alternarVariable}
        reglas={reglas}
        exportEstatico={exportEstatico}
        sinRespuestas={sinRespuestas}
      />

      <EtapaConocimiento
        guia={guia}
        tarjetas={tarjetas}
        elegidas={elegidas}
        alternar={alternarVariable}
        exportEstatico={exportEstatico}
        sinRespuestas={sinRespuestas}
      />

      <EtapaRecomendacion
        reglas={reglas}
        metadata={metadata}
        guia={guia}
        catalogo={exportEstatico || sinRespuestas}
        guiaSlug={guia.slug}
      />

      <FueraDeAlcance guia={guia} />
      {guia.prueba && (
        <section className="etapa etapa--prueba" id="prueba">
          <h2 className="etapa-titulo">{guia.prueba.titulo}</h2>
          <p className="guia-prueba-nota">
            Esta publicación no ha hecho esta prueba: es un protocolo para que la repitas
            en tu impresora y sepas qué mirar.
          </p>
          <h3>Qué necesitas</h3>
          <ul className="guia-prueba-lista">
            {guia.prueba.materiales.map((material) => (
              <li key={material}>{material}</li>
            ))}
          </ul>
          <h3>Cómo se hace</h3>
          <ol className="guia-prueba-pasos">
            {guia.prueba.pasos.map((paso) => (
              <li key={paso}>{paso}</li>
            ))}
          </ol>
          <p>
            <strong>Qué mirar:</strong> {guia.prueba.observacion}
          </p>
          <p>
            <strong>Límites de la prueba:</strong> {guia.prueba.alcance}
          </p>
          <p className="guia-prueba-fuente">Fuentes del protocolo: {guia.prueba.fuente}</p>
        </section>
      )}

      <section className="guia-fuentes" id="fuentes">
        <h2 className="etapa-titulo">De dónde sale esto</h2>
        <p className="guia-fuentes-nota">
          Cada dato de esta guía viene de una de estas fuentes. Cuando dos
          fabricantes se contradicen, la guía enseña la contradicción en vez de
          elegir una y callar la otra.
        </p>
        <ol className="guia-fuentes-lista">
          {guia.fuentes.map((f) => (
            <li key={f.url}>
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => registrarEvento('source_link_click', {
                  guide_slug: guia.slug,
                  source_host: new URL(f.url).hostname,
                })}
              >
                <strong>{f.quien}</strong>
                <span>{f.que}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );

  /*
   * La exportación estática no se anima: el HTML se genera una vez y se sirve, y una
   * animación dejaría el texto en su estado inicial, invisible.
   */
  if (exportEstatico) {
    return <ContextoMovimiento.Provider value={false}>{contenido}</ContextoMovimiento.Provider>;
  }
  return contenido;
}

/**
 * Cabecera compacta: breadcrumb, síntoma, resumen, estado y un solo dibujo.
 * El slug se queda en la URL; la página muestra lenguaje de lectura.
 */
function Cabecera({ guia }: { guia: Guia }) {
  const { metadata } = useAnalysis();

  return (
    <header className="guia-cabecera">
      <div className="guia-cabecera-cuerpo">
        <div className="guia-cabecera-texto">
          <p className="guia-cabecera-migas">
            <Link to="/wiki">Wiki 3D</Link>
          </p>
          <h1>{guia.sintoma}</h1>
          <p className="guia-cabecera-resumen">{guia.resumen}</p>

          <p className="guia-cabecera-meta">
            <span className="insignia">{guia.minutos} min</span>
            <span className="insignia insignia--acento">
              {metadata ? 'Con los datos de tu archivo' : 'Guía personalizable'}
            </span>
          </p>
          <p className="guia-autor">
            <span>wiiki-3d</span>
            {' · '}
            <a href="mailto:contacto@wiiki-3d.com">Contacto</a>
            {' · Actualizado el '}
            {fechaLarga(guia.actualizado)}
          </p>
        </div>

        <div className="guia-cabecera-lateral">
          <DibujoSintoma dibujo={guia.dibujo} grande className="guia-cabecera-dibujo" />
        </div>
      </div>
    </header>
  );
}

/**
 * Etapa 1 · El diferencial.
 *
 * Ambas observaciones permanecen visibles; responder es opcional.
 * Una negativa ofrece una guía alternativa sin establecer un diagnóstico
 * ni impedir continuar con las variables y acciones de esta guía.
 */
function EtapaDiferencial({
  guia,
  diferencial,
  onResponder,
}: {
  guia: Guia;
  diferencial: Record<string, 'si' | 'no'>;
  onResponder: (comprobacion: string, respuesta: 'si' | 'no') => void;
}) {
  const algunaNo = guia.diferencial.comprobaciones.some((c) => diferencial[c.id] === 'no');

  return (
    <section className="etapa etapa--diferencial" id="diagnostico">
      <h2 className="etapa-titulo">
        <span className="etapa-num">1</span> Antes de cambiar ajustes: comprueba lo que ves
      </h2>
      <p className="etapa-intro">
        Elige la descripción que mejor coincide con tu pieza. Puedes continuar sin responder.
      </p>

      <ul className="comprobaciones">
        {guia.diferencial.comprobaciones.map((c) => (
          <Comprobacion
            key={c.id}
            comprobacion={c}
            respuesta={diferencial[c.id]}
            onResponder={(respuesta) => onResponder(c.id, respuesta)}
          />
        ))}
      </ul>

      {/*
        Una respuesta «no» ofrece la alternativa existente, sin diagnosticar ni
        impedir continuar con las variables de esta guía.
      */}
      {algunaNo && guia.diferencial.siNo && (
        <div className="diferencial-salida">
          <span>También puedes consultar esta guía y comparar sus indicaciones.</span>
          <Link className="boton boton--ruta" to={`/wiki/${guia.diferencial.siNo.guia}`}>
            {guia.diferencial.siNo.etiqueta}
            <span aria-hidden="true"> →</span>
          </Link>
        </div>
      )}
    </section>
  );
}

/**
 * Etapa 2 · Las variables.
 *
 * Lo que cambia es cómo se **pintan** las opciones: antes eran chips de una
 * palabra; ahora son tarjetas con el detalle que ya estaba escrito en el contenido.
 * El estado, los datos y el cálculo no cambian: son los mismos que alimentan la
 * etapa 4.
 */
function EtapaVariables({
  guia,
  elegidas,
  alternar,
  reglas,
  exportEstatico,
  sinRespuestas,
}: {
  guia: Guia;
  elegidas: Record<string, string>;
  alternar: (variable: string, opcion: string) => void;
  reglas: Regla[];
  exportEstatico: boolean;
  sinRespuestas: boolean;
}) {
  const variables = variablesEnOrden(guia);
  const necesarias = variables.filter((variable) => variable.necesaria);
  const principales = necesarias.length > 0 ? necesarias : variables.slice(0, 1);
  const idsPrincipales = new Set(principales.map((variable) => variable.id));
  const opcionales = variables.filter((variable) => !idsPrincipales.has(variable.id));
  const opcionalesConValor = opcionales.some((variable) => elegidas[variable.id] !== undefined);
  const pintarVariable = (variable: Variable) => (
    <TarjetaVariable
      key={variable.id}
      variable={variable}
      elegida={elegidas[variable.id]}
      onAlternar={(opcion) => {
        alternar(variable.id, opcion);
        if (!exportEstatico) {
          registrarEvento('guide_variable_answer', {
            guide_slug: guia.slug,
            variable_id: variable.id,
            option_id: opcion,
          });
        }
      }}
    />
  );

  return (
    <section className="etapa etapa--variables" id="montaje">
      <h2 className="etapa-titulo">
        <span className="etapa-num">2</span> Tu montaje
      </h2>
      {exportEstatico ? (
        <p className="etapa-intro">
          Esta guía puede llegar a recomendar <strong>{guia.reglas.length}</strong>{' '}
          acciones; el recetario de más abajo las explica todas con sus condiciones. Si
          activas JavaScript y marcas tu montaje, la lista se estrecha a las que
          aplican a tu caso.
        </p>
      ) : sinRespuestas ? (
        <p className="etapa-intro">
          Todavía no has marcado nada: abajo ves el catálogo completo de{' '}
          <strong>{guia.reglas.length}</strong> acciones, cada una con sus
          condiciones. En cuanto marques tu montaje, la lista se estrecha a las que
          aplican a tu caso.
        </p>
      ) : (
        <p className="etapa-intro">
          Lo que declaras aquí decide qué acciones se aplican. Con lo que has marcado
          hasta ahora salen <strong>{reglas.length}</strong>{' '}
          {reglas.length === 1 ? 'acción' : 'acciones'}.
        </p>
      )}

      <div className="guia-diagnostico">
        <DiagnosticoGuia guia={guia} exportEstatico={exportEstatico} />
      </div>

      <div className="variables variables--principales">
        {principales.map(pintarVariable)}
      </div>

      {opcionales.length > 0 && (
        <details
          className="variables-opcionales"
          open={exportEstatico || opcionalesConValor}
        >
          <summary>Ajustes opcionales ({opcionales.length})</summary>
          <div className="variables variables--opcionales">
            {opcionales.map(pintarVariable)}
          </div>
        </details>
      )}

      <p className="guia-atajo">
        <a
          className="enlace-guia"
          href="#recomendacion"
          onClick={() => registrarEvento('guide_next_step', { guide_slug: guia.slug, step: 'actions' })}
        >
          Ir a las acciones
          <span aria-hidden="true"> ↓</span>
        </a>
      </p>
    </section>
  );
}

/**
 * Etapa 3 · El conocimiento.
 *
 * Sólo sale lo que tus variables hacen pertinente, y cada tarjeta trae su cifra y
 * su cita. La cita va corta y literal a propósito: es la prueba de que el dato no
 * es una opinión, y una cita larga sería prosa con otro formato.
 *
 * El cuerpo ahora son **puntos** en vez de un párrafo. El texto es el mismo —el
 * troceado es mecánico y el cotejo lo demuestra—, pero separado en líneas se lee
 * de un vistazo.
 */
function EtapaConocimiento({
  guia,
  tarjetas,
  elegidas,
  alternar,
  exportEstatico,
  sinRespuestas,
}: {
  guia: Guia;
  tarjetas: Guia['conocimiento'];
  elegidas: Record<string, string>;
  alternar: (variable: string, opcion: string) => void;
  exportEstatico: boolean;
  sinRespuestas: boolean;
}) {
  const [primera, ...resto] = tarjetas;
  const pintarTarjeta = (tarjeta: Guia['conocimiento'][number]) => (
    <TarjetaConocimiento
      key={tarjeta.id}
      tarjeta={tarjeta}
      enlaza={
        tarjeta.enlaza
          ? { guia: tarjeta.enlaza.guia, etiqueta: tarjeta.enlaza.etiqueta }
          : undefined
      }
      extra={
        guia.slug === 'torre-temperatura' && tarjeta.id === 'puenteado' ? (
          <EsquemaTorreTemperatura />
        ) : undefined
      }
    />
  );

  return (
    <section className="etapa etapa--conocimiento" id="conocimiento">
      <h2 className="etapa-titulo">
        <span className="etapa-num">3</span> Lo que necesitas saber
      </h2>
      <p className="etapa-intro">
        {tarjetas.length === guia.conocimiento.length
          ? `Las ${tarjetas.length} tarjetas de esta guía. Marca algo arriba y las que no apliquen se irán.`
          : `${tarjetas.length} de ${guia.conocimiento.length} tarjetas: se han quedado fuera las ${guia.conocimiento.length - tarjetas.length} que no aplican a lo que has marcado.`}
      </p>

      {tarjetas.length === 0 ? (
        <p className="etapa-vacia">
          Con lo que has marcado hasta ahora no hace falta ningún dato más. La
          recomendación de abajo ya es completa para tu caso.
        </p>
      ) : (
        <>
          <div className="tarjetas tarjetas--principales">
            {pintarTarjeta(primera)}
          </div>
          {resto.length > 0 && (
            <details className="conocimiento-extra" open={exportEstatico || sinRespuestas}>
              <summary>Ver {resto.length} explicaciones más</summary>
              <div className="tarjetas tarjetas--extra">
                {resto.map(pintarTarjeta)}
              </div>
            </details>
          )}
        </>
      )}

      {Object.keys(elegidas).length > 0 && (
        <button type="button" className="boton boton--sutil" onClick={() => Object.keys(elegidas).forEach((k) => alternar(k, elegidas[k]))}>
          Empezar de cero
        </button>
      )}
    </section>
  );
}

/**
 * Etapa 4 · La recomendación.
 *
 * Es la etapa que antes eran cinco párrafos con el orden dentro, y aquí es una
 * lista que se recalcula. El orden lo pone la guía y no el orden de aparición: las
 * tres primeras acciones son las del Tier 1 del fabricante, que es la única
 * secuencia que viene de una fuente y no de nosotros.
 *
 * ## Los dos modos
 *
 * En modo catálogo —exportación estática, o navegador con cero respuestas—
 * esta etapa publica el recetario completo con las condiciones de cada
 * acción, en vez de la lista filtrada por unas respuestas que no existen.
 * En cuanto la persona marca algo, manda la lista calculada. La condición
 * «cero respuestas» es la que hace que la primera vista con JavaScript
 * contenga las acciones: antes salía el recuadro vacío, que es exactamente
 * la pantalla sin contenido que un revisor ve primero.
 */
function EtapaRecomendacion({
  reglas,
  metadata,
  guia,
  catalogo,
  guiaSlug,
}: {
  reglas: Guia['reglas'];
  metadata: ProjectMetadata | null;
  guia: Guia;
  catalogo: boolean;
  guiaSlug: string;
}) {
  const resultado = useRef<HTMLElement>(null);
  useResultadoGuiaVisto(resultado, guiaSlug, reglas.length, !catalogo);

  if (catalogo) return <Recetario guia={guia} />;

  return (
    <section ref={resultado} className="etapa etapa--recomendacion" id="recomendacion">
      <h2 className="etapa-titulo">
        <span className="etapa-num">4</span> Qué cambiar
      </h2>

      {reglas.length === 0 ? (
        <div className="etapa-vacia">
          <p>
            Con lo declarado hasta ahora no sale ninguna acción. Casi todas dependen
            del material y de la chapa.
          </p>
          <a className="boton boton--ruta" href="#montaje">
            Elegir material y chapa
          </a>
        </div>
      ) : (
        <>
          {/*
            El recuento se anuncia, no sólo se ve.

            La lista de abajo cambia en cuanto marcas una variable, pero para
            alguien que llega con lector de pantalla —o para quien ha marcado y ha
            perdido la cuenta— el número tiene que poder leerse. El `aria-live` va
            en el párrafo del recuento, que es el que cambia.
          */}
          <p className="etapa-intro" role="status" aria-live="polite">
            {reglas.length === 1 ? '1 acción' : `${reglas.length} acciones`} que se
            aplican a lo que has declarado.
          </p>

          <ol className="acciones">
            {reglas.map((r, i) => (
              <ReadoutAccion
                key={r.id}
                regla={r}
                orden={i + 1}
                comparacion={<Comparacion regla={r} metadata={metadata} />}
              />
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

/**
 * Etapa 4 en modo catálogo (sin JavaScript o sin respuestas): una acción por regla, con todas sus condiciones juntas.
 *
 * Lleva su propio `id="recomendacion"` porque el atajo de la etapa 2 apunta ahí, y
 * el `<h2>` es el mismo número y el mismo título que en el modo interactivo: el
 * ancla y el índice de la página no pueden cambiar según haya JavaScript.
 *
 * El texto de entrada dice **qué se está viendo**, y es lo que impide que esto sea
 * una lista huérfana: sin él, un lector vería dieciséis acciones sin saber que su
 * caso es un subconjunto. Con él, sabe que marcar es estrechar.
 */
function Recetario({ guia }: { guia: Guia }) {
  return (
    <section className="etapa etapa--recomendacion" id="recomendacion">
      <h2 className="etapa-titulo">
        <span className="etapa-num">4</span> Qué cambiar
      </h2>

      <p className="etapa-intro">
        Estas son las {guia.reglas.length} acciones que esta guía puede llegar a
        recomendar, cada una una sola vez y con todas sus condiciones. Marca tu montaje arriba y la lista
        se estrecha: quedan sólo las que aplican a tu caso, con{' '}
        <strong>tu</strong> cifra.
      </p>

      <ol className="acciones">
        {guia.reglas.map((regla, i) => (
          <AccionEstatica key={regla.id} regla={regla} orden={i + 1} guia={guia} />
        ))}
      </ol>

      {guia.reglas.length === 0 && (
        <p className="etapa-vacia">Esta guía no tiene acciones: explica, no recomienda.</p>
      )}
    </section>
  );
}

/** Las variables se combinan con Y; las opciones de una misma variable, con O. */
function CondicionesAccion({ regla, guia }: { regla: Regla; guia: Guia }) {
  const condiciones = Object.entries(regla.cuando ?? {});
  return (
    <div className="accion-condiciones">
      {condiciones.length === 0 ? <p>Se aplica siempre.</p> : (
        <>
          <p>Se aplica si se cumplen todas estas condiciones:</p>
          <ul>
            {condiciones.map(([id, valores]) => {
              const variable = guia.variables.find((v) => v.id === id)!;
              const etiquetas = (Array.isArray(valores) ? valores : [valores])
                .map((valor) => variable.opciones.find((o) => o.id === valor)!.etiqueta);
              return <li key={id}><strong>{variable.etiqueta}:</strong> {etiquetas.join(' o ')}</li>;
            })}
          </ul>
        </>
      )}
    </div>
  );
}

/** Una sola aparición de cada regla, en el orden editorial de la guía. */
function AccionEstatica({ regla, orden, guia }: { regla: Regla; orden: number; guia: Guia }) {
  return (
    <li className="accion" data-regla={regla.id}>
      <div className="accion-cabecera">
        <span className="accion-orden" aria-hidden="true">
          {String(orden).padStart(2, '0')}
        </span>
        <h3 className="accion-titulo">{regla.accion}</h3>
        {regla.valor && <p className="accion-valor">{regla.valor}</p>}
      </div>
      <CondicionesAccion regla={regla} guia={guia} />
      <p className="accion-porque">
        <Negrita>{regla.porque}</Negrita>
      </p>
      {regla.alcance && (
        <p className="accion-alcance">
          <Negrita>{regla.alcance}</Negrita>
        </p>
      )}
      <p className="accion-fuente">
        <span>FUENTE · {regla.fuente}</span>
      </p>
    </li>
  );
}

/**
 * Tu valor, al lado del intervalo de la fuente.
 *
 * La guía dice «45–65 °C» y quien lee tiene la cama a 60: el dato útil no es el
 * intervalo, es **dónde cae el suyo**. Esta línea lo dice, y sólo aparece cuando el
 * archivo trae el campo. Si el slicer no escribió la cama no hay nada que comparar,
 * y no se pinta nada —que es distinto de pintar «dentro», y la diferencia es la que
 * separa «tu cama está bien» de «tu slicer no dijo la cama»—.
 *
 * El intervalo sale de `rango`, que es el mismo que el `valor` de la regla en
 * números. `verify:guias` comprueba que los dos digan lo mismo.
 */
function Comparacion({ regla, metadata }: { regla: Regla; metadata: ProjectMetadata | null }) {
  const rango = regla.rango;
  if (!rango) return null;

  const valor = valorDeCampo(metadata, rango.campo);
  const comparacion = compararValor(rango, valor);
  if (comparacion === null || valor === undefined) return null;

  const etiqueta = (etiquetaCampo(rango.campo) ?? rango.campo).toLowerCase();
  const donde =
    comparacion.posicion === 'dentro'
      ? 'dentro del intervalo'
      : `${comparacion.diferencia} ${rango.unidad} ${comparacion.posicion === 'por-encima' ? 'por encima' : 'por debajo'}`;

  return (
    <p className={`accion-comparacion accion-comparacion--${comparacion.posicion}`}>
      <span className="accion-comparacion-tu">
        Tu {etiqueta}:{' '}
        <strong>
          {String(valor).replace('.', ',')} {rango.unidad}
        </strong>
      </span>
      {' · '}
      <span className="accion-comparacion-fuente">
        objetivo {rango.min}–{rango.max} {rango.unidad}
      </span>
      {' · '}
      <span className="accion-comparacion-donde">{donde}</span>
    </p>
  );
}

/** El valor numérico de un campo del archivo, si lo trae. */
function valorDeCampo(metadata: ProjectMetadata | null, campo: string): number | undefined {
  const valor = (metadata as unknown as Record<string, unknown> | null)?.[campo];
  return typeof valor === 'number' ? valor : undefined;
}

/** Lo que esta guía no resuelve, y a dónde llevar el caso. */
function FueraDeAlcance({ guia }: { guia: Guia }) {
  if (guia.fueraDeAlcance.length === 0) return null;
  return (
    <section className="etapa etapa--fuera">
      <h2 className="etapa-titulo">Esto no lo resuelve</h2>
      <p className="etapa-intro">
        {guia.fueraDeAlcance.length}{' '}
        {guia.fueraDeAlcance.length === 1
          ? 'motivo por el que esta guía puede no servirte, y qué hacer en ese caso.'
          : 'motivos por los que esta guía puede no servirte, y qué hacer en cada caso.'}{' '}
        Decirlo es lo que hace que las de arriba sean creíbles.
      </p>
      <ul className="fuera">
        {guia.fueraDeAlcance.map((f) => (
          <li key={f.sintoma} className="fuera-item">
            <p className="fuera-sintoma">{f.sintoma}</p>
            <p className="fuera-porque">
              <Negrita>{f.porQue}</Negrita>
            </p>
            {f.guia && (
              <EnlaceGuia
                guia={f.guia}
                etiqueta={guiaPorSlug(f.guia)?.titulo ?? 'Ver la otra guía'}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Una enlace a otra guía. El tercer sitio donde la wiki se interconecta. */
function EnlaceGuia({ guia, etiqueta }: { guia: string; etiqueta: string }) {
  return (
    <Link className="enlace-guia" to={`/wiki/${guia}`}>
      {etiqueta}
      <span aria-hidden="true"> →</span>
    </Link>
  );
}
