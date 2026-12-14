import { type ReactNode } from 'react';
import { Button } from './Button';

export interface ComparisonOption {
  id: 'hacer' | 'comprar' | 'encargar';
  label: string;
  icon: ReactNode;
  precio: number; // coste total para "hacer", precio compra para "comprar", precio servicio para "encargar"
  currency: string;
  desglose?: {
    label: string;
    amount: number;
  }[];
  ventajas: string[];
  desventajas: string[];
  tiempoEstimado?: string; // ej: "2-3 días"
  recomendado?: boolean;
  ctaText?: string;
  onCtaClick?: () => void;
  disabled?: boolean;
}

export interface ComparisonCardProps {
  options: ComparisonOption[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  variant?: 'cards' | 'table';
  className?: string;
}

const ICONS = {
  hacer: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2v20M17 7H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2" /><path d="M9 12h6M9 16h6" /></svg>,
  comprar: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>,
  encargar: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>,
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

export function ComparisonCard({ options, selectedId, onSelect, variant = 'cards', className = '' }: ComparisonCardProps) {
  if (variant === 'table') {
    return (
      <div className={className} style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-txt)' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--bg-3)', textAlign: 'left' }}>
              <th style={{ padding: 'var(--space-3)', fontWeight: 600, fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)' }}>Opción</th>
              <th style={{ padding: 'var(--space-3)', fontWeight: 600, fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)', textAlign: 'right' }}>Coste / Precio</th>
              <th style={{ padding: 'var(--space-3)', fontWeight: 600, fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)' }}>Tiempo</th>
              <th style={{ padding: 'var(--space-3)', fontWeight: 600, fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)' }}>Ventajas</th>
              <th style={{ padding: 'var(--space-3)', fontWeight: 600, fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)' }}>Desventajas</th>
              <th style={{ padding: 'var(--space-3)' }}></th>
            </tr>
          </thead>
          <tbody>
            {options.map((opt, idx) => (
              <tr
                key={opt.id}
                style={{
                  borderBottom: idx < options.length - 1 ? '1px solid var(--bg-3)' : 'none',
                  background: selectedId === opt.id ? 'var(--acc-bg)' : idx % 2 === 1 ? 'var(--bg-2)' : 'transparent',
                  cursor: onSelect ? 'pointer' : 'default',
                }}
                onClick={() => onSelect?.(opt.id)}
              >
                <td style={{ padding: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: 'var(--r-md)', background: 'var(--acc-bg)', color: 'var(--acc)' }}>{opt.icon}</span>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--txt-0)' }}>{opt.label}</div>
                    {opt.tiempoEstimado && <div style={{ fontSize: 'var(--texto-sm)', color: 'var(--txt-1)' }}>⏱ {opt.tiempoEstimado}</div>}
                  </div>
                </td>
                <td style={{ padding: 'var(--space-3)', textAlign: 'right', fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: 'var(--h3)', color: 'var(--txt-0)' }}>
                  {formatCurrency(opt.precio, opt.currency)}
                </td>
                <td style={{ padding: 'var(--space-3)', color: 'var(--txt-1)', fontSize: 'var(--texto-sm)' }}>
                  {opt.tiempoEstimado || '—'}
                </td>
                <td style={{ padding: 'var(--space-3)', maxWidth: '200px' }}>
                  <ul style={{ margin: 0, paddingLeft: 'var(--space-4)', fontSize: 'var(--texto-sm)', lineHeight: 1.7, color: 'var(--ok)' }}>
                    {opt.ventajas.map((v, i) => <li key={i}>{v}</li>)}
                  </ul>
                </td>
                <td style={{ padding: 'var(--space-3)', maxWidth: '200px' }}>
                  <ul style={{ margin: 0, paddingLeft: 'var(--space-4)', fontSize: 'var(--texto-sm)', lineHeight: 1.7, color: 'var(--err)' }}>
                    {opt.desventajas.map((v, i) => <li key={i}>{v}</li>)}
                  </ul>
                </td>
                <td style={{ padding: 'var(--space-3)', textAlign: 'right' }}>
                  <Button
                    variant={selectedId === opt.id ? 'primary' : 'ghost'}
                    size="sm"
                    disabled={opt.disabled}
                    onClick={(e) => { e.stopPropagation(); onSelect?.(opt.id); opt.onCtaClick?.(); }}
                  >
                    {opt.ctaText || 'Seleccionar'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Variant: cards (default)
  return (
    <div className={className} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--space-4)' }}>
      {options.map((opt) => {
        const isSelected = selectedId === opt.id;
        return (
          <article
            key={opt.id}
            style={{
              display: 'flex', flexDirection: 'column',
              padding: 'var(--space-4)',
              background: isSelected ? 'var(--acc-bg)' : 'var(--bg-1)',
              border: isSelected ? '2px solid var(--acc)' : '1px solid var(--bg-3)',
              borderRadius: 'var(--r-lg)',
              cursor: onSelect ? 'pointer' : 'default',
              transition: 'all var(--fast)',
              position: 'relative',
              overflow: 'hidden',
            }}
            onClick={() => onSelect?.(opt.id)}
            onMouseEnter={(e) => !isSelected && (e.currentTarget.style.borderColor = 'var(--acc)')}
            onMouseLeave={(e) => !isSelected && (e.currentTarget.style.borderColor = 'var(--bg-3)')}
          >
            {opt.recomendado && (
              <div style={{
                position: 'absolute', top: 'var(--space-3)', right: 'var(--space-3)',
                padding: '2px 8px', borderRadius: 'var(--r-pill)',
                background: 'var(--ok)', color: 'var(--bg-0)', fontSize: 'var(--etiqueta)',
                fontWeight: 700, fontFamily: 'var(--font-ui)', textTransform: 'uppercase',
              }}>
                Recomendado
              </div>
            )}

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '48px', height: '48px', borderRadius: 'var(--r-md)',
                  background: 'var(--acc-bg)', color: 'var(--acc)',
                }}>{opt.icon}</div>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: 'var(--h3)', color: 'var(--txt-0)', marginBottom: 'var(--space-1)' }}>
                    {opt.label}
                  </h3>
                  {opt.tiempoEstimado && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', fontSize: 'var(--texto-sm)', color: 'var(--txt-1)' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                      {opt.tiempoEstimado}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Precio principal */}
            <div style={{ marginBottom: 'var(--space-4)', paddingBottom: 'var(--space-4)', borderBottom: '1px solid var(--bg-3)' }}>
              <div style={{ fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)', marginBottom: 'var(--space-1)' }}>
                Coste total
              </div>
              <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: 'var(--display)', color: 'var(--txt-0)', lineHeight: 1.1 }}>
                {formatCurrency(opt.precio, opt.currency)}
              </div>
            </div>

            {/* Desglose */}
            {opt.desglose && opt.desglose.length > 0 && (
              <div style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--texto-sm)' }}>
                <div style={{ fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)', marginBottom: 'var(--space-2)' }}>
                  Desglose
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                  {opt.desglose.map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-1) 0', borderBottom: i < opt.desglose!.length - 1 ? '1px solid var(--bg-3)' : 'none' }}>
                      <span style={{ color: 'var(--txt-1)' }}>{item.label}</span>
                      <span style={{ color: 'var(--txt-0)', fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{formatCurrency(item.amount, opt.currency)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ventajas / Desventajas */}
            <div style={{ marginBottom: 'var(--space-4)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <div style={{ padding: 'var(--space-3)', background: 'rgba(34, 197, 94, 0.08)', border: '1px solid rgba(34, 197, 94, 0.15)', borderRadius: 'var(--r-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', fontSize: 'var(--etiqueta)', color: 'var(--ok)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                  Ventajas
                </div>
                <ul style={{ margin: 0, paddingLeft: 'var(--space-4)', lineHeight: 1.8, fontSize: 'var(--texto-sm)', color: 'var(--txt-0)' }}>
                  {opt.ventajas.map((v, i) => <li key={i}>{v}</li>)}
                </ul>
              </div>
              <div style={{ padding: 'var(--space-3)', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)', borderRadius: 'var(--r-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', fontSize: 'var(--etiqueta)', color: 'var(--err)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                  Desventajas
                </div>
                <ul style={{ margin: 0, paddingLeft: 'var(--space-4)', lineHeight: 1.8, fontSize: 'var(--texto-sm)', color: 'var(--txt-0)' }}>
                  {opt.desventajas.map((v, i) => <li key={i}>{v}</li>)}
                </ul>
              </div>
            </div>

            {/* CTA */}
            <div style={{ marginTop: 'auto', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--bg-3)' }}>
              <Button
                variant={isSelected ? 'primary' : 'outline'}
                fullWidth
                size="md"
                disabled={opt.disabled}
                onClick={(e) => { e.stopPropagation(); onSelect?.(opt.id); opt.onCtaClick?.(); }}
              >
                {opt.ctaText || (isSelected ? 'Seleccionado' : 'Seleccionar esta opción')}
              </Button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/* Helper para crear opciones estándar */
// eslint-disable-next-line react-refresh/only-export-components
export function createStandardComparisonOptions(params: {
  // Hacer
  costeHacer: number;
  desgloseHacer: { label: string; amount: number }[];
  tiempoHacer: string;
  // Comprar
  precioComprar: number;
  tiempoComprar: string;
  // Encargar
  precioEncargar: number;
  tiempoEncargar: string;
  currency: string;
}): ComparisonOption[] {
  return [
    {
      id: 'hacer',
      label: 'Hacerlo tú',
      icon: ICONS.hacer,
      precio: params.costeHacer,
      currency: params.currency,
      desglose: params.desgloseHacer,
      ventajas: [
        'Control total de calidad y materiales',
        'Sin márgenes de intermediarios',
        'Personalizable al 100%',
        'Aprendizaje y mejora continua',
      ],
      desventajas: [
        'Requiere tiempo de impresión',
        'Coste de electricidad y desgaste',
        'Riesgo de fallos de impresión',
        'Necesitas impresora y espacio',
      ],
      tiempoEstimado: params.tiempoHacer,
      ctaText: 'Ver detalle en Taller',
      recomendado: true,
    },
    {
      id: 'comprar',
      label: 'Comprar hecho',
      icon: ICONS.comprar,
      precio: params.precioComprar,
      currency: params.currency,
      ventajas: [
        'Inmediato (si hay stock)',
        'Sin riesgo de fallos',
        'Garantía del vendedor',
        'No necesitas impresora',
      ],
      desventajas: [
        'Precio con márgenes comerciales',
        'Menos personalización',
        'Costes de envío adicionales',
        'Dependencia de stock',
      ],
      tiempoEstimado: params.tiempoComprar,
      ctaText: 'Buscar en marketplaces',
    },
    {
      id: 'encargar',
      label: 'Encargar a servicio',
      icon: ICONS.encargar,
      precio: params.precioEncargar,
      currency: params.currency,
      ventajas: [
        'Calidad profesional (SLS/MJF)',
        'Materiales industriales disponibles',
        'Sin inversión en maquinaria',
        'Escalable para series',
      ],
      desventajas: [
        'Coste unitario más alto en bajas cantidades',
        'Tiempos de entrega (días/semanas)',
        'Menos control sobre el proceso',
        'Costes de envío y embalaje',
      ],
      tiempoEstimado: params.tiempoEncargar,
      ctaText: 'Comparar servicios (PCBWay, JLCPCB, locales)',
    },
  ];
}