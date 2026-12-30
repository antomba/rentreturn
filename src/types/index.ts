export type NumericField =
  | 'purchasePrice' | 'renovationCosts' | 'acquisitionCosts' | 'marketValue'
  | 'monthlyRent' | 'annualRentIncrease' | 'vacancyDays'
  | 'monthlyMaintenance' | 'monthlyAssociation' | 'managementFees' | 'annualInsurance' | 'annualPropertyTax' | 'otherAnnualExpenses'
  | 'downPayment' | 'mortgageAmount' | 'interestRate' | 'mortgageTermYears' | 'monthlyPaymentOverride';

/** `null` means the user has not entered a value. */
export type PropertyValues = Record<NumericField, number | null>;

export type ScenarioId = 'conservative' | 'base' | 'optimistic';
export type AssumptionField = 'appreciation' | 'rentGrowth' | 'inflation' | 'vacancyRate' | 'expenseGrowth';

/** Annual percentages. */
export type Assumptions = Record<AssumptionField, number>;
/** `null` means "use the default for this scenario". */
export type AssumptionOverrides = Record<AssumptionField, number | null>;
export type ScenarioOverrides = Record<ScenarioId, AssumptionOverrides>;

export interface Property {
  id: string;
  name: string;
  location: string;
  values: PropertyValues;
  scenarios: ScenarioOverrides;
  createdAt: string;
  updatedAt: string;
}

export type Horizon = 5 | 10 | 15 | 20;
export type Language = 'EN' | 'EE' | 'RU';
export type Theme = 'system' | 'light' | 'dark';

export interface Settings {
  language: Language;
  theme: Theme;
  horizon: Horizon;
}
