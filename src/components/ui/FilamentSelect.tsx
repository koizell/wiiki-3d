import { useState } from 'react';
import { Select, type SelectOption } from './Select';

export interface FilamentOption {
  id: string;
  marca: string;
  modelo: string;
  familia: 'PLA' | 'PETG' | 'ABS' | 'ASA' | 'TPU' | 'PC' | 'PA' | 'PP' | 'PVA' | 'HIPS' | 'COMPOSITE';
  precioBaseKg: number; // EUR/kg
  densidad: number; // g/cm³
  contraccion: number; // %
  tempBoquilla: [number, number];
  tempCama: [number, number];
  requiereSecado: boolean;
  secadoWhPorKg?: number;
  color?: string; // hex color para muestra visual
}

const DEFAULT_FILAMENTS: FilamentOption[] = [
  // PLA
  { id: 'bambu-pla-basic', marca: 'Bambu Lab', modelo: 'PLA Basic', familia: 'PLA', precioBaseKg: 19.99, densidad: 1.24, contraccion: 0.2, tempBoquilla: [190, 220], tempCama: [35, 55], requiereSecado: false, color: '#60a5fa' },
  { id: 'bambu-pla-matte', marca: 'Bambu Lab', modelo: 'PLA Matte', familia: 'PLA', precioBaseKg: 24.99, densidad: 1.24, contraccion: 0.2, tempBoquilla: [190, 220], tempCama: [35, 55], requiereSecado: false, color: '#94a3b8' },
  { id: 'bambu-pla-silk', marca: 'Bambu Lab', modelo: 'PLA Silk', familia: 'PLA', precioBaseKg: 26.99, densidad: 1.24, contraccion: 0.2, tempBoquilla: [190, 220], tempCama: [35, 55], requiereSecado: false, color: '#fbbf24' },
  { id: 'prusament-pla', marca: 'Prusament', modelo: 'PLA', familia: 'PLA', precioBaseKg: 24.99, densidad: 1.24, contraccion: 0.2, tempBoquilla: [195, 220], tempCama: [40, 60], requiereSecado: false, color: '#3b82f6' },
  { id: 'esun-pla-plus', marca: 'eSUN', modelo: 'PLA+', familia: 'PLA', precioBaseKg: 21.99, densidad: 1.24, contraccion: 0.2, tempBoquilla: [200, 230], tempCama: [40, 60], requiereSecado: false, color: '#22c55e' },
  { id: 'sunlu-pla', marca: 'SUNLU', modelo: 'PLA', familia: 'PLA', precioBaseKg: 16.99, densidad: 1.24, contraccion: 0.2, tempBoquilla: [190, 220], tempCama: [40, 60], requiereSecado: false, color: '#60a5fa' },
  { id: 'polymaker-polylite', marca: 'Polymaker', modelo: 'PolyLite PLA', familia: 'PLA', precioBaseKg: 22.99, densidad: 1.24, contraccion: 0.2, tempBoquilla: [190, 220], tempCama: [35, 55], requiereSecado: false, color: '#a78bfa' },

  // PETG
  { id: 'bambu-petg-basic', marca: 'Bambu Lab', modelo: 'PETG Basic', familia: 'PETG', precioBaseKg: 22.99, densidad: 1.27, contraccion: 0.3, tempBoquilla: [230, 250], tempCama: [70, 85], requiereSecado: true, secadoWhPorKg: 500, color: '#34d399' },
  { id: 'prusament-petg', marca: 'Prusament', modelo: 'PETG', familia: 'PETG', precioBaseKg: 27.99, densidad: 1.27, contraccion: 0.3, tempBoquilla: [240, 260], tempCama: [70, 85], requiereSecado: true, secadoWhPorKg: 500, color: '#06b6d4' },
  { id: 'esun-petg', marca: 'eSUN', modelo: 'PETG', familia: 'PETG', precioBaseKg: 22.99, densidad: 1.27, contraccion: 0.3, tempBoquilla: [230, 250], tempCama: [70, 85], requiereSecado: true, secadoWhPorKg: 500, color: '#10b981' },

  // ABS/ASA
  { id: 'bambu-abs', marca: 'Bambu Lab', modelo: 'ABS', familia: 'ABS', precioBaseKg: 24.99, densidad: 1.04, contraccion: 0.8, tempBoquilla: [250, 270], tempCama: [90, 110], requiereSecado: true, secadoWhPorKg: 800, color: '#f97316' },
  { id: 'prusament-asa', marca: 'Prusament', modelo: 'ASA', familia: 'ASA', precioBaseKg: 32.99, densidad: 1.07, contraccion: 0.6, tempBoquilla: [250, 270], tempCama: [90, 110], requiereSecado: true, secadoWhPorKg: 800, color: '#ea580c' },

  // TPU
  { id: 'bambu-tpu', marca: 'Bambu Lab', modelo: 'TPU 95A', familia: 'TPU', precioBaseKg: 34.99, densidad: 1.20, contraccion: 0.1, tempBoquilla: [210, 230], tempCama: [40, 60], requiereSecado: true, secadoWhPorKg: 600, color: '#ec4899' },
  { id: 'ninjaflex', marca: 'NinjaTek', modelo: 'NinjaFlex', familia: 'TPU', precioBaseKg: 59.99, densidad: 1.20, contraccion: 0.1, tempBoquilla: [220, 240], tempCama: [40, 60], requiereSecado: true, secadoWhPorKg: 600, color: '#db2777' },

  // Engineering
  { id: 'bambu-pc', marca: 'Bambu Lab', modelo: 'PC', familia: 'PC', precioBaseKg: 39.99, densidad: 1.20, contraccion: 0.7, tempBoquilla: [270, 310], tempCama: [100, 120], requiereSecado: true, secadoWhPorKg: 1000, color: '#6366f1' },
  { id: 'bambu-pa-cf', marca: 'Bambu Lab', modelo: 'PA-CF', familia: 'PA', precioBaseKg: 54.99, densidad: 1.15, contraccion: 0.5, tempBoquilla: [260, 290], tempCama: [80, 100], requiereSecado: true, secadoWhPorKg: 1200, color: '#374151' },
  { id: 'polymaker-pa12-cf', marca: 'Polymaker', modelo: 'PolyMide PA12-CF', familia: 'PA', precioBaseKg: 79.99, densidad: 1.15, contraccion: 0.5, tempBoquilla: [270, 300], tempCama: [80, 100], requiereSecado: true, secadoWhPorKg: 1200, color: '#1f2937' },

  // Soportes
  { id: 'bambu-support-pla', marca: 'Bambu Lab', modelo: 'Support for PLA', familia: 'PLA', precioBaseKg: 22.99, densidad: 1.24, contraccion: 0.2, tempBoquilla: [190, 220], tempCama: [35, 55], requiereSecado: false, color: '#94a3b8' },
  { id: 'bambu-support-petg', marca: 'Bambu Lab', modelo: 'Support for PETG', familia: 'PETG', precioBaseKg: 25.99, densidad: 1.27, contraccion: 0.3, tempBoquilla: [230, 250], tempCama: [70, 85], requiereSecado: true, color: '#64748b' },
  { id: 'esun-pva', marca: 'eSUN', modelo: 'PVA', familia: 'PVA', precioBaseKg: 44.99, densidad: 1.25, contraccion: 0.1, tempBoquilla: [190, 210], tempCama: [45, 60], requiereSecado: true, secadoWhPorKg: 1500, color: '#e2e8f0' },

  // Genéricos
  { id: 'generico-pla', marca: 'Genérico', modelo: 'PLA', familia: 'PLA', precioBaseKg: 15.99, densidad: 1.24, contraccion: 0.2, tempBoquilla: [190, 220], tempCama: [40, 60], requiereSecado: false, color: '#60a5fa' },
  { id: 'generico-petg', marca: 'Genérico', modelo: 'PETG', familia: 'PETG', precioBaseKg: 18.99, densidad: 1.27, contraccion: 0.3, tempBoquilla: [230, 250], tempCama: [70, 85], requiereSecado: true, color: '#34d399' },
  { id: 'generico-abs', marca: 'Genérico', modelo: 'ABS', familia: 'ABS', precioBaseKg: 19.99, densidad: 1.04, contraccion: 0.8, tempBoquilla: [240, 260], tempCama: [90, 110], requiereSecado: true, color: '#f97316' },
  { id: 'generico-tpu', marca: 'Genérico', modelo: 'TPU', familia: 'TPU', precioBaseKg: 28.99, densidad: 1.20, contraccion: 0.1, tempBoquilla: [210, 230], tempCama: [40, 60], requiereSecado: true, color: '#ec4899' },
];

