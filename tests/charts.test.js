import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFncBaseOption,
  buildFncCurrencyYAxis,
  buildFncXAxis,
  buildPrintLightOption,
  computeAutoAxisInterval,
  computeNiceTickStep,
  escapeTooltipHtml,
  renderFncTooltipHtml,
} from '../src/charts.js';
import { getThemeTokens } from '../src/theme.js';

describe('charts — axis, tooltip, base option, and print builders', () => {
  it('computes nice tick steps and auto axis intervals', () => {
    assert.equal(computeNiceTickStep(1000000, 5), 200000);
    assert.equal(computeNiceTickStep(110000, 5), 25000);
    assert.equal(computeNiceTickStep(0, 5), 1);
    assert.equal(computeAutoAxisInterval(5, 640, 68), 0);
    assert.ok(computeAutoAxisInterval(40, 320, 68) >= 1);
  });

  it('builds compact currency Y-axis and auto-density X-axis', () => {
    const yAxis = buildFncCurrencyYAxis({ minValue: 0, maxValue: 850000, targetTicks: 5 });
    assert.equal(yAxis.min, 0);
    assert.equal(yAxis.max, 1000000);
    assert.equal(yAxis.axisLabel.formatter(500000), '$500k');
    assert.equal(yAxis.axisLabel.formatter(1000000), '$1M');

    const xAxis = buildFncXAxis({ data: Array.from({ length: 30 }, (_, i) => 2026 + i), containerWidth: 360 });
    assert.ok(xAxis.axisLabel.interval >= 1);
    assert.equal(xAxis.axisLabel.hideOverlap, true);
  });

  it('escapes HTML and renders tabular-nums tooltips', () => {
    assert.equal(escapeTooltipHtml('<script>"x"</script>'), '&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
    const html = renderFncTooltipHtml(
      [
        {
          axisValueLabel: '2030',
          seriesName: '<b>Portfolio</b>',
          color: '#059669',
          value: 450000,
        },
      ],
      { isDark: true, currency: 'USD', decimals: 0 }
    );
    assert.match(html, /tabular-nums/);
    assert.match(html, /\$450,000/);
    assert.match(html, /&lt;b&gt;Portfolio&lt;\/b&gt;/);
  });

  it('buildFncBaseOption respects reducedMotion and buildPrintLightOption converts dark colors', () => {
    const opt = buildFncBaseOption({
      isDark: true,
      reducedMotion: true,
      xAxis: { data: ['2026', '2027'] },
      yAxis: { maxValue: 100000 },
    });
    assert.equal(opt.animation, false);
    assert.equal(opt.tooltip.confine, true);

    const dark = getThemeTokens(true);
    const printOpt = buildPrintLightOption({
      backgroundColor: dark.surface.card,
      legend: { textStyle: { color: dark.chart.legendText } },
      tooltip: { backgroundColor: dark.chart.tooltipBg },
    });
    assert.equal(printOpt.backgroundColor, '#FFFFFF');
    assert.equal(printOpt.legend.textStyle.color, '#334155');
    assert.equal(printOpt.tooltip.backgroundColor, '#FFFFFF');
    assert.equal(printOpt.animation, false);
  });
});
