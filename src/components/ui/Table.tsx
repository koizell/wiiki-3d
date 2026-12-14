import { type ReactNode, type HTMLAttributes, type CSSProperties, useMemo } from 'react';

export type TableSize = 'sm' | 'md' | 'lg';
export type TableVariant = 'default' | 'striped' | 'bordered' | 'compact';

export interface Column<T> {
  key: string;
  header: string;
  accessor: keyof T | ((row: T) => ReactNode);
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  render?: (value: unknown, row: T, index: number) => ReactNode;
  className?: string;
  headerClassName?: string;
  cellClassName?: string;
}

export interface TableProps<T> extends HTMLAttributes<HTMLTableElement> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T, index: number) => string;
  size?: TableSize;
  variant?: TableVariant;
  striped?: boolean;
  hoverable?: boolean;
  sortable?: boolean;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
  emptyMessage?: string;
  loading?: boolean;
  loadingRows?: number;
  caption?: string;
  rowClassName?: (row: T, index: number) => string;
  onRowClick?: (row: T, index: number) => void;
  stickyHeader?: boolean;
  maxHeight?: string;
}

const baseStyles: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontFamily: 'var(--font-txt)',
  fontSize: 'var(--body)',
  color: 'var(--txt-0)',
};

const sizeStyles: Record<TableSize, CSSProperties> = {
  sm: { fontSize: 'var(--texto-sm)' },
  md: { fontSize: 'var(--body)' },
  lg: { fontSize: 'var(--texto-lg)' },
};

const cellPadding: Record<TableSize, CSSProperties> = {
  sm: { padding: 'var(--space-1) var(--space-2)' },
  md: { padding: 'var(--space-2) var(--space-3)' },
  lg: { padding: 'var(--space-3) var(--space-4)' },
};

const thStyles: CSSProperties = {
  fontFamily: 'var(--font-ui)',
  fontWeight: 600,
  fontSize: 'var(--etiqueta)',
  letterSpacing: 'var(--etiqueta-interletraje)',
  textTransform: 'uppercase',
  color: 'var(--txt-1)',
  background: 'var(--bg-2)',
  borderBottom: '2px solid var(--bg-3)',
  textAlign: 'left',
  whiteSpace: 'nowrap',
  userSelect: 'none',
};

const tdStyles: CSSProperties = {
  borderBottom: '1px solid var(--bg-3)',
  transition: 'background var(--fast)',
};

const alignStyles: Record<'left' | 'center' | 'right', CSSProperties> = {
  left: { textAlign: 'left' },
  center: { textAlign: 'center' },
  right: { textAlign: 'right' },
};

const sortableStyles: CSSProperties = {
  cursor: 'pointer',
  position: 'relative',
  paddingRight: 'var(--space-8)',
};

const sortIconStyles: CSSProperties = {
  position: 'absolute',
  right: 'var(--space-2)',
  top: '50%',
  transform: 'translateY(-50%)',
  width: '14px',
  height: '14px',
  color: 'var(--txt-2)',
  transition: 'color var(--fast), transform var(--fast)',
};

const containerStyles: CSSProperties = {
  overflowX: 'auto',
  overflowY: 'auto',
  borderRadius: 'var(--r-lg)',
  border: '1px solid var(--bg-3)',
  background: 'var(--bg-1)',
};

const wrapperStyles = (maxHeight?: string): CSSProperties => ({
  overflow: 'auto',
  ...(maxHeight ? { maxHeight } : {}),
});

