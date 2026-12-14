import { type ResultadoCalculo } from '../../lib/coste-pro/tipos';
import { formatearMoneda as formatCurrency } from '../../lib/coste-pro/format';
import { Button } from '../ui';

interface ResultCardProps {
  /** Resultado del cálculo */
  resultado: ResultadoCalculo | null;
  /** Si está cargando */
  loading?: boolean;
  /** Callback copiar verificación */
  onCopyVerification?: (line: string) => void;
  /** Callback exportar CSV */
  onExportCsv?: () => void;
  /** Callback ir a comparar */
  onCompare?: () => void;
  /** Variante visual */
  variant?: 'default' | 'compact';
  /** Clase CSS adicional */
  className?: string;
}

function getStatusConfig(margenPct: number | undefined) {
  if (margenPct === undefined || margenPct < 0) {
    return {
      label: 'Pérdida',
      color: 'var(--err)',
      bg: 'rgba(239, 68, 68, 0.12)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      ),
    };
  }
  if (margenPct >= 30) {
    return {
      label: 'Muy rentable',
      color: 'var(--ok)',
      bg: 'rgba(34, 197, 94, 0.15)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
    };
  }
  if (margenPct >= 15) {
    return {
      label: 'Rentable',
      color: 'var(--ok)',
      bg: 'rgba(34, 197, 94, 0.1)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
    };
  }
  if (margenPct >= 5) {
    return {
      label: 'Margen ajustado',
      color: 'var(--warn)',
      bg: 'rgba(245, 158, 11, 0.12)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      ),
    };
  }
  return {
    label: 'Sin margen',
    color: 'var(--warn)',
    bg: 'rgba(245, 158, 11, 0.1)',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
  };
}

