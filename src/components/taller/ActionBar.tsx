import { Button } from '../ui';
import { SaveCalculation } from './SaveCalculation';
import type { SavedCalculation } from '../../lib/coste-pro/tipos';

interface ActionBarProps {
  /** Datos actuales para guardar */
  currentData?: SavedCalculation['datos'];
  /** Callback cuando se guarda */
  onSave?: (calc: SavedCalculation) => void;
  /** Callback exportar CSV */
  onExportCsv?: () => void;
  /** Callback exportar PDF (abre el diálogo de impresión del navegador) */
  onPrint?: () => void;
  /** Callback copiar verificación */
  onCopyVerification?: (line: string) => void;
  /** Callback ir a comparar */
  onCompare?: () => void;
  /** Verification line para copiar */
  verificationLine?: string;
  /** Texto personalizado botón guardar */
  saveButtonText?: string;
  /** Deshabilitado */
  disabled?: boolean;
  /** Clase CSS adicional */
  className?: string;
}

export function ActionBar({
  currentData,
  onSave,
  onExportCsv,
  onPrint,
  onCopyVerification,
  onCompare,
  verificationLine,
  saveButtonText = 'Guardar cálculo',
  disabled = false,
  className = '',
}: ActionBarProps) {
  const hasData = !!currentData;

  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--space-2)',
        alignItems: 'center',
        paddingTop: 'var(--space-3)',
        borderTop: '1px solid var(--bg-3)',
        marginTop: 'var(--space-3)',
      }}
    >
      {/* Guardar */}
      <SaveCalculation
        currentData={currentData}
        onSave={onSave}
        saveButtonText={saveButtonText}
        disabled={disabled || !hasData}
      />

      {/* Acciones principales */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', flex: 1, justifyContent: 'flex-end' }}>
        {verificationLine && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (typeof navigator !== 'undefined') {
                navigator.clipboard.writeText(verificationLine).catch(() => {
                  const textarea = document.createElement('textarea');
                  textarea.value = verificationLine;
                  textarea.style.position = 'fixed';
                  textarea.style.opacity = '0';
                  document.body.appendChild(textarea);
                  textarea.select();
                  document.execCommand('copy');
                  document.body.removeChild(textarea);
                });
              }
              onCopyVerification?.(verificationLine);
            }}
            leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>}
            disabled={disabled}
          >
            Copiar verificación
          </Button>
        )}

        {onExportCsv && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onExportCsv}
            leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>}
            disabled={disabled}
          >
            Exportar CSV
          </Button>
        )}

        {onPrint && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onPrint}
            leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>}
            disabled={disabled}
          >
            Exportar PDF
          </Button>
        )}

        {onCompare && (
          <Button
            variant="outline"
            size="sm"
            onClick={onCompare}
            leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 16l4-4-4-4" /><path d="M6 8l-4 4 4 4" /><path d="M2 12h20" /></svg>}
            disabled={disabled}
          >
            Comparar
          </Button>
        )}

        {/* Compartir URL (futuro) */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (typeof navigator !== 'undefined' && navigator.share) {
              navigator.share({
                title: 'Cálculo Taller Pro - wiiki-3d',
                text: `Coste: ${verificationLine}`,
                url: window.location.href,
              }).catch(() => {});
            } else if (typeof navigator !== 'undefined') {
              navigator.clipboard.writeText(window.location.href).catch(() => {});
            }
          }}
          leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="19" r="3" /><path d="M13.66 5a8 8 0 0 1 7.33 11.34" /><path d="M3 21a8 8 0 0 1-2.66-11.34" /></svg>}
          disabled={disabled}
        >
          Compartir
        </Button>
      </div>
    </div>
  );
}