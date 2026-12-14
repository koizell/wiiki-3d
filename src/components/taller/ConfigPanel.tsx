import { useState, useEffect, useCallback } from 'react';
import { type Moneda } from '../../lib/coste-pro/tipos';
import { FILAMENTOS_CATALOGO, getImpresoraById, getFilamentoById, FAMILIA_LABELS } from '../../lib/coste-pro/catalogos';
import { CurrencySelect, PrinterSelect, FilamentSelect, NumberInput, Button } from '../ui';

interface ConfigPanelProps {
  /** Datos del G-code ya analizados */
  gcodeData?: {
    filamentoPrincipalG: number;
    tiempoImpresionSeg: number;
    filamentoSoporteG?: number;
    cambiosFilamento?: number;
    materialDetectado?: string;
  };
  /** Valores actuales del formulario */
  values: {
    impresoraId: string;
    filamentoPrincipalId: string;
    filamentoSoporteId?: string;
    moneda: Moneda;
    precioElectricidadKwh?: number;
    packaging?: number;
    envio?: number;
    marketplaceFeePct?: number;
    horasDiseno?: number;
    tarifaDisenoHora?: number;
    precioVenta?: number;
    margenObjetivoPct?: number;
    objetivoTipo: 'precio' | 'margen';
  };
  /** Callback cuando cambian los valores */
  onChange: (key: string, value: unknown) => void;
  /** Si está calculando */
  loading?: boolean;
  /** Error de validación general */
  error?: string;
}

