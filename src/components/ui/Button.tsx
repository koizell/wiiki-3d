import { forwardRef, type ButtonHTMLAttributes, type ReactNode, type CSSProperties } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  asChild?: boolean;
}

const baseStyles: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 'var(--space-2)',
  fontFamily: 'var(--font-ui)',
  fontWeight: 500,
  borderRadius: 'var(--r-md)',
  cursor: 'pointer',
  transition: 'background var(--fast), color var(--fast), border-color var(--fast), transform var(--fast), box-shadow var(--fast)',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  userSelect: 'none',
  WebkitTapHighlightColor: 'transparent',
};

const sizeStyles: Record<ButtonSize, CSSProperties> = {
  sm: { padding: 'var(--space-1) var(--space-3)', fontSize: 'var(--texto-sm)', minHeight: '36px' },
  md: { padding: 'var(--space-2) var(--space-4)', fontSize: 'var(--body)', minHeight: '44px' },
  lg: { padding: 'var(--space-3) var(--space-6)', fontSize: 'var(--texto-lg)', minHeight: '52px' },
};

const variantStyles: Record<ButtonVariant, CSSProperties> = {
  primary: { background: 'var(--acc)', color: 'var(--bg-0)', border: 'none' },
  secondary: { background: 'var(--bg-2)', color: 'var(--txt-0)', border: '1px solid var(--bg-3)' },
  ghost: { background: 'transparent', color: 'var(--txt-0)', border: '1px solid transparent' },
  danger: { background: 'var(--err)', color: 'white', border: 'none' },
  success: { background: 'var(--ok)', color: 'var(--bg-0)', border: 'none' },
  outline: { background: 'transparent', color: 'var(--acc)', border: '2px solid var(--acc)' },
};

const hoverStyles: Record<ButtonVariant, CSSProperties> = {
  primary: { background: 'var(--acc-dim)' },
  secondary: { background: 'var(--bg-3)', borderColor: 'var(--txt-2)' },
  ghost: { background: 'var(--bg-2)' },
  danger: { background: '#dc2626' },
  success: { background: '#16a34a' },
  outline: { background: 'var(--acc-bg)' },
};

const activeStyles: Record<ButtonVariant, CSSProperties> = {
  primary: { background: '#0891b2', transform: 'scale(0.98)' },
  secondary: { background: 'var(--bg-3)', transform: 'scale(0.98)' },
  ghost: { background: 'var(--bg-3)', transform: 'scale(0.98)' },
  danger: { background: '#b91c1c', transform: 'scale(0.98)' },
  success: { background: '#15803d', transform: 'scale(0.98)' },
  outline: { background: 'var(--acc-bg)', transform: 'scale(0.98)' },
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      asChild = false,
      disabled,
      children,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const combinedStyle: CSSProperties = {
      ...baseStyles,
      ...sizeStyles[size],
      ...variantStyles[variant],
      ...(fullWidth ? { width: '100%' } : {}),
      ...(isDisabled ? { opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' } : {}),
      ...style,
    };

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!isDisabled) {
        Object.assign(e.currentTarget.style, hoverStyles[variant]);
      }
      props.onMouseEnter?.(e);
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!isDisabled) {
        const base = { ...baseStyles, ...sizeStyles[size], ...variantStyles[variant], ...(fullWidth ? { width: '100%' } : {}) };
        Object.assign(e.currentTarget.style, base);
      }
      props.onMouseLeave?.(e);
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!isDisabled) {
        Object.assign(e.currentTarget.style, activeStyles[variant]);
      }
      props.onMouseDown?.(e);
    };

    const handleMouseUp = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!isDisabled) {
        const base = { ...baseStyles, ...sizeStyles[size], ...variantStyles[variant], ...(fullWidth ? { width: '100%' } : {}) };
        Object.assign(e.currentTarget.style, { ...base, ...hoverStyles[variant] });
      }
      props.onMouseUp?.(e);
    };

    const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
      e.currentTarget.style.outline = '3px solid var(--acc)';
      e.currentTarget.style.outlineOffset = '2px';
      props.onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLButtonElement>) => {
      e.currentTarget.style.outline = 'none';
      props.onBlur?.(e);
    };

    const content = (
      <>
        {loading && (
          <svg
            className="btn-spinner"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
            style={{ animation: 'spin 0.8s linear infinite' } as CSSProperties}
          >
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
            <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
          </svg>
        )}
        {!loading && leftIcon && <span className="btn-icon-left">{leftIcon}</span>}
        <span className="btn-text">{children}</span>
        {!loading && rightIcon && <span className="btn-icon-right">{rightIcon}</span>}
      </>
    );

    if (asChild) {
      return (
        <button
          ref={ref}
          className={className}
          style={combinedStyle}
          disabled={isDisabled}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        >
          {content}
        </button>
      );
    }

    return (
      <button
        ref={ref}
        className={className}
        style={combinedStyle}
        disabled={isDisabled}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...props}
      >
        {content}
      </button>
    );
  }
);

Button.displayName = 'Button';

/* Keyframes para spinner */
if (typeof document !== 'undefined' && !document.getElementById('btn-spinner-style')) {
  const style = document.createElement('style');
  style.id = 'btn-spinner-style';
  style.textContent = `
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .btn-spinner { animation: spin 0.8s linear infinite; }
  `;
  document.head.appendChild(style);
}