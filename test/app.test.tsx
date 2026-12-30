import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { formatPercent, grossYield, parseAmount, tidyAmount } from '../src/calculator';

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
  it('shows two decimals in the format of the language', () => {
    expect(formatPercent(5.39682, 'EN')).toBe('5.40%');
    expect(formatPercent(5.39682, 'EE')).toBe('5,40%');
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
  const result = () => screen.getByRole('status').textContent;

  it('shows the yield once both amounts are entered, and resets', () => {
    render(<App />);
    expect(result()).toBe('—');
    type('Purchase price', '200000');
    expect(result()).toBe('—');
    type('Monthly rent', '1000');
    expect(result()).toBe('6.00%');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(result()).toBe('—');
    expect(screen.getByLabelText<HTMLInputElement>('Monthly rent').value).toBe('');
    expect(document.activeElement).toBe(screen.getByLabelText('Purchase price'));
  });

  it('explains amounts it cannot use', () => {
    render(<App />);
    type('Monthly rent', '1000');
    type('Purchase price', '-200000');
    expect(screen.getByText(/Enter a positive number/)).toBeTruthy();
    type('Purchase price', '0');
    expect(screen.getByText('Enter a price above zero.')).toBeTruthy();
    expect(result()).toBe('—');
  });

  it('remembers the language', () => {
    const first = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'EE' }));
    first.unmount();
    render(<App />);
    expect(screen.getByLabelText('Ostuhind')).toBeTruthy();
    expect(document.documentElement.lang).toBe('et');
  });
});
