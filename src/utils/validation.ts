import { paymentBelowInterest } from '../calculations/financing';
import { resolvePayment } from '../calculations/rental';
import type { AssumptionField, NumericField, PropertyValues } from '../types';
import { parseDecimal } from './number';

export type FieldKind = 'money' | 'percent' | 'days' | 'years';
export interface FieldSpec {
  kind: FieldKind;
  min: number;
  max: number;
  decimals: number;
}
export type FieldError = 'format' | 'negative' | 'range';

const money: FieldSpec = { kind: 'money', min: 0, max: 1_000_000_000, decimals: 2 };
const percent = (min: number, max: number): FieldSpec => ({ kind: 'percent', min, max, decimals: 3 });

export const FIELD_SPECS: Record<NumericField, FieldSpec> = {
  purchasePrice: money, renovationCosts: money, acquisitionCosts: money, marketValue: money,
  monthlyRent: money,
  annualRentIncrease: percent(-50, 50),
  vacancyDays: { kind: 'days', min: 0, max: 365, decimals: 1 },
  monthlyMaintenance: money, monthlyAssociation: money, managementFees: money,
  annualInsurance: money, annualPropertyTax: money, otherAnnualExpenses: money,
  downPayment: money, mortgageAmount: money,
  interestRate: percent(0, 100),
  mortgageTermYears: { kind: 'years', min: 1, max: 50, decimals: 0 },
  monthlyPaymentOverride: money
};

export const ASSUMPTION_SPECS: Record<AssumptionField, FieldSpec> = {
  appreciation: percent(-50, 50), rentGrowth: percent(-50, 50), inflation: percent(-50, 50),
  vacancyRate: percent(0, 100), expenseGrowth: percent(-50, 50)
};

function checkRange(spec: FieldSpec, value: number): FieldError | null {
  if (value < 0 && spec.min >= 0) return 'negative';
  return value < spec.min || value > spec.max ? 'range' : null;
}

export function validateField(spec: FieldSpec, text: string): { value: number | null; error: FieldError | null } {
  const parsed = parseDecimal(text, spec.decimals);
  if (parsed.state === 'empty') return { value: null, error: null };
  if (parsed.state === 'invalid') return { value: null, error: 'format' };
  const error = checkRange(spec, parsed.value);
  return { value: error ? null : parsed.value, error };
}

/** Checks a stored or imported value, which may be null. */
export function isStoredValue(spec: FieldSpec, value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isFinite(value) && checkRange(spec, value) === null);
}

export type Warning = { kind: 'downPayment'; expected: number } | { kind: 'belowInterest' } | { kind: 'noInitialCash' };

const COSTS: NumericField[] = [
  'renovationCosts', 'acquisitionCosts', 'vacancyDays', 'monthlyMaintenance', 'monthlyAssociation', 'managementFees',
  'annualInsurance', 'annualPropertyTax', 'otherAnnualExpenses'
];

export interface InputReview {
  /** Needed for any yield. */
  required: NumericField[];
  /** Needed once a mortgage is entered. */
  financing: NumericField[];
  /** Blank costs, which count as zero. */
  blankCosts: NumericField[];
  warnings: Warning[];
}

export function reviewInputs(values: PropertyValues): InputReview {
  const missing = (fields: NumericField[]) => fields.filter(field => values[field] === null);
  const mortgage = values.mortgageAmount ?? 0;
  const payment = resolvePayment(values);
  const warnings: Warning[] = [];
  if (values.purchasePrice !== null && values.downPayment !== null) {
    const expected = values.purchasePrice - mortgage;
    if (Math.abs(expected - values.downPayment) >= 0.005) warnings.push({ kind: 'downPayment', expected });
  }
  if (payment !== null && values.interestRate !== null && paymentBelowInterest(mortgage, values.interestRate, payment)) warnings.push({ kind: 'belowInterest' });
  if (values.purchasePrice && mortgage >= values.purchasePrice + (values.renovationCosts ?? 0) + (values.acquisitionCosts ?? 0)) warnings.push({ kind: 'noInitialCash' });
  return {
    required: missing(['purchasePrice', 'monthlyRent']),
    // Projections need the rate even when the payment itself is typed in.
    financing: mortgage > 0 ? missing(values.monthlyPaymentOverride === null ? ['interestRate', 'mortgageTermYears'] : ['interestRate']) : [],
    blankCosts: missing(COSTS),
    warnings
  };
}
