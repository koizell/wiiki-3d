import { type ReactNode } from 'react';
import { type ConceptoCoste, type Moneda } from '../../lib/coste-pro/tipos';
import { formatearMoneda as formatCurrency } from '../../lib/coste-pro/format';
import { Button } from '../ui';

interface CostBreakdownProps {
  conceptos: ConceptoCoste[];
  totalCoste: number;
  moneda: Moneda;
  showPercentages?: boolean;
  compact?: boolean;
  onExportCsv?: () => void;
  onCopyVerification?: (line: string) => void;
  verificationLine?: string;
  className?: string;
}

const CATEGORY_ICONS: Record<ConceptoCoste['category'], ReactNode> = {
  filamento: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2v20M17 7H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2" /><path d="M9 12h6M9 16h6" /></svg>,
  electricidad: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
  amortizacion: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M6 17h12" /><circle cx="6" cy="19" r="1" /><circle cx="18" cy="19" r="1" /></svg>,
  mantenimiento: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>,
  manoObra: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  packaging: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>,
  envio: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 8.5V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5" /><path d="M6 14H4v-4h16v4h-2" /><path d="M18 14v4" /></svg>,
  marketplaceFee: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
  diseno: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></svg>,
  total: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 18 12 13 8 18" /></svg>,
};

const CATEGORY_COLORS: Record<ConceptoCoste['category'], string> = {
  filamento: 'var(--acc)',
  electricidad: '#f59e0b',
  amortizacion: '#8b5cf6',
  mantenimiento: '#ec4899',
  manoObra: '#22c55e',
  packaging: '#6366f1',
  envio: '#06b6d4',
  marketplaceFee: '#ef4444',
  diseno: '#a78bfa',
  total: 'var(--txt-0)',
};

const CATEGORY_LABELS: Record<ConceptoCoste['category'], string> = {
  filamento: 'Filamento',
  electricidad: 'Electricidad',
  amortizacion: 'Amortización',
  mantenimiento: 'Mantenimiento',
  manoObra: 'Diseño / Mano de obra',
  packaging: 'Embalaje',
  envio: 'Envío',
  marketplaceFee: 'Fee marketplace',
  diseno: 'Diseño',
  total: 'TOTAL',
};

