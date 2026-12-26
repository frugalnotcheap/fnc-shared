/**
 * `fnc_theme_v1` — Calm, restrained design tokens, ECharts theme builder,
 * and SSR-safe theme manager shared across FNC applications.
 *
 * Pure ES2022 module with zero external runtime dependencies.
 */

export const THEME_STORAGE_KEY = 'fnc_theme_v1';
export const FNC_ECHARTS_LIGHT_THEME_NAME = 'fnc-light';
export const FNC_ECHARTS_DARK_THEME_NAME = 'fnc-dark';

const THEME_CHANGE_EVENT = 'fnc:themechange';
const THEME_INSTANCE_ID = Math.random().toString(36).slice(2);

export const FNC_FONTS = Object.freeze({
  display: '"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  sans: '"DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
});

export const FNC_RADII = Object.freeze({
  xs: '4px',
  sm: '6px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  card: '12px',
  tooltip: '10px',
  control: '8px',
  pill: '9999px',
});

export const FNC_PALETTE = Object.freeze({
  light: Object.freeze({
    mode: 'light',
    canvas: Object.freeze({
      from: '#F6F3EC',
      to: '#EDE8DE',
      gradient: 'linear-gradient(180deg, #F6F3EC 0%, #EDE8DE 100%)',
      solid: '#F6F3EC',
    }),
    surface: Object.freeze({
      card: '#FFFFFF',
      elevated: '#FFFFFF',
      subtle: '#FAF9F6',
      recessed: '#F4F0E8',
      overlay: 'rgba(255, 255, 255, 0.96)',
      backdrop: 'rgba(15, 23, 42, 0.45)',
    }),
    border: Object.freeze({
      hairline: '#E2DCD0',
      subtle: '#EBE6DC',
      strong: '#CBC3B4',
      accent: '#059669',
    }),
    ink: Object.freeze({
      primary: '#0F172A',
      secondary: '#475569',
      muted: '#64748B',
      inverse: '#FFFFFF',
    }),
    chart: Object.freeze({
      background: 'transparent',
      grid: 'rgba(15, 23, 42, 0.08)',
      gridStrong: 'rgba(15, 23, 42, 0.14)',
      axisLine: 'rgba(15, 23, 42, 0.16)',
      tick: '#64748B',
      legendText: '#475569',
      legendInactive: '#94A3B8',
      tooltipBg: '#FFFFFF',
      tooltipBorder: '#DDD6C8',
      tooltipText: '#0F172A',
      tooltipMuted: '#64748B',
      tooltipShadow: '0 10px 28px rgba(15, 23, 42, 0.10)',
      crosshair: 'rgba(15, 23, 42, 0.24)',
      markerStroke: '#FFFFFF',
      areaOpacity: 0.14,
    }),
    semantic: Object.freeze({
      emerald: '#059669',
      teal: '#0D9488',
      amber: '#D97706',
      rose: '#E11D48',
      sky: '#0284C7',
      indigo: '#4F46E5',
      slate: '#475569',
    }),
    semanticSoft: Object.freeze({
      emerald: 'rgba(5, 150, 105, 0.10)',
      teal: 'rgba(13, 148, 136, 0.10)',
      amber: 'rgba(217, 119, 6, 0.11)',
      rose: 'rgba(225, 29, 72, 0.10)',
      sky: 'rgba(2, 132, 199, 0.10)',
      indigo: 'rgba(79, 70, 229, 0.10)',
      slate: 'rgba(71, 85, 105, 0.10)',
    }),
    /** 6-slot calm categorical palette ordered for contrast & colorblind clarity. */
    categorical: Object.freeze([
      '#059669', // emerald
      '#0284C7', // sky
      '#4F46E5', // indigo
      '#D97706', // amber
      '#0D9488', // teal
      '#64748B', // slate
    ]),
    focusRing: '#059669',
  }),
  dark: Object.freeze({
    mode: 'dark',
    canvas: Object.freeze({
      from: '#070B14',
      to: '#0F172A',
      gradient: 'linear-gradient(180deg, #070B14 0%, #0F172A 100%)',
      solid: '#070B14',
    }),
    surface: Object.freeze({
      card: '#0F172A',
      elevated: '#131C31',
      subtle: '#111A2E',
      recessed: '#0B1220',
      overlay: 'rgba(15, 23, 42, 0.96)',
      backdrop: 'rgba(2, 6, 23, 0.72)',
    }),
    border: Object.freeze({
      hairline: '#1E293B',
      subtle: '#172133',
      strong: '#334155',
      accent: '#10B981',
    }),
    ink: Object.freeze({
      primary: '#F1F5F9',
      secondary: '#CBD5E1',
      muted: '#94A3B8',
      inverse: '#0F172A',
    }),
    chart: Object.freeze({
      background: 'transparent',
      grid: 'rgba(148, 163, 184, 0.12)',
      gridStrong: 'rgba(148, 163, 184, 0.22)',
      axisLine: 'rgba(148, 163, 184, 0.24)',
      tick: '#94A3B8',
      legendText: '#CBD5E1',
      legendInactive: '#475569',
      tooltipBg: '#131C31',
      tooltipBorder: '#263449',
      tooltipText: '#F1F5F9',
      tooltipMuted: '#94A3B8',
      tooltipShadow: '0 12px 32px rgba(2, 6, 23, 0.55)',
      crosshair: 'rgba(203, 213, 225, 0.30)',
      markerStroke: '#0F172A',
      areaOpacity: 0.20,
    }),
    semantic: Object.freeze({
      emerald: '#34D399',
      teal: '#2DD4BF',
      amber: '#FBBF24',
      rose: '#FB7185',
      sky: '#38BDF8',
      indigo: '#818CF8',
      slate: '#94A3B8',
    }),
    semanticSoft: Object.freeze({
      emerald: 'rgba(52, 211, 153, 0.14)',
      teal: 'rgba(45, 212, 191, 0.14)',
      amber: 'rgba(251, 191, 36, 0.14)',
      rose: 'rgba(251, 113, 133, 0.14)',
      sky: 'rgba(56, 189, 248, 0.14)',
      indigo: 'rgba(129, 140, 248, 0.14)',
      slate: 'rgba(148, 163, 184, 0.14)',
    }),
    /** 6-slot calm categorical palette tuned for dark canvas legibility. */
    categorical: Object.freeze([
      '#34D399', // emerald
      '#38BDF8', // sky
      '#818CF8', // indigo
      '#FBBF24', // amber
      '#2DD4BF', // teal
      '#94A3B8', // slate
    ]),
    focusRing: '#059669',
  }),
});

