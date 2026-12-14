import { Button } from '../ui';

interface VerificationLineProps {
  /** Línea de verificación completa */
  line: string;
  /** Callback al copiar */
  onCopy?: (line: string) => void;
  /** Mostrar botón copiar */
  showCopyButton?: boolean;
  /** Tamaño */
  size?: 'sm' | 'md' | 'lg';
  /** Clase CSS adicional */
  className?: string;
}

export function VerificationLine({
  line,
  onCopy,
  showCopyButton = true,
  size = 'md',
  className = '',
}: VerificationLineProps) {
  const handleCopy = () => {
    if (onCopy) {
      onCopy(line);
    } else if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(line).catch(() => {
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = line;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      });
    }
  };

  const sizes = {
    sm: { padding: 'var(--space-2) var(--space-3)', fontSize: 'var(--texto-sm)', iconSize: 14 },
    md: { padding: 'var(--space-3)', fontSize: 'var(--texto-sm)', iconSize: 16 },
    lg: { padding: 'var(--space-4)', fontSize: 'var(--body)', iconSize: 18 },
  };

  const s = sizes[size];

  return (
    <div
      className={className}
      style={{
        padding: s.padding,
        background: 'var(--bg-2)',
        border: '1px solid var(--bg-3)',
        borderRadius: 'var(--r-md)',
        fontFamily: 'var(--font-mono)',
        fontSize: s.fontSize,
      } as React.CSSProperties}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
        <div style={{ 
          color: 'var(--txt-0)', 
          wordBreak: 'break-all',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
        }}>
          <svg width={s.iconSize} height={s.iconSize} viewBox="0 0 24 24" fill="none" stroke="var(--acc)" strokeWidth="2" aria-hidden="true">
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
            <path d="M12 6v6l4 2" />
          </svg>
          <span>{line}</span>
        </div>
        {showCopyButton && (
          <Button
            variant="ghost"
            size={size === 'sm' ? 'sm' : size === 'lg' ? 'md' : 'sm'}
            onClick={handleCopy}
            leftIcon={
              <svg width={s.iconSize} height={s.iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            }
          >
            Copiar
          </Button>
        )}
      </div>
      <p style={{ marginTop: 'var(--space-2)', color: 'var(--txt-2)', fontSize: 'var(--texto-sm)', fontFamily: 'var(--font-txt)' }}>
        Verificación manual: gramos ÷ 1000 × €/kg = coste filamento
      </p>
    </div>
  );
}