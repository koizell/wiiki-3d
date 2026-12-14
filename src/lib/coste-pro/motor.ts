/**
 * Motor de cálculo Taller Pro - Funciones puras, sin dependencias externas
 * Todas las operaciones son deterministas y testeables
 */

import type {
  InputsCalculo,
  ResultadoCalculo,
  ConceptoCoste,
  Moneda,
  TasasCambio,
  PrecioElectricidadPorPais,
  ResultadoGanancia,
} from './tipos';

import {
  IMPRESORAS_CATALOGO,
  FILAMENTOS_CATALOGO,
  TASAS_CAMBIO_BASE,
  PRECIO_ELECTRICIDAD_POR_PAIS,
  getImpresoraById,
  getFilamentoById,
} from './catalogos';

import { formatearMoneda } from './format';

/** Versión del esquema de cálculo */
export const VERSION_ESQUEMA = 1;

/** Redondeo a 2 decimales para moneda */
function redondear2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Calcula coste electricidad: (W * h / 1000) * €/kWh */
function calcularElectricidad(watts: number, horas: number, precioKwh: number): number {
  return redondear2((watts * horas / 1000) * precioKwh);
}

/** Calcula amortización: precioCompra / horasVidaUtil * horasImpresion */
function calcularAmortizacion(precioCompra: number, horasVida: number, horasImpresion: number): number {
  return redondear2((precioCompra / horasVida) * horasImpresion);
}

/** Calcula mantenimiento proporcional: mantenimientoAnual / (horasVidaUtil/5) * horasImpresion */
function calcularMantenimiento(mantAnual: number, horasVida: number, horasImpresion: number): number {
  const horasPorAno = horasVida / 5; // asumimos 5 años vida útil
  return redondear2((mantAnual / horasPorAno) * horasImpresion);
}

/** Convierte EUR base a moneda de trabajo */
function convertirMoneda(eur: number, tasa: number): number {
  return redondear2(eur * tasa);
}

/** Detecta país probable desde moneda para precio electricidad auto */
function detectarPaisPorMoneda(moneda: Moneda): string {
  const mapa: Record<Moneda, string> = {
    EUR: 'ES', USD: 'US', GBP: 'GB', MXN: 'MX', ARS: 'AR', CLP: 'CL', COP: 'CO', PEN: 'PE',
    BRL: 'BR', CAD: 'CA', AUD: 'AU', CHF: 'CH', NOK: 'NO', SEK: 'SE', DKK: 'DK', PLN: 'PL',
    CZK: 'CZ', HUF: 'HU', RON: 'RO', BGN: 'BG', HRK: 'HR', TRY: 'TR', ILS: 'IL', ZAR: 'ZA',
    JPY: 'JP', CNY: 'CN', KRW: 'KR', SGD: 'SG', HKD: 'HK', TWD: 'TW', THB: 'TH', VND: 'VN',
    IDR: 'ID', MYR: 'MY', PHP: 'PH', INR: 'IN', AED: 'AE', SAR: 'SA',
  };
  return mapa[moneda] || 'DEFAULT';
}

