export interface CurrencyMeta {
  readonly code: string;
  readonly symbol: string;
  readonly name: string;
  readonly defaultDecimals: number;
  readonly zeroDecimal: boolean;
}

export declare const SUPPORTED_CURRENCIES: Readonly<Record<string, CurrencyMeta>>;

export interface FormatCurrencyOptions {
  decimals?: number;
  currency?: string;
  showPlus?: boolean;
  fallback?: string;
}

export interface FormatCompactCurrencyOptions {
  decimals?: number;
  trimZeros?: boolean;
  currency?: string;
  showPlus?: boolean;
  fallback?: string;
}

export interface FormatCompactCapOptions {
  decimals?: number;
  trimZeros?: boolean;
  currency?: string;
  infinityLabel?: string;
  fallback?: string;
}

export type PercentFormatMode = 'points' | 'fraction' | 'auto';

export interface FormatPercentOptions {
  decimals?: number;
  mode?: PercentFormatMode;
  showPlus?: boolean;
  trimZeros?: boolean;
  fallback?: string;
}

export interface FormatSharesOptions {
  decimals?: number;
  trimZeros?: boolean;
  showPlus?: boolean;
  fallback?: string;
}

export interface FormatCppOptions {
  decimals?: number;
  suffix?: string;
  trimZeros?: boolean;
  showPlus?: boolean;
  fallback?: string;
}

export declare function getCurrencyMeta(currency?: string): CurrencyMeta;
export declare function safeNumber(value: unknown, fallback?: number): number;
export declare function formatCurrency(
  value: number | string | null | undefined,
  options?: FormatCurrencyOptions
): string;
export declare function formatSignedCurrency(
  value: number | string | null | undefined,
  options?: Omit<FormatCurrencyOptions, 'showPlus'>
): string;
export declare function formatDollars(
  value: number | string | null | undefined,
  options?: Omit<FormatCurrencyOptions, 'decimals'>
): string;
export declare function formatCompactCurrency(
  value: number | string | null | undefined,
  options?: FormatCompactCurrencyOptions
): string;
export declare function formatCompactCap(
  value: number | string | null | undefined,
  options?: FormatCompactCapOptions
): string;
export declare function formatPercent(
  value: number | string | null | undefined,
  options?: FormatPercentOptions
): string;
export declare function formatShares(
  value: number | string | null | undefined,
  options?: FormatSharesOptions
): string;
export declare function formatCppValue(
  value: number | string | null | undefined,
  options?: FormatCppOptions
): string;
