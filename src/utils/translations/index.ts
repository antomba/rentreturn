import type { Language } from '../../types';
import { en, type TranslationKey, type Translations } from './en';
import { et } from './et';
import { ru } from './ru';

export type { TranslationKey } from './en';
export const translations: Record<Language, Translations> = { EN: en, EE: et, RU: ru };
export const HTML_LANG: Record<Language, string> = { EN: 'en', EE: 'et', RU: 'ru' };

export function translate(language: Language, key: TranslationKey, params: Record<string, string | number> = {}): string {
  return translations[language][key].replace(/\{(\w+)\}/g, (match, name: string) => name in params ? String(params[name]) : match);
}
