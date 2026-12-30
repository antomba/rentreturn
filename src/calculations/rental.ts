import type { PropertyValues } from '../types';
import { monthlyPayment } from './financing';

export const DAYS_PER_YEAR = 365;

/** Unrounded results. `null` means the figure cannot be calculated from the values given. */
export interface Metrics {
  annualRent: number | null;
  vacancyLoss: number | null;
  annualExpenses: number;
  totalCost: number | null;
  /** Gross: rent against price only. */
  grossYield: number | null;
  priceToRent: number | null;
  /** Net: after vacancy and operating expenses, before financing. */
  noi: number | null;
  netYield: number | null;
  /** Leveraged: after mortgage payments. */
  mortgagePayment: number | null;
  initialCash: number | null;
  monthlyCashFlow: number | null;
  annualCashFlow: number | null;
  cashOnCash: number | null;
  breakEvenRent: number | null;
}

/** Percentage of a positive base, or null when the base is missing, zero or negative. */
export function percentOf(part: number | null, base: number | null): number | null {
  return part === null || base === null || base <= 0 ? null : (part / base) * 100;
}

export function annualExpenses(values: PropertyValues): number {
  const monthly = (values.monthlyMaintenance ?? 0) + (values.monthlyAssociation ?? 0) + (values.managementFees ?? 0);
  return monthly * 12 + (values.annualInsurance ?? 0) + (values.annualPropertyTax ?? 0) + (values.otherAnnualExpenses ?? 0);
}

export function resolvePayment(values: PropertyValues): number | null {
  const mortgage = values.mortgageAmount ?? 0;
  if (mortgage === 0) return 0;
  if (values.monthlyPaymentOverride !== null) return values.monthlyPaymentOverride;
  if (values.interestRate === null || values.mortgageTermYears === null) return null;
  return monthlyPayment(mortgage, values.interestRate, values.mortgageTermYears);
}

export function calculateMetrics(values: PropertyValues): Metrics {
  const price = values.purchasePrice;
  const annualRent = values.monthlyRent === null ? null : values.monthlyRent * 12;
  const vacancy = (values.vacancyDays ?? 0) / DAYS_PER_YEAR;
  const vacancyLoss = annualRent === null ? null : annualRent * vacancy;
  const expenses = annualExpenses(values);
  const totalCost = price === null ? null : price + (values.renovationCosts ?? 0) + (values.acquisitionCosts ?? 0);
  const noi = annualRent === null || vacancyLoss === null ? null : annualRent - vacancyLoss - expenses;

  const mortgagePayment = resolvePayment(values);
  const initialCash = totalCost === null ? null : totalCost - (values.mortgageAmount ?? 0);
  const annualCashFlow = noi === null || mortgagePayment === null ? null : noi - mortgagePayment * 12;
  const occupiedMonths = 12 * (1 - vacancy);

  return {
    annualRent,
    vacancyLoss,
    annualExpenses: expenses,
    totalCost,
    grossYield: percentOf(annualRent, price),
    priceToRent: price === null || !annualRent ? null : price / annualRent,
    noi,
    netYield: percentOf(noi, totalCost),
    mortgagePayment,
    initialCash,
    monthlyCashFlow: annualCashFlow === null ? null : annualCashFlow / 12,
    annualCashFlow,
    cashOnCash: percentOf(annualCashFlow, initialCash),
    breakEvenRent: mortgagePayment === null || occupiedMonths <= 0 ? null : (expenses + mortgagePayment * 12) / occupiedMonths
  };
}
