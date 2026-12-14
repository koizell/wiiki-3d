import { forwardRef, type InputHTMLAttributes, useState, useCallback, type CSSProperties } from 'react';
import { Input } from './Input';

export type NumberInputSize = 'sm' | 'md' | 'lg';

/** Fuera del componente: el inicializador de `useState` lo usa antes de que se
 * hubiera declarado dentro, y eso era un error de zona muerta temporal. */
function formatForInput(num: number, prec: number, loc: string): string {
  return num.toLocaleString(loc, {
    minimumFractionDigits: 0,
    maximumFractionDigits: prec,
    useGrouping: false,
  });
}

function parseInput(str: string): number | null {
  if (!str || str === '-' || str === '.') return null;
  const normalized = str.replace(',', '.');
  const num = parseFloat(normalized);
  return isNaN(num) ? null : num;
}

interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  size?: NumberInputSize;
  fullWidth?: boolean;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  prefix?: string;
  suffix?: string;
  allowNegative?: boolean;
  formatOnBlur?: boolean;
  locale?: string;
  onValueChange?: (value: number | null, rawValue: string) => void;
  value?: number | null;
  defaultValue?: number | null;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      label,
      hint,
      error,
      size = 'md',
      fullWidth = false,
      min,
      max,
      precision = 2,
      prefix,
      suffix,
      allowNegative = false,
      formatOnBlur = false,
      locale = 'es-ES',
      onValueChange,
      value,
      defaultValue,
      disabled,
      required,
      id,
      onBlur,
      onFocus,
      ...props
    },
    ref
  ) => {
    const [rawValue, setRawValue] = useState<string>(() => {
      if (value !== undefined && value !== null) {
        return formatForInput(value, precision, locale);
      }
      if (defaultValue !== undefined && defaultValue !== null) {
        return formatForInput(defaultValue, precision, locale);
      }
      return '';
    });
    const [isFocused, setIsFocused] = useState(false);

    const validateAndClamp = useCallback(
      (num: number | null): number | null => {
        if (num === null) return null;
        if (!allowNegative && num < 0) return 0;
        if (min !== undefined && num < min) return min;
        if (max !== undefined && num > max) return max;
        const factor = Math.pow(10, precision);
        return Math.round(num * factor) / factor;
      },
      [allowNegative, min, max, precision]
    );

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const newRaw = e.target.value;
        setRawValue(newRaw);

        const parsed = parseInput(newRaw);
        const validated = parsed !== null ? validateAndClamp(parsed) : null;

        onValueChange?.(validated, newRaw);
        props.onChange?.(e);
      },
      [onValueChange, props, validateAndClamp]
    );

    const handleBlur = useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        setIsFocused(false);
        const parsed = parseInput(rawValue);
        const validated = parsed !== null ? validateAndClamp(parsed) : null;

        if (validated !== null && formatOnBlur) {
          setRawValue(validated.toLocaleString(locale, { minimumFractionDigits: precision, maximumFractionDigits: precision, useGrouping: true }));
        } else if (validated !== null) {
          setRawValue(formatForInput(validated, precision, locale));
        }

        onValueChange?.(validated, rawValue);
        onBlur?.(e);
      },
      [rawValue, onValueChange, onBlur, formatOnBlur, precision, locale, validateAndClamp]
    );

    const handleFocus = useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        setIsFocused(true);
        const parsed = parseInput(rawValue);
        if (parsed !== null) {
          setRawValue(formatForInput(parsed, precision, locale));
        }
        onFocus?.(e);
      },
      [rawValue, onFocus, precision, locale]
    );

    const displayValue = isFocused || !formatOnBlur
      ? rawValue
      : (() => {
          const parsed = parseInput(rawValue);
          const validated = parsed !== null ? validateAndClamp(parsed) : null;
          return validated !== null
            ? validated.toLocaleString(locale, { minimumFractionDigits: precision, maximumFractionDigits: precision, useGrouping: true })
            : rawValue;
        })();

    const inputError = error || (() => {
      if (rawValue && parseInput(rawValue) === null) return 'Introduce un número válido';
      const parsed = parseInput(rawValue);
      if (parsed !== null) {
        if (!allowNegative && parsed < 0) return 'El valor no puede ser negativo';
        if (min !== undefined && parsed < min) return `Mínimo: ${min}`;
        if (max !== undefined && parsed > max) return `Máximo: ${max}`;
      }
      return undefined;
    })();

    return (
      <Input
        ref={ref}
        label={label}
        hint={hint}
        error={inputError}
        size={size}
        fullWidth={fullWidth}
        monospace={true}
        disabled={disabled}
        required={required}
        id={id}
        type="text"
        inputMode="decimal"
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        leftAddon={prefix && <span style={{ color: 'var(--txt-1)', fontWeight: 500 } as CSSProperties}>{prefix}</span>}
        rightAddon={suffix && <span style={{ color: 'var(--txt-1)', fontWeight: 500 } as CSSProperties}>{suffix}</span>}
        placeholder={hint}
        {...props}
      />
    );
  }
);

NumberInput.displayName = 'NumberInput';