/**
 * Framework-agnostic ECharts S1 primitives (`fnc_theme_v1`).
 *
 * Pure ES2022 module importing only `./theme.js` and `./formatters.js`
 * so consumers retain full tree-shaking control over `echarts/core`.
 *
 * Recommended tree-shakable ECharts setup in consuming apps:
 * ```js
 * import { use } from 'echarts/core';
 * import { LineChart, BarChart } from 'echarts/charts';
 * import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
 * import { CanvasRenderer } from 'echarts/renderers';
 * use([LineChart, BarChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer]);
 * ```
 */

import {
  FNC_FONTS,
  FNC_RADII,
  getEChartsTheme,
  getEChartsThemeName,
  getThemeTokens,
  registerFncEChartsThemes,
} from './theme.js';
import { formatCompactCurrency, formatCurrency } from './formatters.js';

export { getEChartsTheme, getEChartsThemeName, registerFncEChartsThemes };

export const ECHARTS_TREE_SHAKE_GUIDE = Object.freeze({
  core: "import * as echarts from 'echarts/core';",
  components:
    "import { GridComponent, TooltipComponent, LegendComponent, TitleComponent, DatasetComponent, AriaComponent } from 'echarts/components';",
  renderers: "import { CanvasRenderer, SVGRenderer } from 'echarts/renderers';",
  note: 'Import only the chart series modules you render from `echarts/charts` (e.g. LineChart, BarChart) and register them via `echarts.use([...])`.',
});

/**
 * Escapes untrusted strings before interpolating into ECharts HTML tooltips.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function escapeTooltipHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Computes a human-friendly "nice" tick step (`1`, `2`, `2.5`, `5`, `10` * 10^n)
 * for numeric chart axes.
 *
 * @param {number} maxVal
 * @param {number} [targetTicks=5]
 * @returns {number}
 */
export function computeNiceTickStep(maxVal, targetTicks = 5) {
  if (!Number.isFinite(maxVal) || maxVal <= 0) {
    return 1;
  }
  const safeTicks = Math.max(2, Math.floor(targetTicks));
  const roughStep = maxVal / safeTicks;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const residual = roughStep / magnitude;

  if (residual <= 1) return 1 * magnitude;
  if (residual <= 2) return 2 * magnitude;
  if (residual <= 2.5) return 2.5 * magnitude;
  if (residual <= 5) return 5 * magnitude;
  return 10 * magnitude;
}

/**
 * Computes a clean axis label interval so X-axis dates/years do not collide.
 * Returns `0` to show every label when space permits.
 *
 * @param {number} pointCount
 * @param {number} [containerWidth=640]
 * @param {number} [minLabelSpacingPx=68]
 * @returns {number} ECharts `axisLabel.interval` value (number of labels skipped between shown labels).
 */
export function computeAutoAxisInterval(
  pointCount,
  containerWidth = 640,
  minLabelSpacingPx = 68
) {
  if (!Number.isFinite(pointCount) || pointCount <= 1) {
    return 0;
  }
  const safeWidth = Number.isFinite(containerWidth) && containerWidth > 0 ? containerWidth : 640;
  const safeSpacing =
    Number.isFinite(minLabelSpacingPx) && minLabelSpacingPx > 0 ? minLabelSpacingPx : 68;
  const maxVisibleLabels = Math.max(2, Math.floor(safeWidth / safeSpacing));
  if (pointCount <= maxVisibleLabels) {
    return 0;
  }
  return Math.max(1, Math.ceil(pointCount / maxVisibleLabels) - 1);
}

/**
 * Builds a restrained grid layout with sensible defaults for desktop/mobile widths.
 *
 * @param {import('./charts.d.ts').FncGridOptions} [options]
 * @returns {Record<string, unknown>}
 */
export function buildFncGrid(options = {}) {
  const hasLegend = options.hasLegend !== false;
  const legendPosition = options.legendPosition ?? 'bottom';
  return {
    left: options.left ?? 12,
    right: options.right ?? 16,
    top: options.top ?? (hasLegend && legendPosition === 'top' ? 42 : 18),
    bottom: options.bottom ?? (hasLegend && legendPosition === 'bottom' ? 44 : 16),
    containLabel: options.containLabel !== false,
  };
}

