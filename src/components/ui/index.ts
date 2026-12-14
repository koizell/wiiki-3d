// Design System - Componentes UI base
export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from './Button';
export { Input, type InputProps, type InputSize } from './Input';
export { NumberInput, type NumberInputSize } from './NumberInput';
export { Select, type SelectProps, type SelectOption, type SelectSize } from './Select';
export { Card, CardHeader, CardContent, CardFooter, type CardProps, type CardHeaderProps, type CardContentProps, type CardFooterProps, type CardVariant, type CardPadding } from './Card';
export { Badge, RiskBadge, ModeBadge, type BadgeProps, type BadgeVariant, type BadgeSize, type RiskBadgeProps, type ModeBadgeProps } from './Badge';
export { Table, type TableProps, type Column, type TableSize, type TableVariant } from './Table';

// Componentes específicos para Taller Pro
export { CurrencySelect, formatCurrency, type CurrencyCode } from './CurrencySelect';
export { PrinterSelect, PrinterCard, createPrinterOptions, type PrinterOption, type PrinterSelectProps, type PrinterCardProps } from './PrinterSelect';
export { FilamentSelect, FilamentCard, createFilamentOptions, type FilamentOption, type FilamentSelectProps, type FilamentCardProps } from './FilamentSelect';
export { CostBreakdown, type CostBreakdownItem, type CostBreakdownProps } from './CostBreakdown';
export { ProfitCard, type ProfitData, type ProfitCardProps, type ProfitCardVariant } from './ProfitCard';
export { ComparisonCard, createStandardComparisonOptions, type ComparisonOption, type ComparisonCardProps } from './ComparisonCard';