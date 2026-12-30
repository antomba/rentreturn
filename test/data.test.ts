import { describe, expect, it, vi } from 'vitest';
import { emptyValues } from '../src/calculations/defaults';
import { mergeProperties, parseBackup, serialiseBackup } from '../src/services/backup';
import { exampleProperties } from '../src/services/examples';
import { KEYS, loadDraft, loadProperties, loadSettings, saveDraft, saveProperties, saveSettings } from '../src/services/storage';
import { draftFromProperty, emptyDraft, evaluateDraft, isDirty, reformatDraft } from '../src/utils/draft';
import { formatInput, formatMoney, formatPercent } from '../src/utils/format';
import { parseDecimal } from '../src/utils/number';
import { translations } from '../src/utils/translations';
import { FIELD_SPECS, reviewInputs, validateField } from '../src/utils/validation';
import { financed, property, values } from './helpers';

const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ').replace(/\u2212/g, '-');

describe('number input', () => {
  it.each([
    ['200000', 200000], ['200 000,50', 200000.5], ['200\u00a0000.5', 200000.5], ['200,000', 200000], ['1,200,000.50', 1200000.5],
    ['€200,000.00', 200000], ['850 €', 850], ['12,5', 12.5], ['12.', 12], ['0', 0], ['-5', -5], ['\u22125', -5], ['-0', 0]
  ])('reads %s', (text, value) => expect(parseDecimal(text, 2)).toEqual({ state: 'valid', value }));
  it.each(['1.500', '12 34', '1e5', 'abc', '1,2,3', '1.234,5', '€', '-', '0,123'])('rejects %s as money', text => expect(parseDecimal(text, 2).state).toBe('invalid'));
  it('treats a comma as decimal in rates and blank text as empty', () => {
    expect(parseDecimal('2,345', 3)).toEqual({ state: 'valid', value: 2.345 });
    expect(parseDecimal('  ', 2)).toEqual({ state: 'empty' });
  });
});

describe('validation', () => {
  it('prevents negative prices and out-of-range values', () => {
    expect(validateField(FIELD_SPECS.purchasePrice, '-1')).toEqual({ value: null, error: 'negative' });
    expect(validateField(FIELD_SPECS.vacancyDays, '366').error).toBe('range');
    expect(validateField(FIELD_SPECS.mortgageTermYears, '0').error).toBe('range');
    expect(validateField(FIELD_SPECS.annualRentIncrease, '-2').value).toBe(-2);
  });
  it('names missing inputs', () => {
    expect(reviewInputs(values()).required).toEqual(['purchasePrice', 'monthlyRent']);
    expect(reviewInputs(values()).financing).toEqual([]);
    expect(reviewInputs(values({ mortgageAmount: 1 })).financing).toEqual(['interestRate', 'mortgageTermYears']);
    expect(reviewInputs(values(financed)).blankCosts).toEqual([]);
  });
  it('warns about inconsistent financing', () => {
    expect(reviewInputs(values(financed)).warnings).toEqual([]);
    expect(reviewInputs(values({ ...financed, downPayment: 50000 })).warnings).toEqual([{ kind: 'downPayment', expected: 80000 }]);
    expect(reviewInputs(values({ ...financed, interestRate: 6, monthlyPaymentOverride: 500 })).warnings).toEqual([{ kind: 'belowInterest' }]);
    expect(reviewInputs(values({ ...financed, downPayment: null, mortgageAmount: 220000 })).warnings).toEqual([{ kind: 'noInitialCash' }]);
  });
});

describe('formatting', () => {
  it('rounds to two decimals only for display', () => {
    expect(plain(formatMoney(1234.565, 'EN'))).toBe('€1,234.57');
    expect(plain(formatMoney(1234.5, 'EE'))).toBe('1 234,50 €');
    expect(plain(formatMoney(-1234.5, 'RU'))).toBe('-1 234,50 €');
    expect(formatPercent(5.142857, 'EN')).toBe('5.14%');
    expect(formatPercent(null, 'EN')).toBe('—');
    expect(formatPercent(-0.0001, 'EN')).toBe('0.00%');
  });
  it('writes input text that reads back to the same value', () => {
    for (const value of [0, 5.25, 1234567.89, -2.5]) {
      for (const language of ['EN', 'EE', 'RU'] as const) expect(parseDecimal(formatInput(value, language, 2), 2)).toEqual({ state: 'valid', value });
    }
  });
});