/**
 * Builds a wrapping, calm, dark-mode-aware ECharts legend configuration.
 *
 * @param {import('./charts.d.ts').FncLegendOptions} [options]
 * @returns {Record<string, unknown>}
 */
export function buildFncLegend(options = {}) {
  const t = getThemeTokens(Boolean(options.isDark));
  const position = options.position ?? 'bottom';

  return {
    show: options.show !== false,
    type: 'plain',
    orient: 'horizontal',
    left: options.left ?? 'center',
    top: position === 'top' ? 4 : 'auto',
    bottom: position === 'bottom' ? 0 : 'auto',
    icon: options.icon ?? 'roundRect',
    itemWidth: 12,
    itemHeight: 4,
    itemGap: 14,
    padding: [4, 8],
    textStyle: {
      color: t.chart.legendText,
      fontFamily: FNC_FONTS.sans,
      fontSize: 12,
      lineHeight: 16,
    },
    inactiveColor: t.chart.legendInactive,
    selectedMode: options.selectedMode ?? true,
    ...(options.data ? { data: options.data } : {}),
  };
}

/**
 * Builds an auto-density X-axis configuration for years, dates, or categories.
 *
 * @param {import('./charts.d.ts').FncXAxisOptions} [options]
 * @returns {Record<string, unknown>}
 */
export function buildFncXAxis(options = {}) {
  const t = getThemeTokens(Boolean(options.isDark));
  const data = Array.isArray(options.data) ? options.data : [];
  const interval =
    options.interval !== undefined
      ? options.interval
      : computeAutoAxisInterval(
          data.length,
          options.containerWidth ?? 640,
          options.minLabelSpacingPx ?? 68
        );

  return {
    type: options.type ?? 'category',
    data,
    boundaryGap: options.boundaryGap ?? false,
    axisLine: {
      show: true,
      lineStyle: { color: t.chart.axisLine, width: 1 },
    },
    axisTick: {
      show: false,
    },
    splitLine: {
      show: false,
    },
    axisLabel: {
      show: true,
      color: t.chart.tick,
      fontFamily: FNC_FONTS.sans,
      fontSize: 11,
      margin: 10,
      hideOverlap: true,
      interval,
      ...(typeof options.formatter === 'function' ? { formatter: options.formatter } : {}),
    },
    ...(options.name ? { name: options.name, nameLocation: 'middle', nameGap: 26 } : {}),
  };
}

/**
 * Builds a nice-tick compact currency Y-axis configuration.
 *
 * @param {import('./charts.d.ts').FncCurrencyYAxisOptions} [options]
 * @returns {Record<string, unknown>}
 */
export function buildFncCurrencyYAxis(options = {}) {
  const t = getThemeTokens(Boolean(options.isDark));
  const currency = options.currency ?? 'USD';
  const decimals = options.decimals ?? 1;
  const trimZeros = options.trimZeros !== false;
  const targetTicks = options.targetTicks ?? 5;

  const axis = {
    type: 'value',
    splitNumber: targetTicks,
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: {
      show: true,
      lineStyle: {
        color: t.chart.grid,
        width: 1,
        type: 'solid',
      },
    },
    axisLabel: {
      show: true,
      color: t.chart.tick,
      fontFamily: FNC_FONTS.sans,
      fontSize: 11,
      margin: 10,
      formatter: (value) =>
        formatCompactCurrency(value, { currency, decimals, trimZeros }),
    },
    ...(options.name
      ? {
          name: options.name,
          nameTextStyle: {
            color: t.ink.muted,
            fontFamily: FNC_FONTS.sans,
            fontSize: 11,
          },
        }
      : {}),
  };

  if (Number.isFinite(options.minValue) || Number.isFinite(options.maxValue)) {
    const minVal = Number.isFinite(options.minValue) ? options.minValue : 0;
    const maxVal = Number.isFinite(options.maxValue) ? options.maxValue : 0;
    const span = Math.max(Math.abs(maxVal - minVal), Math.abs(maxVal), 1);
    const interval = computeNiceTickStep(span, targetTicks);
    axis.interval = interval;
    axis.min = minVal < 0 ? Math.floor(minVal / interval) * interval : 0;
    axis.max = maxVal > 0 ? Math.ceil(maxVal / interval) * interval : 0;
  }

  return axis;
}

