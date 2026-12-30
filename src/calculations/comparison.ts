import type { AnalysedProperty } from './portfolio';

export type ComparisonMetric = 'purchasePrice' | 'monthlyRent' | 'grossYield' | 'netYield' | 'monthlyCashFlow' | 'cashOnCash' | 'totalCost';

export interface ComparisonRow {
  metric: ComparisonMetric;
  values: (number | null)[];
  /** Indexes of the best values. Empty when there is nothing to distinguish. */
  best: number[];
}

const METRICS: [ComparisonMetric, 'high' | 'low'][] = [
  ['purchasePrice', 'low'], ['totalCost', 'low'], ['monthlyRent', 'high'], ['grossYield', 'high'],
  ['netYield', 'high'], ['monthlyCashFlow', 'high'], ['cashOnCash', 'high']
];

export function compare(items: AnalysedProperty[]): ComparisonRow[] {
  return METRICS.map(([metric, better]) => {
    const values = items.map(({ property, metrics }) =>
      metric === 'purchasePrice' || metric === 'monthlyRent' ? property.values[metric] : metrics[metric]);
    const known = values.filter(value => value !== null);
    const target = better === 'high' ? Math.max(...known) : Math.min(...known);
    // Floating-point noise must not split a tie.
    const isBest = (value: number | null) => value !== null && Math.abs(value - target) < 1e-9 * Math.max(1, Math.abs(target));
    const best = values.flatMap((value, index) => isBest(value) ? [index] : []);
    return { metric, values, best: known.length < 2 || best.length === known.length ? [] : best };
  });
}
