import { type ReactNode, type HTMLAttributes, forwardRef, type CSSProperties } from 'react';

export type CardVariant = 'default' | 'elevated' | 'outlined' | 'filled';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  hoverable?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

const variantStyles: Record<CardVariant, CSSProperties> = {
  default: { background: 'var(--bg-1)', border: '1px solid var(--bg-3)' },
  elevated: { background: 'var(--bg-1)', border: 'none', boxShadow: 'var(--shadow-2)' },
  outlined: { background: 'transparent', border: '2px solid var(--bg-3)' },
  filled: { background: 'var(--bg-2)', border: 'none' },
};

const paddingStyles: Record<CardPadding, CSSProperties> = {
  none: {},
  sm: { padding: 'var(--space-3)' },
  md: { padding: 'var(--space-4)' },
  lg: { padding: 'var(--space-6)' },
};

const baseStyles: CSSProperties = {
  borderRadius: 'var(--r-lg)',
  transition: 'box-shadow var(--base), transform var(--fast), border-color var(--fast)',
};

const hoverStyles: CSSProperties = {
  transform: 'translateY(-2px)',
  boxShadow: 'var(--shadow-2)',
  borderColor: 'var(--acc)',
};

const activeStyles: CSSProperties = {
  transform: 'translateY(0)',
  boxShadow: 'var(--shadow-1)',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      padding = 'md',
      hoverable = false,
      clickable = false,
      onClick,
      children,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const isInteractive = hoverable || clickable;

    const combinedStyle: CSSProperties = {
      ...baseStyles,
      ...variantStyles[variant],
      ...paddingStyles[padding],
      ...(isInteractive ? { cursor: 'pointer' } : {}),
      ...style,
    };

    const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
      if (hoverable) {
        Object.assign(e.currentTarget.style, hoverStyles);
      }
      props.onMouseEnter?.(e);
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
      if (hoverable) {
        Object.assign(e.currentTarget.style, combinedStyle);
      }
      props.onMouseLeave?.(e);
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
      if (clickable) {
        Object.assign(e.currentTarget.style, activeStyles);
      }
      props.onMouseDown?.(e);
    };

    const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
      if (clickable) {
        Object.assign(e.currentTarget.style, hoverStyles);
      }
      props.onMouseUp?.(e);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (clickable && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onClick?.();
      }
      props.onKeyDown?.(e);
    };

    const handleFocus = (e: React.FocusEvent<HTMLDivElement>) => {
      e.currentTarget.style.outline = '3px solid var(--acc)';
      e.currentTarget.style.outlineOffset = '2px';
      props.onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
      e.currentTarget.style.outline = 'none';
      props.onBlur?.(e);
    };

    const clickHandler = clickable ? onClick : undefined;

    return (
      <div
        ref={ref}
        className={className}
        style={combinedStyle}
        onClick={clickHandler}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onKeyDown={clickable ? handleKeyDown : props.onKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        tabIndex={clickable ? 0 : undefined}
        role={clickable ? 'button' : undefined}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

/* Sub-componentes para estructura común de Card */

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  avatar?: ReactNode;
}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ title, subtitle, action, avatar, className = '', style, children, ...props }, ref) => (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 'var(--space-4)',
        paddingBottom: 'var(--space-3)',
        marginBottom: 'var(--space-3)',
        borderBottom: '1px solid var(--bg-3)',
      } as CSSProperties}
      {...props}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        {avatar && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: 'var(--r-md)', background: 'var(--acc-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--acc)', fontSize: '1.25rem' }}>
              {avatar}
            </div>
          </div>
        )}
        <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--h2)', fontWeight: 600, color: 'var(--txt-0)', marginBottom: 'var(--space-1)' }}>
          {title}
        </h3>
        {subtitle && <p style={{ fontSize: 'var(--texto-sm)', color: 'var(--txt-1)', lineHeight: 1.5 }}>{subtitle}</p>}
      </div>
      {action && <div style={{ flexShrink: 0, marginLeft: 'var(--space-4)' }}>{action}</div>}
      {children}
    </div>
  )
);

CardHeader.displayName = 'CardHeader';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className = '', style, children, ...props }, ref) => (
    <div
      ref={ref}
      className={className}
      style={{ ...style, paddingTop: 'var(--space-1)' } as CSSProperties}
      {...props}
    >
      {children}
    </div>
  )
);

CardContent.displayName = 'CardContent';

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  divided?: boolean;
}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ divided = true, className = '', style, children, ...props }, ref) => (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 'var(--space-2)',
        paddingTop: 'var(--space-3)',
        marginTop: 'var(--space-3)',
        borderTop: divided ? '1px solid var(--bg-3)' : 'none',
      } as CSSProperties}
      {...props}
    >
      {children}
    </div>
  )
);

CardFooter.displayName = 'CardFooter';