export function ResultCard({
  resultado,
  loading = false,
  onCopyVerification,
  onExportCsv,
  onCompare,
  variant = 'default',
  className = '',
}: ResultCardProps) {
  if (loading) {
    return (
      <div className={className} style={{
        padding: variant === 'compact' ? 'var(--space-3)' : 'var(--space-4)',
        background: 'var(--bg-2)',
        border: '1px solid var(--bg-3)',
        borderRadius: 'var(--r-lg)',
        textAlign: 'center',
        minHeight: '120px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 'var(--space-3)',
      }}>
        <div style={{
          width: '32px', height: '32px', borderRadius: '50%',
          border: '3px solid var(--bg-3)', borderTopColor: 'var(--acc)',
          animation: 'spin 0.8s linear infinite', margin: '0 auto',
        }} />
        <p style={{ color: 'var(--txt-1)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--body)' }}>
          Calculando costes y ganancia…
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!resultado) {
    return (
      <div className={className} style={{
        padding: variant === 'compact' ? 'var(--space-3)' : 'var(--space-4)',
        background: 'var(--bg-2)',
        border: '1px solid var(--bg-3)',
        borderRadius: 'var(--r-lg)',
        textAlign: 'center',
        color: 'var(--txt-1)',
      }}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--txt-2)" strokeWidth="1.5" style={{ marginBottom: 'var(--space-3)', marginLeft: 'auto', marginRight: 'auto' }}>
          <path d="M12 2v20M17 7H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2" />
          <path d="M9 12h6M9 16h6" />
        </svg>
        <p style={{ fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--body)' }}>
          Completa la configuración para ver el resultado
        </p>
      </div>
    );
  }

  const { totalCoste, ganancia, precioSugerido, moneda, avisos, lineaVerificacion } = resultado;
  const margenPct = ganancia?.margenPorcentaje;
  const status = getStatusConfig(margenPct);

  const baseStyles: React.CSSProperties = {
    borderRadius: 'var(--r-lg)',
    border: '1px solid var(--bg-3)',
    background: 'var(--bg-1)',
    transition: 'box-shadow var(--base), transform var(--fast)',
  };

  const variantStyles: React.CSSProperties = variant === 'compact' 
    ? { padding: 'var(--space-3)' } 
    : { padding: 'var(--space-4)' };

  return (
    <div
      className={className}
      style={{
        ...baseStyles,
        ...variantStyles,
      }}
    >
      {/* Header con estado */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 'var(--space-3)', paddingBottom: 'var(--space-3)',
        borderBottom: '1px solid var(--bg-3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <span style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: variant === 'compact' ? '28px' : '36px', 
            height: variant === 'compact' ? '28px' : '36px', 
            borderRadius: '50%',
            background: status.bg, color: status.color,
          }}>{status.icon}</span>
          <div>
            <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--body)', color: 'var(--txt-0)' }}>
              Resultado
            </div>
            <div style={{ fontSize: variant === 'compact' ? '0.65rem' : 'var(--etiqueta)', color: status.color, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)' }}>
              {status.label}
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', color: 'var(--txt-1)' }}>Coste total</div>
          <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: variant === 'compact' ? 'var(--h3)' : 'var(--h2)', color: 'var(--txt-0)' }}>
            {formatCurrency(totalCoste, moneda)}
          </div>
        </div>
      </div>

      {/* Métricas principales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
        <div style={{ padding: 'var(--space-3)', background: 'var(--bg-2)', borderRadius: 'var(--r-md)', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', color: 'var(--txt-1)', marginBottom: 'var(--space-1)' }}>Coste</div>
          <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: variant === 'compact' ? 'var(--body)' : 'var(--h3)', color: 'var(--txt-0)' }}>
            {formatCurrency(totalCoste, moneda)}
          </div>
        </div>
        
        {ganancia && (
          <div style={{ padding: 'var(--space-3)', background: status.bg, borderRadius: 'var(--r-md)', textAlign: 'center', border: `1px solid ${status.color}` }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', color: status.color, marginBottom: 'var(--space-1)' }}>Ganancia</div>
            <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: variant === 'compact' ? 'var(--body)' : 'var(--h3)', color: status.color }}>
              {formatCurrency(ganancia.margenAbsoluto, moneda)}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? '0.65rem' : 'var(--etiqueta)', color: status.color, marginTop: '2px' }}>
              {ganancia.margenPorcentaje >= 0 ? '+' : ''}{ganancia.margenPorcentaje.toFixed(1)}%
            </div>
          </div>
        )}

        {precioSugerido && !ganancia && (
          <div style={{ padding: 'var(--space-3)', background: 'rgba(34, 211, 232, 0.12)', borderRadius: 'var(--r-md)', textAlign: 'center', border: '1px solid var(--acc)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', color: 'var(--acc)', marginBottom: 'var(--space-1)' }}>Precio sugerido</div>
            <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: variant === 'compact' ? 'var(--body)' : 'var(--h3)', color: 'var(--acc)' }}>
              {formatCurrency(precioSugerido, moneda)}
            </div>
          </div>
        )}

        {!ganancia && !precioSugerido && (
          <div style={{ padding: 'var(--space-3)', background: 'var(--bg-2)', borderRadius: 'var(--r-md)', textAlign: 'center', color: 'var(--txt-1)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', marginBottom: 'var(--space-1)' }}>Sin objetivo</div>
            <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: variant === 'compact' ? 'var(--body)' : 'var(--h3)' }}>
              —
            </div>
          </div>
        )}

        {ganancia && (
          <div style={{ padding: 'var(--space-3)', background: 'var(--bg-2)', borderRadius: 'var(--r-md)', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', color: 'var(--txt-1)', marginBottom: 'var(--space-1)' }}>ROI</div>
            <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: variant === 'compact' ? 'var(--body)' : 'var(--h3)', color: ganancia.roi >= 0 ? 'var(--ok)' : 'var(--err)' }}>
              {ganancia.roi >= 0 ? '+' : ''}{ganancia.roi.toFixed(1)}%
            </div>
          </div>
        )}
      </div>

      {/* Línea de verificación */}
      {lineaVerificacion && (
        <div style={{ marginTop: 'var(--space-3)', padding: 'var(--space-3)', background: 'var(--bg-2)', border: '1px solid var(--bg-3)', borderRadius: 'var(--r-md)', fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <div style={{ color: 'var(--txt-0)', wordBreak: 'break-all' }}>{lineaVerificacion}</div>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              {onCopyVerification && (
                <Button variant="ghost" size="sm" onClick={() => onCopyVerification(lineaVerificacion)} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>}>
                  Copiar
                </Button>
              )}
              {onExportCsv && (
                <Button variant="ghost" size="sm" onClick={onExportCsv} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>}>
                  CSV
                </Button>
              )}
              {onCompare && (
                <Button variant="outline" size="sm" onClick={onCompare} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 16l4-4-4-4" /><path d="M6 8l-4 4 4 4" /><path d="M2 12h20" /></svg>}>
                  Comparar
                </Button>
              )}
            </div>
          </div>
          <p style={{ marginTop: 'var(--space-2)', color: 'var(--txt-2)', fontSize: variant === 'compact' ? '0.65rem' : 'var(--texto-sm)', fontFamily: 'var(--font-txt)' }}>
            Verificación manual: gramos ÷ 1000 × €/kg = coste filamento
          </p>
        </div>
      )}

      {/* Avisos */}
      {avisos.length > 0 && (
        <div style={{ marginTop: 'var(--space-3)', padding: 'var(--space-3)', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: 'var(--r-md)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', color: 'var(--warn)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: '2px' }}>
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <ul style={{ margin: 0, paddingLeft: 'var(--space-4)', lineHeight: 1.8 }}>
              {avisos.map((aviso, i) => (
                <li key={i}>{aviso}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}