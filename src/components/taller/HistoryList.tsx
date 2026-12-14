import type { ReactNode } from 'react';
import { Button } from '../ui';
import type { SavedCalculation } from '../../lib/coste-pro/tipos';
import { formatearMoneda, formatearTiempo } from '../../lib/coste-pro/format';
import { margenDeCalculo } from '../../lib/coste-pro/almacenamiento';

function formatearFecha(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-ES', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

const estiloEtiqueta = {
  fontSize: 'var(--etiqueta)',
  color: 'var(--txt-1)',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: 'var(--etiqueta-interletraje)',
  marginBottom: 'var(--space-1)',
} as const;

export interface HistoryListProps {
  calculations: SavedCalculation[];
  /** Id del cálculo desplegado, si hay alguno */
  expandedId: string | null;
  onToggleExpand: (id: string | null) => void;
  /** Cargar en Taller */
  onLoad?: (calc: SavedCalculation) => void;
  onDuplicate?: (calc: SavedCalculation) => void;
  onDelete?: (calc: SavedCalculation) => void;
  onExportCsv?: (calc: SavedCalculation) => void;
  /** Restaurar una entrada del historial de versiones */
  onRestoreVersion?: (calc: SavedCalculation, indice: number) => void;
  /** Qué decir cuando no hay nada que listar */
  textoVacio?: ReactNode;
}

/**
 * La lista de cálculos guardados, compartida por la ventana de guardado y la
 * página de historial. Sólo pinta y avisa: no lee ni escribe `localStorage`,
 * que es asunto de quien la usa.
 */
export function HistoryList({
  calculations,
  expandedId,
  onToggleExpand,
  onLoad,
  onDuplicate,
  onDelete,
  onExportCsv,
  onRestoreVersion,
  textoVacio,
}: HistoryListProps) {
  if (calculations.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--txt-1)' }}>
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--txt-2)" strokeWidth="1.5" style={{ marginBottom: 'var(--space-3)', marginLeft: 'auto', marginRight: 'auto' }}>
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
          <polyline points="17 21 17 13 7 13 7 21" />
          <polyline points="7 3 7 8 15 8" />
        </svg>
        <div style={{ marginBottom: 'var(--space-3)' }}>{textoVacio ?? 'No hay cálculos guardados.'}</div>
        <p style={{ fontSize: 'var(--texto-sm)', color: 'var(--txt-2)' }}>
          Realiza un cálculo en el Taller y guárdalo para consultarlo después.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      {calculations.map((calc) => {
        const r = calc.datos.resultado;
        const moneda = calc.datos.moneda;
        const hasProfit = !!r.ganancia;
        const marginPct = margenDeCalculo(calc);
        const marginColor = marginPct >= 30 ? 'var(--ok)' : marginPct >= 10 ? 'var(--warn)' : 'var(--err)';
        const isExpanded = expandedId === calc.id;

        return (
          <div
            key={calc.id}
            style={{
              background: 'var(--bg-1)', border: '1px solid var(--bg-3)', borderRadius: 'var(--r-lg)',
              overflow: 'hidden', transition: 'box-shadow var(--fast)',
            }}
          >
            {/* Header de la tarjeta */}
            <button
              type="button"
              aria-expanded={isExpanded}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                width: '100%', padding: 'var(--space-3)', background: 'transparent', border: 'none',
                cursor: 'pointer', textAlign: 'left', gap: 'var(--space-3)',
              }}
              onClick={() => onToggleExpand(isExpanded ? null : calc.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flex: 1, minWidth: 0 }}>
                <div style={{ width: '40px', height: '40px', borderRadius: 'var(--r-md)', background: 'var(--acc-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--acc)', flexShrink: 0 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2v20M17 7H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2" /><path d="M9 12h6M9 16h6" /></svg>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <h4 style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: 'var(--body)', color: 'var(--txt-0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {calc.nombre}
                    </h4>
                    {calc.tags && calc.tags.length > 0 && (
                      <span style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)' }}>
                        {calc.tags.map((tag, i) => (
                          <span key={i} style={{ padding: '2px 8px', borderRadius: 'var(--r-pill)', fontSize: 'var(--etiqueta)', background: 'var(--bg-2)', color: 'var(--txt-1)', border: '1px solid var(--bg-3)' }}>
                            #{tag}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 'var(--texto-sm)', color: 'var(--txt-1)', marginTop: '2px' }}>
                    {formatearFecha(calc.fecha)} · v{calc.version} · {calc.datos.filamentoPrincipalG}g · {formatearTiempo(calc.datos.tiempoImpresionSeg)}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexShrink: 0 }}>
                {hasProfit && (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--texto-sm)', color: marginColor, fontWeight: 600 }}>
                      {r.ganancia!.margenPorcentaje >= 0 ? '+' : ''}{r.ganancia!.margenPorcentaje.toFixed(1)}% margen
                    </div>
                    <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: 'var(--body)', color: 'var(--txt-0)' }}>
                      {formatearMoneda(r.ganancia!.precioVenta, moneda)}
                    </div>
                  </div>
                )}
                {r.precioSugerido !== undefined && !hasProfit && (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--texto-sm)', color: 'var(--acc)', fontWeight: 600 }}>
                      Precio sugerido
                    </div>
                    <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: 'var(--body)', color: 'var(--acc)' }}>
                      {formatearMoneda(r.precioSugerido, moneda)}
                    </div>
                  </div>
                )}
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--texto-sm)', color: 'var(--txt-1)' }}>
                  {formatearMoneda(r.costeTotal, moneda)}
                </div>
                <svg
                  width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--txt-2)" strokeWidth="2"
                  style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform var(--fast)' }}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </button>

            {/* Panel expandido */}
            {isExpanded && (
              <div style={{ borderTop: '1px solid var(--bg-3)', background: 'var(--bg-2)', padding: 'var(--space-4)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
                  <div>
                    <div style={estiloEtiqueta}>Impresora</div>
                    <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--txt-0)' }}>{calc.datos.impresoraId}</div>
                  </div>
                  <div>
                    <div style={estiloEtiqueta}>Filamento</div>
                    <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--txt-0)' }}>{calc.datos.filamentoPrincipalId}{calc.datos.filamentoSoporteId ? ` + ${calc.datos.filamentoSoporteId}` : ''}</div>
                  </div>
                  <div>
                    <div style={estiloEtiqueta}>Moneda</div>
                    <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--txt-0)' }}>{calc.datos.moneda}</div>
                  </div>
                  {calc.notas && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <div style={estiloEtiqueta}>Notas</div>
                      <div style={{ fontSize: 'var(--texto-sm)', color: 'var(--txt-0)', whiteSpace: 'pre-wrap' }}>{calc.notas}</div>
                    </div>
                  )}
                </div>

                {/* Versionado */}
                {(calc.versionHistory?.length ?? 0) > 0 && (
                  <div style={{ marginBottom: 'var(--space-4)', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--bg-3)' }}>
                    <div style={estiloEtiqueta}>Historial de versiones</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                      {calc.versionHistory!.map((v, i) => (
                        <div key={`${v.version}-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap', fontSize: 'var(--texto-sm)', color: 'var(--txt-1)' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--txt-0)', minWidth: '2.5em' }}>v{v.version}</span>
                          <span>{formatearFecha(v.fecha)}</span>
                          <span style={{ flex: 1, minWidth: '10ch' }}>{v.cambios}</span>
                          {onRestoreVersion && v.version !== calc.version && (
                            <Button variant="ghost" size="sm" onClick={() => onRestoreVersion(calc, i)}>
                              Restaurar
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Acciones */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', justifyContent: 'flex-end', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--bg-3)' }}>
                  {onLoad && (
                    <Button variant="ghost" size="sm" onClick={() => onLoad(calc)} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>}>
                      Cargar en Taller
                    </Button>
                  )}
                  {onDuplicate && (
                    <Button variant="ghost" size="sm" onClick={() => onDuplicate(calc)} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>}>
                      Duplicar
                    </Button>
                  )}
                  {onExportCsv && (
                    <Button variant="ghost" size="sm" onClick={() => onExportCsv(calc)} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>}>
                      Exportar CSV
                    </Button>
                  )}
                  {onDelete && (
                    <Button variant="danger" size="sm" onClick={() => onDelete(calc)} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>}>
                      Eliminar
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default HistoryList;
