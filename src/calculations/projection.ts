import type { AssumptionOverrides, Assumptions, Horizon, PropertyValues, ScenarioId } from '../types';
import { amortize } from './financing';
import { DAYS_PER_YEAR, annualExpenses, percentOf, resolvePayment } from './rental';

export interface ProjectionYear {
  year: number;
  /** Rent received after vacancy. */
  rent: number;
  expenses: number;
  mortgagePaid: number;
  cashFlow: number;
  cumulativeRent: number;
  cumulativeCashFlow: number;
  propertyValue: number;
  loanBalance: number;
  profit: number;
  /** Profit with every cash flow discounted by inflation. */
  realProfit: number;
  roi: number | null;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Fills blank assumptions. Rent growth and vacancy start from the property's own inputs. */
export function resolveAssumptions(id: ScenarioId, overrides: AssumptionOverrides, values: PropertyValues): Assumptions {
  const rentGrowth = values.annualRentIncrease ?? 0;
  const vacancyRate = ((values.vacancyDays ?? 0) / DAYS_PER_YEAR) * 100;
  const defaults: Record<ScenarioId, Assumptions> = {
    conservative: { appreciation: 1, rentGrowth: rentGrowth - 1, inflation: 3, vacancyRate: clamp(vacancyRate + 4, 0, 100), expenseGrowth: 4 },
    base: { appreciation: 2.5, rentGrowth, inflation: 2.5, vacancyRate, expenseGrowth: 3 },
    optimistic: { appreciation: 4, rentGrowth: rentGrowth + 1, inflation: 2, vacancyRate: clamp(vacancyRate - 2, 0, 100), expenseGrowth: 2 }
  };
  const base = defaults[id];
  return {
    appreciation: overrides.appreciation ?? base.appreciation,
    rentGrowth: overrides.rentGrowth ?? base.rentGrowth,
    inflation: overrides.inflation ?? base.inflation,
    vacancyRate: overrides.vacancyRate ?? base.vacancyRate,
    expenseGrowth: overrides.expenseGrowth ?? base.expenseGrowth
  };
}

export function appreciatedValue(value: number, annualPercent: number, years: number): number {
  return value * (1 + annualPercent / 100) ** years;
}

/** Year-by-year results. Year 1 uses today's rent and expenses. Null when required inputs are missing. */
export function project(values: PropertyValues, assumptions: Assumptions, years: Horizon): ProjectionYear[] | null {
  const { purchasePrice, monthlyRent } = values;
  const payment = resolvePayment(values);
  const mortgage = values.mortgageAmount ?? 0;
  if (purchasePrice === null || monthlyRent === null || payment === null) return null;
  if (mortgage > 0 && values.interestRate === null) return null;

  const startValue = values.marketValue ?? purchasePrice;
  const initialCash = purchasePrice + (values.renovationCosts ?? 0) + (values.acquisitionCosts ?? 0) - mortgage;
  const loan = amortize(mortgage, values.interestRate ?? 0, payment, years);
  const firstExpenses = annualExpenses(values);
  const occupancy = 1 - assumptions.vacancyRate / 100;

  let cumulativeRent = 0;
  let cumulativeCashFlow = 0;
  let realCashFlow = 0;
  return loan.map(({ paid, balance }, index) => {
    const year = index + 1;
    const rent = monthlyRent * 12 * occupancy * (1 + assumptions.rentGrowth / 100) ** index;
    const expenses = firstExpenses * (1 + assumptions.expenseGrowth / 100) ** index;
    const cashFlow = rent - expenses - paid;
    const deflator = (1 + assumptions.inflation / 100) ** year;
    const propertyValue = appreciatedValue(startValue, assumptions.appreciation, year);
    cumulativeRent += rent;
    cumulativeCashFlow += cashFlow;
    realCashFlow += cashFlow / deflator;
    const profit = cumulativeCashFlow + propertyValue - balance - initialCash;
    return {
      year, rent, expenses, mortgagePaid: paid, cashFlow, cumulativeRent, cumulativeCashFlow, propertyValue,
      loanBalance: balance,
      profit,
      realProfit: realCashFlow + (propertyValue - balance) / deflator - initialCash,
      roi: percentOf(profit, initialCash)
    };
  });
}
