import type { Moneda, ConceptoCoste, ResultadoCalculo } from './tipos';

export function formatearNumero(valor: number, locale = 'es-ES', decimales = 2): string {
  return valor.toLocaleString(locale, {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
    useGrouping: true,
  });
}

export function formatearMoneda(valor: number, moneda: Moneda, opciones?: { compacto?: boolean; mostrarSimbolo?: boolean }): string {
  const localeMap: Record<Moneda, string> = {
    EUR: 'es-ES', USD: 'en-US', GBP: 'en-GB', MXN: 'es-MX', ARS: 'es-AR', CLP: 'es-CL', COP: 'es-CO', PEN: 'es-PE',
    BRL: 'pt-BR', CAD: 'en-CA', AUD: 'en-AU', CHF: 'de-CH', NOK: 'nb-NO', SEK: 'sv-SE', DKK: 'da-DK', PLN: 'pl-PL',
    CZK: 'cs-CZ', HUF: 'hu-HU', RON: 'ro-RO', BGN: 'bg-BG', HRK: 'hr-HR', TRY: 'tr-TR', ILS: 'he-IL', ZAR: 'en-ZA',
    JPY: 'ja-JP', CNY: 'zh-CN', KRW: 'ko-KR', SGD: 'en-SG', HKD: 'zh-HK', TWD: 'zh-TW', THB: 'th-TH', VND: 'vi-VN',
    IDR: 'id-ID', MYR: 'ms-MY', PHP: 'en-PH', INR: 'en-IN', AED: 'ar-AE', SAR: 'ar-SA',
  };
  try {
    return new Intl.NumberFormat(localeMap[moneda] || 'en-US', {
      style: 'currency',
      currency: moneda,
      minimumFractionDigits: moneda === 'JPY' || moneda === 'KRW' || moneda === 'VND' || moneda === 'IDR' || moneda === 'CLP' ? 0 : 2,
      maximumFractionDigits: 2,
      notation: opciones?.compacto ? 'compact' : 'standard',
    }).format(valor);
  } catch {
    return `${valor.toFixed(2)} ${moneda}`;
  }
}

export const formatCurrency = formatearMoneda;

export function formatearPorcentaje(valor: number, decimales = 1): string {
  return `${valor >= 0 ? '+' : ''}${valor.toFixed(decimales)}%`;
}

export function formatearTiempo(segundos: number): string {
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.round((segundos % 3600) / 60);
  if (horas > 0) {
    return `${horas}h ${minutos}min`;
  }
  return `${minutos}min`;
}

export function formatearPotencia(watts: number): string {
  if (watts >= 1000) {
    return `${(watts / 1000).toFixed(1)} kW`;
  }
  return `${watts} W`;
}

export function generarCsvDesglose(conceptos: ConceptoCoste[], moneda: Moneda): string {
  const headers = ['Categoría', 'Concepto', 'Importe', 'Detalle'];
  const filas = conceptos
    .filter(c => c.category !== 'total')
    .map(c => [
      c.category,
      c.label,
      formatearMoneda(c.amount, moneda),
      c.detail.replace(/"/g, '""'),
    ]);
  const total = conceptos.find(c => c.category === 'total');
  if (total) {
    filas.push(['TOTAL', total.label, formatearMoneda(total.amount, moneda), total.detail.replace(/"/g, '""')]);
  }
  return [headers, ...filas].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
}

export function generarNombreArchivo(prefix = 'taller', extension = 'csv'): string {
  const fecha = new Date().toISOString().split('T')[0].replace(/-/g, '');
  return `${prefix}-${fecha}.${extension}`;
}

export function descargarArchivo(contenido: string, nombre: string, tipoMime = 'text/csv'): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([contenido], { type: `${tipoMime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

export async function copiarAlPortapapeles(texto: string): Promise<boolean> {
  if (typeof navigator === 'undefined') return false;
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}

export function generarResumenTexto(resultado: ResultadoCalculo): string {
  const { totalCoste, moneda, ganancia, precioSugerido, lineaVerificacion, avisos, fechaCalculo } = resultado;
  const lineas = [
    `=== TALLER PRO - RESUMEN ===`,
    `Fecha: ${new Date(fechaCalculo).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`,
    `Moneda: ${moneda}`,
    `---`,
    `Coste total: ${formatearMoneda(totalCoste, moneda)}`,
    `Verificación: ${lineaVerificacion}`,
    `---`,
  ];

  if (ganancia) {
    lineas.push(
      `Precio venta: ${formatearMoneda(ganancia.precioVenta, moneda)}`,
      `Ganancia: ${formatearMoneda(ganancia.margenAbsoluto, moneda)} (${formatearPorcentaje(ganancia.margenPorcentaje)})`,
      `ROI: ${formatearPorcentaje(ganancia.roi)}`
    );
  } else if (precioSugerido) {
    lineas.push(`Precio sugerido (margen objetivo): ${formatearMoneda(precioSugerido, moneda)}`);
  } else {
    lineas.push(`Sin precio de venta ni margen objetivo definido`);
  }

  if (avisos.length > 0) {
    lineas.push(`---`, `Avisos:`, ...avisos.map((a: string) => `  • ${a}`));
  }

  return lineas.join('\n');
}
