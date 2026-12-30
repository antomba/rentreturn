import type { Language } from '../types';

export const LOCALES: Record<Language, string> = { EN: 'en-GB', EE: 'et-EE', RU: 'ru-RU' };
export const EMPTY = '—';

const cache = new Map<string, Intl.NumberFormat>();
function formatter(language: Language, key: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const id = language + key;
  let found = cache.get(id);
  if (!found) cache.set(id, found = new Intl.NumberFormat(LOCALES[language], { useGrouping: 'always', signDisplay: 'negative', ...options } as Intl.NumberFormatOptions));
  return found;
}

export function formatMoney(value: number | null, language: Language): string {
  return value === null ? EMPTY : formatter(language, 'money', { style: 'currency', currency: 'EUR' }).format(value);
}
export function formatPercent(value: number | null, language: Language): string {
  return value === null ? EMPTY : `${formatter(language, 'percent', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}%`;
}
export function formatNumber(value: number | null, language: Language): string {
  return value === null ? EMPTY : formatter(language, 'number', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}
/** Short labels for chart axes. */
export function formatAxisMoney(value: number, language: Language): string {
  return formatter(language, 'axis', { style: 'currency', currency: 'EUR', notation: 'compact', maximumFractionDigits: 1 }).format(value);
}
export function formatAxisPercent(value: number, language: Language): string {
  return `${formatter(language, 'axisPercent', { maximumFractionDigits: 1 }).format(value)}%`;
}
/** Editable text: spaces between thousands, and the decimal separator of the language. */
export function formatInput(value: number | null, language: Language, decimals: number): string {
  if (value === null) return '';
  const [whole, fraction] = String(Number(Math.abs(value).toFixed(decimals))).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${value < 0 ? '-' : ''}${grouped}${fraction ? (language === 'EN' ? '.' : ',') + fraction : ''}`;
}
