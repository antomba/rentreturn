export type Language = 'EN' | 'EE' | 'RU';
export type Amount = { state: 'empty' } | { state: 'invalid' } | { state: 'valid'; value: number };

const LOCALES: Record<Language, string> = { EN: 'en-GB', EE: 'et-EE', RU: 'ru-RU' };

/**
 * Reads an amount of zero or more with up to two decimals. A comma or period separates decimals and
 * spaces group thousands. Comma groups (200,000) are accepted because they cannot be decimals.
 */
export function parseAmount(input: string): Amount {
  let text = input.trim();
  if (!text) return { state: 'empty' };
  text = text.replace(/^€\s*|\s*€$/g, '');
  if (/^[1-9]\d{0,2}(,\d{3})+(\.\d{0,2})?$/.test(text)) text = text.replace(/,/g, '');
  if (!/^(\d+|\d{1,3}([ \u00a0\u202f]\d{3})+)([.,]\d{0,2})?$/.test(text)) return { state: 'invalid' };
  return { state: 'valid', value: Number(text.replace(/[ \u00a0\u202f]/g, '').replace(',', '.')) };
}

/** Annual rent as a percentage of the price, unrounded. Null without a price above zero. */
export function grossYield(price: number, monthlyRent: number): number | null {
  return price > 0 ? (monthlyRent * 12 / price) * 100 : null;
}

/** The price at which a monthly rent gives the wanted yield, unrounded. Null without a yield above zero. */
export function priceForYield(monthlyRent: number, yieldPercent: number): number | null {
  return yieldPercent > 0 ? (monthlyRent * 12 * 100) / yieldPercent : null;
}

/** Reads a percentage of zero or more. Unlike amounts, it never has thousands groups. */
export function parsePercent(input: string): Amount {
  const text = input.trim().replace(/\s*%$/, '');
  if (!text && !input.trim()) return { state: 'empty' };
  return /^\d+([.,]\d{0,2})?$/.test(text) ? { state: 'valid', value: Number(text.replace(',', '.')) } : { state: 'invalid' };
}

export function formatPercent(value: number, language: Language): string {
  return new Intl.NumberFormat(LOCALES[language], { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }).format(value);
}

/** Editable amount text, rounded to cents. Whole euros have no decimals. */
export function formatAmount(value: number, language: Language): string {
  const text = value.toFixed(2).replace(/\.00$/, '');
  return tidyAmount(language === 'EN' ? text : text.replace('.', ','));
}

/** Groups thousands with spaces. Text that is not a valid amount stays as typed. */
export function tidyAmount(input: string): string {
  if (parseAmount(input).state !== 'valid') return input;
  let text = input.replace(/[€\s]/g, '');
  if (/,\d{3}/.test(text)) text = text.replace(/,/g, '');
  return text.replace(/[.,]$/, '').replace(/^\d+/, whole => whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
}
