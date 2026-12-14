import { type ReactNode, type CSSProperties } from 'react';

export interface ProfitData {
  precioVenta: number;
  costeTotal: number;
  margenAbsoluto: number;
  margenPorcentaje: number;
  roi: number;
  currency: string;
  avisos?: string[];
  desglose?: {
    filamento?: { coste: number; detalle: string };
    electricidad?: { coste: number; detalle: string };
    amortizacionMaquina?: { coste: number; detalle: string };
    mantenimiento?: { coste: number; detalle: string };
    manoObra?: { coste: number; detalle: string };
    packaging?: { coste: number; detalle: string };
    envio?: { coste: number; detalle: string };
    marketplaceFee?: { coste: number; detalle: string };
    diseno?: { coste: number; detalle: string };
  };
}

export type ProfitCardVariant = 'default' | 'compact' | 'large';

export interface ProfitCardProps {
  data: ProfitData | null;
  variant?: ProfitCardVariant;
  showBreakdown?: boolean;
  onClick?: () => void;
  className?: string;
}

const getStatusColor = (margenPct: number): { bg: string; text: string; icon: ReactNode; label: string } => {
  if (margenPct >= 30) {
    return {
      bg: 'rgba(34, 197, 94, 0.15)',
      text: 'var(--ok)',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>,
      label: 'Rentable',
    };
  }
  if (margenPct >= 10) {
    return {
      bg: 'rgba(245, 158, 11, 0.15)',
      text: 'var(--warn)',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
      label: 'Margen ajustado',
    };
  }
  if (margenPct >= 0) {
    return {
      bg: 'rgba(239, 68, 68, 0.1)',
      text: 'var(--err)',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>,
      label: 'Sin margen',
    };
  }
  return {
    bg: 'rgba(239, 68, 68, 0.15)',
    text: 'var(--err)',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>,
    label: 'Pérdida',
  };
};

const formatCurrency = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
};