/**
 * Formats an ECharts axis tooltip payload as calm, `tabular-nums`, HTML-escaped markup.
 *
 * @param {unknown} params
 * @param {{
 *   isDark?: boolean,
 *   titleFormatter?: (label: string, firstParam: Record<string, unknown>) => string,
 *   valueFormatter?: (value: unknown, param: Record<string, unknown>) => string,
 *   currency?: string,
 *   decimals?: number,
 * }} [options]
 * @returns {string}
 */
export function renderFncTooltipHtml(params, options = {}) {
  const list = Array.isArray(params) ? params : params ? [params] : [];
  if (list.length === 0) {
    return '';
  }

  const t = getThemeTokens(Boolean(options.isDark));
  const first = list[0] ?? {};
  const rawLabel = first.axisValueLabel ?? first.axisValue ?? first.name ?? '';
  const titleText =
    typeof options.titleFormatter === 'function'
      ? options.titleFormatter(String(rawLabel), first)
      : String(rawLabel);

  const header = titleText
    ? `<div style="font-weight:600;color:${t.chart.tooltipText};margin-bottom:6px;padding-bottom:4px;border-bottom:1px solid ${t.border.subtle};">${escapeTooltipHtml(titleText)}</div>`
    : '';

  const rows = list
    .map((item) => {
      const seriesName = escapeTooltipHtml(item.seriesName ?? '');
      const color = escapeTooltipHtml(item.color ?? t.semantic.emerald);
      const rawValue =
        item.value !== null && typeof item.value === 'object' && 'value' in item.value
          ? item.value.value
          : Array.isArray(item.value)
            ? item.value[item.value.length - 1]
            : item.value;
      const formattedValue =
        typeof options.valueFormatter === 'function'
          ? options.valueFormatter(rawValue, item)
          : formatCurrency(rawValue, {
              currency: options.currency ?? 'USD',
              decimals: options.decimals ?? 0,
            });
      return (
        `<div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin:3px 0;font-variant-numeric:tabular-nums;">` +
        `<span style="display:inline-flex;align-items:center;gap:6px;color:${t.ink.secondary};">` +
        `<span style="display:inline-block;width:8px;height:8px;border-radius:9999px;background:${color};flex-shrink:0;"></span>` +
        `<span>${seriesName}</span>` +
        `</span>` +
        `<span style="font-weight:600;color:${t.chart.tooltipText};font-family:${FNC_FONTS.mono};">${escapeTooltipHtml(formattedValue)}</span>` +
        `</div>`
      );
    })
    .join('');

  return `<div class="fnc-chart-tooltip" style="min-width:150px;font-variant-numeric:tabular-nums;">${header}${rows}</div>`;
}

/**
 * Builds a floating, crosshair, touch- and keyboard-friendly ECharts tooltip configuration.
 *
 * @param {import('./charts.d.ts').FncTooltipOptions} [options]
 * @returns {Record<string, unknown>}
 */
export function buildFncTooltip(options = {}) {
  const isDark = Boolean(options.isDark);
  const t = getThemeTokens(isDark);

  return {
    trigger: options.trigger ?? 'axis',
    confine: true,
    renderMode: 'html',
    alwaysShowContent: false,
    triggerOn: options.triggerOn ?? 'mousemove|click',
    transitionDuration: 0.12,
    padding: [10, 12],
    backgroundColor: t.chart.tooltipBg,
    borderColor: t.chart.tooltipBorder,
    borderWidth: 1,
    textStyle: {
      color: t.chart.tooltipText,
      fontFamily: FNC_FONTS.sans,
      fontSize: 12,
    },
    extraCssText:
      `border-radius: ${FNC_RADII.tooltip}; ` +
      `box-shadow: ${t.chart.tooltipShadow}; ` +
      `border-left: 2px solid ${t.border.accent}; ` +
      'font-variant-numeric: tabular-nums; ' +
      'max-width: min(320px, calc(100vw - 24px));',
    axisPointer: {
      type: options.pointerType ?? 'line',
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
      label: {
        backgroundColor: t.surface.elevated,
        color: t.ink.primary,
        borderColor: t.border.hairline,
        borderWidth: 1,
        fontFamily: FNC_FONTS.sans,
        fontSize: 11,
      },
    },
    formatter:
      typeof options.formatter === 'function'
        ? options.formatter
        : (params) =>
            renderFncTooltipHtml(params, {
              isDark,
              titleFormatter: options.titleFormatter,
              valueFormatter: options.valueFormatter,
              currency: options.currency,
              decimals: options.decimals,
            }),
  };
}

