import { describe, expect, it } from 'vitest';
import { compare } from '../src/calculations/comparison';
import { emptyScenarios } from '../src/calculations/defaults';
import { amortize, monthlyPayment, paymentBelowInterest } from '../src/calculations/financing';
import { analyse, sortProperties, summarise } from '../src/calculations/portfolio';
import { appreciatedValue, project, resolveAssumptions } from '../src/calculations/projection';
import { calculateMetrics } from '../src/calculations/rental';
import type { Assumptions } from '../src/types';
import { financed, property, values } from './helpers';

const flat: Assumptions = { appreciation: 0, rentGrowth: 0, inflation: 0, vacancyRate: 0, expenseGrowth: 0 };

describe('rental metrics', () => {
  it('calculates gross yield from price and rent alone', () => {
    const metrics = calculateMetrics(values({ purchasePrice: 150000, monthlyRent: 750 }));
    expect(metrics.annualRent).toBe(9000);
    expect(metrics.grossYield).toBeCloseTo(6, 12);
    expect(metrics.priceToRent).toBeCloseTo(150000 / 9000, 12);
  });

  it('keeps gross yield free of vacancy, costs, market value and rent growth', () => {
    const base = calculateMetrics(values({ purchasePrice: 200000, monthlyRent: 1000 })).grossYield;
    expect(calculateMetrics(values({ ...financed, annualRentIncrease: 9, marketValue: 900000 })).grossYield).toBe(base);
  });

  it('calculates net and leveraged figures', () => {
    const metrics = calculateMetrics(values(financed));
    expect(metrics.totalCost).toBe(220000);
    expect(metrics.annualExpenses).toBe(1800);
    expect(metrics.vacancyLoss).toBeCloseTo(1200, 9);
    expect(metrics.noi).toBeCloseTo(9000, 9);
    expect(metrics.netYield).toBeCloseTo(9000 / 220000 * 100, 12);
    expect(metrics.mortgagePayment).toBe(500);
    expect(metrics.monthlyCashFlow).toBeCloseTo(250, 9);
    expect(metrics.annualCashFlow).toBeCloseTo(3000, 9);
    expect(metrics.initialCash).toBe(100000);
    expect(metrics.cashOnCash).toBeCloseTo(3, 12);
    expect(metrics.breakEvenRent).toBeCloseTo(7800 / 10.8, 9);
  });

  it('breaks even at the break-even rent', () => {
    const rent = calculateMetrics(values(financed)).breakEvenRent;
    expect(calculateMetrics(values({ ...financed, monthlyRent: rent })).monthlyCashFlow).toBeCloseTo(0, 9);
  });

  it('returns null rather than dividing by zero or guessing', () => {
    const empty = calculateMetrics(values());
    expect(empty.grossYield).toBeNull();
    expect(empty.netYield).toBeNull();
    expect(empty.noi).toBeNull();
    expect(calculateMetrics(values({ purchasePrice: 0, monthlyRent: 500 })).grossYield).toBeNull();
    const noRent = calculateMetrics(values({ purchasePrice: 100000, monthlyRent: 0 }));
    expect(noRent.grossYield).toBe(0);
    expect(noRent.priceToRent).toBeNull();
    expect(calculateMetrics(values({ ...financed, vacancyDays: 365 })).breakEvenRent).toBeNull();
    expect(calculateMetrics(values({ ...financed, mortgageAmount: 220000 })).cashOnCash).toBeNull();
    expect(calculateMetrics(values({ ...financed, mortgageAmount: 250000 })).cashOnCash).toBeNull();
  });

  it('leaves leveraged figures empty until the loan is described', () => {
    const metrics = calculateMetrics(values({ ...financed, interestRate: null }));
    expect(metrics.mortgagePayment).toBeNull();
    expect(metrics.monthlyCashFlow).toBeNull();
    expect(metrics.breakEvenRent).toBeNull();
    expect(metrics.netYield).not.toBeNull();
  });

  it('prefers a typed mortgage payment', () => {
    expect(calculateMetrics(values({ ...financed, monthlyPaymentOverride: 600 })).monthlyCashFlow).toBeCloseTo(150, 9);
  });
});

describe('financing', () => {
  it('matches the published annuity for 100 000 at 6% over 30 years', () => {
    expect(monthlyPayment(100000, 6, 30)).toBeCloseTo(599.5505, 4);
  });
  it('handles zero interest, zero principal, tiny rates and a zero term', () => {
    expect(monthlyPayment(120000, 0, 20)).toBe(500);
    expect(monthlyPayment(0, 5, 0)).toBe(0);
    expect(monthlyPayment(120000, 1e-9, 20)).toBeCloseTo(500, 5);
    expect(monthlyPayment(120000, 5, 0)).toBeNull();
  });
  it('pays the loan off exactly at the end of the term', () => {
    const payment = monthlyPayment(100000, 6, 10)!;
    const loan = amortize(100000, 6, payment, 12);
    expect(loan[8].balance).toBeGreaterThan(0);
    expect(loan[9].balance).toBe(0);
    expect(loan[10]).toEqual({ paid: 0, balance: 0 });
    expect(loan.reduce((sum, year) => sum + year.paid, 0)).toBeCloseTo(payment * 120, 5);
  });
  it('lets the debt grow when the payment is below the interest', () => {
    expect(paymentBelowInterest(100000, 6, 400)).toBe(true);
    expect(paymentBelowInterest(100000, 6, 501)).toBe(false);
    expect(amortize(100000, 6, 400, 1)[0].balance).toBeGreaterThan(100000);
  });
});

