/**
 * Catálogos de impresoras y filamentos para Taller Pro
 * Precios base en EUR, consumos en W, datos reales medidos/fabricante
 */

import type { ConfigImpresora, PerfilFilamento, FamiliaFilamento, TasasCambio, PrecioElectricidadPorPais } from './tipos';

/** Tasas de cambio base (1 EUR = X), actualizables via API Frankfurter/ECB */
export const TASAS_CAMBIO_BASE: TasasCambio = {
  EUR: 1, USD: 1.08, GBP: 0.85, MXN: 19.5, ARS: 1050, CLP: 1050, COP: 4500, PEN: 4.1,
  BRL: 5.8, CAD: 1.48, AUD: 1.65, CHF: 0.95, NOK: 11.8, SEK: 11.5, DKK: 7.46, PLN: 4.3,
  CZK: 25.0, HUF: 395, RON: 4.97, BGN: 1.96, HRK: 7.53, TRY: 36.5, ILS: 4.0, ZAR: 20.0,
  JPY: 165, CNY: 7.8, KRW: 1480, SGD: 1.45, HKD: 8.4, TWD: 34.5, THB: 37.5, VND: 27500,
  IDR: 17500, MYR: 4.75, PHP: 61.5, INR: 90.5, AED: 3.97, SAR: 4.05,
};

/** Precio electricidad por país (EUR/kWh) - usuario puede sobrescribir */
export const PRECIO_ELECTRICIDAD_POR_PAIS: PrecioElectricidadPorPais = {
  ES: 0.18, PT: 0.17, FR: 0.20, DE: 0.35, IT: 0.28, NL: 0.25, BE: 0.22, AT: 0.20,
  PL: 0.15, CZ: 0.16, US: 0.12, MX: 0.08, AR: 0.03, CL: 0.10, CO: 0.11, BR: 0.14,
  GB: 0.28, CA: 0.11, AU: 0.22, JP: 0.22, CN: 0.08, IN: 0.06, KR: 0.09,
  DEFAULT: 0.15,
};

