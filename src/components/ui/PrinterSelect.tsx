import { Select, type SelectOption } from './Select';

export interface PrinterOption {
  id: string;
  nombre: string;
  marca: string;
  modelo: string;
  wattsImprimiendo: number;
  wattsEspera: number;
  precioCompra: number;
  horasVidaUtil: number;
  mantenimientoAnual: number;
  familia: string;
  volumen?: [number, number, number];
  ilustracion?: string; // URL o path a SVG
}

const DEFAULT_PRINTERS: PrinterOption[] = [
  { id: 'bambu-a1', nombre: 'Bambu Lab A1', marca: 'Bambu Lab', modelo: 'A1', wattsImprimiendo: 140, wattsEspera: 25, precioCompra: 499, horasVidaUtil: 8000, mantenimientoAnual: 50, familia: 'bed-slinger' },
  { id: 'bambu-a1-mini', nombre: 'Bambu Lab A1 mini', marca: 'Bambu Lab', modelo: 'A1 mini', wattsImprimiendo: 120, wattsEspera: 20, precioCompra: 349, horasVidaUtil: 8000, mantenimientoAnual: 40, familia: 'bed-slinger' },
  { id: 'bambu-p1s', nombre: 'Bambu Lab P1S', marca: 'Bambu Lab', modelo: 'P1S', wattsImprimiendo: 220, wattsEspera: 35, precioCompra: 799, horasVidaUtil: 10000, mantenimientoAnual: 80, familia: 'corexy-cerrada' },
  { id: 'bambu-x1c', nombre: 'Bambu Lab X1 Carbon', marca: 'Bambu Lab', modelo: 'X1 Carbon', wattsImprimiendo: 350, wattsEspera: 45, precioCompra: 1299, horasVidaUtil: 12000, mantenimientoAnual: 120, familia: 'corexy-cerrada' },
  { id: 'prusa-mk4', nombre: 'Prusa MK4', marca: 'Prusa', modelo: 'MK4', wattsImprimiendo: 180, wattsEspera: 30, precioCompra: 899, horasVidaUtil: 15000, mantenimientoAnual: 60, familia: 'bed-slinger' },
  { id: 'prusa-mk4s', nombre: 'Prusa MK4S', marca: 'Prusa', modelo: 'MK4S', wattsImprimiendo: 200, wattsEspera: 30, precioCompra: 1099, horasVidaUtil: 15000, mantenimientoAnual: 70, familia: 'bed-slinger' },
  { id: 'prusa-xl', nombre: 'Prusa XL', marca: 'Prusa', modelo: 'XL', wattsImprimiendo: 300, wattsEspera: 50, precioCompra: 1999, horasVidaUtil: 20000, mantenimientoAnual: 150, familia: 'corexy-cerrada' },
  { id: 'ender-3-v3-ke', nombre: 'Creality Ender 3 V3 KE', marca: 'Creality', modelo: 'Ender 3 V3 KE', wattsImprimiendo: 160, wattsEspera: 25, precioCompra: 249, horasVidaUtil: 6000, mantenimientoAnual: 30, familia: 'bed-slinger' },
  { id: 'ender-3-v3-se', nombre: 'Creality Ender 3 V3 SE', marca: 'Creality', modelo: 'Ender 3 V3 SE', wattsImprimiendo: 150, wattsEspera: 25, precioCompra: 199, horasVidaUtil: 6000, mantenimientoAnual: 25, familia: 'bed-slinger' },
  { id: 'voron-2.4', nombre: 'Voron 2.4 (DIY)', marca: 'Voron', modelo: '2.4', wattsImprimiendo: 350, wattsEspera: 60, precioCompra: 1500, horasVidaUtil: 20000, mantenimientoAnual: 200, familia: 'corexy-cerrada' },
  { id: 'voron-trident', nombre: 'Voron Trident (DIY)', marca: 'Voron', modelo: 'Trident', wattsImprimiendo: 400, wattsEspera: 70, precioCompra: 2000, horasVidaUtil: 20000, mantenimientoAnual: 250, familia: 'corexy-cerrada' },
  { id: 'ratrig-vcore-3', nombre: 'RatRig V-Core 3 (DIY)', marca: 'RatRig', modelo: 'V-Core 3', wattsImprimiendo: 300, wattsEspera: 50, precioCompra: 1200, horasVidaUtil: 15000, mantenimientoAnual: 150, familia: 'corexy-cerrada' },
  { id: 'sovol-sv07', nombre: 'Sovol SV07', marca: 'Sovol', modelo: 'SV07', wattsImprimiendo: 200, wattsEspera: 35, precioCompra: 399, horasVidaUtil: 8000, mantenimientoAnual: 50, familia: 'bed-slinger' },
  { id: 'elegoo-neptune-4', nombre: 'Elegoo Neptune 4 Pro', marca: 'Elegoo', modelo: 'Neptune 4 Pro', wattsImprimiendo: 180, wattsEspera: 30, precioCompra: 279, horasVidaUtil: 8000, mantenimientoAnual: 40, familia: 'bed-slinger' },
  { id: 'anycubic-kobra-2', nombre: 'Anycubic Kobra 2 Pro', marca: 'Anycubic', modelo: 'Kobra 2 Pro', wattsImprimiendo: 160, wattsEspera: 25, precioCompra: 269, horasVidaUtil: 8000, mantenimientoAnual: 35, familia: 'bed-slinger' },
  { id: 'flsun-v400', nombre: 'FLSUN V400', marca: 'FLSUN', modelo: 'V400', wattsImprimiendo: 250, wattsEspera: 40, precioCompra: 599, horasVidaUtil: 10000, mantenimientoAnual: 80, familia: 'delta' },
  { id: 'custom', nombre: 'Otra / Personalizada', marca: 'Personalizada', modelo: 'Custom', wattsImprimiendo: 200, wattsEspera: 30, precioCompra: 500, horasVidaUtil: 10000, mantenimientoAnual: 50, familia: 'custom' },
];

