import { fechaLarga } from '../lib/formato';

export interface SeccionConfianza {
  titulo: string;
  cuerpo: React.ReactNode;
}

interface PaginaConfianzaProps {
  titulo: string;
  resumen: string;
  /** Fecha editorial real de la revisión del contenido; no es vigencia jurídica. */
  fechaRevision: string;
  secciones: SeccionConfianza[];
}

const estiloIndice = {
  margin: '1.5rem 0',
  padding: '1rem',
  background: 'var(--bg-panel)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radio-lg)',
};

const estiloEnlaceIndice = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 44,
  padding: '0.35rem 0.1rem',
  color: 'var(--accent-text)',
  textDecoration: 'none',
};

/**
 * Esqueleto editorial común para las páginas de transparencia.
 *
 * El contenido técnico sigue viviendo en InfoRoute. Aquí sólo se añade la capa que
 * permite entenderlo antes de leerlo: resumen, fecha editorial e índice. Las
 * secciones conservan su encabezado para que las regresiones de privacidad puedan
 * localizar el texto literal. El id vive en la sección, que es el destino real del índice.
 */
export default function PaginaConfianza({
  titulo,
  resumen,
  fechaRevision,
  secciones,
}: PaginaConfianzaProps) {
  return (
    <article className="wiki-info pagina-confianza">
      <header>
        <h1>{titulo}</h1>
        <p
          className="confianza-resumen"
          style={{
            marginTop: '0.75rem',
            padding: '1rem',
            borderLeft: '3px solid var(--accent)',
            borderRadius: `0 var(--radio-md) var(--radio-md) 0`,
            background: 'color-mix(in srgb, var(--accent) 10%, transparent)',
            color: 'var(--text-primary)',
            fontSize: 'var(--texto-lg)',
            lineHeight: 1.6,
          }}
        >
          {resumen}
        </p>
        <p
          className="confianza-meta"
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginTop: '0.75rem',
            color: 'var(--text-secondary)',
            fontSize: 'var(--texto-sm)',
          }}
        >
          <span className="insignia">Revisión editorial</span>
          <time dateTime={fechaRevision}>{fechaLarga(fechaRevision)}</time>
        </p>
      </header>

      <nav className="confianza-toc" aria-label="Índice de esta página" style={estiloIndice}>
        <h2 style={{ fontSize: 'var(--h3)', marginBottom: '0.35rem' }}>En esta página</h2>
        <ol
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.25rem 0.75rem',
          }}
        >
          {secciones.map((seccion, indice) => (
            <li key={seccion.titulo}>
              <a href={`#seccion-${indice + 1}`} style={estiloEnlaceIndice}>
                {seccion.titulo}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="confianza-cuerpo">
        {secciones.map((seccion, indice) => (
          <section
            key={seccion.titulo}
            id={`seccion-${indice + 1}`}
            tabIndex={-1}
            style={{ scrollMarginTop: '1rem' }}
          >
            <h2>{seccion.titulo}</h2>
            {seccion.cuerpo}
          </section>
        ))}
      </div>
    </article>
  );
}
