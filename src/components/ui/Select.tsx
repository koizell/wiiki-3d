import { forwardRef, type SelectHTMLAttributes, type ReactNode, useCallback, type CSSProperties } from 'react';

export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
  icon?: ReactNode;
  description?: string;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'onChange'> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  size?: SelectSize;
  fullWidth?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  onValueChange?: (value: string, option: SelectOption | null) => void;
  value?: string;
  defaultValue?: string;
}

const baseStyles: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-1)',
  // Un select es tan ancho como su opción más larga si se le deja: dentro de
  // una columna estrecha eso desborda la página en silencio.
  minWidth: 0,
};

const labelStyles: CSSProperties = {
  fontFamily: 'var(--font-ui)',
  fontSize: 'var(--etiqueta)',
  fontWeight: 600,
  letterSpacing: 'var(--etiqueta-interletraje)',
  textTransform: 'uppercase',
  color: 'var(--txt-1)',
};

const selectWrapperStyles: CSSProperties = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  minWidth: 0,
};

const selectStyles: CSSProperties = {
  appearance: 'none',
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
  background: 'var(--bg-1)',
  border: '1px solid var(--bg-3)',
  borderRadius: 'var(--r-md)',
  color: 'var(--txt-0)',
  fontFamily: 'var(--font-txt)',
  fontSize: 'var(--body)',
  lineHeight: 1.5,
  padding: 'var(--space-2) var(--space-10) var(--space-2) var(--space-3)',
  cursor: 'pointer',
  transition: 'border-color var(--fast), box-shadow var(--fast), background var(--fast)',
  WebkitAppearance: 'none',
  MozAppearance: 'none',
};

const selectError: CSSProperties = {
  borderColor: 'var(--err)',
  boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.15)',
};

const selectDisabled: CSSProperties = {
  opacity: 0.5,
  cursor: 'not-allowed',
};

const chevronStyles: CSSProperties = {
  position: 'absolute',
  right: 'var(--space-3)',
  pointerEvents: 'none',
  color: 'var(--txt-1)',
  width: '20px',
  height: '20px',
  flexShrink: 0,
};

const hintStyles: CSSProperties = {
  fontSize: 'var(--texto-sm)',
  color: 'var(--txt-2)',
};

const errorStyles: CSSProperties = {
  fontSize: 'var(--texto-sm)',
  color: 'var(--err)',
};

const optionStyles = (isSelected: boolean, isDisabled: boolean): CSSProperties => ({
  padding: 'var(--space-2) var(--space-3)',
  color: isDisabled ? 'var(--txt-2)' : isSelected ? 'var(--bg-0)' : 'var(--txt-0)',
  background: isSelected ? 'var(--acc)' : 'transparent',
  cursor: isDisabled ? 'not-allowed' : 'pointer',
  fontFamily: 'var(--font-txt)',
  fontSize: 'var(--body)',
  lineHeight: 1.5,
});

const groupStyles: CSSProperties = {
  padding: 'var(--space-2) var(--space-3)',
  fontFamily: 'var(--font-ui)',
  fontSize: 'var(--etiqueta)',
  fontWeight: 600,
  letterSpacing: 'var(--etiqueta-interletraje)',
  textTransform: 'uppercase',
  color: 'var(--txt-2)',
  background: 'var(--bg-2)',
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      hint,
      error,
      options,
      placeholder = 'Seleccionar…',
      fullWidth = false,
      clearable = false,
      onValueChange,
      value,
      className = '',
      style,
      disabled,
      required,
      id,
      onBlur,
      onFocus,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      size,
      ...props
    },
    ref
  ) => {
    const selectId = id || `select-${Math.random().toString(36).slice(2, 9)}`;
    const hasError = !!error;

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newValue = e.target.value;
        const option = options.find(o => o.value === newValue) || null;
        onValueChange?.(newValue, option);
      },
      [onValueChange, options]
    );

    const handleClear = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        onValueChange?.('', null);
      },
      [onValueChange]
    );

    const wrapperStyle: CSSProperties = {
      ...selectWrapperStyles,
      ...(fullWidth ? { width: '100%' } : {}),
    };

    const selectStyle: CSSProperties = {
      ...selectStyles,
      ...(hasError ? selectError : {}),
      ...(disabled ? selectDisabled : {}),
    };

    return (
      <div className={className} style={{ ...baseStyles, ...style } as CSSProperties}>
        {label && (
          <label htmlFor={selectId} style={labelStyles}>
            {label}
            {required && <span style={{ color: 'var(--err)', marginLeft: 'var(--space-1)' }} aria-hidden="true">*</span>}
          </label>
        )}
        <div style={wrapperStyle}>
          <select
            ref={ref}
            id={selectId}
            style={selectStyle}
            value={value || ''}
            onChange={handleChange}
            onBlur={onBlur}
            onFocus={onFocus}
            disabled={disabled}
            required={required}
            aria-invalid={hasError}
            aria-describedby={hint ? `${selectId}-hint` : error ? `${selectId}-error` : undefined}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt, idx) =>
              opt.group ? (
                <optgroup key={`group-${opt.group}-${idx}`} label={opt.group} style={groupStyles}>
                  {options
                    .filter(o => o.group === opt.group)
                    .map((o) => (
                      <option
                        key={o.value}
                        value={o.value}
                        disabled={o.disabled}
                        style={optionStyles(false, o.disabled || false)}
                      >
                        {o.label}
                      </option>
                    ))}
                </optgroup>
              ) : (
                <option
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                  style={optionStyles(false, opt.disabled || false)}
                >
                  {opt.label}
                </option>
              )
            )}
          </select>
          <svg
            className="select-chevron"
            style={chevronStyles}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
          {clearable && value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              style={{
                position: 'absolute',
                right: '36px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: 'var(--txt-1)',
                cursor: 'pointer',
                padding: 'var(--space-1)',
                lineHeight: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              } as CSSProperties}
              aria-label="Limpiar selección"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
        {error && <p id={`${selectId}-error`} style={errorStyles} role="alert">{error}</p>}
        {hint && !error && <p id={`${selectId}-hint`} style={hintStyles}>{hint}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';