import { useState, useEffect } from 'react';
import { type Moneda } from '../../lib/coste-pro/tipos';
import { FILAMENTOS_CATALOGO, getImpresoraById, getFilamentoById, FAMILIA_LABELS } from '../../lib/coste-pro/catalogos';
import { CurrencySelect, PrinterSelect, FilamentSelect } from '../ui';

interface ComparisonPanelProps {
  formValues: {
    filamentoPrincipalG: number;
    tiempoImpresionSeg: number;
    filamentoSoporteG: number;
    cambiosFilamento: number;
    impresoraId: string;
    filamentoPrincipalId: string;
    filamentoSoporteId: string;
    moneda: Moneda;
    precioElectricidadKwh: number | undefined;
    packaging: number;
    envio: number;
    marketplaceFeePct: number;
    horasDiseno: number;
    tarifaDisenoHora: number;
    precioComprar: number;
    tiempoComprar: string;
    precioEncargar: number;
    tiempoEncargar: string;
    precioVenta: number | undefined;
    margenObjetivoPct: number | undefined;
    objetivoTipo: 'precio' | 'margen';
  };
  onChange: (key: string, value: unknown) => void;
  gcodeData?: {
    filamentoPrincipalG: number;
    tiempoImpresionSeg: number;
    materialDetectado?: string;
    filamentoSoporteG?: number;
    cambiosFilamento?: number;
  } | undefined;
  loading?: boolean;
  error?: string | null;
}

