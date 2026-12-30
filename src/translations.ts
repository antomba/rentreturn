import type { Language } from './calculator';

const en = {
  title: 'Rental yield calculator', input: 'Property', price: 'Purchase price', rent: 'Monthly rent', result: 'Annual rental yield',
  reset: 'Reset', language: 'Language', invalid: 'Enter a positive number, such as 200 000.', zeroPrice: 'Enter a price above zero.'
};
export type Text = typeof en;

export const translations: Record<Language, Text> = {
  EN: en,
  EE: {
    title: 'Üüritootluse kalkulaator', input: 'Kinnisvara', price: 'Ostuhind', rent: 'Üür kuus', result: 'Üüritootlus aastas',
    reset: 'Lähtesta', language: 'Keel', invalid: 'Sisesta positiivne arv, näiteks 200 000.', zeroPrice: 'Sisesta nullist suurem hind.'
  },
  RU: {
    title: 'Калькулятор доходности аренды', input: 'Недвижимость', price: 'Цена покупки', rent: 'Аренда в месяц', result: 'Доходность аренды в год',
    reset: 'Сбросить', language: 'Язык', invalid: 'Введите положительное число, например 200 000.', zeroPrice: 'Введите цену больше нуля.'
  }
};
export const HTML_LANG: Record<Language, string> = { EN: 'en', EE: 'et', RU: 'ru' };
