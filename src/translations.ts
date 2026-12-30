import type { Language } from './calculator';

const en = {
  title: 'Rental yield calculator', input: 'Property', output: 'Return', price: 'Purchase price', rent: 'Monthly rent', result: 'Annual rental yield',
  reset: 'Reset', language: 'Language', calculated: 'Calculated',
  yieldHint: 'Or type a target yield to get the matching price.', priceHint: 'The purchase price is calculated from this yield.',
  invalid: 'Enter a positive number, such as 200 000.', invalidYield: 'Enter a percentage, such as 5.5.', zeroPrice: 'Enter a price above zero.', zeroYield: 'Enter a yield above zero.'
};
export type Text = typeof en;

export const translations: Record<Language, Text> = {
  EN: en,
  EE: {
    title: 'Üüritootluse kalkulaator', input: 'Kinnisvara', output: 'Tootlus', price: 'Ostuhind', rent: 'Üür kuus', result: 'Üüritootlus aastas',
    reset: 'Lähtesta', language: 'Keel', calculated: 'Arvutatud',
    yieldHint: 'Või sisesta soovitud tootlus, et näha sobivat hinda.', priceHint: 'Ostuhind on arvutatud selle tootluse järgi.',
    invalid: 'Sisesta positiivne arv, näiteks 200 000.', invalidYield: 'Sisesta protsent, näiteks 5,5.', zeroPrice: 'Sisesta nullist suurem hind.', zeroYield: 'Sisesta nullist suurem tootlus.'
  },
  RU: {
    title: 'Калькулятор доходности аренды', input: 'Недвижимость', output: 'Доходность', price: 'Цена покупки', rent: 'Аренда в месяц', result: 'Доходность аренды в год',
    reset: 'Сбросить', language: 'Язык', calculated: 'Рассчитано',
    yieldHint: 'Или введите желаемую доходность, чтобы узнать цену.', priceHint: 'Цена покупки рассчитана по этой доходности.',
    invalid: 'Введите положительное число, например 200 000.', invalidYield: 'Введите процент, например 5,5.', zeroPrice: 'Введите цену больше нуля.', zeroYield: 'Введите доходность больше нуля.'
  }
};
export const HTML_LANG: Record<Language, string> = { EN: 'en', EE: 'et', RU: 'ru' };
export const LANGUAGE_NAMES: Record<Language, string> = { EN: 'English', EE: 'Eesti', RU: 'Русский' };