export function ComparisonPanel({
  formValues,
  onChange,
  gcodeData,
  loading = false,
  error,
}: ComparisonPanelProps) {
  const [showExtras, setShowExtras] = useState(false);
  const [precioElectricidadAuto, setPrecioElectricidadAuto] = useState(true);

  // Derived state - computed during render, no useEffect needed
  const filamentoPrincipal = getFilamentoById(formValues.filamentoPrincipalId) || null;
  const filamentoSoporte = formValues.filamentoSoporteId ? getFilamentoById(formValues.filamentoSoporteId) || null : null;
  const impresora = getImpresoraById(formValues.impresoraId) || null;

  // Auto-detectar filamento principal desde G-code
  useEffect(() => {
    if (gcodeData?.materialDetectado && !loading) {
      const detected = FILAMENTOS_CATALOGO.find(
        f => f.familia.toLowerCase() === gcodeData!.materialDetectado!.toLowerCase() ||
             f.modelo.toLowerCase().includes(gcodeData!.materialDetectado!.toLowerCase())
      );
      if (detected && detected.id !== formValues.filamentoPrincipalId) {
        onChange('filamentoPrincipalId', detected.id);
      }
    }
  }, [gcodeData, loading, formValues.filamentoPrincipalId, onChange]);

  // Auto-detectar impresora si está en metadatos (futuro)
  // useEffect(() => { ... }, [gcodeData?.impresoraDetectada]);

  const imprimirDetectado = gcodeData?.materialDetectado
    ? FILAMENTOS_CATALOGO.find(f => f.familia.toLowerCase() === gcodeData!.materialDetectado!.toLowerCase())
    : null;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)',
      padding: 'var(--space-4)',
      background: 'var(--bg-1)',
      border: '1px solid var(--bg-3)',
      borderRadius: 'var(--r-lg)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
        <h2 style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--h3)', fontWeight: 600, color: 'var(--txt-0)' }}>
          Configuración
        </h2>
        {gcodeData && (
          <span style={{
            fontSize: 'var(--etiqueta)',
            color: 'var(--acc)',
            fontWeight: 600,
            fontFamily: 'var(--font-ui)',
            background: 'var(--acc-bg)',
            padding: '2px 8px',
            borderRadius: 'var(--r-pill)',
          }}>
            ✓ G-code cargado: {gcodeData.filamentoPrincipalG}g · {Math.round(gcodeData.tiempoImpresionSeg / 60)}min
          </span>
        )}
      </div>

      {error && (
        <div style={{
          padding: 'var(--space-3)',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 'var(--r-md)',
          color: 'var(--err)',
          fontSize: 'var(--texto-sm)',
        }}>
          {error}
        </div>
      )}

      {/* 1. Impresora */}
      <section style={{ marginBottom: 'var(--space-4)' }}>
        <PrinterSelect
          value={formValues.impresoraId}
          onChange={(val) => onChange('impresoraId', val)}
          label="Impresora"
          hint={impresora ? `${impresora.wattsImprimiendo}W imprimiendo · ${impresora.precioCompra.toLocaleString('es-ES')}€ · ${(impresora.horasVidaUtil/1000).toFixed(0)}k h vida` : undefined}
          placeholder="Seleccionar impresora…"
          fullWidth
          showDetails
        />
      </section>

      {/* 2. Filamento principal */}
      <section style={{ marginBottom: 'var(--space-4)' }}>
        <FilamentSelect
          value={formValues.filamentoPrincipalId}
          onChange={(val) => onChange('filamentoPrincipalId', val)}
          label="Filamento principal"
          hint={filamentoPrincipal ? `${FAMILIA_LABELS[filamentoPrincipal.familia]} · ${filamentoPrincipal.precioBaseKg.toFixed(2)} €/kg · ${filamentoPrincipal.tempBoquilla[0]}–${filamentoPrincipal.tempBoquilla[1]}°C` : undefined}
          placeholder="Seleccionar filamento…"
          fullWidth
          showDetails
        />
        {imprimirDetectado && imprimirDetectado.id !== formValues.filamentoPrincipalId && gcodeData && (
          <div style={{ marginTop: 'var(--space-2)', padding: 'var(--space-2)', background: 'rgba(34, 211, 232, 0.1)', border: '1px solid var(--acc)', borderRadius: 'var(--r-md)', fontSize: 'var(--texto-sm)', color: 'var(--acc)' }}>
            💡 El G-code indica <strong>{gcodeData.materialDetectado}</strong>. Sugerido: <strong>{imprimirDetectado.marca} {imprimirDetectado.modelo}</strong> ({FAMILIA_LABELS[imprimirDetectado.familia]})
          </div>
        )}
      </section>

      {/* 3. Filamento soporte */}
      <section style={{ marginBottom: 'var(--space-4)' }}>
        <FilamentSelect
          value={formValues.filamentoSoporteId || ''}
          onChange={(val) => onChange('filamentoSoporteId', val || undefined)}
          label="Filamento de soporte (opcional)"
          hint={filamentoSoporte ? `${FAMILIA_LABELS[filamentoSoporte.familia]} · ${filamentoSoporte.precioBaseKg.toFixed(2)} €/kg` : undefined}
          placeholder="Sin soporte / Seleccionar…"
          fullWidth
          showDetails
          filterFamilia={['PLA', 'PETG', 'PVA', 'HIPS']}
        />
        {gcodeData && (gcodeData.filamentoSoporteG || 0) > 0 && !formValues.filamentoSoporteId && (
          <div style={{ marginTop: 'var(--space-2)', padding: 'var(--space-2)', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid var(--warn)', borderRadius: 'var(--r-md)', fontSize: 'var(--texto-sm)', color: 'var(--warn)' }}>
            ⚠ El G-code tiene {gcodeData.filamentoSoporteG}g de soporte pero no hay filamento de soporte seleccionado.
          </div>
        )}
      </section>

      {/* 4. Moneda */}
      <section style={{ marginBottom: 'var(--space-4)' }}>
        <CurrencySelect
          value={formValues.moneda}
          onChange={(val) => onChange('moneda', val)}
          label="Moneda"
          hint="Tasas actualizadas desde ECB (Frankfurter.app)"
          showRate
          fullWidth
        />
      </section>

      {/* 5. Precio electricidad */}
      <section style={{ marginBottom: 'var(--space-4)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <label style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--etiqueta)', fontWeight: 600, letterSpacing: 'var(--etiqueta-interletraje)', textTransform: 'uppercase', color: 'var(--txt-1)' }}>
            Precio electricidad (€/kWh)
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <input
              type="number"
              min="0"
              max="5"
              step="0.01"
              value={formValues.precioElectricidadKwh}
              onChange={(e) => {
                const v = e.target.value === '' ? null : parseFloat(e.target.value);
                onChange('precioElectricidadKwh', v);
                setPrecioElectricidadAuto(false);
              }}
              style={{ flex: 1, maxWidth: '140px', padding: 'var(--space-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--bg-3)', background: 'var(--bg-2)', color: 'var(--txt-0)', fontFamily: 'var(--font-mono)', fontSize: 'var(--body)' }}
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', fontSize: 'var(--texto-sm)', color: 'var(--txt-1)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={precioElectricidadAuto}
                onChange={(e) => {
                  setPrecioElectricidadAuto(e.target.checked);
                  if (e.target.checked) onChange('precioElectricidadKwh', undefined);
                }}
                style={{ width: '16px', height: '16px', accentColor: 'var(--acc)' }}
              />
              Auto por país
            </label>
          </div>
          <p style={{ margin: 0, fontSize: 'var(--texto-sm)', color: 'var(--txt-2)' }}>
            {precioElectricidadAuto ? 'Basado en tu moneda/país' : 'Valor manual'}
          </p>
        </div>
      </section>

      {/* 6. Objetivo: Precio venta vs Margen */}
      <section style={{ marginBottom: 'var(--space-4)' }}>
        <label style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--etiqueta)', fontWeight: 600, letterSpacing: 'var(--etiqueta-interletraje)', textTransform: 'uppercase', color: 'var(--txt-1)', display: 'block', marginBottom: 'var(--space-2)' }}>
          Objetivo
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          <button
            type="button"
            onClick={() => { onChange('objetivoTipo', 'precio'); onChange('margenObjetivoPct', undefined); }}
            style={{
              flex: '1 1 140px', minWidth: 0, padding: 'var(--space-2) var(--space-3)', borderRadius: 'var(--r-md)',
              background: formValues.objetivoTipo === 'precio' ? 'var(--acc)' : 'transparent',
              color: formValues.objetivoTipo === 'precio' ? 'var(--bg-0)' : 'var(--txt-0)',
              border: formValues.objetivoTipo === 'precio' ? 'none' : '1px solid var(--bg-3)',
              fontFamily: 'var(--font-ui)', fontWeight: 500, fontSize: 'var(--body)', cursor: 'pointer',
              transition: 'all var(--fast)'
            }}
          >
            💰 Precio de venta
          </button>
          <button
            type="button"
            onClick={() => { onChange('objetivoTipo', 'margen'); onChange('precioVenta', undefined); }}
            style={{
              flex: '1 1 140px', minWidth: 0, padding: 'var(--space-2) var(--space-3)', borderRadius: 'var(--r-md)',
              background: formValues.objetivoTipo === 'margen' ? 'var(--acc)' : 'transparent',
              color: formValues.objetivoTipo === 'margen' ? 'var(--bg-0)' : 'var(--txt-0)',
              border: formValues.objetivoTipo === 'margen' ? 'none' : '1px solid var(--bg-3)',
              fontFamily: 'var(--font-ui)', fontWeight: 500, fontSize: 'var(--body)', cursor: 'pointer',
              transition: 'all var(--fast)'
            }}
          >
            📊 Margen % objetivo
          </button>
        </div>

        {formValues.objetivoTipo === 'precio' && (
          <input
            type="number"
            min="0"
            step="0.01"
            value={formValues.precioVenta}
            onChange={(e) => onChange('precioVenta', parseFloat(e.target.value) || undefined)}
            placeholder="Ej: 25.00"
            style={{ width: '100%', marginTop: 'var(--space-2)', padding: 'var(--space-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--bg-3)', background: 'var(--bg-2)', color: 'var(--txt-0)', fontFamily: 'var(--font-mono)', fontSize: 'var(--body)' }}
          />
        )}

        {formValues.objetivoTipo === 'margen' && (
          <input
            type="number"
            min="0"
            max="500"
            step="1"
            value={formValues.margenObjetivoPct}
            onChange={(e) => onChange('margenObjetivoPct', parseFloat(e.target.value) || undefined)}
            placeholder="Ej: 50"
            style={{ width: '100%', marginTop: 'var(--space-2)', padding: 'var(--space-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--bg-3)', background: 'var(--bg-2)', color: 'var(--txt-0)', fontFamily: 'var(--font-mono)', fontSize: 'var(--body)' }}
          />
        )}
      </section>

      {/* 7. Extras colapsable */}
      <section>
        <button
          type="button"
          onClick={() => setShowExtras(!showExtras)}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-start',
            padding: 'var(--space-2) var(--space-3)', background: 'transparent', border: 'none',
            color: 'var(--txt-0)', fontFamily: 'var(--font-ui)', fontWeight: 500, fontSize: 'var(--body)',
            cursor: 'pointer', textAlign: 'left', gap: 'var(--space-2)'
          }}
        >
          <span>Costes adicionales</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform: showExtras ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform var(--fast)' }}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {showExtras && (
          <div style={{
            marginTop: 'var(--space-3)', padding: 'var(--space-3)',
            background: 'var(--bg-2)', border: '1px solid var(--bg-3)', borderRadius: 'var(--r-md)',
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-3)',
          }}>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formValues.packaging}
              onChange={(e) => onChange('packaging', parseFloat(e.target.value) || 0)}
              placeholder="0.00"
              style={{ width: '100%', padding: 'var(--space-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--bg-3)', background: 'var(--bg-2)', color: 'var(--txt-0)', fontFamily: 'var(--font-mono)', fontSize: 'var(--body)' }}
            />
            <input
              type="number"
              min="0"
              step="0.01"
              value={formValues.envio}
              onChange={(e) => onChange('envio', parseFloat(e.target.value) || 0)}
              placeholder="0.00"
              style={{ width: '100%', padding: 'var(--space-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--bg-3)', background: 'var(--bg-2)', color: 'var(--txt-0)', fontFamily: 'var(--font-mono)', fontSize: 'var(--body)' }}
            />
            <input
              type="number"
              min="0"
              max="30"
              step="0.1"
              value={formValues.marketplaceFeePct}
              onChange={(e) => onChange('marketplaceFeePct', parseFloat(e.target.value) || 6.5)}
              style={{ width: '100%', padding: 'var(--space-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--bg-3)', background: 'var(--bg-2)', color: 'var(--txt-0)', fontFamily: 'var(--font-mono)', fontSize: 'var(--body)' }}
              placeholder="6.5"
            />
            <input
              type="number"
              min="0"
              step="0.25"
              value={formValues.horasDiseno}
              onChange={(e) => onChange('horasDiseno', parseFloat(e.target.value) || 0)}
              style={{ width: '100%', padding: 'var(--space-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--bg-3)', background: 'var(--bg-2)', color: 'var(--txt-0)', fontFamily: 'var(--font-mono)', fontSize: 'var(--body)' }}
              placeholder="0"
            />
            <input
              type="number"
              min="0"
              step="1"
              value={formValues.tarifaDisenoHora}
              onChange={(e) => onChange('tarifaDisenoHora', parseFloat(e.target.value) || 30)}
              style={{ width: '100%', padding: 'var(--space-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--bg-3)', background: 'var(--bg-2)', color: 'var(--txt-0)', fontFamily: 'var(--font-mono)', fontSize: 'var(--body)' }}
              placeholder="30.00"
            />
          </div>
        )}
      </section>
    </div>
  );
}

export default ComparisonPanel;