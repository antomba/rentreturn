import type { Property } from '../types';
import { calculateMetrics, percentOf, type Metrics } from './rental';

export interface AnalysedProperty {
  property: Property;
  metrics: Metrics;
}
export type SortKey = 'purchasePrice' | 'grossYield' | 'monthlyCashFlow';
export type SortDirection = 'asc' | 'desc';

export interface PortfolioSummary {
  count: number;
  /** Properties left out of the totals because price, rent or loan details are missing. */
  incomplete: number;
  totalValue: number;
  investedCapital: number;
  monthlyRent: number;
  annualRent: number;
  monthlyCashFlow: number;
  /** Weighted by purchase price. */
  grossYield: number | null;
  /** Weighted by total cost. */
  netYield: number | null;
}

export const analyse = (property: Property): AnalysedProperty => ({ property, metrics: calculateMetrics(property.values) });

export function summarise(items: AnalysedProperty[]): PortfolioSummary {
  const summary = { totalValue: 0, investedCapital: 0, monthlyRent: 0, annualRent: 0, monthlyCashFlow: 0 };
  let price = 0;
  let cost = 0;
  let noi = 0;
  let complete = 0;
  for (const { property: { values }, metrics } of items) {
    if (values.purchasePrice === null || values.monthlyRent === null || metrics.totalCost === null || metrics.initialCash === null
      || metrics.annualRent === null || metrics.noi === null || metrics.monthlyCashFlow === null) continue;
    complete += 1;
    price += values.purchasePrice;
    cost += metrics.totalCost;
    noi += metrics.noi;
    summary.totalValue += values.marketValue ?? values.purchasePrice;
    summary.investedCapital += metrics.initialCash;
    summary.monthlyRent += values.monthlyRent;
    summary.annualRent += metrics.annualRent;
    summary.monthlyCashFlow += metrics.monthlyCashFlow;
  }
  return {
    ...summary,
    count: items.length,
    incomplete: items.length - complete,
    grossYield: percentOf(summary.annualRent, price),
    netYield: percentOf(noi, cost)
  };
}

/** Properties without the sorted figure always come last. */
export function sortProperties(items: AnalysedProperty[], key: SortKey, direction: SortDirection): AnalysedProperty[] {
  const read = ({ property, metrics }: AnalysedProperty) => key === 'purchasePrice' ? property.values.purchasePrice : metrics[key];
  return [...items].sort((a, b) => {
    const left = read(a);
    const right = read(b);
    if (left === null || right === null) return Number(left === null) - Number(right === null);
    return direction === 'asc' ? left - right : right - left;
  });
}
