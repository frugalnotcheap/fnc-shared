import type { CSSProperties, ReactNode } from 'react';
import type { EChartsType } from 'echarts/core';

export type FncChartStatus =
  | 'ready'
  | 'empty'
  | 'loading'
  | 'pending'
  | 'stale'
  | 'error';

export interface FncEChartProps {
  option?: Record<string, unknown> | null;
  height?: number | string;
  renderer?: 'canvas' | 'svg';
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  notMerge?: boolean;
  replaceMerge?: string | string[];
  status?: FncChartStatus;
  /** Alias for `status`. */
  state?: FncChartStatus;
  /** Optional controlled dark-mode override; defaults to `fnc_theme_v1` theme manager. */
  isDark?: boolean;
  emptyContent?: ReactNode;
  loadingContent?: ReactNode;
  pendingContent?: ReactNode;
  staleContent?: ReactNode;
  errorContent?: ReactNode;
  errorMessage?: string;
  onReady?: (instance: EChartsType) => void;
  onEvents?: Record<string, (params: unknown) => void>;
}

export interface UseAnimatedNumberOptions {
  duration?: number;
  disabled?: boolean;
}

export interface InfoTooltipProps {
  content: ReactNode;
  label?: string;
  children?: ReactNode;
  className?: string;
  placement?: 'top' | 'bottom';
  maxWidth?: number | string;
}

export declare function registerFncBaseECharts(): void;
export declare function useAnimatedNumber(
  target: number,
  options?: UseAnimatedNumberOptions
): number;
export declare function FncEChart(props: FncEChartProps): ReactNode;
export declare function InfoTooltip(props: InfoTooltipProps): ReactNode;