/** FUNCIÓN PRINCIPAL: Calcula todo el desglose */
export function calcularCosteCompleto(
  inputs: InputsCalculo,
  tasas: TasasCambio = TASAS_CAMBIO_BASE,
  preciosElectricidad: PrecioElectricidadPorPais = PRECIO_ELECTRICIDAD_POR_PAIS
): ResultadoCalculo {
  // 1. Validar y obtener datos
  const impresora = getImpresoraById(inputs.impresoraId) ?? IMPRESORAS_CATALOGO[IMPRESORAS_CATALOGO.length - 1];
  const filPrincipal = getFilamentoById(inputs.filamentoPrincipalId) ?? FILAMENTOS_CATALOGO[0];
  const filSoporte = inputs.filamentoSoporteId ? getFilamentoById(inputs.filamentoSoporteId) : undefined;

  const moneda = inputs.moneda;
  const tasa = tasas[moneda] ?? 1;
  const pais = detectarPaisPorMoneda(moneda);
  const precioKwh = inputs.precioElectricidadKwh ?? preciosElectricidad[pais] ?? preciosElectricidad.DEFAULT;

  // 2. FILAMENTO PRINCIPAL
  const costeFilPrincipalEur = redondear2((inputs.filamentoPrincipalG / 1000) * filPrincipal.precioBaseKg);

  // 3. FILAMENTO SOPORTE
  let costeFilSoporteEur = 0;
  if (filSoporte && inputs.filamentoSoporteG) {
    costeFilSoporteEur = redondear2((inputs.filamentoSoporteG / 1000) * filSoporte.precioBaseKg);
  }

  // 4. SECADO (si filamento lo requiere)
  let costeSecadoEur = 0;
  if (filPrincipal.requiereSecado && filPrincipal.secadoWhPorKg) {
    costeSecadoEur = redondear2((inputs.filamentoPrincipalG / 1000) * filPrincipal.secadoWhPorKg / 1000 * precioKwh);
  }
  if (filSoporte?.requiereSecado && filSoporte.secadoWhPorKg && inputs.filamentoSoporteG) {
    costeSecadoEur += redondear2((inputs.filamentoSoporteG / 1000) * filSoporte.secadoWhPorKg / 1000 * precioKwh);
  }

  const costeFilamentoTotalEur = redondear2(costeFilPrincipalEur + costeFilSoporteEur + costeSecadoEur);

  // 5. ELECTRICIDAD
  const horasImpresion = inputs.tiempoImpresionSeg / 3600;
  const horasCalentando = Math.min(0.5, horasImpresion * 0.15); // estimado 15% calentando, máx 30 min
  const costeElectricidadImprimiendo = calcularElectricidad(impresora.wattsImprimiendo, horasImpresion, precioKwh);
  const costeElectricidadEspera = calcularElectricidad(impresora.wattsEspera, horasCalentando, precioKwh);
  const costeElectricidadTotalEur = redondear2(costeElectricidadImprimiendo + costeElectricidadEspera);

  // 6. AMORTIZACIÓN MÁQUINA
  const costeAmortizacionEur = calcularAmortizacion(impresora.precioCompra, impresora.horasVidaUtil, horasImpresion);

  // 7. MANTENIMIENTO
  const costeMantenimientoEur = calcularMantenimiento(impresora.mantenimientoAnual, impresora.horasVidaUtil, horasImpresion);

  // 8. EXTRAS (packaging, envío, diseño)
  const extras = inputs.extras ?? {};
  const costePackagingEur = extras.packaging ?? 0;
  const costeEnvioEur = extras.envio ?? 0;
  const costeDisenoEur = redondear2((extras.horasDiseno ?? 0) * (extras.tarifaDisenoHora ?? 0));

  // SUBTOTAL COSTE PRODUCCIÓN (sin fees marketplace)
  const subtotalProduccionEur = redondear2(
    costeFilamentoTotalEur +
    costeElectricidadTotalEur +
    costeAmortizacionEur +
    costeMantenimientoEur +
    costePackagingEur +
    costeEnvioEur +
    costeDisenoEur
  );

  // 9. MARKETPLACE FEE (sobre precio venta, no coste)
  let costeFeeEur = 0;
  let ganancia: ResultadoGanancia | undefined;
  let precioSugerido: number | undefined;

  if (inputs.precioVenta && inputs.precioVenta > 0) {
    // Tiene precio venta: calcular ganancia real
    costeFeeEur = redondear2(inputs.precioVenta * ((extras.marketplaceFeePct ?? 0) / 100));
    const totalCosteConFeeEur = redondear2(subtotalProduccionEur + costeFeeEur);
    const margenAbsoluto = redondear2(inputs.precioVenta - totalCosteConFeeEur);
    const margenPorcentaje = redondear2((margenAbsoluto / inputs.precioVenta) * 100);
    const roi = redondear2((margenAbsoluto / totalCosteConFeeEur) * 100);
    ganancia = {
      precioVenta: inputs.precioVenta,
      margenAbsoluto,
      margenPorcentaje,
      roi,
    };
  } else if (inputs.margenObjetivoPct && inputs.margenObjetivoPct > 0) {
    // Tiene margen objetivo: sugerir precio venta
    const feePct = (extras.marketplaceFeePct ?? 0) / 100;
    const margenObj = inputs.margenObjetivoPct / 100;
    // precioVenta * (1 - margenObj - feePct) = costeTotal
    const divisor = 1 - margenObj - feePct;
    if (divisor > 0) {
      precioSugerido = redondear2(subtotalProduccionEur / divisor);
    }
  }

  const totalCosteEur = redondear2(subtotalProduccionEur + costeFeeEur);

  // 10. CONVERTIR TODO A MONEDA DE TRABAJO
  const conv = (eur: number) => convertirMoneda(eur, tasa);

  // 11. CONSTRUIR CONCEPTOS
  const conceptos: ConceptoCoste[] = [];

  // Filamento
  conceptos.push({
    key: 'filamento',
    label: 'Filamento',
    amount: conv(costeFilamentoTotalEur),
    amountBase: costeFilamentoTotalEur,
    currency: moneda,
    detail: `${inputs.filamentoPrincipalG}g ${filPrincipal.modelo}${inputs.filamentoSoporteG ? ` + ${inputs.filamentoSoporteG}g ${filSoporte?.modelo}` : ''}${costeSecadoEur > 0 ? ` + secado` : ''}`,
    category: 'filamento',
    warning: (filPrincipal.requiereSecado || filSoporte?.requiereSecado) && costeSecadoEur > 0,
  });

  // Electricidad
  conceptos.push({
    key: 'electricidad',
    label: 'Electricidad',
    amount: conv(costeElectricidadTotalEur),
    amountBase: costeElectricidadTotalEur,
    currency: moneda,
    detail: `${horasImpresion.toFixed(2)}h impr (${impresora.wattsImprimiendo}W) + ${horasCalentando.toFixed(2)}h calentando (${impresora.wattsEspera}W) @ ${formatearMoneda(precioKwh, 'EUR')}/kWh`,
    category: 'electricidad',
  });

  // Amortización
  conceptos.push({
    key: 'amortizacion',
    label: 'Amortización máquina',
    amount: conv(costeAmortizacionEur),
    amountBase: costeAmortizacionEur,
    currency: moneda,
    detail: `${impresora.nombre}: ${formatearMoneda(impresora.precioCompra, 'EUR')} / ${impresora.horasVidaUtil.toLocaleString()}h × ${horasImpresion.toFixed(2)}h`,
    category: 'amortizacion',
  });

  // Mantenimiento
  conceptos.push({
    key: 'mantenimiento',
    label: 'Mantenimiento',
    amount: conv(costeMantenimientoEur),
    amountBase: costeMantenimientoEur,
    currency: moneda,
    detail: `${formatearMoneda(impresora.mantenimientoAnual, 'EUR')}/año prorrateado (5 años)`,
    category: 'mantenimiento',
  });

  // Extras opcionales
  if (costeDisenoEur > 0) {
    conceptos.push({
      key: 'diseno',
      label: 'Diseño / Mano de obra',
      amount: conv(costeDisenoEur),
      amountBase: costeDisenoEur,
      currency: moneda,
      detail: `Diseño: ${extras.horasDiseno}h × ${formatearMoneda(extras.tarifaDisenoHora ?? 0, 'EUR')}/h`,
      category: 'manoObra',
    });
  }
  if (costePackagingEur > 0) {
    conceptos.push({
      key: 'packaging',
      label: 'Embalaje',
      amount: conv(costePackagingEur),
      amountBase: costePackagingEur,
      currency: moneda,
      detail: 'Embalaje y protección',
      category: 'packaging',
    });
  }
  if (costeEnvioEur > 0) {
    conceptos.push({
      key: 'envio',
      label: 'Envío',
      amount: conv(costeEnvioEur),
      amountBase: costeEnvioEur,
      currency: moneda,
      detail: 'Envío al cliente',
      category: 'envio',
    });
  }
  if (costeFeeEur > 0) {
    conceptos.push({
      key: 'marketplaceFee',
      label: 'Fee marketplace',
      amount: conv(costeFeeEur),
      amountBase: costeFeeEur,
      currency: moneda,
      detail: `Fee ${extras.marketplaceFeePct}% sobre precio venta (${formatearMoneda(inputs.precioVenta ?? 0, moneda)})`,
      category: 'marketplaceFee',
      warning: true,
    });
  }

  // Total
  conceptos.push({
    key: 'total',
    label: 'TOTAL COSTE',
    amount: conv(totalCosteEur),
    amountBase: totalCosteEur,
    currency: moneda,
    detail: 'Suma de todos los conceptos anteriores',
    category: 'total',
  });

  // 12. AVISOS
  const avisos: string[] = [];
  if (filPrincipal.requiereSecado) avisos.push(`⚠ ${filPrincipal.modelo} requiere secado (${filPrincipal.secadoWhPorKg} Wh/kg). Incluido en coste.`);
  if (filSoporte?.requiereSecado) avisos.push(`⚠ Soporte ${filSoporte.modelo} requiere secado. Incluido en coste.`);
  if (inputs.cambiosFilamento && inputs.cambiosFilamento > 0) avisos.push(`⚠ ${inputs.cambiosFilamento} cambio(s) de filamento: posible purga extra no calculada.`);
  if (!inputs.precioVenta && !inputs.margenObjetivoPct) avisos.push('ℹ Introduce precio de venta o margen objetivo para ver ganancia.');
  if (inputs.precioVenta && ganancia && ganancia.margenPorcentaje < 10) avisos.push(`⚠ Margen bajo (${ganancia.margenPorcentaje}%). Considera subir precio o reducir costes.`);
  if (extras.marketplaceFeePct && extras.marketplaceFeePct > 0 && !inputs.precioVenta) avisos.push('⚠ Fee marketplace solo se aplica si hay precio de venta.');

  // 13. LÍNEA DE VERIFICACIÓN AUDITABLE
  const lineaVerificacion = `${inputs.filamentoPrincipalG}g ÷ 1000 × ${filPrincipal.precioBaseKg.toFixed(2)} €/kg = ${formatearMoneda(costeFilPrincipalEur, 'EUR')} (filamento principal)`;

  return {
    conceptos,
    totalCoste: conv(totalCosteEur),
    ganancia,
    precioSugerido: precioSugerido ? conv(precioSugerido) : undefined,
    moneda,
    tasaCambio: tasa,
    precioElectricidadKwh: precioKwh,
    fechaCalculo: new Date().toISOString(),
    versionEsquema: VERSION_ESQUEMA,
    avisos,
    lineaVerificacion,
  };
}