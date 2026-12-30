import { emptyScenarios, emptyValues } from '../src/calculations/defaults';
import type { Property, PropertyValues } from '../src/types';

export const values = (partial: Partial<PropertyValues> = {}): PropertyValues => ({ ...emptyValues(), ...partial });
export const property = (id: string, partial: Partial<PropertyValues> = {}): Property => ({
  id, name: `Property ${id}`, location: 'Tallinn', values: values(partial), scenarios: emptyScenarios(),
  createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z'
});
/** Price 200 000, cost 220 000, NOI 9 000 by hand: 12 000 rent, 10% vacancy (36.5 days), 1 800 expenses. */
export const financed = {
  purchasePrice: 200000, renovationCosts: 12000, acquisitionCosts: 8000, marketValue: 210000,
  monthlyRent: 1000, vacancyDays: 36.5, monthlyMaintenance: 50, monthlyAssociation: 40, managementFees: 10,
  annualInsurance: 200, annualPropertyTax: 100, otherAnnualExpenses: 300,
  downPayment: 80000, mortgageAmount: 120000, interestRate: 0, mortgageTermYears: 20
};
