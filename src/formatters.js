/**
 * Canonical, stateless, pure ES2022 formatters shared across FNC applications.
 *
 * Zero module-global mutable state. All functions guard non-finite inputs
 * (`NaN`, `Infinity`, `-Infinity`, `null`, `undefined`, non-numeric strings)
 * without throwing or fabricating precision.
 */

const MISSING_VALUE = '—';

export const SUPPORTED_CURRENCIES = Object.freeze({
  USD: Object.freeze({ code: 'USD', symbol: '$', name: 'US Dollar', defaultDecimals: 0, zeroDecimal: false }),
  EUR: Object.freeze({ code: 'EUR', symbol: '€', name: 'Euro', defaultDecimals: 0, zeroDecimal: false }),
  GBP: Object.freeze({ code: 'GBP', symbol: '£', name: 'British Pound', defaultDecimals: 0, zeroDecimal: false }),
  CAD: Object.freeze({ code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', defaultDecimals: 0, zeroDecimal: false }),
  AUD: Object.freeze({ code: 'AUD', symbol: 'A$', name: 'Australian Dollar', defaultDecimals: 0, zeroDecimal: false }),
  NZD: Object.freeze({ code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', defaultDecimals: 0, zeroDecimal: false }),
  CHF: Object.freeze({ code: 'CHF', symbol: 'CHF ', name: 'Swiss Franc', defaultDecimals: 0, zeroDecimal: false }),
  SGD: Object.freeze({ code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', defaultDecimals: 0, zeroDecimal: false }),
  HKD: Object.freeze({ code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar', defaultDecimals: 0, zeroDecimal: false }),
  JPY: Object.freeze({ code: 'JPY', symbol: '¥', name: 'Japanese Yen', defaultDecimals: 0, zeroDecimal: true }),
  KRW: Object.freeze({ code: 'KRW', symbol: '₩', name: 'South Korean Won', defaultDecimals: 0, zeroDecimal: true }),
  INR: Object.freeze({ code: 'INR', symbol: '₹', name: 'Indian Rupee', defaultDecimals: 0, zeroDecimal: false }),
  MXN: Object.freeze({ code: 'MXN', symbol: 'MX$', name: 'Mexican Peso', defaultDecimals: 0, zeroDecimal: false }),
  BRL: Object.freeze({ code: 'BRL', symbol: 'R$', name: 'Brazilian Real', defaultDecimals: 0, zeroDecimal: false }),
});

/**
 * Resolves metadata for a currency code (case-insensitive), falling back to USD.
 *
 * @param {string} [currency='USD']
 * @returns {import('./formatters.d.ts').CurrencyMeta}
 */
export function getCurrencyMeta(currency = 'USD') {
  if (typeof currency !== 'string') {
    return SUPPORTED_CURRENCIES.USD;
  }
  const normalized = currency.trim().toUpperCase();
  return Object.prototype.hasOwnProperty.call(SUPPORTED_CURRENCIES, normalized)
    ? SUPPORTED_CURRENCIES[normalized]
    : SUPPORTED_CURRENCIES.USD;
}

/**
 * Strictly parses a value into a finite number, returning `fallback` for
 * `null`, `undefined`, booleans, empty/whitespace strings, `NaN`, or `±Infinity`.
 *
 * @param {unknown} value
 * @param {number} [fallback=0]
 * @returns {number}
 */
export function safeNumber(value, fallback = 0) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : fallback;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return fallback;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function toFiniteOrNull(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function clampDecimals(decimals, fallback = 0) {
  if (typeof decimals !== 'number' || !Number.isFinite(decimals)) {
    return fallback;
  }
  return Math.max(0, Math.min(8, Math.trunc(decimals)));
}

function stripTrailingZeros(fixedStr) {
  if (!fixedStr.includes('.')) {
    return fixedStr;
  }
  return fixedStr.replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '');
}

function formatGroupedNumber(absValue, minDecimals, maxDecimals) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
    useGrouping: true,
  }).format(absValue);
}

/**
 * Formats a numeric value as currency using the `-symbol` sign convention (`-$1,234`).
 * Automatically enforces 0 decimals for zero-decimal currencies (`JPY`, `KRW`).
 *
 * @param {number | string | null | undefined} value
 * @param {import('./formatters.d.ts').FormatCurrencyOptions} [options]
 * @returns {string}
 */
export function formatCurrency(value, options = {}) {
  const num = toFiniteOrNull(value);
  if (num === null) {
    return options.fallback ?? MISSING_VALUE;
  }

  const meta = getCurrencyMeta(options.currency);
  const decimals = meta.zeroDecimal
    ? 0
    : clampDecimals(options.decimals, meta.defaultDecimals);

  const factor = 10 ** decimals;
  const rounded = Math.round((num + Number.EPSILON * Math.sign(num)) * factor) / factor;
  const normalized = rounded === 0 ? 0 : rounded;

  const sign = normalized < 0 ? '-' : normalized > 0 && options.showPlus ? '+' : '';
  const body = formatGroupedNumber(Math.abs(normalized), decimals, decimals);
  return `${sign}${meta.symbol}${body}`;
}

/**
 * Formats a signed currency value (`+$1,234` / `-$1,234` / `$0`).
 *
 * @param {number | string | null | undefined} value
 * @param {Omit<import('./formatters.d.ts').FormatCurrencyOptions, 'showPlus'>} [options]
 * @returns {string}
 */
export function formatSignedCurrency(value, options = {}) {
  return formatCurrency(value, { ...options, showPlus: true });
}

/**
 * Formats a currency amount up to 2 decimal places while suppressing `.00`
 * (e.g., `1200 -> "$1,200"`, `1200.5 -> "$1,200.50"`).
 * Zero-decimal currencies (`JPY`, `KRW`) always render with 0 decimals.
 *
 * @param {number | string | null | undefined} value
 * @param {Omit<import('./formatters.d.ts').FormatCurrencyOptions, 'decimals'>} [options]
 * @returns {string}
 */
export function formatDollars(value, options = {}) {
  const num = toFiniteOrNull(value);
  if (num === null) {
    return options.fallback ?? MISSING_VALUE;
  }

  const meta = getCurrencyMeta(options.currency);
  if (meta.zeroDecimal) {
    return formatCurrency(num, { ...options, decimals: 0 });
  }

  const roundedCents = Math.round((num + Number.EPSILON * Math.sign(num)) * 100) / 100;
  const isWholeDollar = Math.abs(roundedCents - Math.round(roundedCents)) < 1e-9;
  return formatCurrency(roundedCents, {
    ...options,
    decimals: isWholeDollar ? 0 : 2,
  });
}

/**
 * Formats a currency value compactly using `B`, `M`, or `k` suffixes
 * (`-$1.2M`, `$450k`, `$1B`), honoring `decimals`, `trimZeros`, `showPlus`,
 * and zero-decimal currency rules for values under `1,000`.
 *
 * @param {number | string | null | undefined} value
 * @param {import('./formatters.d.ts').FormatCompactCurrencyOptions} [options]
 * @returns {string}
 */
export function formatCompactCurrency(value, options = {}) {
  const num = toFiniteOrNull(value);
  if (num === null) {
    return options.fallback ?? MISSING_VALUE;
  }

  const meta = getCurrencyMeta(options.currency);
  const decimals = clampDecimals(options.decimals, 1);
  const trimZeros = options.trimZeros !== false;

  const abs = Math.abs(num);
  let scaled = abs;
  let suffix = '';

  const factor = 10 ** decimals;

  if (abs >= 1e9) {
    scaled = abs / 1e9;
    suffix = 'B';
  } else if (abs >= 1e6) {
    scaled = abs / 1e6;
    suffix = 'M';
  } else if (abs >= 1e3) {
    scaled = abs / 1e3;
    suffix = 'k';
  }

  // Handle rounding promotion across thresholds (e.g. 999,990 -> 1M, 999.99M -> 1B).
  let roundedScaled = Math.round((scaled + Number.EPSILON) * factor) / factor;
  if (suffix === 'k' && roundedScaled >= 1000) {
    scaled = abs / 1e6;
    suffix = 'M';
    roundedScaled = Math.round((scaled + Number.EPSILON) * factor) / factor;
  }
  if (suffix === 'M' && roundedScaled >= 1000) {
    scaled = abs / 1e9;
    suffix = 'B';
    roundedScaled = Math.round((scaled + Number.EPSILON) * factor) / factor;
  }

  if (!suffix) {
    const smallDecimals = meta.zeroDecimal ? 0 : Math.min(decimals, 2);
    const smallRounded = Math.round((abs + Number.EPSILON) * 10 ** smallDecimals) / 10 ** smallDecimals;
    if (smallRounded >= 1000) {
      return formatCompactCurrency(Math.sign(num || 1) * 1000, options);
    }
    const isZero = smallRounded === 0;
    const sign = isZero ? '' : num < 0 ? '-' : options.showPlus ? '+' : '';
    const rawSmall = smallRounded.toFixed(smallDecimals);
    const formattedSmall = trimZeros ? stripTrailingZeros(rawSmall) : rawSmall;
    return `${sign}${meta.symbol}${formattedSmall}`;
  }

  const isZero = roundedScaled === 0;
  const sign = isZero ? '' : num < 0 ? '-' : options.showPlus ? '+' : '';
  const fixed = roundedScaled.toFixed(decimals);
  const body = trimZeros ? stripTrailingZeros(fixed) : fixed;
  return `${sign}${meta.symbol}${body}${suffix}`;
}

/**
 * Formats a spending or contribution cap compactly (e.g., `$1.5k`, `$6k`, `$25k`).
 * Returns `infinityLabel` (default `'Uncapped'`) for `Infinity`.
 *
 * @param {number | string | null | undefined} value
 * @param {import('./formatters.d.ts').FormatCompactCapOptions} [options]
 * @returns {string}
 */
export function formatCompactCap(value, options = {}) {
  if (value === Infinity) {
    return options.infinityLabel ?? 'Uncapped';
  }
  const num = toFiniteOrNull(value);
  if (num === null) {
    return options.fallback ?? MISSING_VALUE;
  }
  return formatCompactCurrency(num, {
    currency: options.currency ?? 'USD',
    decimals: options.decimals ?? 1,
    trimZeros: options.trimZeros ?? true,
    showPlus: false,
    fallback: options.fallback,
  });
}

/**
 * Formats a percentage in `'points'`, `'fraction'`, or `'auto'` mode.
 * - `'points'`: input `5.25` formats as `5.3%` (at `decimals: 1`).
 * - `'fraction'`: input `0.0525` formats as `5.3%`.
 * - `'auto'` (default): treats `0 < |value| <= 1` as a fraction (`* 100`), otherwise points.
 *
 * @param {number | string | null | undefined} value
 * @param {import('./formatters.d.ts').FormatPercentOptions} [options]
 * @returns {string}
 */
export function formatPercent(value, options = {}) {
  const num = toFiniteOrNull(value);
  if (num === null) {
    return options.fallback ?? MISSING_VALUE;
  }

  const mode = options.mode ?? 'auto';
  const decimals = clampDecimals(options.decimals, 1);
  const trimZeros = Boolean(options.trimZeros);

  let points;
  if (mode === 'fraction') {
    points = num * 100;
  } else if (mode === 'points') {
    points = num;
  } else {
    points = Math.abs(num) > 0 && Math.abs(num) <= 1 ? num * 100 : num;
  }

  const factor = 10 ** decimals;
  const rounded = Math.round((points + Number.EPSILON * Math.sign(points)) * factor) / factor;
  const normalized = rounded === 0 ? 0 : rounded;
  const sign = normalized < 0 ? '-' : normalized > 0 && options.showPlus ? '+' : '';
  const fixed = Math.abs(normalized).toFixed(decimals);
  const body = trimZeros ? stripTrailingZeros(fixed) : fixed;
  return `${sign}${body}%`;
}

/**
 * Formats a share count with grouping and optional trailing-zero trimming.
 *
 * @param {number | string | null | undefined} value
 * @param {import('./formatters.d.ts').FormatSharesOptions} [options]
 * @returns {string}
 */
export function formatShares(value, options = {}) {
  const num = toFiniteOrNull(value);
  if (num === null) {
    return options.fallback ?? MISSING_VALUE;
  }

  const decimals = clampDecimals(options.decimals, 3);
  const trimZeros = options.trimZeros !== false;
  const factor = 10 ** decimals;
  const rounded = Math.round((num + Number.EPSILON * Math.sign(num)) * factor) / factor;
  const normalized = rounded === 0 ? 0 : rounded;
  const sign = normalized < 0 ? '-' : normalized > 0 && options.showPlus ? '+' : '';
  const body = formatGroupedNumber(
    Math.abs(normalized),
    trimZeros ? 0 : decimals,
    decimals
  );
  return `${sign}${body}`;
}

/**
 * Formats a credit card point valuation in cents per point (e.g., `1.85¢/pt`).
 *
 * @param {number | string | null | undefined} value
 * @param {import('./formatters.d.ts').FormatCppOptions} [options]
 * @returns {string}
 */
export function formatCppValue(value, options = {}) {
  const num = toFiniteOrNull(value);
  if (num === null) {
    return options.fallback ?? MISSING_VALUE;
  }

  const decimals = clampDecimals(options.decimals, 2);
  const suffix = options.suffix ?? '¢/pt';
  const factor = 10 ** decimals;
  const rounded = Math.round((num + Number.EPSILON * Math.sign(num)) * factor) / factor;
  const normalized = rounded === 0 ? 0 : rounded;
  const sign = normalized < 0 ? '-' : normalized > 0 && options.showPlus ? '+' : '';
  const fixed = Math.abs(normalized).toFixed(decimals);
  const body = options.trimZeros ? stripTrailingZeros(fixed) : fixed;
  return `${sign}${body}${suffix}`;
}
