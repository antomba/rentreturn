import type { AssumptionOverrides, Horizon, NumericField, PropertyValues, ScenarioId, ScenarioOverrides } from '../types';

export const NUMERIC_FIELDS: NumericField[] = [
  'purchasePrice', 'renovationCosts', 'acquisitionCosts', 'marketValue',
  'monthlyRent', 'annualRentIncrease', 'vacancyDays',
  'monthlyMaintenance', 'monthlyAssociation', 'managementFees', 'annualInsurance', 'annualPropertyTax', 'otherAnnualExpenses',
  'downPayment', 'mortgageAmount', 'interestRate', 'mortgageTermYears', 'monthlyPaymentOverride'
];
export const SCENARIO_IDS: ScenarioId[] = ['conservative', 'base', 'optimistic'];
export const HORIZONS: Horizon[] = [5, 10, 15, 20];

export const emptyValues = (): PropertyValues =>
  Object.fromEntries(NUMERIC_FIELDS.map(field => [field, null])) as PropertyValues;

const emptyOverrides = (): AssumptionOverrides =>
  ({ appreciation: null, rentGrowth: null, inflation: null, vacancyRate: null, expenseGrowth: null });

export const emptyScenarios = (): ScenarioOverrides =>
  ({ conservative: emptyOverrides(), base: emptyOverrides(), optimistic: emptyOverrides() });
