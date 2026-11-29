import { useState } from 'react';

/**
 * El primer foco de la aplicación lleva al contenido sin pasar por la navegación.
 * El enlace permanece fuera de pantalla hasta que recibe foco; no se anima para no
 * introducir movimiento ni depender de una hoja de estilos que Task 3 aún no toca.
 */
export default function SkipLink() {
  const [visible, setVisible] = useState(false);

  return (
    <a
      id="skip-link"
      className="skip-link"
      href="#contenido-principal"
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      style={{
        position: 'fixed',
        top: '0.75rem',
        left: '0.75rem',
        zIndex: 100,
        display: 'inline-flex',
        alignItems: 'center',
        minHeight: 44,
        padding: '0.75rem 1rem',
        background: 'var(--accent)',
        color: '#fff',
        border: '1px solid var(--accent-text)',
        borderRadius: 'var(--radio-sm)',
        fontFamily: 'var(--fuente-texto)',
        fontWeight: 600,
        textDecoration: 'none',
        outline: '2px solid var(--accent-text)',
        outlineOffset: '2px',
        transform: visible ? 'translateY(0)' : 'translateY(-180%)',
      }}
    >
      Saltar al contenido
    </a>
  );
}
