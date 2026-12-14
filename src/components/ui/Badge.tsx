import { forwardRef, type HTMLAttributes, type ReactNode, type CSSProperties } from 'react';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'outline';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  removable?: boolean;
  onRemove?: () => void;
  children: ReactNode;
}

const baseStyles: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--space-1)',
  fontFamily: 'var(--font-ui)',
  fontWeight: 600,
  borderRadius: 'var(--r-pill)',
  whiteSpace: 'nowrap',
  userSelect: 'none',
};

const sizeStyles: Record<BadgeSize, CSSProperties> = {
  sm: { padding: '2px 8px', fontSize: '0.625rem', height: '20px' },
  md: { padding: '4px 10px', fontSize: 'var(--etiqueta)', height: '24px' },
  lg: { padding: '6px 12px', fontSize: 'var(--texto-sm)', height: '28px' },
};

const variantStyles: Record<BadgeVariant, CSSProperties> = {
  default: { background: 'var(--acc-bg)', color: 'var(--acc)' },
  success: { background: 'rgba(34, 197, 94, 0.12)', color: 'var(--ok)' },
  warning: { background: 'rgba(245, 158, 11, 0.12)', color: 'var(--warn)' },
  danger: { background: 'rgba(239, 68, 68, 0.12)', color: 'var(--err)' },
  info: { background: 'rgba(34, 211, 232, 0.12)', color: 'var(--acc)' },
  neutral: { background: 'var(--bg-2)', color: 'var(--txt-1)', border: '1px solid var(--bg-3)' },
  outline: { background: 'transparent', color: 'var(--txt-0)', border: '1px solid var(--bg-3)' },
};

const dotStyles: CSSProperties = {
  width: '6px',
  height: '6px',
  borderRadius: '50%',
  flexShrink: 0,
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'var(--acc)',
  success: 'var(--ok)',
  warning: 'var(--warn)',
  danger: 'var(--err)',
  info: 'var(--acc)',
  neutral: 'var(--txt-2)',
  outline: 'var(--txt-2)',
};

const removeButtonStyles: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '16px',
  height: '16px',
  borderRadius: '50%',
  background: 'transparent',
  border: 'none',
  color: 'inherit',
  opacity: 0.6,
  cursor: 'pointer',
  padding: 0,
  marginLeft: 'var(--space-1)',
  transition: 'opacity var(--fast), background var(--fast)',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = 'default',
      size = 'md',
      dot = false,
      removable = false,
      onRemove,
      children,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const combinedStyle: CSSProperties = {
      ...baseStyles,
      ...sizeStyles[size],
      ...variantStyles[variant],
      ...style,
    };

    const handleRemove = (e: React.MouseEvent) => {
      e.stopPropagation();
      onRemove?.();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (removable && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onRemove?.();
      }
    };

    return (
      <span
        ref={ref}
        className={className}
        style={combinedStyle}
        {...props}
      >
        {dot && <span style={{ ...dotStyles, background: dotColors[variant] } as CSSProperties} aria-hidden="true" />}
        <span>{children}</span>
        {removable && (
          <button
            type="button"
            onClick={handleRemove}
            onKeyDown={handleKeyDown}
            style={removeButtonStyles}
            aria-label="Eliminar"
            tabIndex={0}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

/* Badge de riesgo específico para el panel de análisis */
export interface RiskBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  level: 'bajo' | 'moderado' | 'alto' | 'critico';
  size?: BadgeSize;
}

export const RiskBadge = forwardRef<HTMLSpanElement, RiskBadgeProps>(
  ({ level, size = 'md', className = '', style, children, ...props }, ref) => {
    const variantMap: Record<RiskBadgeProps['level'], BadgeVariant> = {
      bajo: 'success',
      moderado: 'warning',
      alto: 'danger',
      critico: 'danger',
    };

    const labelMap: Record<RiskBadgeProps['level'], string> = {
      bajo: 'Bajo',
      moderado: 'Moderado',
      alto: 'Alto',
      critico: 'Crítico',
    };

    return (
      <Badge
        ref={ref}
        variant={variantMap[level]}
        size={size}
        dot={true}
        className={className}
        style={style}
        {...props}
      >
        {children || labelMap[level]}
      </Badge>
    );
  }
);

RiskBadge.displayName = 'RiskBadge';

/* Badge de modo (Demo/Jev) */
export interface ModeBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  mode: 'demo' | 'real' | 'offline';
  size?: BadgeSize;
}

export const ModeBadge = forwardRef<HTMLSpanElement, ModeBadgeProps>(
  ({ mode, size = 'md', className = '', style, ...props }, ref) => {
    const config: Record<ModeBadgeProps['mode'], { variant: BadgeVariant; label: string; dot: boolean }> = {
      demo: { variant: 'warning', label: 'Demo', dot: true },
      real: { variant: 'default', label: 'Jev', dot: true },
      offline: { variant: 'neutral', label: 'Offline', dot: false },
    };

    const { variant, label, dot } = config[mode];

    return (
      <Badge
        ref={ref}
        variant={variant}
        size={size}
        dot={dot}
        className={className}
        style={style}
        {...props}
      >
        {label}
      </Badge>
    );
  }
);

ModeBadge.displayName = 'ModeBadge';