const FAMILIA_COLORS: Record<string, string> = {
  PLA: '#60a5fa',
  PETG: '#34d399',
  ABS: '#f97316',
  ASA: '#ea580c',
  TPU: '#ec4899',
  PC: '#6366f1',
  PA: '#374151',
  PP: '#8b5cf6',
  PVA: '#e2e8f0',
  HIPS: '#94a3b8',
  COMPOSITE: '#1f2937',
};

const FAMILIA_LABELS: Record<string, string> = {
  PLA: 'PLA',
  PETG: 'PETG',
  ABS: 'ABS',
  ASA: 'ASA',
  TPU: 'TPU',
  PC: 'PC',
  PA: 'PA (Nylon)',
  PP: 'PP',
  PVA: 'PVA (Soporte soluble)',
  HIPS: 'HIPS',
  COMPOSITE: 'Composite (CF/GF)',
};

// eslint-disable-next-line react-refresh/only-export-components
export function createFilamentOptions(filaments?: FilamentOption[]): SelectOption[] {
  const list = filaments || DEFAULT_FILAMENTS;
  return list.map(f => ({
    value: f.id,
    label: `${f.marca} ${f.modelo}`,
    description: `${FAMILIA_LABELS[f.familia] || f.familia} · ${f.precioBaseKg.toFixed(2)} €/kg · ${f.tempBoquilla[0]}–${f.tempBoquilla[1]}°C / Cama ${f.tempCama[0]}–${f.tempCama[1]}°C${f.requiereSecado ? ' · Requiere secado' : ''}`,
    group: FAMILIA_LABELS[f.familia] || f.familia,
    icon: (
      <span style={{
        width: '12px', height: '12px', borderRadius: '50%',
        background: f.color || FAMILIA_COLORS[f.familia] || '#6b7280',
        border: '1px solid var(--bg-3)', flexShrink: 0, display: 'inline-block'
      }} aria-hidden="true" />
    ),
  }));
}