export const FNC_THEME_TOKENS = Object.freeze({
  storageKey: THEME_STORAGE_KEY,
  fonts: FNC_FONTS,
  radii: FNC_RADII,
  light: FNC_PALETTE.light,
  dark: FNC_PALETTE.dark,
});

/**
 * Returns the palette token object for the requested mode.
 *
 * @param {boolean} isDark
 */
export function getThemeTokens(isDark) {
  return isDark ? FNC_PALETTE.dark : FNC_PALETTE.light;
}

/**
 * Builds an ECharts theme configuration object matching `fnc_theme_v1`.
 *
 * @param {boolean} isDark
 * @returns {Record<string, unknown>}
 */
export function getEChartsTheme(isDark) {
  const t = getThemeTokens(Boolean(isDark));
  const axisCommon = {
    axisLine: {
      show: true,
      lineStyle: { color: t.chart.axisLine, width: 1 },
    },
    axisTick: {
      show: false,
      lineStyle: { color: t.chart.axisLine },
    },
    axisLabel: {
      show: true,
      color: t.chart.tick,
      fontFamily: FNC_FONTS.sans,
      fontSize: 11,
    },
    splitLine: {
      show: true,
      lineStyle: { color: t.chart.grid, width: 1, type: 'solid' },
    },
    splitArea: { show: false },
    nameTextStyle: {
      color: t.ink.muted,
      fontFamily: FNC_FONTS.sans,
      fontSize: 11,
      fontWeight: 500,
    },
  };

  return {
    color: [...t.categorical],
    backgroundColor: t.chart.background,
    textStyle: {
      color: t.ink.secondary,
      fontFamily: FNC_FONTS.sans,
      fontSize: 12,
    },
    title: {
      textStyle: {
        color: t.ink.primary,
        fontFamily: FNC_FONTS.display,
        fontSize: 15,
        fontWeight: 600,
      },
      subtextStyle: {
        color: t.ink.muted,
        fontFamily: FNC_FONTS.sans,
        fontSize: 12,
      },
    },
    legend: {
      textStyle: {
        color: t.chart.legendText,
        fontFamily: FNC_FONTS.sans,
        fontSize: 12,
      },
      inactiveColor: t.chart.legendInactive,
      pageTextStyle: { color: t.ink.muted },
      pageIconColor: t.ink.secondary,
      pageIconInactiveColor: t.chart.legendInactive,
    },
    tooltip: {
      backgroundColor: t.chart.tooltipBg,
      borderColor: t.chart.tooltipBorder,
      borderWidth: 1,
      textStyle: {
        color: t.chart.tooltipText,
        fontFamily: FNC_FONTS.sans,
        fontSize: 12,
      },
      axisPointer: {
        lineStyle: {
          color: t.chart.crosshair,
          width: 1,
          type: 'dashed',
        },
        crossStyle: {
          color: t.chart.crosshair,
          width: 1,
          type: 'dashed',
        },
        shadowStyle: {
          color: isDark ? 'rgba(148, 163, 184, 0.06)' : 'rgba(15, 23, 42, 0.04)',
        },
      },
      extraCssText:
        `border-radius: ${FNC_RADII.tooltip}; ` +
        `box-shadow: ${t.chart.tooltipShadow}; ` +
        'font-variant-numeric: tabular-nums;',
    },
    categoryAxis: {
      ...axisCommon,
      splitLine: { show: false },
    },
    valueAxis: {
      ...axisCommon,
      axisLine: { show: false },
    },
    timeAxis: {
      ...axisCommon,
      splitLine: { show: false },
    },
    logAxis: {
      ...axisCommon,
      axisLine: { show: false },
    },
    line: {
      itemStyle: {
        borderColor: t.chart.markerStroke,
        borderWidth: 1.5,
      },
      lineStyle: {
        width: 2,
      },
      symbolSize: 6,
      symbol: 'circle',
      smooth: false,
    },
    bar: {
      itemStyle: {
        borderRadius: [4, 4, 0, 0],
      },
    },
    pie: {
      itemStyle: {
        borderColor: t.chart.markerStroke,
        borderWidth: 1.5,
      },
      label: {
        color: t.ink.secondary,
        fontFamily: FNC_FONTS.sans,
      },
    },
    scatter: {
      itemStyle: {
        borderColor: t.chart.markerStroke,
        borderWidth: 1,
      },
    },
  };
}

