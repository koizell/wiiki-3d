import { Select, type SelectOption } from './Select';
import { useTasasCambio } from '../../hooks/useTasasCambio';

export type CurrencyCode =
  | 'EUR' | 'USD' | 'GBP' | 'MXN' | 'ARS' | 'CLP' | 'COP' | 'PEN'
  | 'BRL' | 'CAD' | 'AUD' | 'CHF' | 'NOK' | 'SEK' | 'DKK' | 'PLN'
  | 'CZK' | 'HUF' | 'RON' | 'BGN' | 'HRK' | 'TRY' | 'ILS' | 'ZAR'
  | 'JPY' | 'CNY' | 'KRW' | 'SGD' | 'HKD' | 'TWD' | 'THB' | 'VND'
  | 'IDR' | 'MYR' | 'PHP' | 'INR' | 'AED' | 'SAR';

const CURRENCY_INFO: Record<CurrencyCode, { name: string; symbol: string; flag: string; locale: string }> = {
  EUR: { name: 'Euro', symbol: '€', flag: '🇪🇺', locale: 'es-ES' },
  USD: { name: 'Dólar estadounidense', symbol: '$', flag: '🇺🇸', locale: 'en-US' },
  GBP: { name: 'Libra esterlina', symbol: '£', flag: '🇬🇧', locale: 'en-GB' },
  MXN: { name: 'Peso mexicano', symbol: '$', flag: '🇲🇽', locale: 'es-MX' },
  ARS: { name: 'Peso argentino', symbol: '$', flag: '🇦🇷', locale: 'es-AR' },
  CLP: { name: 'Peso chileno', symbol: '$', flag: '🇨🇱', locale: 'es-CL' },
  COP: { name: 'Peso colombiano', symbol: '$', flag: '🇨🇴', locale: 'es-CO' },
  PEN: { name: 'Sol peruano', symbol: 'S/', flag: '🇵🇪', locale: 'es-PE' },
  BRL: { name: 'Real brasileño', symbol: 'R$', flag: '🇧🇷', locale: 'pt-BR' },
  CAD: { name: 'Dólar canadiense', symbol: 'C$', flag: '🇨🇦', locale: 'en-CA' },
  AUD: { name: 'Dólar australiano', symbol: 'A$', flag: '🇦🇺', locale: 'en-AU' },
  CHF: { name: 'Franco suizo', symbol: 'CHF', flag: '🇨🇭', locale: 'de-CH' },
  NOK: { name: 'Corona noruega', symbol: 'kr', flag: '🇳🇴', locale: 'nb-NO' },
  SEK: { name: 'Corona sueca', symbol: 'kr', flag: '🇸🇪', locale: 'sv-SE' },
  DKK: { name: 'Corona danesa', symbol: 'kr', flag: '🇩🇰', locale: 'da-DK' },
  PLN: { name: 'Zloty polaco', symbol: 'zł', flag: '🇵🇱', locale: 'pl-PL' },
  CZK: { name: 'Corona checa', symbol: 'Kč', flag: '🇨🇿', locale: 'cs-CZ' },
  HUF: { name: 'Forinto húngaro', symbol: 'Ft', flag: '🇭🇺', locale: 'hu-HU' },
  RON: { name: 'Leu rumano', symbol: 'lei', flag: '🇷🇴', locale: 'ro-RO' },
  BGN: { name: 'Lev búlgaro', symbol: 'лв', flag: '🇧🇬', locale: 'bg-BG' },
  HRK: { name: 'Kuna croata', symbol: 'kn', flag: '🇭🇷', locale: 'hr-HR' },
  TRY: { name: 'Lira turca', symbol: '₺', flag: '🇹🇷', locale: 'tr-TR' },
  ILS: { name: 'Nuevo shéquel', symbol: '₪', flag: '🇮🇱', locale: 'he-IL' },
  ZAR: { name: 'Rand sudafricano', symbol: 'R', flag: '🇿🇦', locale: 'en-ZA' },
  JPY: { name: 'Yen japonés', symbol: '¥', flag: '🇯🇵', locale: 'ja-JP' },
  CNY: { name: 'Yuan chino', symbol: '¥', flag: '🇨🇳', locale: 'zh-CN' },
  KRW: { name: 'Won surcoreano', symbol: '₩', flag: '🇰🇷', locale: 'ko-KR' },
  SGD: { name: 'Dólar de Singapur', symbol: 'S$', flag: '🇸🇬', locale: 'en-SG' },
  HKD: { name: 'Dólar de Hong Kong', symbol: 'HK$', flag: '🇭🇰', locale: 'zh-HK' },
  TWD: { name: 'Nuevo dólar taiwanés', symbol: 'NT$', flag: '🇹🇼', locale: 'zh-TW' },
  THB: { name: 'Baht tailandés', symbol: '฿', flag: '🇹🇭', locale: 'th-TH' },
  VND: { name: 'Dong vietnamita', symbol: '₫', flag: '🇻🇳', locale: 'vi-VN' },
  IDR: { name: 'Rupia indonesia', symbol: 'Rp', flag: '🇮🇩', locale: 'id-ID' },
  MYR: { name: 'Ringgit malayo', symbol: 'RM', flag: '🇲🇾', locale: 'ms-MY' },
  PHP: { name: 'Peso filipino', symbol: '₱', flag: '🇵🇭', locale: 'en-PH' },
  INR: { name: 'Rupia india', symbol: '₹', flag: '🇮🇳', locale: 'en-IN' },
  AED: { name: 'Dirham emiratí', symbol: 'د.إ', flag: '🇦🇪', locale: 'ar-AE' },
  SAR: { name: 'Riyal saudí', symbol: '﷼', flag: '🇸🇦', locale: 'ar-SA' },
};