export function CostBreakdown({
  conceptos,
  totalCoste,
  moneda,
  showPercentages = true,
  compact = false,
  onExportCsv,
  onCopyVerification,
  verificationLine,
  className = '',
}: CostBreakdownProps) {
  const categoryItems = conceptos.filter(c => c.category !== 'total');
  const totalItem = conceptos.find(c => c.category === 'total');

  const generateCsv = () => {
    const headers = ['Categoría', 'Concepto', 'Importe', 'Detalle'];
    const filas = categoryItems.map(item => [
      CATEGORY_LABELS[item.category],
      item.label,
      formatCurrency(item.amount, moneda),
      item.detail.replace(/"/g, '""'),
    ]);
    if (totalItem) {
      filas.push(['TOTAL', totalItem.label, formatCurrency(totalItem.amount, moneda), totalItem.detail.replace(/"/g, '""')]);
    }
    return [headers, ...filas].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  };

  const handleExportCsv = () => {
    const csv = generateCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `desglose-coste-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    onExportCsv?.();
  };

  const handleCopyVerification = () => {
    if (verificationLine && onCopyVerification) {
      onCopyVerification(verificationLine);
    }
  };

  return (
    <div className={className} style={{ fontFamily: 'var(--font-mono)', fontSize: compact ? 'var(--texto-sm)' : 'var(--body)' }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-mono)' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--bg-3)', textAlign: 'left' }}>
              <th style={{ padding: compact ? 'var(--space-1) var(--space-3)' : 'var(--space-2) var(--space-3)', fontWeight: 600, fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)' }}>
                Concepto
              </th>
              <th style={{ padding: compact ? 'var(--space-1) var(--space-3)' : 'var(--space-2) var(--space-3)', fontWeight: 600, fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)', textAlign: 'right', width: '140px' }}>
                Importe
              </th>
              {showPercentages && (
                <th style={{ padding: compact ? 'var(--space-1) var(--space-3)' : 'var(--space-2) var(--space-3)', fontWeight: 600, fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)', textAlign: 'right', width: '100px' }}>
                  %
                </th>
              )}
              <th style={{ padding: compact ? 'var(--space-1) var(--space-3)' : 'var(--space-2) var(--space-3)', fontWeight: 600, fontSize: 'var(--etiqueta)', color: 'var(--txt-1)', textTransform: 'uppercase', letterSpacing: 'var(--etiqueta-interletraje)' }}>
                Detalle
              </th>
            </tr>
          </thead>
          <tbody>
            {categoryItems.map((item, index) => (
              <tr
                key={item.key}
                style={{
                  borderBottom: index < categoryItems.length - 1 ? '1px solid var(--bg-3)' : 'none',
                  background: item.warning ? 'rgba(245, 158, 11, 0.05)' : index % 2 === 1 ? 'var(--bg-2)' : 'transparent',
                  transition: 'background var(--fast)',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-2)'}
                onMouseLeave={(e) => e.currentTarget.style.background = item.warning ? 'rgba(245, 158, 11, 0.05)' : index % 2 === 1 ? 'var(--bg-2)' : 'transparent'}
              >
                <td style={{ padding: compact ? 'var(--space-1) var(--space-3)' : 'var(--space-2) var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  {CATEGORY_ICONS[item.category] && (
                    <span style={{ color: CATEGORY_COLORS[item.category], flexShrink: 0 }}>{CATEGORY_ICONS[item.category]}</span>
                  )}
                  <span style={{ fontWeight: item.category === 'total' ? 700 : 500, color: item.warning ? 'var(--warn)' : 'var(--txt-0)' }}>
                    {item.label}
                  </span>
                </td>
                <td style={{ padding: compact ? 'var(--space-1) var(--space-3)' : 'var(--space-2) var(--space-3)', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: item.category === 'total' ? 700 : 500, color: item.warning ? 'var(--warn)' : item.category === 'total' ? 'var(--txt-0)' : 'var(--txt-0)' }}>
                  {formatCurrency(item.amount, moneda)}
                </td>
                {showPercentages && totalCoste > 0 && (
                  <td style={{ padding: compact ? 'var(--space-1) var(--space-3)' : 'var(--space-2) var(--space-3)', textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: 'var(--txt-1)', fontSize: 'var(--texto-sm)' }}>
                    {(item.amount / totalCoste * 100).toFixed(1)}%
                  </td>
                )}
                <td style={{ padding: compact ? 'var(--space-1) var(--space-3)' : 'var(--space-2) var(--space-3)', color: 'var(--txt-1)', fontSize: 'var(--texto-sm)', fontFamily: 'var(--font-txt)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.detail}
                </td>
              </tr>
            ))}
            {totalItem && (
              <tr style={{ borderTop: '2px solid var(--bg-3)', background: 'var(--bg-2)' }}>
                <td style={{ padding: compact ? 'var(--space-2) var(--space-3)' : 'var(--space-3) var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontWeight: 700, fontSize: compact ? 'var(--body)' : 'var(--texto-lg)' }}>
                  {CATEGORY_ICONS.total}
                  <span>TOTAL COSTE</span>
                </td>
                <td style={{ padding: compact ? 'var(--space-2) var(--space-3)' : 'var(--space-3) var(--space-3)', textAlign: 'right', fontWeight: 700, fontSize: compact ? 'var(--body)' : 'var(--texto-lg)', fontVariantNumeric: 'tabular-nums' }}>
                  {formatCurrency(totalItem.amount, moneda)}
                </td>
                {showPercentages && (
                  <td style={{ padding: compact ? 'var(--space-2) var(--space-3)' : 'var(--space-3) var(--space-3)', textAlign: 'right', fontWeight: 700, fontSize: compact ? 'var(--body)' : 'var(--texto-lg)', color: 'var(--txt-0)' }}>
                    100%
                  </td>
                )}
                <td style={{ padding: compact ? 'var(--space-2) var(--space-3)' : 'var(--space-3) var(--space-3)', color: 'var(--txt-1)', fontSize: 'var(--texto-sm)', fontFamily: 'var(--font-txt)' }}>
                  {totalItem.detail}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {verificationLine && (
        <div style={{ marginTop: 'var(--space-3)', padding: 'var(--space-3)', background: 'var(--bg-2)', border: '1px solid var(--bg-3)', borderRadius: 'var(--r-md)', fontFamily: 'var(--font-mono)', fontSize: compact ? 'var(--texto-sm)' : 'var(--texto-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <div style={{ color: 'var(--txt-0)', wordBreak: 'break-all' }}>{verificationLine}</div>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <Button variant="ghost" size="sm" onClick={handleCopyVerification} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>}>
                Copiar verificación
              </Button>
              {onExportCsv && (
                <Button variant="ghost" size="sm" onClick={handleExportCsv} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>}>
                  Exportar CSV
                </Button>
              )}
            </div>
          </div>
          <p style={{ marginTop: 'var(--space-2)', color: 'var(--txt-2)', fontSize: compact ? '0.65rem' : 'var(--texto-sm)', fontFamily: 'var(--font-txt)' }}>
            La línea de verificación permite comprobar el cálculo manualmente: gramos ÷ 1000 × €/kg = coste.
          </p>
        </div>
      )}
    </div>
  );
}