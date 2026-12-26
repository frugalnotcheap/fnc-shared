import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  FNC_ECHARTS_DARK_THEME_NAME,
  FNC_ECHARTS_LIGHT_THEME_NAME,
  FNC_FONTS,
  FNC_PALETTE,
  FNC_THEME_TOKENS,
  THEME_STORAGE_KEY,
  getEChartsTheme,
  getEChartsThemeName,
  getThemeTokens,
  isDarkMode,
  onThemeChange,
  registerFncEChartsThemes,
  resolveInitialDarkMode,
  setTheme,
  toggleTheme,
} from '../src/theme.js';

describe('theme — tokens & ECharts theme builders', () => {
  it('exposes finalized fnc_theme_v1 tokens and 6-slot categorical palettes', () => {
    assert.equal(THEME_STORAGE_KEY, 'fnc_theme_v1');
    assert.equal(FNC_THEME_TOKENS.storageKey, 'fnc_theme_v1');
    assert.equal(FNC_PALETTE.light.canvas.from, '#F6F3EC');
    assert.equal(FNC_PALETTE.light.canvas.to, '#EDE8DE');
    assert.equal(FNC_PALETTE.light.surface.card, '#FFFFFF');
    assert.equal(FNC_PALETTE.light.surface.subtle, '#FAF9F6');
    assert.equal(FNC_PALETTE.light.surface.recessed, '#F4F0E8');
    assert.equal(FNC_PALETTE.dark.canvas.from, '#070B14');
    assert.equal(FNC_PALETTE.dark.canvas.to, '#0F172A');
    assert.equal(FNC_PALETTE.dark.surface.card, '#0F172A');
    assert.equal(FNC_PALETTE.light.categorical.length, 6);
    assert.equal(FNC_PALETTE.dark.categorical.length, 6);
    assert.notEqual(
      FNC_PALETTE.light.chart.markerStroke,
      FNC_PALETTE.dark.chart.markerStroke
    );
    assert.match(FNC_FONTS.display, /Plus Jakarta Sans/);
    assert.match(FNC_FONTS.sans, /DM Sans/);
    assert.match(FNC_FONTS.mono, /JetBrains Mono/);
    assert.equal(getThemeTokens(false), FNC_PALETTE.light);
    assert.equal(getThemeTokens(true), FNC_PALETTE.dark);
  });

  it('builds distinct light/dark ECharts themes and registers idempotently', () => {
    const light = getEChartsTheme(false);
    const dark = getEChartsTheme(true);
    assert.equal(light.tooltip.backgroundColor, '#FFFFFF');
    assert.equal(dark.tooltip.backgroundColor, '#131C31');
    assert.equal(light.line.itemStyle.borderColor, '#FFFFFF');
    assert.equal(dark.line.itemStyle.borderColor, '#0F172A');
    assert.equal(getEChartsThemeName(false), FNC_ECHARTS_LIGHT_THEME_NAME);
    assert.equal(getEChartsThemeName(true), FNC_ECHARTS_DARK_THEME_NAME);

    const calls = [];
    const fakeEcharts = {
      registerTheme(name, theme) {
        calls.push({ name, theme });
      },
    };
    assert.equal(registerFncEChartsThemes(fakeEcharts), true);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].name, FNC_ECHARTS_LIGHT_THEME_NAME);
    assert.equal(calls[1].name, FNC_ECHARTS_DARK_THEME_NAME);
    // Second call is idempotent unless force: true
    assert.equal(registerFncEChartsThemes(fakeEcharts), false);
    assert.equal(calls.length, 2);
    assert.equal(registerFncEChartsThemes(fakeEcharts, { force: true }), true);
    assert.equal(calls.length, 4);
    assert.equal(registerFncEChartsThemes(null), false);
  });
});

describe('theme — SSR safety & mocked browser lifecycle', () => {
  const saved = {};

  beforeEach(() => {
    saved.window = globalThis.window;
    saved.document = globalThis.document;
    saved.localStorage = globalThis.localStorage;
  });

  afterEach(() => {
    if (saved.window === undefined) delete globalThis.window;
    else globalThis.window = saved.window;
    if (saved.document === undefined) delete globalThis.document;
    else globalThis.document = saved.document;
    if (saved.localStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = saved.localStorage;
  });

  it('operates safely when window, document, and localStorage are undefined', () => {
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.localStorage;

    assert.equal(resolveInitialDarkMode(), false);
    assert.equal(isDarkMode(), false);
    assert.equal(setTheme('dark'), true);
    assert.equal(toggleTheme(), true); // SSR has no DOM/storage, falls back cleanly
    const unsubscribe = onThemeChange(() => {});
    assert.equal(typeof unsubscribe, 'function');
    unsubscribe();
  });

  it('persists fnc_theme_v1, updates DOM, and notifies subscribers', () => {
    const store = new Map();
    const classes = new Set();
    const attrs = new Map();
    const winListeners = new Map();

    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
    };
    globalThis.document = {
      documentElement: {
        classList: {
          toggle(name, force) {
            if (force) classes.add(name);
            else classes.delete(name);
          },
          contains: (name) => classes.has(name),
          get length() {
            return classes.size;
          },
        },
        setAttribute: (k, v) => attrs.set(k, v),
        getAttribute: (k) => attrs.get(k) ?? null,
        style: { colorScheme: '' },
      },
    };
    globalThis.window = {
      matchMedia: () => ({ matches: false }),
      addEventListener: (type, fn) => {
        if (!winListeners.has(type)) winListeners.set(type, new Set());
        winListeners.get(type).add(fn);
      },
      removeEventListener: (type, fn) => {
        winListeners.get(type)?.delete(fn);
      },
      dispatchEvent: () => true,
    };

    const events = [];
    const unsubscribe = onThemeChange((dark) => events.push(dark));

    assert.equal(resolveInitialDarkMode(), false);
    assert.equal(setTheme('dark'), true);
    assert.equal(store.get(THEME_STORAGE_KEY), 'dark');
    assert.equal(classes.has('dark'), true);
    assert.equal(attrs.get('data-theme'), 'dark');
    assert.equal(isDarkMode(), true);
    assert.deepEqual(events, [true]);

    assert.equal(toggleTheme(), false);
    assert.equal(store.get(THEME_STORAGE_KEY), 'light');
    assert.equal(classes.has('dark'), false);
    assert.equal(attrs.get('data-theme'), 'light');
    assert.equal(isDarkMode(), false);
    assert.deepEqual(events, [true, false]);

    // Cross-tab storage sync
    for (const fn of winListeners.get('storage') ?? []) {
      fn({ key: THEME_STORAGE_KEY, newValue: 'dark' });
    }
    assert.equal(isDarkMode(), true);
    assert.deepEqual(events, [true, false, true]);

    unsubscribe();
    setTheme('light');
    assert.deepEqual(events, [true, false, true]);
  });
});
