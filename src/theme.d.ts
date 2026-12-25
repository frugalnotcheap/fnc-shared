export type FncThemeMode = 'light' | 'dark';

export interface FncSemanticColors {
  readonly emerald: string;
  readonly teal: string;
  readonly amber: string;
  readonly rose: string;
  readonly sky: string;
  readonly indigo: string;
  readonly slate: string;
}

export interface FncCanvasTokens {
  readonly from: string;
  readonly to: string;
  readonly gradient: string;
  readonly solid: string;
}

export interface FncSurfaceTokens {
  readonly card: string;
  readonly elevated: string;
  readonly subtle: string;
  readonly recessed: string;
  readonly overlay: string;
  readonly backdrop: string;
}

export interface FncBorderTokens {
  readonly hairline: string;
  readonly subtle: string;
  readonly strong: string;
  readonly accent: string;
}

export interface FncInkTokens {
  readonly primary: string;
  readonly secondary: string;
  readonly muted: string;
  readonly inverse: string;
}

export interface FncChartTokens {
  readonly background: string;
  readonly grid: string;
  readonly gridStrong: string;
  readonly axisLine: string;
  readonly tick: string;
  readonly legendText: string;
  readonly legendInactive: string;
  readonly tooltipBg: string;
  readonly tooltipBorder: string;
  readonly tooltipText: string;
  readonly tooltipMuted: string;
  readonly tooltipShadow: string;
  readonly crosshair: string;
  readonly markerStroke: string;
  readonly areaOpacity: number;
}

export interface FncPaletteTokens {
  readonly mode: FncThemeMode;
  readonly canvas: FncCanvasTokens;
  readonly surface: FncSurfaceTokens;
  readonly border: FncBorderTokens;
  readonly ink: FncInkTokens;
  readonly chart: FncChartTokens;
  readonly semantic: FncSemanticColors;
  readonly semanticSoft: FncSemanticColors;
  readonly categorical: readonly [string, string, string, string, string, string];
  readonly focusRing: string;
}

export interface FncFonts {
  readonly display: string;
  readonly sans: string;
  readonly mono: string;
}

export interface FncRadii {
  readonly xs: string;
  readonly sm: string;
  readonly md: string;
  readonly lg: string;
  readonly xl: string;
  readonly card: string;
  readonly tooltip: string;
  readonly control: string;
  readonly pill: string;
}

export interface FncThemeTokens {
  readonly storageKey: typeof THEME_STORAGE_KEY;
  readonly fonts: FncFonts;
  readonly radii: FncRadii;
  readonly light: FncPaletteTokens;
  readonly dark: FncPaletteTokens;
}

export interface EChartsThemeApi {
  registerTheme?: (name: string, theme: Record<string, unknown>) => void;
}

export declare const THEME_STORAGE_KEY: 'fnc_theme_v1';
export declare const FNC_ECHARTS_LIGHT_THEME_NAME: 'fnc-light';
export declare const FNC_ECHARTS_DARK_THEME_NAME: 'fnc-dark';

export declare const FNC_FONTS: FncFonts;
export declare const FNC_RADII: FncRadii;
export declare const FNC_PALETTE: {
  readonly light: FncPaletteTokens;
  readonly dark: FncPaletteTokens;
};
export declare const FNC_THEME_TOKENS: FncThemeTokens;

export declare function getThemeTokens(isDark: boolean): FncPaletteTokens;
export declare function getEChartsTheme(isDark: boolean): Record<string, unknown>;
export declare function registerFncEChartsThemes(
  echartsApi: EChartsThemeApi | null | undefined,
  options?: { force?: boolean }
): boolean;
export declare function getEChartsThemeName(
  isDark: boolean
): 'fnc-dark' | 'fnc-light';

export declare function resolveInitialDarkMode(): boolean;
export declare function isDarkMode(): boolean;
export declare function setTheme(mode: FncThemeMode | boolean): boolean;
export declare function toggleTheme(): boolean;
export declare function onThemeChange(
  listener: (isDark: boolean) => void
): () => void;
