import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SUPPORTED_CURRENCIES,
  formatCompactCap,
  formatCompactCurrency,
  formatCppValue,
  formatCurrency,
  formatDollars,
  formatPercent,
  formatShares,
  formatSignedCurrency,
  getCurrencyMeta,
  safeNumber,
} from '../src/formatters.js';

describe('formatters — currency metadata & safeNumber', () => {
  it('resolves known currencies case-insensitively and falls back to USD', () => {
    assert.equal(getCurrencyMeta('jpy').code, 'JPY');
    assert.equal(getCurrencyMeta('jpy').zeroDecimal, true);
    assert.equal(getCurrencyMeta('krw').symbol, '₩');
    assert.equal(getCurrencyMeta('krw').zeroDecimal, true);
    assert.equal(getCurrencyMeta('eur').symbol, '€');
    assert.equal(getCurrencyMeta('unknown').code, 'USD');
    assert.equal(getCurrencyMeta(undefined).code, 'USD');
    assert.ok(SUPPORTED_CURRENCIES.USD);
  });

  it('safeNumber guards non-finite and invalid values', () => {
    assert.equal(safeNumber(42), 42);
    assert.equal(safeNumber(' 12.5 '), 12.5);
    assert.equal(safeNumber(NaN, -1), -1);
    assert.equal(safeNumber(Infinity, 9), 9);
    assert.equal(safeNumber(-Infinity, 0), 0);
    assert.equal(safeNumber('', 7), 7);
    assert.equal(safeNumber('   ', 7), 7);
    assert.equal(safeNumber(null, 5), 5);
    assert.equal(safeNumber(undefined, 5), 5);
    assert.equal(safeNumber('abc', 3), 3);
    assert.equal(safeNumber(true, 0), 0);
  });
});

describe('formatters — formatCurrency / formatSignedCurrency / formatDollars', () => {
  it('enforces -symbol sign convention and suppresses -$0', () => {
    assert.equal(formatCurrency(1234), '$1,234');
    assert.equal(formatCurrency(-1234), '-$1,234');
    assert.equal(formatCurrency(1234.56, { decimals: 2 }), '$1,234.56');
    assert.equal(formatCurrency(-1234.56, { decimals: 2 }), '-$1,234.56');
    assert.equal(formatCurrency(1234, { showPlus: true }), '+$1,234');
    assert.equal(formatCurrency(-0), '$0');
    assert.equal(formatCurrency(-0.001, { decimals: 2 }), '$0.00');
    assert.equal(formatSignedCurrency(500), '+$500');
    assert.equal(formatSignedCurrency(-500), '-$500');
    assert.equal(formatSignedCurrency(0), '$0');
  });

  it('enforces 0-decimal rule for JPY and KRW even if decimals > 0 requested', () => {
    assert.equal(formatCurrency(12345.67, { currency: 'JPY', decimals: 2 }), '¥12,346');
    assert.equal(formatCurrency(-12345.67, { currency: 'JPY', decimals: 2 }), '-¥12,346');
    assert.equal(formatCurrency(50000.9, { currency: 'KRW', decimals: 2 }), '₩50,001');
    assert.equal(formatDollars(9800.5, { currency: 'JPY' }), '¥9,801');
    assert.equal(formatDollars(9800.5, { currency: 'KRW' }), '₩9,801');
  });

  it('formatDollars suppresses .00 and retains significant cents', () => {
    assert.equal(formatDollars(1200), '$1,200');
    assert.equal(formatDollars(1200.0), '$1,200');
    assert.equal(formatDollars(1200.001), '$1,200');
    assert.equal(formatDollars(1200.5), '$1,200.50');
    assert.equal(formatDollars(-45.25), '-$45.25');
    assert.equal(formatDollars(NaN), '—');
  });

  it('guards non-finite inputs without throwing', () => {
    for (const bad of [NaN, Infinity, -Infinity, null, undefined, '']) {
      assert.equal(formatCurrency(bad), '—');
      assert.equal(formatSignedCurrency(bad), '—');
      assert.equal(formatDollars(bad), '—');
      assert.equal(formatCompactCurrency(bad), '—');
      assert.equal(formatPercent(bad), '—');
      assert.equal(formatShares(bad), '—');
      assert.equal(formatCppValue(bad), '—');
    }
  });
});

describe('formatters — compact, percent, shares, cpp', () => {
  it('formats compact currency with B/M/k, decimals, trimZeros, and rollover', () => {
    assert.equal(formatCompactCurrency(0), '$0');
    assert.equal(formatCompactCurrency(450), '$450');
    assert.equal(formatCompactCurrency(1500), '$1.5k');
    assert.equal(formatCompactCurrency(2000), '$2k');
    assert.equal(formatCompactCurrency(2000, { trimZeros: false }), '$2.0k');
    assert.equal(formatCompactCurrency(1250000, { decimals: 2 }), '$1.25M');
    assert.equal(formatCompactCurrency(-1200000), '-$1.2M');
    assert.equal(formatCompactCurrency(2400000000), '$2.4B');
    assert.equal(formatCompactCurrency(999999), '$1M');
    assert.equal(formatCompactCurrency(999999, { trimZeros: false }), '$1.0M');
    assert.equal(formatCompactCurrency(999.96, { decimals: 1 }), '$1k');
    assert.equal(formatCompactCurrency(1500, { currency: 'EUR', showPlus: true }), '+€1.5k');
    assert.equal(formatCompactCurrency(500.6, { currency: 'JPY', decimals: 2 }), '¥501');
  });

  it('formatCompactCap handles Infinity and finite caps', () => {
    assert.equal(formatCompactCap(Infinity), 'Uncapped');
    assert.equal(formatCompactCap(Infinity, { infinityLabel: 'No limit' }), 'No limit');
    assert.equal(formatCompactCap(6000), '$6k');
    assert.equal(formatCompactCap(1500), '$1.5k');
    assert.equal(formatCompactCap(NaN), '—');
  });

  it('formatPercent supports points, fraction, and auto modes', () => {
    assert.equal(formatPercent(0.0525, { mode: 'fraction', decimals: 2 }), '5.25%');
    assert.equal(formatPercent(5.25, { mode: 'points', decimals: 2 }), '5.25%');
    assert.equal(formatPercent(0.05, { mode: 'auto', decimals: 1 }), '5.0%');
    assert.equal(formatPercent(5, { mode: 'auto', decimals: 1 }), '5.0%');
    assert.equal(formatPercent(-0.024, { mode: 'fraction', decimals: 1 }), '-2.4%');
    assert.equal(formatPercent(0.024, { mode: 'fraction', decimals: 1, showPlus: true }), '+2.4%');
    assert.equal(formatPercent(-0), '0.0%');
    assert.equal(formatPercent(5, { mode: 'points', trimZeros: true }), '5%');
  });

  it('formatShares and formatCppValue format accurately', () => {
    assert.equal(formatShares(1234.5), '1,234.5');
    assert.equal(formatShares(1234.5, { decimals: 3, trimZeros: false }), '1,234.500');
    assert.equal(formatShares(-12.3456, { decimals: 2 }), '-12.35');
    assert.equal(formatCppValue(1.85), '1.85¢/pt');
    assert.equal(formatCppValue(2), '2.00¢/pt');
    assert.equal(formatCppValue(2, { trimZeros: true }), '2¢/pt');
  });
});