/**
 * Composes a calm, restrained base ECharts option ready to be extended with
 * series definitions in consuming apps.
 *
 * @param {import('./charts.d.ts').FncBaseOptionInput} [input]
 * @returns {Record<string, unknown>}
 */
export function buildFncBaseOption(input = {}) {
  const isDark = Boolean(input.isDark);
  const t = getThemeTokens(isDark);
  const reducedMotion = Boolean(input.reducedMotion);
  const hasLegend = input.showLegend !== false;
  const legendPosition = input.legendPosition ?? 'bottom';

  return {
    backgroundColor: 'transparent',
    color: [...t.categorical],
    animation: !reducedMotion,
    animationDuration: reducedMotion ? 0 : 280,
    animationDurationUpdate: reducedMotion ? 0 : 200,
    aria: { enabled: true },
    grid: buildFncGrid({
      hasLegend,
      legendPosition,
      ...(input.grid ?? {}),
    }),
    legend: buildFncLegend({
      isDark,
      show: hasLegend,
      position: legendPosition,
      ...(input.legend ?? {}),
    }),
    tooltip: buildFncTooltip({
      isDark,
      ...(input.tooltip ?? {}),
    }),
    ...(input.xAxis ? { xAxis: buildFncXAxis({ isDark, ...input.xAxis }) } : {}),
    ...(input.yAxis ? { yAxis: buildFncCurrencyYAxis({ isDark, ...input.yAxis }) } : {}),
  };
}

/**
 * Clones an ECharts option and rewrites surface/axis/legend/tooltip colors
 * to the high-contrast light-mode print palette without mutating the input.
 *
 * @param {Record<string, unknown>} option
 * @returns {Record<string, unknown>}
 */
export function buildPrintLightOption(option) {
  const light = getThemeTokens(false);
  const dark = getThemeTokens(true);

  function cloneForPrint(node) {
    if (Array.isArray(node)) {
      return node.map(cloneForPrint);
    }
    if (!node || typeof node !== 'object') {
      if (typeof node === 'string') {
        if (node === dark.chart.grid) return light.chart.gridStrong;
        if (node === dark.chart.axisLine) return light.chart.axisLine;
        if (node === dark.chart.tick) return '#334155';
        if (node === dark.chart.legendText) return '#334155';
        if (node === dark.chart.tooltipBg) return '#FFFFFF';
        if (node === dark.chart.tooltipBorder) return '#D4D4D4';
        if (node === dark.chart.tooltipText) return '#0F172A';
        if (node === dark.chart.markerStroke) return '#FFFFFF';
        if (node === dark.ink.primary) return '#0F172A';
        if (node === dark.ink.secondary) return '#334155';
        if (node === dark.ink.muted) return '#475569';
      }
      return node;
    }
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      if (k === 'backgroundColor' && (v === 'transparent' || v === dark.canvas.solid || v === dark.surface.card)) {
        out[k] = '#FFFFFF';
      } else {
        out[k] = cloneForPrint(v);
      }
    }
    return out;
  }

  const next = cloneForPrint(option ?? {});
  next.animation = false;
  if (typeof next.backgroundColor !== 'string') {
    next.backgroundColor = '#FFFFFF';
  }
  return next;
}

/**
 * Generates a print-safe light-mode PNG data URL from an active ECharts instance,
 * restoring the previous option immediately afterward.
 *
 * @param {import('./charts.d.ts').EChartsExportLike | null | undefined} instance
 * @param {Record<string, unknown>} currentOption
 * @param {{ pixelRatio?: number, type?: 'png' | 'jpeg' | 'svg' }} [options]
 * @returns {string | null}
 */
export function exportChartAsPrintDataUrl(instance, currentOption, options = {}) {
  if (!instance || typeof instance.getDataURL !== 'function' || typeof instance.setOption !== 'function') {
    return null;
  }
  const printOption = buildPrintLightOption(currentOption);
  try {
    instance.setOption(printOption, { notMerge: true, silent: true });
    return instance.getDataURL({
      type: options.type ?? 'png',
      pixelRatio: options.pixelRatio ?? 2,
      backgroundColor: '#FFFFFF',
    });
  } finally {
    instance.setOption(currentOption, { notMerge: true, silent: true });
  }
}