/** @type {WeakSet<object>} */
const registeredApis = new WeakSet();

/**
 * Registers both `fnc-light` and `fnc-dark` ECharts themes against an ECharts
 * namespace/core object (`{ registerTheme }`). Safe to call repeatedly.
 *
 * @param {{ registerTheme?: (name: string, theme: Record<string, unknown>) => void } | null | undefined} echartsApi
 * @param {{ force?: boolean }} [options]
 * @returns {boolean} True if themes were registered on this call.
 */
export function registerFncEChartsThemes(echartsApi, { force = false } = {}) {
  if (!echartsApi || typeof echartsApi.registerTheme !== 'function') {
    return false;
  }
  if (!force && registeredApis.has(echartsApi)) {
    return false;
  }
  echartsApi.registerTheme(FNC_ECHARTS_LIGHT_THEME_NAME, getEChartsTheme(false));
  echartsApi.registerTheme(FNC_ECHARTS_DARK_THEME_NAME, getEChartsTheme(true));
  registeredApis.add(echartsApi);
  return true;
}

/**
 * Returns the registered ECharts theme name for the given dark-mode flag.
 *
 * @param {boolean} isDark
 * @returns {'fnc-dark' | 'fnc-light'}
 */
export function getEChartsThemeName(isDark) {
  return isDark ? FNC_ECHARTS_DARK_THEME_NAME : FNC_ECHARTS_LIGHT_THEME_NAME;
}

/* -------------------------------------------------------------------------- */
/* SSR-Safe Theme Manager (`fnc_theme_v1`)                                    */
/* -------------------------------------------------------------------------- */

/** @type {Set<(isDark: boolean) => void>} */
const listeners = new Set();