export interface FilamentSelectProps {
  value?: string;
  onChange?: (value: string, filament: FilamentOption | null) => void;
  label?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  filaments?: FilamentOption[];
  placeholder?: string;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
  filterFamilia?: string[];
}

export function FilamentSelect({
  value,
  onChange,
  label,
  hint,
  error,
  disabled,
  required,
  filaments,
  placeholder = 'Seleccionar filamento…',
  fullWidth = false,
  size = 'md',
  showDetails = true,
  filterFamilia,
}: FilamentSelectProps) {
  const availableFilaments = filterFamilia
    ? (filaments || DEFAULT_FILAMENTS).filter(f => filterFamilia.includes(f.familia))
    : filaments || DEFAULT_FILAMENTS;

  const options = createFilamentOptions(availableFilaments);
  const selectedFilament = availableFilaments.find(f => f.id === value) || DEFAULT_FILAMENTS.find(f => f.id === value) || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <Select
        label={label}
        hint={hint}
        error={error}
        options={options}
        placeholder={placeholder}
        value={value}
        onValueChange={(val) => onChange?.(val, selectedFilament)}
        disabled={disabled}
        required={required}
        fullWidth={fullWidth}
        size={size}
        searchable={true}
        clearable={true}
      />
      {showDetails && selectedFilament && !disabled && (
        <div style={{
          padding: 'var(--space-3)',
          background: 'var(--bg-2)',
          border: '1px solid var(--bg-3)',
          borderRadius: 'var(--r-md)',
          fontSize: 'var(--texto-sm)',
          color: 'var(--txt-1)',
          lineHeight: 1.8,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
            <span style={{
              width: '12px', height: '12px', borderRadius: '50%',
              background: selectedFilament.color || FAMILIA_COLORS[selectedFilament.familia] || '#6b7280',
              border: '1px solid var(--bg-3)', flexShrink: 0
            }} aria-hidden="true" />
            <span style={{ fontWeight: 600, color: 'var(--txt-0)' }}>{FAMILIA_LABELS[selectedFilament.familia] || selectedFilament.familia}</span>
            {selectedFilament.requiereSecado && (
              <span style={{
                padding: '2px 8px', borderRadius: 'var(--r-pill)', fontSize: 'var(--etiqueta)',
                background: 'rgba(245, 158, 11, 0.12)', color: 'var(--warn)', fontWeight: 600
              }}>
                Requiere secado ({selectedFilament.secadoWhPorKg} Wh/kg)
              </span>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 'var(--space-2)' }}>
            <div><strong>Precio base:</strong> {selectedFilament.precioBaseKg.toFixed(2)} €/kg</div>
            <div><strong>Densidad:</strong> {selectedFilament.densidad} g/cm³</div>
            <div><strong>Contracción:</strong> {selectedFilament.contraccion}%</div>
            <div><strong>Boquilla:</strong> {selectedFilament.tempBoquilla[0]}–{selectedFilament.tempBoquilla[1]}°C</div>
            <div><strong>Cama:</strong> {selectedFilament.tempCama[0]}–{selectedFilament.tempCama[1]}°C</div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Card visual para selección en grid */
export interface FilamentCardProps {
  filament: FilamentOption;
  selected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  editablePrice?: boolean;
  onPriceChange?: (price: number) => void;
}

export function FilamentCard({ filament, selected = false, onClick, disabled = false, editablePrice = false, onPriceChange }: FilamentCardProps) {
  const [localPrice, setLocalPrice] = useState(filament.precioBaseKg);

  // Use local price if edited, otherwise use filament's base price
  const displayPrice = editablePrice ? localPrice : filament.precioBaseKg;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
        padding: 'var(--space-3)',
        background: selected ? 'var(--acc-bg)' : 'var(--bg-1)',
        border: selected ? '2px solid var(--acc)' : '1px solid var(--bg-3)',
        borderRadius: 'var(--r-lg)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all var(--fast)',
        opacity: disabled ? 0.5 : 1,
        textAlign: 'left',
        width: '100%',
      }}
      onMouseEnter={(e) => !disabled && !selected && (e.currentTarget.style.borderColor = 'var(--acc)')}
      onMouseLeave={(e) => !disabled && !selected && (e.currentTarget.style.borderColor = 'var(--bg-3)')}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <div style={{
          width: '48px', height: '48px', borderRadius: 'var(--r-md)',
          background: filament.color || FAMILIA_COLORS[filament.familia] || '#6b7280',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          boxShadow: '0 2px 8px -2px rgba(0,0,0,0.3)',
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" opacity="0.9">
            <path d="M12 2v20M17 7H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2" />
            <path d="M9 12h6M9 16h6" />
          </svg>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: 'var(--body)', color: 'var(--txt-0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {filament.marca} {filament.modelo}
          </div>
          <div style={{ fontSize: 'var(--texto-sm)', color: 'var(--txt-1)' }}>
            {FAMILIA_LABELS[filament.familia] || filament.familia}
          </div>
        </div>
        {selected && (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--acc)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-2)', fontSize: 'var(--texto-sm)', color: 'var(--txt-1)', borderTop: '1px solid var(--bg-3)', paddingTop: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
        <div><strong>Precio:</strong> {editablePrice ? (
          <input
            type="number"
            step="0.01"
            min="0"
            value={localPrice}
            onChange={(e) => { const v = parseFloat(e.target.value); setLocalPrice(v); onPriceChange?.(v); }}
            onBlur={(e) => { const v = parseFloat(e.target.value); onPriceChange?.(v); }}
            style={{
              width: '80px', padding: '2px 6px', borderRadius: 'var(--r-sm)',
              border: '1px solid var(--bg-3)', background: 'var(--bg-1)', color: 'var(--txt-0)',
              fontFamily: 'var(--font-mono)', fontSize: 'var(--texto-sm)', textAlign: 'right'
            }}
          />
        ) : (
          displayPrice.toFixed(2) + ' €/kg'
        )}</div>
        <div><strong>Densidad:</strong> {filament.densidad} g/cm³</div>
        <div><strong>Boquilla:</strong> {filament.tempBoquilla[0]}–{filament.tempBoquilla[1]}°C</div>
        <div><strong>Cama:</strong> {filament.tempCama[0]}–{filament.tempCama[1]}°C</div>
      </div>
      {filament.requiereSecado && (
        <div style={{ marginTop: 'var(--space-1)', padding: 'var(--space-2)', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: 'var(--r-sm)', fontSize: 'var(--texto-sm)', color: 'var(--warn)' }}>
          ⚠ Requiere secado: {filament.secadoWhPorKg} Wh/kg
        </div>
      )}
    </button>
  );
}