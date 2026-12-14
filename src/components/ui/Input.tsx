import { forwardRef, type InputHTMLAttributes, type ReactNode, type CSSProperties } from 'react';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
  size?: InputSize;
  fullWidth?: boolean;
  monospace?: boolean;
}

const baseStyles: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-1)',
};

const labelStyles: CSSProperties = {
  fontFamily: 'var(--font-ui)',
  fontSize: 'var(--etiqueta)',
  fontWeight: 600,
  letterSpacing: 'var(--etiqueta-interletraje)',
  textTransform: 'uppercase',
  color: 'var(--txt-1)',
};

const inputWrapperStyles: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  background: 'var(--bg-1)',
  border: '1px solid var(--bg-3)',
  borderRadius: 'var(--r-md)',
  transition: 'border-color var(--fast), box-shadow var(--fast), background var(--fast)',
};

const inputStyles: CSSProperties = {
  flex: 1,
  minWidth: 0,
  background: 'transparent',
  border: 'none',
  outline: 'none',
  color: 'var(--txt-0)',
  fontFamily: 'var(--font-txt)',
  padding: 'var(--space-2) var(--space-3)',
  fontSize: 'var(--body)',
  lineHeight: 1.5,
  WebkitAppearance: 'none',
};

const monoStyles: CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontVariantNumeric: 'tabular-nums',
};

const addonStyles: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0 var(--space-3)',
  color: 'var(--txt-1)',
  fontSize: 'var(--body)',
  background: 'var(--bg-2)',
  borderRadius: 'var(--r-md) 0 0 var(--r-md)',
  borderRight: '1px solid var(--bg-3)',
};

const rightAddonStyles: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0 var(--space-3)',
  color: 'var(--txt-1)',
  fontSize: 'var(--body)',
  background: 'var(--bg-2)',
  borderRadius: '0 var(--r-md) var(--r-md) 0',
  borderLeft: '1px solid var(--bg-3)',
};

const hintStyles: CSSProperties = {
  fontSize: 'var(--texto-sm)',
  color: 'var(--txt-2)',
};

const errorStyles: CSSProperties = {
  fontSize: 'var(--texto-sm)',
  color: 'var(--err)',
};

const focusState: CSSProperties = {
  borderColor: 'var(--acc)',
  boxShadow: '0 0 0 3px var(--acc-bg)',
};

const errorState: CSSProperties = {
  borderColor: 'var(--err)',
  boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.15)',
};

const disabledState: CSSProperties = {
  opacity: 0.5,
  cursor: 'not-allowed',
};

const sizePadding: Record<InputSize, CSSProperties> = {
  sm: { padding: 'var(--space-1) var(--space-2)' },
  md: { padding: 'var(--space-2) var(--space-3)' },
  lg: { padding: 'var(--space-3) var(--space-4)' },
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      leftAddon,
      rightAddon,
      size = 'md',
      fullWidth = false,
      monospace = false,
      className = '',
      style: styleProp,
      disabled,
      required,
      id,
      'aria-describedby': ariaDescribedBy,
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${Math.random().toString(36).slice(2, 9)}`;
    const hasError = !!error;
    const describedBy = [hint ? `${inputId}-hint` : null, error ? `${inputId}-error` : null, ariaDescribedBy]
      .filter(Boolean)
      .join(' ') || undefined;

    const wrapperStyle: CSSProperties = {
      ...inputWrapperStyles,
      ...(hasError ? errorState : {}),
      ...(disabled ? disabledState : {}),
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      e.currentTarget.parentElement!.style.cssText = JSON.stringify({ ...wrapperStyle, ...focusState });
      props.onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      e.currentTarget.parentElement!.style.cssText = JSON.stringify(wrapperStyle);
      props.onBlur?.(e);
    };

    return (
      <div className={className} style={{ ...baseStyles, width: fullWidth ? '100%' : undefined, ...styleProp } as CSSProperties}>
        {label && (
          <label htmlFor={inputId} style={labelStyles}>
            {label}
            {required && <span style={{ color: 'var(--err)', marginLeft: 'var(--space-1)' }} aria-hidden="true">*</span>}
          </label>
        )}
        <div style={wrapperStyle}>
          {leftAddon && <span style={addonStyles}>{leftAddon}</span>}
          <input
            ref={ref}
            id={inputId}
            style={{
              ...inputStyles,
              ...sizePadding[size],
              ...(monospace ? monoStyles : {}),
            } as CSSProperties}
            disabled={disabled}
            required={required}
            aria-invalid={hasError}
            aria-describedby={describedBy}
            onFocus={handleFocus}
            onBlur={handleBlur}
            {...props}
          />
          {rightAddon && <span style={rightAddonStyles}>{rightAddon}</span>}
        </div>
        {error && (
          <p id={`${inputId}-error`} style={errorStyles} role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={`${inputId}-hint`} style={hintStyles}>
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';