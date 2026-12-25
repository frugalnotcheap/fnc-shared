export {
  getEChartsTheme,
  getEChartsThemeName,
  registerFncEChartsThemes,
} from './theme.js';

export interface FncTreeShakeGuide {
  readonly core: string;
  readonly components: string;
  readonly renderers: string;
  readonly note: string;
}

export declare const ECHARTS_TREE_SHAKE_GUIDE: FncTreeShakeGuide;

export interface FncGridOptions {
  left?: number | string;
  right?: number | string;
  top?: number | string;
  bottom?: number | string;
  containLabel?: boolean;
  hasLegend?: boolean;
  legendPosition?: 'top' | 'bottom';
}

export interface FncLegendOptions {
  isDark?: boolean;
  show?: boolean;
  position?: 'top' | 'bottom';
  left?: number | string;
  icon?: string;
  selectedMode?: boolean | 'single' | 'multiple';
  data?: Array<string | Record<string, unknown>>;
}

export interface FncXAxisOptions {
  isDark?: boolean;
  type?: 'category' | 'value' | 'time';
  data?: Array<string | number>;
  boundaryGap?: boolean | [string, string];
  containerWidth?: number;
  minLabelSpacingPx?: number;
  interval?: number | 'auto';
  formatter?: (value: string | number, index: number) => string;
  name?: string;
}

export interface FncCurrencyYAxisOptions {
  isDark?: boolean;
  currency?: string;
  decimals?: number;
  trimZeros?: boolean;
  targetTicks?: number;
  minValue?: number;
  maxValue?: number;
  name?: string;
}

export interface FncTooltipOptions {
  isDark?: boolean;
  trigger?: 'axis' | 'item' | 'none';
  triggerOn?: 'mousemove' | 'click' | 'mousemove|click' | 'none';
  pointerType?: 'line' | 'shadow' | 'cross' | 'none';
  currency?: string;
  decimals?: number;
  titleFormatter?: (label: string, firstParam: Record<string, unknown>) => string;
  valueFormatter?: (value: unknown, param: Record<string, unknown>) => string;
  formatter?: (params: unknown) => string;
}

export interface FncBaseOptionInput {
  isDark?: boolean;
  reducedMotion?: boolean;
  showLegend?: boolean;
  legendPosition?: 'top' | 'bottom';
  grid?: Omit<FncGridOptions, 'hasLegend' | 'legendPosition'>;
  legend?: Omit<FncLegendOptions, 'isDark' | 'show' | 'position'>;
  tooltip?: Omit<FncTooltipOptions, 'isDark'>;
  xAxis?: Omit<FncXAxisOptions, 'isDark'>;
  yAxis?: Omit<FncCurrencyYAxisOptions, 'isDark'>;
}

export interface EChartsExportLike {
  getDataURL?: (opts?: {
    type?: 'png' | 'jpeg' | 'svg';
    pixelRatio?: number;
    backgroundColor?: string;
  }) => string;
  setOption?: (
    option: Record<string, unknown>,
    opts?: { notMerge?: boolean; silent?: boolean }
  ) => void;
}

export declare function escapeTooltipHtml(value: unknown): string;
export declare function computeNiceTickStep(
  maxVal: number,
  targetTicks?: number
): number;
export declare function computeAutoAxisInterval(
  pointCount: number,
  containerWidth?: number,
  minLabelSpacingPx?: number
): number;
export declare function buildFncGrid(
  options?: FncGridOptions
): Record<string, unknown>;
export declare function buildFncLegend(
  options?: FncLegendOptions
): Record<string, unknown>;
export declare function buildFncXAxis(
  options?: FncXAxisOptions
): Record<string, unknown>;
export declare function buildFncCurrencyYAxis(
  options?: FncCurrencyYAxisOptions
): Record<string, unknown>;
export declare function renderFncTooltipHtml(
  params: unknown,
  options?: {
    isDark?: boolean;
    titleFormatter?: (label: string, firstParam: Record<string, unknown>) => string;
    valueFormatter?: (value: unknown, param: Record<string, unknown>) => string;
    currency?: string;
    decimals?: number;
  }
): string;
export declare function buildFncTooltip(
  options?: FncTooltipOptions
): Record<string, unknown>;
export declare function buildFncBaseOption(
  input?: FncBaseOptionInput
): Record<string, unknown>;
export declare function buildPrintLightOption(
  option: Record<string, unknown>
): Record<string, unknown>;
export declare function exportChartAsPrintDataUrl(
  instance: EChartsExportLike | null | undefined,
  currentOption: Record<string, unknown>,
  options?: { pixelRatio?: number; type?: 'png' | 'jpeg' | 'svg' }
): string | null;