function Table<T>({
  columns,
  data,
  keyExtractor,
  size = 'md',
  variant = 'default',
  striped = variant === 'striped',
  hoverable = true,
  sortable = false,
  onSort,
  sortKey,
  sortDirection,
  emptyMessage = 'No hay datos para mostrar',
  loading = false,
  loadingRows = 5,
  caption,
  rowClassName,
  onRowClick,
  stickyHeader = false,
  maxHeight,
  className = '',
  ...props
}: TableProps<T>) {
  const isSortable = sortable && onSort;

  const sortedData = useMemo(() => {
    if (!sortKey || !sortDirection) return data;
    return [...data].sort((a, b) => {
      const col = columns.find(c => c.key === sortKey);
      if (!col) return 0;
      const aVal = typeof col.accessor === 'function' ? col.accessor(a) : a[col.accessor as keyof T];
      const bVal = typeof col.accessor === 'function' ? col.accessor(b) : b[col.accessor as keyof T];
      const aStr = String(aVal ?? '').toLowerCase();
      const bStr = String(bVal ?? '').toLowerCase();
      const dir = sortDirection === 'asc' ? 1 : -1;
      return aStr.localeCompare(bStr, undefined, { numeric: true }) * dir;
    });
  }, [data, sortKey, sortDirection, columns]);

  const handleHeaderClick = (key: string) => {
    if (!isSortable) return;
    if (sortKey === key) {
      onSort(key, sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      onSort(key, 'asc');
    }
  };

  const renderLoadingRows = () => (
    <tbody>
      {Array.from({ length: loadingRows }).map((_, i) => (
        <tr key={i} style={{ opacity: 0.5 } as CSSProperties}>
          {columns.map(col => (
            <td key={col.key} style={{ ...tdStyles, ...cellPadding[size], height: '40px' } as CSSProperties}>
              <div style={{ height: '12px', width: '60%', background: 'var(--bg-3)', borderRadius: 'var(--r-sm)', animation: 'pulse 1.5s ease-in-out infinite' } as CSSProperties} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );

  if (loading) {
    return (
      <div style={{ ...containerStyles, ...wrapperStyles(maxHeight) }}>
        <table style={baseStyles} {...props}>
          {caption && <caption style={{ padding: 'var(--space-3)', fontWeight: 600, color: 'var(--txt-1)' }}>{caption}</caption>}
          <thead>
            <tr style={{ ...thStyles, ...cellPadding[size] }}>
              {columns.map(col => (
                <th key={col.key} style={{ width: col.width, minWidth: col.minWidth, maxWidth: col.maxWidth }}>{col.header}</th>
              ))}
            </tr>
          </thead>
          {renderLoadingRows()}
        </table>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 0.4; }
            50% { opacity: 0.8; }
          }
        `}</style>
      </div>
    );
  }

  if (sortedData.length === 0) {
    return (
      <div style={{ ...containerStyles, ...wrapperStyles(maxHeight) }}>
        <table style={baseStyles} {...props}>
          {caption && <caption style={{ padding: 'var(--space-3)', fontWeight: 600, color: 'var(--txt-1)' }}>{caption}</caption>}
          <thead>
            <tr style={{ ...thStyles, ...cellPadding[size] }}>
              {columns.map(col => (
                <th key={col.key} style={{ width: col.width, minWidth: col.minWidth, maxWidth: col.maxWidth }}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={columns.length} style={{ ...tdStyles, ...cellPadding[size], textAlign: 'center', padding: 'var(--space-8)', color: 'var(--txt-1)' }}>
                {emptyMessage}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div style={{ ...containerStyles, ...wrapperStyles(maxHeight) } as CSSProperties} className={className}>
      <table {...props} style={{ ...baseStyles, ...sizeStyles[size] } as CSSProperties}>
        {caption && <caption style={{ padding: 'var(--space-3)', fontWeight: 600, color: 'var(--txt-1)', captionSide: 'top' }}>{caption}</caption>}
        <thead style={{ position: stickyHeader ? 'sticky' : 'static', top: 0, zIndex: 1 }}>
          <tr style={{ ...thStyles, ...cellPadding[size] } as CSSProperties}>
            {columns.map(col => (
              <th
                key={col.key}
                style={{
                  width: col.width,
                  minWidth: col.minWidth,
                  maxWidth: col.maxWidth,
                  ...(isSortable && col.sortable ? sortableStyles : {}),
                } as CSSProperties}
                className={col.headerClassName}
                onClick={() => col.sortable && handleHeaderClick(col.key)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' } as CSSProperties}>
                  <span>{col.header}</span>
                  {isSortable && col.sortable && sortKey === col.key && (
                    <svg
                      style={sortIconStyles}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      {sortDirection === 'asc' ? (
                        <polyline points="18 15 12 9 6 15" />
                      ) : (
                        <polyline points="6 9 12 15 18 9" />
                      )}
                    </svg>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedData.map((row, rowIndex) => {
            const rowKey = keyExtractor(row, rowIndex);
            const isClickable = !!onRowClick;
            const rowStyle: CSSProperties = {
              ...tdStyles,
              ...cellPadding[size],
              ...(striped && rowIndex % 2 === 1 ? { background: 'var(--bg-2)' } : {}),
            };

            return (
              <tr
                key={rowKey}
                style={rowStyle}
                className={rowClassName?.(row, rowIndex)}
                onClick={() => isClickable && onRowClick(row, rowIndex)}
                onMouseEnter={(e) => hoverable && isClickable && (e.currentTarget.style.background = 'var(--bg-2)')}
                onMouseLeave={(e) => hoverable && isClickable && (e.currentTarget.style.background = striped && rowIndex % 2 === 1 ? 'var(--bg-2)' : 'transparent')}
                tabIndex={isClickable ? 0 : undefined}
                onKeyDown={(e) => isClickable && (e.key === 'Enter' || e.key === ' ') && onRowClick(row, rowIndex)}
                role={isClickable ? 'button' : undefined}
                aria-pressed={false}
              >
                {columns.map(col => {
                  const value = typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor as keyof T];
                  const cellContent = col.render ? col.render(value, row, rowIndex) : value;
                  return (
                    <td
                      key={col.key}
                      style={{
                        ...alignStyles[col.align || 'left'],
                      } as CSSProperties}
                      className={col.cellClassName}
                    >
                      {cellContent as ReactNode}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

Table.displayName = 'Table';

export { Table };