export function ConfigPanel({
  gcodeData,
  values,
  onChange,
  loading = false,
  error,
}: ConfigPanelProps) {
  const [showExtras, setShowExtras] = useState(false);
  const [precioElectricidadAuto, setPrecioElectricidadAuto] = useState(true);

  // Derived state - computed during render, no useEffect needed
  const filamentoPrincipal = getFilamentoById(values.filamentoPrincipalId) || null;
  const filamentoSoporte = values.filamentoSoporteId ? getFilamentoById(values.filamentoSoporteId) || null : null;
  const impresora = getImpresoraById(values.impresoraId) || null;

  // Auto-detectar filamento principal desde G-code
  useEffect(() => {
    if (gcodeData?.materialDetectado && !loading) {
      const detected = FILAMENTOS_CATALOGO.find(
        f => f.familia.toLowerCase() === gcodeData!.materialDetectado!.toLowerCase() ||
             f.modelo.toLowerCase().includes(gcodeData!.materialDetectado!.toLowerCase())
      );
      if (detected && detected.id !== values.filamentoPrincipalId) {
        onChange('filamentoPrincipalId', detected.id);
      }
    }
  }, [gcodeData, loading, values.filamentoPrincipalId, onChange]);

  // Auto-detectar impresora si está en metadatos (futuro)
  // useEffect(() => { ... }, [gcodeData?.impresoraDetectada]);

  const handlePrecioElectricidadChange = useCallback((value: number | null) => {
    onChange('precioElectricidadKwh', value ?? undefined);
    setPrecioElectricidadAuto(false);
  }, [onChange]);

  const handleObjetivoChange = useCallback((tipo: 'precio' | 'margen') => {
    onChange('objetivoTipo', tipo);
    if (tipo === 'precio') {
      onChange('margenObjetivoPct', undefined);
    } else {
      onChange('precioVenta', undefined);
    }
  }, [onChange]);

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
          value={values.impresoraId}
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
          value={values.filamentoPrincipalId}
          onChange={(val) => onChange('filamentoPrincipalId', val)}
          label="Filamento principal"
          hint={filamentoPrincipal ? `${FAMILIA_LABELS[filamentoPrincipal.familia]} · ${filamentoPrincipal.precioBaseKg.toFixed(2)} €/kg · ${filamentoPrincipal.tempBoquilla[0]}–${filamentoPrincipal.tempBoquilla[1]}°C` : undefined}
          placeholder="Seleccionar filamento…"
          fullWidth
          showDetails
        />
        {imprimirDetectado && imprimirDetectado.id !== values.filamentoPrincipalId && gcodeData && (
          <div style={{ marginTop: 'var(--space-2)', padding: 'var(--space-2)', background: 'rgba(34, 211, 232, 0.1)', border: '1px solid var(--acc)', borderRadius: 'var(--r-md)', fontSize: 'var(--texto-sm)', color: 'var(--acc)' }}>
            💡 El G-code indica <strong>{gcodeData.materialDetectado}</strong>. Sugerido: <strong>{imprimirDetectado.marca} {imprimirDetectado.modelo}</strong> ({FAMILIA_LABELS[imprimirDetectado.familia]})
          </div>
        )}
      </section>

      {/* 3. Filamento soporte */}
      <section style={{ marginBottom: 'var(--space-4)' }}>
        <FilamentSelect
          value={values.filamentoSoporteId || ''}
          onChange={(val) => onChange('filamentoSoporteId', val || undefined)}
          label="Filamento de soporte (opcional)"
          hint={filamentoSoporte ? `${FAMILIA_LABELS[filamentoSoporte.familia]} · ${filamentoSoporte.precioBaseKg.toFixed(2)} €/kg` : undefined}
          placeholder="Sin soporte / Seleccionar…"
          fullWidth
          showDetails
          filterFamilia={['PLA', 'PETG', 'PVA', 'HIPS']}
        />
        {gcodeData && (gcodeData.filamentoSoporteG || 0) > 0 && !values.filamentoSoporteId && (
          <div style={{ marginTop: 'var(--space-2)', padding: 'var(--space-2)', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid var(--warn)', borderRadius: 'var(--r-md)', fontSize: 'var(--texto-sm)', color: 'var(--warn)' }}>
            ⚠ El G-code tiene {gcodeData.filamentoSoporteG}g de soporte pero no hay filamento de soporte seleccionado.
          </div>
        )}
      </section>

      {/* 4. Moneda */}
      <section style={{ marginBottom: 'var(--space-4)' }}>
        <CurrencySelect
          value={values.moneda}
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
            <NumberInput
              value={values.precioElectricidadKwh}
              onValueChange={(v) => handlePrecioElectricidadChange(v)}
              min={0}
              max={5}
              step={0.01}
              precision={3}
              prefix="€"
              suffix="/kWh"
              size="md"
              style={{ flex: 1, maxWidth: '140px' }}
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', fontSize: 'var(--texto-sm)', color: 'var(--txt-1)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={precioElectricidadAuto}
                onChange={(e) => {
                  setPrecioElectricidadAuto(e.target.checked);
                  if (e.target.checked) {
                    onChange('precioElectricidadKwh', undefined);
                  }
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
          <Button
            variant={values.objetivoTipo === 'precio' ? 'primary' : 'outline'}
            onClick={() => handleObjetivoChange('precio')}
            style={{ flex: '1 1 140px', minWidth: 0 }}
          >
            💰 Precio de venta
          </Button>
          <Button
            variant={values.objetivoTipo === 'margen' ? 'primary' : 'outline'}
            onClick={() => handleObjetivoChange('margen')}
            style={{ flex: '1 1 140px', minWidth: 0 }}
          >
            📊 Margen % objetivo
          </Button>
        </div>
        
        {values.objetivoTipo === 'precio' && (
          <NumberInput
            value={values.precioVenta}
            onValueChange={(v) => onChange('precioVenta', v)}
            min={0}
            step={0.01}
            precision={2}
            prefix={values.moneda === 'EUR' ? '€' : values.moneda === 'USD' ? '$' : ''}
            placeholder="Ej: 25.00"
            size="md"
            fullWidth
            style={{ marginTop: 'var(--space-2)' }}
          />
        )}
        
        {values.objetivoTipo === 'margen' && (
          <NumberInput
            value={values.margenObjetivoPct}
            onValueChange={(v) => onChange('margenObjetivoPct', v)}
            min={0}
            max={500}
            step={1}
            precision={1}
            suffix="%"
            placeholder="Ej: 50"
            size="md"
            fullWidth
            style={{ marginTop: 'var(--space-2)' }}
          />
        )}
      </section>

      {/* 7. Extras colapsable */}
      <section>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowExtras(!showExtras)}
          leftIcon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform: showExtras ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform var(--fast)' }}>
              <polyline points="6 9 12 15 18 9" />
            </svg>
          }
          style={{ width: '100%', justifyContent: 'flex-start' }}
        >
          Costes adicionales {showExtras ? '▲' : '▼'}
        </Button>

        {showExtras && (
          <div style={{ 
            marginTop: 'var(--space-3)', 
            padding: 'var(--space-3)', 
            background: 'var(--bg-2)', 
            border: '1px solid var(--bg-3)', 
            borderRadius: 'var(--r-md)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 'var(--space-3)',
          }}>
            <NumberInput
              label="Embalaje"
              value={values.packaging}
              onValueChange={(v) => onChange('packaging', v)}
              min={0}
              step={0.01}
              precision={2}
              prefix="€"
              placeholder="0.00"
              size="sm"
            />
            <NumberInput
              label="Envío"
              value={values.envio}
              onValueChange={(v) => onChange('envio', v)}
              min={0}
              step={0.01}
              precision={2}
              prefix="€"
              placeholder="0.00"
              size="sm"
            />
            <NumberInput
              label="Fee marketplace"
              value={values.marketplaceFeePct}
              onValueChange={(v) => onChange('marketplaceFeePct', v)}
              min={0}
              max={30}
              step={0.1}
              precision={1}
              suffix="%"
              placeholder="6.5"
              size="sm"
            />
            <NumberInput
              label="Horas diseño"
              value={values.horasDiseno}
              onValueChange={(v) => onChange('horasDiseno', v)}
              min={0}
              step={0.25}
              precision={2}
              suffix="h"
              placeholder="0"
              size="sm"
            />
            <NumberInput
              label="Tarifa diseño/hora"
              value={values.tarifaDisenoHora}
              onValueChange={(v) => onChange('tarifaDisenoHora', v)}
              min={0}
              step={1}
              precision={2}
              prefix="€"
              placeholder="30.00"
              size="sm"
            />
          </div>
        )}
      </section>
    </div>
  );
}