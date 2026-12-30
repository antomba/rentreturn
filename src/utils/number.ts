export type ParsedNumber = { state: 'empty' } | { state: 'invalid' } | { state: 'valid'; value: number };

const SPACES = /[ \u00a0\u202f]/g;

/**
 * Reads a typed or pasted number. A comma or period is a decimal separator; spaces group thousands.
 * With at most two decimals, comma groups (200,000 or 1,200,000.50) are also unambiguous and accepted.
 */
export function parseDecimal(input: string, maxDecimals: number): ParsedNumber {
  let text = input.trim().replace(/^€\s*|\s*[€%]$/g, '').replace(/^\u2212/, '-').trim();
  if (!text) return { state: input.trim() ? 'invalid' : 'empty' };
  const negative = text.startsWith('-');
  if (negative) text = text.slice(1).trim();
  if (maxDecimals < 3 && /^[1-9]\d{0,2}(?:,\d{3})+(?:\.\d*)?$/.test(text)) text = text.replace(/,/g, '');
  const match = /^(\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[.,](\d*))?$/.exec(text);
  if (!match || (match[2]?.length ?? 0) > maxDecimals) return { state: 'invalid' };
  const value = Number(`${match[1].replace(SPACES, '')}.${match[2] || '0'}`);
  if (!Number.isFinite(value)) return { state: 'invalid' };
  return { state: 'valid', value: negative && value !== 0 ? -value : value };
}