function createCurrencyOptions(currencies: CurrencyCode[] | undefined, rates: Record<string, number> | undefined, showRate: boolean): SelectOption[] {
  const list = currencies || (Object.keys(CURRENCY_INFO) as CurrencyCode[]);
  return list.map(code => {
    const info = CURRENCY_INFO[code];
    const rate = rates && rates[code];
    const rateStr = showRate && rate ? ` (1 EUR = ${rate.toFixed(4)} ${code})` : '';
    return {
      value: code,
      label: `${info.flag} ${info.symbol} ${code} — ${info.name}${rateStr}`,
      description: `${info.name}${rateStr}`,
    };
  });
}

interface CurrencySelectProps {
  value?: CurrencyCode;
  onChange?: (value: CurrencyCode) => void;
  label?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  currencies?: CurrencyCode[];
  rates?: Record<string, number>;
  showRate?: boolean;
  placeholder?: string;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function CurrencySelect({
  value,
  onChange,
  label,
  hint,
  error,
  disabled,
  required,
  currencies,
  rates,
  showRate = true,
  placeholder = 'Seleccionar moneda…',
  fullWidth = false,
  size = 'md',
}: CurrencySelectProps) {
  // Las tasas vivas si las hay; si no, la tabla estática del catálogo.
  const { tasas } = useTasasCambio();
  const options = createCurrencyOptions(currencies, rates ?? tasas, showRate);

  return (
    <Select
      label={label}
      hint={hint}
      error={error}
      options={options}
      placeholder={placeholder}
      value={value}
      onValueChange={(val) => onChange?.(val as CurrencyCode)}
      disabled={disabled}
      required={required}
      fullWidth={fullWidth}
      size={size}
      searchable={true}
      clearable={false}
    />
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function formatCurrency(amount: number, currency: CurrencyCode, options?: { compact?: boolean; showSymbol?: boolean }): string {
  const info = CURRENCY_INFO[currency];
  try {
    return new Intl.NumberFormat(info.locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: currency === 'JPY' || currency === 'KRW' || currency === 'VND' || currency === 'IDR' || currency === 'CLP' ? 0 : 2,
      maximumFractionDigits: 2,
      notation: options?.compact ? 'compact' : 'standard',
    }).format(amount);
  } catch {
    return `${info.symbol}${amount.toLocaleString(info.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}

