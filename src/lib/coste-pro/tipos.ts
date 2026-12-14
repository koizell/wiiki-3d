/**
 * Tipos para Taller Pro - Cálculo de coste y ganancia multi-moneda
 * Funciones puras, sin dependencias de React ni navegador
 */

/** Monedas soportadas con formato nativo */
export type Moneda =
  | 'EUR' | 'USD' | 'GBP' | 'MXN' | 'ARS' | 'CLP' | 'COP' | 'PEN'
  | 'BRL' | 'CAD' | 'AUD' | 'CHF' | 'NOK' | 'SEK' | 'DKK' | 'PLN'
  | 'CZK' | 'HUF' | 'RON' | 'BGN' | 'HRK' | 'TRY' | 'ILS' | 'ZAR'
  | 'JPY' | 'CNY' | 'KRW' | 'SGD' | 'HKD' | 'TWD' | 'THB' | 'VND'
  | 'IDR' | 'MYR' | 'PHP' | 'INR' | 'AED' | 'SAR';

/** Familia de filamento para agrupación y validación */
export type FamiliaFilamento =
  | 'PLA' | 'PETG' | 'ABS' | 'ASA' | 'TPU' | 'PC' | 'PA' | 'PP' | 'PVA' | 'HIPS' | 'COMPOSITE';

/** Configuración de impresora para costes */
export interface ConfigImpresora {
  id: string;
  nombre: string;
  marca: string;
  modelo: string;
  /** Consumo medio en vatios durante impresión */
  wattsImprimiendo: number;
  /** Consumo en reposo/calentando (W) */
  wattsEspera: number;
  /** Coste máquina (EUR base) para amortización */
  precioCompra: number;
  /** Vida útil estimada (horas de impresión) */
  horasVidaUtil: number;
  /** Coste mantenimiento anual (EUR base) */
  mantenimientoAnual: number;
  /** Familia cinemática */
  familia: string;
  /** Volumen útil [X, Y, Z] en mm */
  volumen?: [number, number, number];
}

/** Perfil de filamento con datos reales */
export interface PerfilFilamento {
  id: string;
  marca: string;
  modelo: string;
  familia: FamiliaFilamento;
  /** Precio en EUR base por kg */
  precioBaseKg: number;
  /** Densidad g/cm³ para conversión volumen↔peso */
  densidad: number;
  /** Contracción % (afecta dimensiones finales) */
  contraccion: number;
  /** Temperaturas recomendadas [min, max] °C */
  tempBoquilla: [number, number];
  tempCama: [number, number];
  /** Requiere secado */
  requiereSecado: boolean;
  /** Consumo secador (Wh/kg) si aplica */
  secadoWhPorKg?: number;
  /** Color hex para muestra visual */
  color?: string;
}

/** Inputs del cálculo (vienen del G-code + usuario) */
export interface InputsCalculo {
  /** Del G-code: gramos filamento principal */
  filamentoPrincipalG: number;
  /** Del G-code: tiempo impresión en segundos */
  tiempoImpresionSeg: number;
  /** Del G-code: gramos de soporte (si multimaterial) */
  filamentoSoporteG?: number;
  /** Del G-code: cambios de filamento */
  cambiosFilamento?: number;
  /** Usuario: precio venta al cliente (opcional, para ganancia) */
  precioVenta?: number;
  /** Usuario: moneda de trabajo */
  moneda: Moneda;
  /** Usuario: impresora seleccionada */
  impresoraId: string;
  /** Usuario: filamento principal */
  filamentoPrincipalId: string;
  /** Usuario: filamento soporte (opcional) */
  filamentoSoporteId?: string;
  /** Usuario: % margen objetivo (si no pone precio venta) */
  margenObjetivoPct?: number;
  /** Costes adicionales opcionales */
  extras?: {
    packaging?: number;           // EUR base
    envio?: number;               // EUR base
    marketplaceFeePct?: number;   // % (Etsy 6.5%, Amazon 15%, etc)
    horasDiseno?: number;         // horas
    tarifaDisenoHora?: number;    // EUR base/hora
  };
  /** Precio electricidad manual (EUR/kWh), si no se usa auto por país */
  precioElectricidadKwh?: number;
}

/** Desglose de un concepto de coste */
export interface ConceptoCoste {
  key: string;
  label: string;
  amount: number;        // en moneda de trabajo
  amountBase: number;    // en EUR base
  currency: Moneda;
  detail: string;
  category: 'filamento' | 'electricidad' | 'amortizacion' | 'mantenimiento' | 'manoObra' | 'packaging' | 'envio' | 'marketplaceFee' | 'diseno' | 'total';
  warning?: boolean;
}

/** Resultado de ganancia si hay precio venta */
export interface ResultadoGanancia {
  precioVenta: number;
  margenAbsoluto: number;
  margenPorcentaje: number;
  roi: number; // (ganancia / coste) * 100
}

/** Resultado completo del cálculo */
export interface ResultadoCalculo {
  /** Todos los conceptos desglosados */
  conceptos: ConceptoCoste[];
  /** Total coste en moneda de trabajo */
  totalCoste: number;
  /** Ganancia si hay precio venta */
  ganancia?: ResultadoGanancia;
  /** Precio sugerido si hay margen objetivo */
  precioSugerido?: number;
  /** Moneda de trabajo */
  moneda: Moneda;
  /** Tasa de cambio usada (1 EUR = X moneda) */
  tasaCambio: number;
  /** Precio electricidad usado (EUR/kWh) */
  precioElectricidadKwh: number;
  /** Fecha cálculo ISO */
  fechaCalculo: string;
  /** Versión esquema */
  versionEsquema: number;
  /** Avisos/alertas para el usuario */
  avisos: string[];
  /** Línea de verificación audible: "100g ÷ 1000 × 25€/kg = 2.50€" */
  lineaVerificacion: string;
}

/** Tasas de cambio (base EUR = 1) */
export type TasasCambio = Record<Moneda, number>;

/** Precios electricidad por país (EUR/kWh) */
export type PrecioElectricidadPorPais = Record<string, number>;

/** Cálculo guardado en localStorage */
export interface SavedCalculation {
  id: string;
  nombre: string;
  fecha: string;
  datos: {
    filamentoPrincipalG: number;
    tiempoImpresionSeg: number;
    filamentoSoporteG?: number;
    cambiosFilamento?: number;
    impresoraId: string;
    filamentoPrincipalId: string;
    filamentoSoporteId?: string;
    moneda: Moneda;
    precioVenta?: number;
    margenObjetivoPct?: number;
    objetivoTipo: 'precio' | 'margen';
    extras?: {
      packaging?: number;
      envio?: number;
      marketplaceFeePct?: number;
      horasDiseno?: number;
      tarifaDisenoHora?: number;
    };
    resultado: {
      costeTotal: number;
      ganancia?: ResultadoGanancia;
      precioSugerido?: number;
      desglose: Record<string, { coste: number; detalle: string }>;
      avisos: string[];
    };
  };
  tags?: string[];
  notas?: string;
  version: number;
  versionHistory?: Array<{
    version: number;
    fecha: string;
    cambios: string;
    datosAnteriores: Partial<SavedCalculation['datos']>;
  }>;
}