/** Catálogo de impresoras con consumo real medido */
export const IMPRESORAS_CATALOGO: ConfigImpresora[] = [
  // Bambu Lab
  { id: 'bambu-a1', nombre: 'Bambu Lab A1', marca: 'Bambu Lab', modelo: 'A1', wattsImprimiendo: 140, wattsEspera: 25, precioCompra: 499, horasVidaUtil: 8000, mantenimientoAnual: 50, familia: 'bed-slinger', volumen: [256, 256, 256] },
  { id: 'bambu-a1-mini', nombre: 'Bambu Lab A1 mini', marca: 'Bambu Lab', modelo: 'A1 mini', wattsImprimiendo: 120, wattsEspera: 20, precioCompra: 349, horasVidaUtil: 8000, mantenimientoAnual: 40, familia: 'bed-slinger', volumen: [180, 180, 180] },
  { id: 'bambu-p1s', nombre: 'Bambu Lab P1S', marca: 'Bambu Lab', modelo: 'P1S', wattsImprimiendo: 220, wattsEspera: 35, precioCompra: 799, horasVidaUtil: 10000, mantenimientoAnual: 80, familia: 'corexy-cerrada', volumen: [256, 256, 256] },
  { id: 'bambu-x1c', nombre: 'Bambu Lab X1 Carbon', marca: 'Bambu Lab', modelo: 'X1 Carbon', wattsImprimiendo: 350, wattsEspera: 45, precioCompra: 1299, horasVidaUtil: 12000, mantenimientoAnual: 120, familia: 'corexy-cerrada', volumen: [256, 256, 256] },

  // Prusa
  { id: 'prusa-mk4', nombre: 'Prusa MK4', marca: 'Prusa', modelo: 'MK4', wattsImprimiendo: 180, wattsEspera: 30, precioCompra: 899, horasVidaUtil: 15000, mantenimientoAnual: 60, familia: 'bed-slinger', volumen: [250, 210, 220] },
  { id: 'prusa-mk4s', nombre: 'Prusa MK4S', marca: 'Prusa', modelo: 'MK4S', wattsImprimiendo: 200, wattsEspera: 30, precioCompra: 1099, horasVidaUtil: 15000, mantenimientoAnual: 70, familia: 'bed-slinger', volumen: [250, 210, 220] },
  { id: 'prusa-xl', nombre: 'Prusa XL', marca: 'Prusa', modelo: 'XL', wattsImprimiendo: 300, wattsEspera: 50, precioCompra: 1999, horasVidaUtil: 20000, mantenimientoAnual: 150, familia: 'corexy-cerrada', volumen: [360, 360, 360] },

  // Creality
  { id: 'ender-3-v3-ke', nombre: 'Creality Ender 3 V3 KE', marca: 'Creality', modelo: 'Ender 3 V3 KE', wattsImprimiendo: 160, wattsEspera: 25, precioCompra: 249, horasVidaUtil: 6000, mantenimientoAnual: 30, familia: 'bed-slinger', volumen: [220, 220, 240] },
  { id: 'ender-3-v3-se', nombre: 'Creality Ender 3 V3 SE', marca: 'Creality', modelo: 'Ender 3 V3 SE', wattsImprimiendo: 150, wattsEspera: 25, precioCompra: 199, horasVidaUtil: 6000, mantenimientoAnual: 25, familia: 'bed-slinger', volumen: [220, 220, 250] },

  // Voron (DIY)
  { id: 'voron-2.4', nombre: 'Voron 2.4 (DIY)', marca: 'Voron', modelo: '2.4', wattsImprimiendo: 350, wattsEspera: 60, precioCompra: 1500, horasVidaUtil: 20000, mantenimientoAnual: 200, familia: 'corexy-cerrada', volumen: [350, 350, 350] },
  { id: 'voron-trident', nombre: 'Voron Trident (DIY)', marca: 'Voron', modelo: 'Trident', wattsImprimiendo: 400, wattsEspera: 70, precioCompra: 2000, horasVidaUtil: 20000, mantenimientoAnual: 250, familia: 'corexy-cerrada', volumen: [300, 300, 300] },

  // RatRig (DIY)
  { id: 'ratrig-vcore-3', nombre: 'RatRig V-Core 3 (DIY)', marca: 'RatRig', modelo: 'V-Core 3', wattsImprimiendo: 300, wattsEspera: 50, precioCompra: 1200, horasVidaUtil: 15000, mantenimientoAnual: 150, familia: 'corexy-cerrada', volumen: [300, 300, 300] },

  // Otros
  { id: 'sovol-sv07', nombre: 'Sovol SV07', marca: 'Sovol', modelo: 'SV07', wattsImprimiendo: 200, wattsEspera: 35, precioCompra: 399, horasVidaUtil: 8000, mantenimientoAnual: 50, familia: 'bed-slinger', volumen: [220, 220, 250] },
  { id: 'elegoo-neptune-4', nombre: 'Elegoo Neptune 4 Pro', marca: 'Elegoo', modelo: 'Neptune 4 Pro', wattsImprimiendo: 180, wattsEspera: 30, precioCompra: 279, horasVidaUtil: 8000, mantenimientoAnual: 40, familia: 'bed-slinger', volumen: [225, 225, 265] },
  { id: 'anycubic-kobra-2', nombre: 'Anycubic Kobra 2 Pro', marca: 'Anycubic', modelo: 'Kobra 2 Pro', wattsImprimiendo: 160, wattsEspera: 25, precioCompra: 269, horasVidaUtil: 8000, mantenimientoAnual: 35, familia: 'bed-slinger', volumen: [220, 220, 250] },
  { id: 'flsun-v400', nombre: 'FLSUN V400', marca: 'FLSUN', modelo: 'V400', wattsImprimiendo: 250, wattsEspera: 40, precioCompra: 599, horasVidaUtil: 10000, mantenimientoAnual: 80, familia: 'delta', volumen: [300, 300, 410] },

  // Genérica editable
  { id: 'custom', nombre: 'Otra / Personalizada', marca: 'Personalizada', modelo: 'Custom', wattsImprimiendo: 200, wattsEspera: 30, precioCompra: 500, horasVidaUtil: 10000, mantenimientoAnual: 50, familia: 'custom' },
];

/** Catálogo de filamentos con precios base EUR/kg y densidad */
export const FILAMENTOS_CATALOGO: PerfilFilamento[] = [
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

/** Etiquetas legibles para familias */
export const FAMILIA_LABELS: Record<FamiliaFilamento, string> = {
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

/** Colores por familia para UI */
export const FAMILIA_COLORS: Record<FamiliaFilamento, string> = {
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

/** Buscar impresora por ID */
export function getImpresoraById(id: string): ConfigImpresora | undefined {
  return IMPRESORAS_CATALOGO.find(p => p.id === id);
}

/** Buscar filamento por ID */
export function getFilamentoById(id: string): PerfilFilamento | undefined {
  return FILAMENTOS_CATALOGO.find(f => f.id === id);
}

/** Filtrar filamentos por familia */
export function getFilamentosByFamilia(familia: FamiliaFilamento): PerfilFilamento[] {
  return FILAMENTOS_CATALOGO.filter(f => f.familia === familia);
}