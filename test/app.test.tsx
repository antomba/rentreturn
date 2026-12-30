import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { formatAmount, formatPercent, grossYield, parseAmount, parsePercent, priceForYield, tidyAmount } from '../src/calculator';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('calculation', () => {
  it('divides annual rent by price without rounding', () => {
    expect(grossYield(150000, 750)).toBeCloseTo(6, 12);
    expect(grossYield(189000, 850)).toBeCloseTo(10200 / 1890, 12);
    expect(grossYield(100000, 0)).toBe(0);
    expect(grossYield(0, 500)).toBeNull();
  });
  it('finds the price for a wanted yield, and back again', () => {
    expect(priceForYield(1000, 6)).toBe(200000);
    expect(grossYield(priceForYield(850, 5.4)!, 850)).toBeCloseTo(5.4, 12);
    expect(priceForYield(1000, 0)).toBeNull();
    expect(formatAmount(priceForYield(850, 5.4)!, 'EN')).toBe('188 888.89');
    expect(formatAmount(1234.5, 'EE')).toBe('1 234,50');
    expect(formatAmount(200000, 'EN')).toBe('200 000');
  });
  it('reads percentages without thousands groups', () => {
    expect(parsePercent('5,25')).toEqual({ state: 'valid', value: 5.25 });
    expect(parsePercent('6 %')).toEqual({ state: 'valid', value: 6 });
    expect(parsePercent('')).toEqual({ state: 'empty' });
    for (const text of ['5,125', '-1', 'x', '%']) expect(parsePercent(text).state).toBe('invalid');
  });
  it('shows two decimals in the format of the language', () => {
    expect(formatPercent(5.39682, 'EN')).toBe('5.40');
    expect(formatPercent(5.39682, 'EE')).toBe('5,40');
  });
});

describe('amounts', () => {
  it.each([['200000', 200000], ['200 000,50', 200000.5], ['200\u00a0000.5', 200000.5], ['200,000', 200000], ['1,200,000.50', 1200000.5], ['€850', 850], ['12.', 12], ['0', 0]])(
    'reads %s', (text, value) => {
      expect(parseAmount(text)).toEqual({ state: 'valid', value });
      expect(parseAmount(tidyAmount(text))).toEqual({ state: 'valid', value });
    });
  it.each(['-5', '1.500', '12 34', '1e5', 'abc', '€', '1,2,3'])('rejects %s', text => {
    expect(parseAmount(text).state).toBe('invalid');
    expect(tidyAmount(text)).toBe(text);
  });
  it('groups thousands', () => expect(tidyAmount('1234567,5')).toBe('1 234 567,5'));
});

describe('app', () => {
  const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const value = (label: string) => screen.getByLabelText<HTMLInputElement>(label).value;
  const PRICE = 'Purchase price', RENT = 'Monthly rent', YIELD = 'Annual rental yield';

  it('calculates the yield from a price', () => {
    render(<App />);
    type(PRICE, '200000');
    expect(value(YIELD)).toBe('');
    type(RENT, '1000');
    expect(value(YIELD)).toBe('6.00');
    expect(screen.getByRole('status').textContent).toBe('Annual rental yield: 6.00%');
  });

  it('calculates the price from a yield, and keeps the last typed one fixed', () => {
    render(<App />);
    type(RENT, '1000');
    type(YIELD, '5');
    expect(value(PRICE)).toBe('240 000');
    type(RENT, '2000');
    expect(value(YIELD)).toBe('5');
    expect(value(PRICE)).toBe('480 000');
    type(PRICE, '400000');
    expect(value(YIELD)).toBe('6.00');
    type(RENT, '1000');
    expect(value(PRICE)).toBe('400000');
    expect(value(YIELD)).toBe('3.00');
  });

  it('resets everything', () => {
    render(<App />);
    type(RENT, '1000');
    type(YIELD, '5');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect([value(PRICE), value(RENT), value(YIELD)]).toEqual(['', '', '']);
    expect(document.activeElement).toBe(screen.getByLabelText(PRICE));
  });

  it('explains input it cannot use', () => {
    render(<App />);
    type(RENT, '1000');
    type(PRICE, '-200000');
    expect(screen.getByText(/Enter a positive number/)).toBeTruthy();
    type(PRICE, '0');
    expect(screen.getByText('Enter a price above zero.')).toBeTruthy();
    expect(value(YIELD)).toBe('');
    type(YIELD, '0');
    expect(screen.getByText('Enter a yield above zero.')).toBeTruthy();
    expect(value(PRICE)).toBe('');
  });

  it('remembers the language', () => {
    const first = render(<App />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Language' }), { target: { value: 'EE' } });
    first.unmount();
    render(<App />);
    expect(screen.getByLabelText('Ostuhind')).toBeTruthy();
    expect(document.documentElement.lang).toBe('et');
  });
});
