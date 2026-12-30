import { emptyScenarios, emptyValues } from '../calculations/defaults';
import type { Property, PropertyValues } from '../types';

const example = (id: string, name: string, location: string, values: Partial<PropertyValues>): Property => {
  const now = new Date().toISOString();
  return { id: `example-${id}`, name, location, values: { ...emptyValues(), ...values }, scenarios: emptyScenarios(), createdAt: now, updatedAt: now };
};

/** Invented figures for demonstration. Fixed ids stop repeated loading from adding duplicates. */
export const exampleProperties = (): Property[] => [
  example('kalamaja', 'Kalamaja 2-room', 'Tallinn', {
    purchasePrice: 189000, renovationCosts: 6000, acquisitionCosts: 2100, marketValue: 195000,
    monthlyRent: 850, annualRentIncrease: 2.5, vacancyDays: 14,
    monthlyMaintenance: 25, monthlyAssociation: 45, managementFees: 0, annualInsurance: 140, annualPropertyTax: 60, otherAnnualExpenses: 200,
    downPayment: 56700, mortgageAmount: 132300, interestRate: 3.9, mortgageTermYears: 25
  }),
  example('annelinn', 'Annelinn 1-room', 'Tartu', {
    purchasePrice: 68000, renovationCosts: 9500, acquisitionCosts: 1200, marketValue: 79000,
    monthlyRent: 430, annualRentIncrease: 2, vacancyDays: 21,
    monthlyMaintenance: 20, monthlyAssociation: 30, managementFees: 0, annualInsurance: 90, annualPropertyTax: 25, otherAnnualExpenses: 100
  }),
  example('ida-viru', 'Old town 3-room', 'Narva', {
    purchasePrice: 24000, renovationCosts: 11000, acquisitionCosts: 700, marketValue: 32000,
    monthlyRent: 290, annualRentIncrease: 1, vacancyDays: 45,
    monthlyMaintenance: 30, monthlyAssociation: 55, managementFees: 25, annualInsurance: 80, annualPropertyTax: 15, otherAnnualExpenses: 120,
    downPayment: 12000, mortgageAmount: 12000, interestRate: 5.4, mortgageTermYears: 10
  })
];