function safeReadStoredTheme() {
  try {
    if (typeof globalThis.localStorage === 'undefined') {
      return null;
    }
    const raw = globalThis.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark' || raw === 'light') {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

function safeWriteStoredTheme(mode) {
  try {
    if (typeof globalThis.localStorage === 'undefined') {
      return;
    }
    globalThis.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function safeSystemPrefersDark() {
  try {
    if (typeof globalThis.window === 'undefined') {
      return false;
    }
    if (typeof globalThis.window.matchMedia !== 'function') {
      return false;
    }
    return Boolean(
      globalThis.window.matchMedia('(prefers-color-scheme: dark)').matches
    );
  } catch {
    return false;
  }
}

function applyThemeToDom(isDark) {
  try {
    if (typeof globalThis.document === 'undefined') {
      return;
    }
    const root = globalThis.document.documentElement;
    if (!root) {
      return;
    }
    if (root.classList) {
      root.classList.toggle('dark', isDark);
    }
    if (typeof root.setAttribute === 'function') {
      root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    }
    if (root.style) {
      root.style.colorScheme = isDark ? 'dark' : 'light';
    }
  } catch {
    // Ignore DOM access errors in restricted environments.
  }
}

function notifyListeners(isDark) {
  for (const listener of listeners) {
    try {
      listener(isDark);
    } catch {
      // Never let one subscriber break others.
    }
  }
}

/**
 * Resolves the initial dark-mode preference from `localStorage['fnc_theme_v1']`,
 * falling back to `prefers-color-scheme: dark`, then `false` in SSR.
 *
 * @returns {boolean}
 */
export function resolveInitialDarkMode() {
  const stored = safeReadStoredTheme();
  if (stored === 'dark') return true;
  if (stored === 'light') return false;
  return safeSystemPrefersDark();
}

/**
 * Checks whether dark mode is currently active on `document.documentElement`,
 * falling back to `resolveInitialDarkMode()` when `document` is unavailable.
 *
 * @returns {boolean}
 */
export function isDarkMode() {
  try {
    if (typeof globalThis.document !== 'undefined') {
      const root = globalThis.document.documentElement;
      if (root) {
        if (root.classList && root.classList.contains('dark')) {
          return true;
        }
        if (
          typeof root.getAttribute === 'function' &&
          root.getAttribute('data-theme') === 'dark'
        ) {
          return true;
        }
        // If DOM explicitly carries a theme marker, trust it.
        if (
          (typeof root.getAttribute === 'function' &&
            root.getAttribute('data-theme') === 'light') ||
          (root.classList && root.classList.length > 0 && safeReadStoredTheme() === 'light')
        ) {
          return false;
        }
      }
    }
  } catch {
    // Fall through to stored/system resolution.
  }
  return resolveInitialDarkMode();
}

/**
 * Persists and applies the active theme (`'light' | 'dark' | boolean`),
 * notifies all registered `onThemeChange` listeners, and dispatches a
 * `fnc:themechange` CustomEvent on `window` when available.
 *
 * @param {'light' | 'dark' | boolean} mode
 * @returns {boolean} The applied dark-mode boolean.
 */
export function setTheme(mode) {
  const dark = mode === true || mode === 'dark';
  const modeString = dark ? 'dark' : 'light';

  safeWriteStoredTheme(modeString);
  applyThemeToDom(dark);
  notifyListeners(dark);

  try {
    if (
      typeof globalThis.window !== 'undefined' &&
      typeof globalThis.window.dispatchEvent === 'function' &&
      typeof globalThis.CustomEvent === 'function'
    ) {
      globalThis.window.dispatchEvent(
        new globalThis.CustomEvent(THEME_CHANGE_EVENT, {
          detail: { isDark: dark, mode: modeString, source: THEME_INSTANCE_ID },
        })
      );
    }
  } catch {
    // Ignore event dispatch errors in minimal environments.
  }

  return dark;
}

/**
 * Toggles between light and dark themes and returns the new `isDark` boolean.
 *
 * @returns {boolean}
 */
export function toggleTheme() {
  return setTheme(!isDarkMode());
}

/**
 * Subscribes to theme changes (in-process `setTheme`/`toggleTheme` calls and
 * cross-tab `storage` events on `fnc_theme_v1`). SSR-safe.
 *
 * @param {(isDark: boolean) => void} listener
 * @returns {() => void} Unsubscribe callback.
 */
export function onThemeChange(listener) {
  if (typeof listener !== 'function') {
    return () => {};
  }

  listeners.add(listener);

  let handleStorage = null;
  let handleCustom = null;
  const win = typeof globalThis.window !== 'undefined' ? globalThis.window : null;

  if (win && typeof win.addEventListener === 'function') {
    handleStorage = (event) => {
      if (event && event.key === THEME_STORAGE_KEY) {
        const nextDark =
          event.newValue === 'dark'
            ? true
            : event.newValue === 'light'
              ? false
              : safeSystemPrefersDark();
        applyThemeToDom(nextDark);
        try {
          listener(nextDark);
        } catch {
          // Isolate subscriber errors.
        }
      }
    };
    win.addEventListener('storage', handleStorage);

    handleCustom = (event) => {
      if (
        event &&
        event.detail &&
        typeof event.detail.isDark === 'boolean' &&
        event.detail.source !== THEME_INSTANCE_ID
      ) {
        try {
          listener(event.detail.isDark);
        } catch {
          // Isolate subscriber errors.
        }
      }
    };
    win.addEventListener(THEME_CHANGE_EVENT, handleCustom);
  }

  return () => {
    listeners.delete(listener);
    if (win && typeof win.removeEventListener === 'function') {
      if (handleStorage) {
        win.removeEventListener('storage', handleStorage);
      }
      if (handleCustom) {
        win.removeEventListener(THEME_CHANGE_EVENT, handleCustom);
      }
    }
  };
}