describe('projection', () => {
  it('compounds appreciation', () => {
    expect(appreciatedValue(100000, 2, 2)).toBeCloseTo(104040, 8);
  });

  it('starts growth in year 2', () => {
    const years = project(values({ purchasePrice: 100000, monthlyRent: 1000, monthlyMaintenance: 100 }), { ...flat, rentGrowth: 10, expenseGrowth: 5 }, 5)!;
    expect(years).toHaveLength(5);
    expect(years[0].cashFlow).toBeCloseTo(10800, 9);
    expect(years[1].rent).toBeCloseTo(13200, 9);
    expect(years[1].expenses).toBeCloseTo(1260, 9);
    expect(years[1].cumulativeRent).toBeCloseTo(25200, 9);
  });

  it('calculates total ROI from cash flow, equity and initial cash', () => {
    const year5 = project(values(financed), { ...flat, vacancyRate: 10 }, 5)![4];
    // 5 × 3 000 cash flow + 210 000 value − 90 000 loan − 100 000 cash
    expect(year5.loanBalance).toBeCloseTo(90000, 6);
    expect(year5.profit).toBeCloseTo(35000, 6);
    expect(year5.roi).toBeCloseTo(35, 9);
    expect(year5.realProfit).toBeCloseTo(35000, 6);
  });

  it('uses inflation only for profit in today\'s money', () => {
    const input = values({ purchasePrice: 100000, monthlyRent: 1000 });
    const nominal = project(input, flat, 5)![0];
    const inflated = project(input, { ...flat, inflation: 10 }, 5)![0];
    expect(inflated.profit).toBe(nominal.profit);
    expect(inflated.realProfit).toBeCloseTo(12000 / 1.1 + 100000 / 1.1 - 100000, 8);
  });

  it('stops mortgage payments after the term', () => {
    const years = project(values({ ...financed, mortgageTermYears: 5 }), flat, 10)!;
    expect(years[4].mortgagePaid).toBeCloseTo(24000, 6);
    expect(years[5].mortgagePaid).toBe(0);
  });

  it('returns null without required inputs, and a null ROI without initial cash', () => {
    expect(project(values({ purchasePrice: 1 }), flat, 5)).toBeNull();
    expect(project(values({ ...financed, interestRate: null, monthlyPaymentOverride: 500 }), flat, 5)).toBeNull();
    expect(project(values({ ...financed, mortgageAmount: 220000 }), flat, 5)![0].roi).toBeNull();
  });

  it('derives scenario defaults from the property and respects overrides', () => {
    const input = values({ annualRentIncrease: 2, vacancyDays: 3.65 });
    const overrides = emptyScenarios();
    expect(resolveAssumptions('base', overrides.base, input)).toMatchObject({ rentGrowth: 2, vacancyRate: 1 });
    expect(resolveAssumptions('conservative', overrides.conservative, input)).toMatchObject({ rentGrowth: 1, vacancyRate: 5 });
    expect(resolveAssumptions('optimistic', overrides.optimistic, input)).toMatchObject({ rentGrowth: 3, vacancyRate: 0 });
    expect(resolveAssumptions('base', { ...overrides.base, appreciation: 0 }, input).appreciation).toBe(0);
  });
});

describe('portfolio', () => {
  const items = [
    property('a', { purchasePrice: 100000, monthlyRent: 1000 }),
    property('b', { purchasePrice: 300000, monthlyRent: 1000, marketValue: 350000, acquisitionCosts: 20000 }),
    property('c', { purchasePrice: 50000 })
  ].map(analyse);

  it('totals complete properties and weights the averages', () => {
    const summary = summarise(items);
    expect(summary).toMatchObject({ count: 3, incomplete: 1, totalValue: 450000, investedCapital: 420000, monthlyRent: 2000, annualRent: 24000, monthlyCashFlow: 2000 });
    expect(summary.grossYield).toBeCloseTo(6, 12);
    expect(summary.netYield).toBeCloseTo(24000 / 420000 * 100, 12);
    expect(summarise([]).grossYield).toBeNull();
  });

  it('sorts with missing figures last in both directions', () => {
    const ids = (direction: 'asc' | 'desc') => sortProperties(items, 'grossYield', direction).map(item => item.property.id);
    expect(ids('desc')).toEqual(['a', 'b', 'c']);
    expect(ids('asc')).toEqual(['b', 'a', 'c']);
    expect(sortProperties(items, 'purchasePrice', 'asc').map(item => item.property.id)).toEqual(['c', 'a', 'b']);
  });
});

describe('comparison', () => {
  it('marks low costs and high returns as best', () => {
    const rows = compare([property('a', { purchasePrice: 100000, monthlyRent: 500 }), property('b', { purchasePrice: 200000, monthlyRent: 1500 })].map(analyse));
    const best = Object.fromEntries(rows.map(row => [row.metric, row.best]));
    expect(best).toEqual({ purchasePrice: [0], totalCost: [0], monthlyRent: [1], grossYield: [1], netYield: [1], monthlyCashFlow: [1], cashOnCash: [1] });
  });
  it('marks nothing on a full tie or with fewer than two known values', () => {
    const same = property('a', { purchasePrice: 100000, monthlyRent: 500 });
    expect(compare([same, same].map(analyse)).every(row => row.best.length === 0)).toBe(true);
    expect(compare([same, property('b')].map(analyse)).every(row => row.best.length === 0)).toBe(true);
  });
});