describe('storage', () => {
  it('keeps properties, settings and the unsaved draft', () => {
    const items = [property('a', financed)];
    expect(loadProperties()).toEqual({ properties: [], status: 'ok' });
    saveProperties(items);
    expect(loadProperties()).toEqual({ properties: items, status: 'ok' });
    saveSettings({ language: 'EE', theme: 'dark', horizon: 20 });
    expect(loadSettings()).toEqual({ language: 'EE', theme: 'dark', horizon: 20 });
    const draft = { ...emptyDraft(), name: 'Half done' };
    saveDraft(draft);
    expect(loadDraft()).toEqual(draft);
  });
  it('sets unreadable data aside and keeps what it can read', () => {
    localStorage.setItem(KEYS.properties, '{broken');
    expect(loadProperties()).toEqual({ properties: [], status: 'unreadable' });
    expect(localStorage.getItem(KEYS.setAside)).toBe('{broken');
    localStorage.setItem(KEYS.properties, JSON.stringify({ version: 1, properties: [property('a'), { id: 'bad' }] }));
    const loaded = loadProperties();
    expect(loaded.status).toBe('unreadable');
    expect(loaded.properties.map(item => item.id)).toEqual(['a']);
  });
  it('falls back from invalid settings and drafts', () => {
    localStorage.setItem(KEYS.settings, '{"language":"XX","theme":1,"horizon":7}');
    localStorage.setItem(KEYS.draft, '{"fields":{"monthlyRent":5,"purchasePrice":"100"},"scenarios":null}');
    expect(loadSettings()).toEqual({ language: 'EN', theme: 'system', horizon: 10 });
    expect(loadDraft().fields).toMatchObject({ monthlyRent: '', purchasePrice: '100' });
  });
  it('reports a failed save', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    expect(saveProperties([])).toBe(false);
    spy.mockRestore();
  });
});

describe('backup', () => {
  it('round-trips every property', () => {
    const items = [...exampleProperties(), property('a', financed)];
    expect(parseBackup(serialiseBackup(items))).toEqual({ ok: true, properties: items });
  });
  it('rejects the whole file when anything is wrong', () => {
    const file = (properties: unknown[], extra = {}) => JSON.stringify({ format: 'rentreturn', version: 1, properties, ...extra });
    expect(parseBackup('nope')).toEqual({ ok: false, reason: 'format' });
    expect(parseBackup('null')).toEqual({ ok: false, reason: 'format' });
    expect(parseBackup('{"properties":[]}')).toEqual({ ok: false, reason: 'format' });
    expect(parseBackup(file([], { version: 2 }))).toEqual({ ok: false, reason: 'version' });
    const bad = { ...property('b'), values: { ...emptyValues(), purchasePrice: -5 } };
    expect(parseBackup(file([property('a'), bad]))).toEqual({ ok: false, reason: 'property', position: 2 });
    expect(parseBackup(file([property('a'), property('a')]))).toEqual({ ok: false, reason: 'property', position: 2 });
    expect(parseBackup(file([{ ...property('a'), values: { purchasePrice: '100' } }])).ok).toBe(false);
  });
  it('merges with imported versions winning', () => {
    const updated = property('b', { monthlyRent: 9 });
    expect(mergeProperties([property('a'), property('b')], [updated, property('c')])).toEqual([property('a'), updated, property('c')]);
  });
});

describe('draft', () => {
  it('round-trips a property and notices changes', () => {
    const saved = property('a', financed);
    const draft = draftFromProperty(saved, 'EE');
    expect(evaluateDraft(draft).values).toEqual(saved.values);
    expect(isDirty(draft, [saved])).toBe(false);
    expect(isDirty(emptyDraft(), [])).toBe(false);
    expect(isDirty({ ...draft, fields: { ...draft.fields, monthlyRent: '999' } }, [saved])).toBe(true);
    expect(isDirty({ ...draft, fields: { ...draft.fields, monthlyRent: 'x' } }, [saved])).toBe(true);
  });
});

describe('language switch', () => {
  it('changes decimal separators but keeps text it cannot read', () => {
    const draft = emptyDraft();
    draft.fields.interestRate = '3.9';
    draft.fields.monthlyRent = 'abc';
    expect(reformatDraft(draft, 'EE').fields).toMatchObject({ interestRate: '3,9', monthlyRent: 'abc', purchasePrice: '' });
  });
});

describe('translations', () => {
  it('keeps the same placeholders in every language', () => {
    const names = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
    for (const [key, text] of Object.entries(translations.EN)) {
      for (const language of ['EE', 'RU'] as const) expect(names(translations[language][key as keyof typeof translations.EN]), key).toEqual(names(text));
    }
  });
});
