import { Link, type LinkProps } from 'react-router-dom';

/**
 * El pie de página: herramientas, publicación y privacidad.
 *
 * Vive fuera de `.app-container` porque el shell puede medir exactamente la
 * ventana. El padding móvil de App.css reserva el espacio de la barra inferior.
 * Los enlaces tienen 44 px de alto para que la información legal sea alcanzable
 * también con teclado y pantalla táctil.
 */

const estiloEnlace = {
  display: 'inline-flex',
  alignItems: 'center',
  minWidth: 44,
  minHeight: 44,
  padding: '0.35rem 0.1rem',
  color: 'var(--text-secondary)',
  textDecoration: 'none',
};

function EnlacePie({ children, style, ...props }: LinkProps) {
  return (
    <Link {...props} style={{ ...estiloEnlace, ...style }}>
      {children}
    </Link>
  );
}

const HERRAMIENTAS = [
  { texto: 'Inicio', a: '/' },
  { texto: 'Taller', a: '/taller' },
  { texto: 'Wiki 3D', a: '/wiki' },
  { texto: 'Máquinas', a: '/maquinas' },
  { texto: 'Filamentos', a: '/filamentos' },
  { texto: 'Historial', a: '/historial', recargar: true },
  { texto: 'Proyectos', a: '/proyectos', recargar: true },
];

const PUBLICACION = [
  { texto: 'Acerca de', a: '/acerca-de' },
  { texto: 'Autor', a: '/autor' },
  { texto: 'Método', a: '/metodologia' },
  { texto: 'Contacto', a: '/contacto' },
];

const PRIVACIDAD = [
  { texto: 'Privacidad', a: '/privacidad' },
  { texto: 'Términos', a: '/terminos' },
];

export default function SiteFooter() {
  const anio = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1.5rem 2.5rem',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ flex: '1 1 14rem' }}>
          <EnlacePie
            to="/"
            aria-label="wiiki-3d, ir al inicio"
            style={{ ...estiloEnlace, color: 'var(--text-primary)', fontWeight: 700 }}
          >
            wiiki-3d
          </EnlacePie>
          <p style={{ marginTop: '0.35rem', lineHeight: 1.6 }}>
            Guías de impresión 3D con fuentes y límites declarados.
          </p>
        </div>

        <nav aria-label="Herramientas del sitio" style={{ flex: '1 1 10rem' }}>
          <h2 style={{ fontSize: 'var(--h3)', marginBottom: '0.25rem' }}>Herramientas</h2>
          <ul>
            {HERRAMIENTAS.map((enlace) => (
              <li key={enlace.a}>
                <EnlacePie to={enlace.a} reloadDocument={enlace.recargar}>
                  {enlace.texto}
                </EnlacePie>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Publicación y contacto" style={{ flex: '1 1 10rem' }}>
          <h2 style={{ fontSize: 'var(--h3)', marginBottom: '0.25rem' }}>Publicación</h2>
          <ul>
            {PUBLICACION.map((enlace) => (
              <li key={enlace.a}>
                <EnlacePie to={enlace.a}>{enlace.texto}</EnlacePie>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Privacidad y consentimiento" style={{ flex: '1 1 10rem' }}>
          <h2 style={{ fontSize: 'var(--h3)', marginBottom: '0.25rem' }}>Privacidad</h2>
          <ul>
            {PRIVACIDAD.map((enlace) => (
              <li key={enlace.a}>
                <EnlacePie to={enlace.a}>{enlace.texto}</EnlacePie>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="site-footer-nota">wiiki-3d · {anio}</p>
    </footer>
  );
}