export function ProfitCard({ data, variant = 'default', showBreakdown = true, onClick, className = '' }: ProfitCardProps) {
  if (!data) {
    return (
      <div className={className} style={{
        padding: variant === 'compact' ? 'var(--space-3)' : 'var(--space-4)',
        background: 'var(--bg-2)',
        border: '1px solid var(--bg-3)',
        borderRadius: 'var(--r-lg)',
        textAlign: 'center',
        color: 'var(--txt-1)',
      } as CSSProperties}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--txt-2)" strokeWidth="1.5" style={{ marginBottom: 'var(--space-3)', marginLeft: 'auto', marginRight: 'auto' }}>
          <path d="M12 2v20M17 7H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2" />
          <path d="M9 12h6M9 16h6" />
        </svg>
        <p style={{ fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--body)' }}>
          Introduce precio de venta o margen objetivo para ver la ganancia
        </p>
      </div>
    );
  }

  const { precioVenta, costeTotal, margenAbsoluto, margenPorcentaje, roi, currency, avisos = [], desglose } = data;
  const status = getStatusColor(margenPorcentaje);

  const baseStyles: CSSProperties = {
    borderRadius: 'var(--r-lg)',
    border: '1px solid var(--bg-3)',
    background: 'var(--bg-1)',
    transition: 'box-shadow var(--base), transform var(--fast)',
  };

  const variantStyles: Record<ProfitCardVariant, CSSProperties> = {
    compact: { padding: 'var(--space-3)' },
    default: { padding: 'var(--space-4)' },
    large: { padding: 'var(--space-6)' },
  };

  const isInteractive = !!onClick;

  return (
    <div
      className={className}
      style={{
        ...baseStyles,
        ...variantStyles[variant],
        cursor: isInteractive ? 'pointer' : 'default',
      } as CSSProperties}
      onClick={onClick}
      onMouseEnter={(e) => isInteractive && (e.currentTarget.style.boxShadow = 'var(--shadow-2)')}
      onMouseLeave={(e) => isInteractive && (e.currentTarget.style.boxShadow = 'none')}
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
            width: '32px', height: '32px', borderRadius: '50%',
            background: status.bg, color: status.text,
          }}>{status.icon}</span>
          <div>
            <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--body)', color: 'var(--txt-0)' }}>
              Ganancia estimada
            </div>
            <div style={{ fontSize: variant === 'compact' ? '0.7rem' : 'var(--etiqueta)', color: status.text, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)' }}>
              {status.label}
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', color: 'var(--txt-1)' }}>Precio venta</div>
          <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: variant === 'compact' ? 'var(--body)' : 'var(--h2)', color: 'var(--txt-0)' }}>
            {formatCurrency(precioVenta, currency)}
          </div>
        </div>
      </div>

      {/* Métricas principales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
        <div style={{ padding: 'var(--space-3)', background: 'var(--bg-2)', borderRadius: 'var(--r-md)', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', color: 'var(--txt-1)', marginBottom: 'var(--space-1)' }}>Coste total</div>
          <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: variant === 'compact' ? 'var(--body)' : 'var(--h3)', color: 'var(--txt-0)' }}>
            {formatCurrency(costeTotal, currency)}
          </div>
        </div>
        <div style={{ padding: 'var(--space-3)', background: status.bg, borderRadius: 'var(--r-md)', textAlign: 'center', border: `1px solid ${status.text}` }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', color: status.text, marginBottom: 'var(--space-1)' }}>Margen</div>
          <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: variant === 'compact' ? 'var(--body)' : 'var(--h3)', color: status.text }}>
            {formatCurrency(margenAbsoluto, currency)}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? '0.7rem' : 'var(--etiqueta)', color: status.text, marginTop: '2px' }}>
            {margenPorcentaje >= 0 ? '+' : ''}{margenPorcentaje.toFixed(1)}%
          </div>
        </div>
        <div style={{ padding: 'var(--space-3)', background: 'var(--bg-2)', borderRadius: 'var(--r-md)', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: variant === 'compact' ? 'var(--texto-sm)' : 'var(--texto-sm)', color: 'var(--txt-1)', marginBottom: 'var(--space-1)' }}>ROI</div>
          <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: variant === 'compact' ? 'var(--body)' : 'var(--h3)', color: roi >= 0 ? 'var(--ok)' : 'var(--err)' }}>
            {roi >= 0 ? '+' : ''}{roi.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Desglose rápido */}
      {showBreakdown && desglose && (
        <div style={{
          padding: 'var(--space-3)', background: 'var(--bg-2)', borderRadius: 'var(--r-md)',
          border: '1px solid var(--bg-3)', marginBottom: 'var(--space-3)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)', fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)' }}>
            <span>Desglose</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-2)', fontSize: 'var(--texto-sm)', fontFamily: 'var(--font-txt)' }}>
            {desglose.filamento && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--txt-1)' }}>Filamento</span>
                <span style={{ color: 'var(--txt-0)', fontFamily: 'var(--font-mono)' }}>{formatCurrency(desglose.filamento.coste, currency)}</span>
              </div>
            )}
            {desglose.electricidad && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--txt-1)' }}>Electricidad</span>
                <span style={{ color: 'var(--txt-0)', fontFamily: 'var(--font-mono)' }}>{formatCurrency(desglose.electricidad.coste, currency)}</span>
              </div>
            )}
            {desglose.amortizacionMaquina && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--txt-1)' }}>Amortización</span>
                <span style={{ color: 'var(--txt-0)', fontFamily: 'var(--font-mono)' }}>{formatCurrency(desglose.amortizacionMaquina.coste, currency)}</span>
              </div>
            )}
            {desglose.mantenimiento && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--txt-1)' }}>Mantenimiento</span>
                <span style={{ color: 'var(--txt-0)', fontFamily: 'var(--font-mono)' }}>{formatCurrency(desglose.mantenimiento.coste, currency)}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Avisos */}
      {avisos.length > 0 && (
        <div style={{ padding: 'var(--space-3)', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: 'var(--r-md)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)', fontSize: 'var(--texto-sm)', color: 'var(--warn)' }}>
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