const FAMILIA_LABELS: Record<string, string> = {
  'bed-slinger': 'Cama móvil (Bed-slinger)',
  'corexy-cerrada': 'CoreXY cerrada',
  'corexy-abierta': 'CoreXY abierta',
  'delta': 'Delta',
  'resina': 'Resina (SLA/DLP)',
  'custom': 'Personalizada',
};

// eslint-disable-next-line react-refresh/only-export-components
export function createPrinterOptions(printers?: PrinterOption[]): SelectOption[] {
  const list = printers || DEFAULT_PRINTERS;
  return list.map(p => ({
    value: p.id,
    label: `${p.marca} ${p.modelo}`,
    description: `${FAMILIA_LABELS[p.familia] || p.familia} · ${p.wattsImprimiendo}W imprimiendo · ${p.precioCompra}€ · ${(p.horasVidaUtil / 1000).toFixed(0)}k h vida`,
    group: FAMILIA_LABELS[p.familia] || p.familia,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--txt-1)' }}>
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M6 17h12" />
        <circle cx="6" cy="19" r="1" />
        <circle cx="18" cy="19" r="1" />
      </svg>
    ),
  }));
}

export interface PrinterSelectProps {
  value?: string;
  onChange?: (value: string, printer: PrinterOption | null) => void;
  label?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  printers?: PrinterOption[];
  placeholder?: string;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
}

export function PrinterSelect({
  value,
  onChange,
  label,
  hint,
  error,
  disabled,
  required,
  printers,
  placeholder = 'Seleccionar impresora…',
  fullWidth = false,
  size = 'md',
  showDetails = true,
}: PrinterSelectProps) {
  const options = createPrinterOptions(printers);
  const selectedPrinter = printers?.find(p => p.id === value) || DEFAULT_PRINTERS.find(p => p.id === value) || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <Select
        label={label}
        hint={hint}
        error={error}
        options={options}
        placeholder={placeholder}
        value={value}
        onValueChange={(val) => onChange?.(val, selectedPrinter)}
        disabled={disabled}
        required={required}
        fullWidth={fullWidth}
        size={size}
        searchable={true}
        clearable={true}
      />
      {showDetails && selectedPrinter && !disabled && (
        <div style={{
          padding: 'var(--space-3)',
          background: 'var(--bg-2)',
          border: '1px solid var(--bg-3)',
          borderRadius: 'var(--r-md)',
          fontSize: 'var(--texto-sm)',
          color: 'var(--txt-1)',
          lineHeight: 1.8,
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 'var(--space-2)' }}>
            <div><strong>Consumo imprimiendo:</strong> {selectedPrinter.wattsImprimiendo} W</div>
            <div><strong>Consumo en espera:</strong> {selectedPrinter.wattsEspera} W</div>
            <div><strong>Precio compra:</strong> {selectedPrinter.precioCompra.toLocaleString('es-ES')} €</div>
            <div><strong>Vida útil:</strong> {(selectedPrinter.horasVidaUtil / 1000).toFixed(0)}k horas</div>
            <div><strong>Mantenimiento/año:</strong> {selectedPrinter.mantenimientoAnual.toLocaleString('es-ES')} €</div>
            <div><strong>Tipo:</strong> {FAMILIA_LABELS[selectedPrinter.familia] || selectedPrinter.familia}</div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Card visual para selección en grid */
export interface PrinterCardProps {
  printer: PrinterOption;
  selected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

export function PrinterCard({ printer, selected = false, onClick, disabled = false }: PrinterCardProps) {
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
          background: 'var(--acc-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--acc)', flexShrink: 0
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M6 17h12" />
            <circle cx="6" cy="19" r="1" />
            <circle cx="18" cy="19" r="1" />
          </svg>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: 'var(--body)', color: 'var(--txt-0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {printer.marca} {printer.modelo}
          </div>
          <div style={{ fontSize: 'var(--texto-sm)', color: 'var(--txt-1)' }}>
            {FAMILIA_LABELS[printer.familia] || printer.familia}
          </div>
        </div>
        {selected && (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--acc)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-2)', fontSize: 'var(--texto-sm)', color: 'var(--txt-1)', borderTop: '1px solid var(--bg-3)', paddingTop: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
        <div><strong>Imp.:</strong> {printer.wattsImprimiendo} W</div>
        <div><strong>Espera:</strong> {printer.wattsEspera} W</div>
        <div><strong>Precio:</strong> {printer.precioCompra.toLocaleString('es-ES')} €</div>
        <div><strong>Vida:</strong> {(printer.horasVidaUtil / 1000).toFixed(0)}k h</div>
      </div>
    </button>
  );
}