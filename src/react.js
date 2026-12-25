/**
 * React S1 primitives for FNC applications (`fnc_theme_v1`).
 *
 * Plain ES2022 JS using `createElement` (no JSX / no build step).
 * Imports `echarts/core`, base components, and renderers tree-shakably.
 * Consuming apps register only the series modules they need from `echarts/charts`.
 */

import {
  createElement,
  Fragment,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { init as initECharts, registerTheme, use as useECharts } from 'echarts/core';
import {
  AriaComponent,
  DatasetComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components';
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers';
import {
  getEChartsTheme,
  getEChartsThemeName,
  isDarkMode,
  onThemeChange,
  registerFncEChartsThemes,
} from './theme.js';
import { buildPrintLightOption } from './charts.js';

let baseModulesRegistered = false;

/**
 * Idempotently registers base ECharts components, renderers, and `fnc-light`/`fnc-dark` themes.
 * Does NOT bundle S2/S3 chart series modules (keep those tree-shaken in consuming apps).
 */
export function registerFncBaseECharts() {
  if (!baseModulesRegistered) {
    useECharts([
      GridComponent,
      TooltipComponent,
      LegendComponent,
      TitleComponent,
      DatasetComponent,
      AriaComponent,
      CanvasRenderer,
      SVGRenderer,
    ]);
    baseModulesRegistered = true;
  }
  registerFncEChartsThemes({ registerTheme });
}

function prefersReducedMotion() {
  try {
    if (typeof globalThis.window === 'undefined') return false;
    if (typeof globalThis.window.matchMedia !== 'function') return false;
    return Boolean(
      globalThis.window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);

  useEffect(() => {
    if (
      typeof globalThis.window === 'undefined' ||
      typeof globalThis.window.matchMedia !== 'function'
    ) {
      return undefined;
    }
    const mq = globalThis.window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setReduced(Boolean(event.matches));
    setReduced(Boolean(mq.matches));
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    if (typeof mq.addListener === 'function') {
      mq.addListener(onChange);
      return () => mq.removeListener(onChange);
    }
    return undefined;
  }, []);

  return reduced;
}

function useResolvedDarkMode(controlledIsDark) {
  const [dark, setDark] = useState(() =>
    typeof controlledIsDark === 'boolean' ? controlledIsDark : isDarkMode()
  );

  useEffect(() => {
    if (typeof controlledIsDark === 'boolean') {
      setDark(controlledIsDark);
      return undefined;
    }
    setDark(isDarkMode());
    return onThemeChange((nextDark) => {
      setDark(nextDark);
    });
  }, [controlledIsDark]);

  return typeof controlledIsDark === 'boolean' ? controlledIsDark : dark;
}

function normalizeCssSize(value, fallback) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return `${value}px`;
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return fallback;
}

/**
 * Animates a numeric value smoothly using `requestAnimationFrame` with cubic ease-out.
 * Immediately snaps to the target value when `prefers-reduced-motion: reduce` is active
 * or when `disabled` is true. Guards non-finite inputs safely.
 *
 * @param {number} target
 * @param {import('./react.d.ts').UseAnimatedNumberOptions} [options]
 * @returns {number}
 */
export function useAnimatedNumber(target, options = {}) {
  const safeTarget = Number.isFinite(target) ? target : 0;
  const duration =
    typeof options.duration === 'number' && Number.isFinite(options.duration)
      ? Math.max(0, options.duration)
      : 380;
  const reducedMotion = useReducedMotion();
  const shouldSnap = Boolean(options.disabled) || reducedMotion || duration === 0;

  const [displayValue, setDisplayValue] = useState(safeTarget);
  const currentRef = useRef(safeTarget);

  useEffect(() => {
    if (shouldSnap || typeof globalThis.requestAnimationFrame !== 'function') {
      currentRef.current = safeTarget;
      setDisplayValue(safeTarget);
      return undefined;
    }

    const from = currentRef.current;
    const delta = safeTarget - from;
    if (delta === 0) {
      return undefined;
    }

    let frameId = 0;
    const startTime =
      typeof globalThis.performance !== 'undefined' &&
      typeof globalThis.performance.now === 'function'
        ? globalThis.performance.now()
        : Date.now();

    const step = (now) => {
      const currentNow =
        typeof now === 'number'
          ? now
          : typeof globalThis.performance !== 'undefined' &&
              typeof globalThis.performance.now === 'function'
            ? globalThis.performance.now()
            : Date.now();
      const progress = Math.min(1, Math.max(0, (currentNow - startTime) / duration));
      const eased = 1 - (1 - progress) ** 3;
      const next = from + delta * eased;
      currentRef.current = next;
      setDisplayValue(next);
      if (progress < 1) {
        frameId = globalThis.requestAnimationFrame(step);
      } else {
        currentRef.current = safeTarget;
        setDisplayValue(safeTarget);
      }
    };

    frameId = globalThis.requestAnimationFrame(step);
    return () => {
      if (typeof globalThis.cancelAnimationFrame === 'function') {
        globalThis.cancelAnimationFrame(frameId);
      }
    };
  }, [safeTarget, duration, shouldSnap]);

  return displayValue;
}

const DEFAULT_STATE_COPY = Object.freeze({
  empty: 'No data available yet.',
  loading: 'Loading chart…',
  pending: 'Updating projection…',
  stale: 'Data may be outdated',
  error: 'Unable to render chart.',
});

/**
 * Shared ECharts wrapper component with:
 * - `ResizeObserver` responsive sizing
 * - Flicker-free `onThemeChange` re-theming (`setTheme` on ECharts 6+)
 * - `prefers-reduced-motion: reduce` support
 * - Print light-mode switching (`beforeprint` / `afterprint`)
 * - Standardized `empty` / `loading` / `pending` / `stale` / `error` state slots
 *
 * @param {import('./react.d.ts').FncEChartProps} props
 */
export function FncEChart(props) {
  const {
    option = null,
    height = 280,
    renderer = 'canvas',
    className = '',
    style,
    ariaLabel = 'Interactive chart',
    notMerge = true,
    replaceMerge,
    status,
    state,
    isDark: controlledIsDark,
    emptyContent,
    loadingContent,
    pendingContent,
    staleContent,
    errorContent,
    errorMessage,
    onReady,
    onEvents,
  } = props;

  const resolvedState = status ?? state ?? 'ready';
  const isDark = useResolvedDarkMode(controlledIsDark);
  const reducedMotion = useReducedMotion();

  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const optionRef = useRef(option);
  const onReadyRef = useRef(onReady);
  const activeDarkRef = useRef(isDark);

  optionRef.current = option;
  onReadyRef.current = onReady;

  const resolvedHeight = normalizeCssSize(height, '280px');
  const shouldMountCanvas =
    resolvedState === 'ready' || resolvedState === 'stale';

  // Initialize ECharts instance & observe container size.
  useEffect(() => {
    if (!shouldMountCanvas) {
      return undefined;
    }
    const el = containerRef.current;
    if (!el) {
      return undefined;
    }

    registerFncBaseECharts();

    const instance = initECharts(el, getEChartsThemeName(isDark), { renderer });
    chartRef.current = instance;
    activeDarkRef.current = isDark;

    if (typeof onReadyRef.current === 'function') {
      onReadyRef.current(instance);
    }

    let resizeObserver = null;
    const handleResize = () => {
      if (chartRef.current && !chartRef.current.isDisposed()) {
        chartRef.current.resize();
      }
    };

    if (typeof globalThis.ResizeObserver === 'function') {
      resizeObserver = new globalThis.ResizeObserver(handleResize);
      resizeObserver.observe(el);
    } else if (typeof globalThis.window !== 'undefined') {
      globalThis.window.addEventListener('resize', handleResize);
    }

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else if (typeof globalThis.window !== 'undefined') {
        globalThis.window.removeEventListener('resize', handleResize);
      }
      if (chartRef.current && !chartRef.current.isDisposed()) {
        chartRef.current.dispose();
      }
      chartRef.current = null;
    };
    // Re-init only when mount state or renderer changes; theme changes use setTheme below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldMountCanvas, renderer]);

  // Flicker-free re-theming on dark/light switch.
  useEffect(() => {
    const instance = chartRef.current;
    if (!instance || instance.isDisposed()) {
      return;
    }
    if (activeDarkRef.current === isDark) {
      return;
    }
    activeDarkRef.current = isDark;

    if (typeof instance.setTheme === 'function') {
      instance.setTheme(getEChartsTheme(isDark));
    }
    if (optionRef.current) {
      instance.setOption(
        {
          ...optionRef.current,
          ...(reducedMotion ? { animation: false } : {}),
        },
        { notMerge, replaceMerge }
      );
    }
  }, [isDark, notMerge, replaceMerge, reducedMotion]);

  // Apply option updates (respecting prefers-reduced-motion).
  useEffect(() => {
    const instance = chartRef.current;
    if (!instance || instance.isDisposed() || !option) {
      return;
    }
    const nextOption = reducedMotion ? { ...option, animation: false } : option;
    instance.setOption(nextOption, { notMerge, replaceMerge });
  }, [option, notMerge, replaceMerge, reducedMotion, shouldMountCanvas]);

  // Bind optional ECharts event handlers.
  useEffect(() => {
    const instance = chartRef.current;
    if (!instance || instance.isDisposed() || !onEvents) {
      return undefined;
    }
    const entries = Object.entries(onEvents).filter(
      ([, handler]) => typeof handler === 'function'
    );
    for (const [eventName, handler] of entries) {
      instance.on(eventName, handler);
    }
    return () => {
      if (!instance.isDisposed()) {
        for (const [eventName, handler] of entries) {
          instance.off(eventName, handler);
        }
      }
    };
  }, [onEvents, shouldMountCanvas, renderer]);

  // Switch chart to light palette during browser print.
  useEffect(() => {
    if (typeof globalThis.window === 'undefined') {
      return undefined;
    }
    const onBeforePrint = () => {
      const instance = chartRef.current;
      if (!instance || instance.isDisposed() || !optionRef.current) return;
      if (typeof instance.setTheme === 'function') {
        instance.setTheme(getEChartsTheme(false));
      }
      instance.setOption(buildPrintLightOption(optionRef.current), {
        notMerge: true,
        silent: true,
      });
    };
    const onAfterPrint = () => {
      const instance = chartRef.current;
      if (!instance || instance.isDisposed() || !optionRef.current) return;
      if (typeof instance.setTheme === 'function') {
        instance.setTheme(getEChartsTheme(activeDarkRef.current));
      }
      instance.setOption(optionRef.current, { notMerge: true, silent: true });
    };
    globalThis.window.addEventListener('beforeprint', onBeforePrint);
    globalThis.window.addEventListener('afterprint', onAfterPrint);
    return () => {
      globalThis.window.removeEventListener('beforeprint', onBeforePrint);
      globalThis.window.removeEventListener('afterprint', onAfterPrint);
    };
  }, []);

  const rootClassName = ['fnc-chart-root', className].filter(Boolean).join(' ');

  if (!shouldMountCanvas) {
    let slotContent = null;
    let role = 'status';
    let ariaLive = 'polite';

    if (resolvedState === 'empty') {
      slotContent = emptyContent ?? DEFAULT_STATE_COPY.empty;
    } else if (resolvedState === 'loading') {
      slotContent = loadingContent ?? DEFAULT_STATE_COPY.loading;
    } else if (resolvedState === 'pending') {
      slotContent = pendingContent ?? DEFAULT_STATE_COPY.pending;
    } else if (resolvedState === 'error') {
      slotContent = errorContent ?? errorMessage ?? DEFAULT_STATE_COPY.error;
      role = 'alert';
      ariaLive = 'assertive';
    }

    return createElement(
      'div',
      {
        className: `${rootClassName} fnc-chart-state`,
        'data-state': resolvedState,
        role,
        'aria-live': ariaLive,
        style: { height: resolvedHeight, ...style },
      },
      slotContent
    );
  }

  return createElement(
    'div',
    {
      className: rootClassName,
      'data-state': resolvedState,
      style: { height: resolvedHeight, ...style },
    },
    resolvedState === 'stale'
      ? createElement(
          'div',
          {
            className: 'fnc-chart-stale-badge',
            role: 'status',
            'aria-live': 'polite',
          },
          staleContent ?? DEFAULT_STATE_COPY.stale
        )
      : null,
    createElement('div', {
      ref: containerRef,
      role: 'img',
      'aria-label': ariaLabel,
      style: {
        width: '100%',
        height: '100%',
        opacity: resolvedState === 'stale' ? 0.78 : 1,
      },
    })
  );
}

/**
 * Accessible portal tooltip supporting hover, focus, click-pin, Escape dismissal,
 * and automatic viewport clamping.
 *
 * @param {import('./react.d.ts').InfoTooltipProps} props
 */
export function InfoTooltip(props) {
  const {
    content,
    label = 'More information',
    children = 'i',
    className = '',
    placement = 'top',
    maxWidth = 300,
  } = props;

  const tooltipId = useId();
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [coords, setCoords] = useState(null);

  const isOpen = pinned || hovered || focused;

  const updatePosition = useCallback(() => {
    if (
      typeof globalThis.window === 'undefined' ||
      !triggerRef.current ||
      !popoverRef.current
    ) {
      return;
    }
    const padding = 12;
    const gap = 8;
    const triggerRect = triggerRef.current.getBoundingClientRect();
    const popRect = popoverRef.current.getBoundingClientRect();
    const vw = globalThis.window.innerWidth;
    const vh = globalThis.window.innerHeight;

    let top;
    if (placement === 'bottom') {
      top = triggerRect.bottom + gap;
      if (top + popRect.height > vh - padding && triggerRect.top - gap - popRect.height >= padding) {
        top = triggerRect.top - gap - popRect.height;
      }
    } else {
      top = triggerRect.top - gap - popRect.height;
      if (top < padding && triggerRect.bottom + gap + popRect.height <= vh - padding) {
        top = triggerRect.bottom + gap;
      }
    }

    const centeredLeft = triggerRect.left + triggerRect.width / 2 - popRect.width / 2;
    const left = Math.min(
      Math.max(padding, centeredLeft),
      Math.max(padding, vw - popRect.width - padding)
    );
    const clampedTop = Math.min(
      Math.max(padding, top),
      Math.max(padding, vh - popRect.height - padding)
    );

    setCoords({ top: Math.round(clampedTop), left: Math.round(left) });
  }, [placement]);

  const useIsoLayoutEffect =
    typeof globalThis.window !== 'undefined' ? useLayoutEffect : useEffect;

  useIsoLayoutEffect(() => {
    if (!isOpen) {
      setCoords(null);
      return undefined;
    }
    updatePosition();
    if (typeof globalThis.window === 'undefined') {
      return undefined;
    }
    globalThis.window.addEventListener('resize', updatePosition);
    globalThis.window.addEventListener('scroll', updatePosition, true);
    return () => {
      globalThis.window.removeEventListener('resize', updatePosition);
      globalThis.window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, updatePosition, content]);

  // Escape & outside-click dismissal.
  useEffect(() => {
    if (!isOpen || typeof globalThis.document === 'undefined') {
      return undefined;
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setPinned(false);
        setHovered(false);
        setFocused(false);
        if (triggerRef.current && typeof triggerRef.current.blur === 'function') {
          triggerRef.current.blur();
        }
      }
    };
    const onPointerDown = (event) => {
      if (!pinned) return;
      const target = event.target;
      if (
        triggerRef.current &&
        triggerRef.current.contains(target)
      ) {
        return;
      }
      if (
        popoverRef.current &&
        popoverRef.current.contains(target)
      ) {
        return;
      }
      setPinned(false);
    };
    globalThis.document.addEventListener('keydown', onKeyDown);
    globalThis.document.addEventListener('pointerdown', onPointerDown);
    return () => {
      globalThis.document.removeEventListener('keydown', onKeyDown);
      globalThis.document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [isOpen, pinned]);

  const triggerClassName = ['fnc-info-trigger', className].filter(Boolean).join(' ');

  const portalNode =
    isOpen && typeof globalThis.document !== 'undefined'
      ? createPortal(
          createElement(
            'div',
            {
              ref: popoverRef,
              id: tooltipId,
              role: 'tooltip',
              className: 'fnc-info-popover',
              style: {
                maxWidth: normalizeCssSize(maxWidth, '300px'),
                top: coords ? `${coords.top}px` : '-9999px',
                left: coords ? `${coords.left}px` : '-9999px',
                visibility: coords ? 'visible' : 'hidden',
              },
              onMouseEnter: () => setHovered(true),
              onMouseLeave: () => setHovered(false),
            },
            content
          ),
          globalThis.document.body
        )
      : null;

  return createElement(
    Fragment,
    null,
    createElement(
      'button',
      {
        ref: triggerRef,
        type: 'button',
        className: triggerClassName,
        'aria-label': label,
        'aria-expanded': isOpen,
        'aria-describedby': isOpen ? tooltipId : undefined,
        'data-pinned': pinned ? 'true' : 'false',
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        onFocus: () => setFocused(true),
        onBlur: () => setFocused(false),
        onClick: (event) => {
          event.stopPropagation();
          setPinned((prev) => !prev);
        },
      },
      children
    ),
    portalNode
  );
}
