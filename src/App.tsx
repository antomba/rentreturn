import { useEffect, useRef, useState, type Ref } from 'react';
import { formatPercent, grossYield, parseAmount, tidyAmount, type Language } from './calculator';
import { HTML_LANG, translations } from './translations';

const LANGUAGE_KEY = 'rentreturn.language';
const LANGUAGES: Language[] = ['EN', 'EE', 'RU'];

function loadLanguage(): Language {
  try {
    return LANGUAGES.find(language => language === localStorage.getItem(LANGUAGE_KEY)) ?? 'EN';
  } catch {
    return 'EN';
  }
}

interface AmountFieldProps {
  id: string;
  label: string;
  value: string;
  error: string | null;
  onChange(value: string): void;
  ref?: Ref<HTMLInputElement>;
}

function AmountField({ id, label, value, error, onChange, ref }: AmountFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2.5 block text-xs font-semibold">{label}</label>
      <div className="relative">
        <input ref={ref} id={id} type="text" inputMode="decimal" autoComplete="off" spellCheck={false} value={value}
          onChange={event => onChange(event.target.value)} onBlur={() => onChange(tidyAmount(value))}
          aria-invalid={error !== null} aria-describedby={error ? `${id}-error` : undefined}
          className={`min-h-14 w-full rounded-[9px] border bg-surface py-3 pr-11 pl-4 text-2xl tracking-tight tabular-nums ${error ? 'border-negative' : 'border-line'}`} />
        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xl text-muted">€</span>
      </div>
      {error && <p id={`${id}-error`} className="mt-2 text-xs leading-normal text-negative">{error}</p>}
    </div>
  );
}

const Step = ({ number }: { number: string }) => (
  <span aria-hidden="true" className="grid h-[23px] w-[25px] place-items-center rounded-[5px] border border-panel-line text-[10px] tracking-wide text-muted">{number}</span>
);

export function App() {
  const [language, setLanguage] = useState(loadLanguage);
  const [price, setPrice] = useState('');
  const [rent, setRent] = useState('');
  const priceRef = useRef<HTMLInputElement>(null);
  const t = translations[language];

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[language];
    document.title = `Rentreturn · ${t.title}`;
  }, [language, t]);

  const chooseLanguage = (next: Language) => {
    setLanguage(next);
    try {
      localStorage.setItem(LANGUAGE_KEY, next);
    } catch { /* The choice then lasts until the page closes. */ }
  };
  const reset = () => {
    setPrice('');
    setRent('');
    priceRef.current?.focus();
  };

  const parsedPrice = parseAmount(price);
  const parsedRent = parseAmount(rent);
  const result = parsedPrice.state === 'valid' && parsedRent.state === 'valid' ? grossYield(parsedPrice.value, parsedRent.value) : null;
  const priceError = parsedPrice.state === 'invalid' ? t.invalid : parsedPrice.state === 'valid' && parsedPrice.value === 0 ? t.zeroPrice : null;

  return (
    <div className="mx-auto flex min-h-svh max-w-[920px] flex-col pr-[max(16px,env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)] pl-[max(16px,env(safe-area-inset-left))]">
      <header className="flex min-h-[85px] items-center justify-between gap-4 border-b border-line pt-[env(safe-area-inset-top)] sm:min-h-[108px]">
        <div className="flex items-center gap-2.5 text-xl font-bold tracking-[-0.8px] sm:text-[23px]">
          <svg aria-hidden="true" viewBox="0 0 512 512" className="size-[34px]"><rect width="512" height="512" rx="150" fill="#254c3b" /><path d="M166 354V166h52v32c13-24 35-37 64-37 9 0 16 1 23 3v53c-8-2-16-3-25-3-39 0-61 22-61 64v76z" fill="#f4f5f0" /><circle cx="336" cy="331" r="23" fill="#bdcda5" /></svg>
          <span>rentreturn<span className="text-accent">.</span></span>
        </div>
        <div role="group" aria-label={t.language} className="flex">
          {LANGUAGES.map(item => (
            <button key={item} type="button" lang={HTML_LANG[item]} aria-pressed={item === language} onClick={() => chooseLanguage(item)}
              className={`min-h-11 min-w-11 rounded-[9px] text-xs font-semibold ${item === language ? 'underline decoration-2 underline-offset-[6px]' : 'text-muted hover:text-ink'}`}>{item}</button>
          ))}
        </div>
      </header>

      <main className="flex-1 py-6 sm:py-8">
        <h1 className="sr-only">{t.title}</h1>
        <div className="mx-auto grid max-w-[460px] overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_12px_35px_#263c2c08] md:max-w-none md:grid-cols-2">
          <section aria-labelledby="input-heading" className="p-[26px] pb-4 sm:px-[34px] sm:pt-[33px]">
            <div className="mb-7 flex items-center gap-2.5"><Step number="01" /><h2 id="input-heading" className="text-[13px] font-semibold">{t.input}</h2><span className="ml-auto text-[10px] tracking-widest text-muted">EUR</span></div>
            <div className="space-y-6">
              <AmountField ref={priceRef} id="price" label={t.price} value={price} onChange={setPrice} error={priceError} />
              <AmountField id="rent" label={t.rent} value={rent} onChange={setRent} error={parsedRent.state === 'invalid' ? t.invalid : null} />
            </div>
            <button type="button" onClick={reset} className="mt-3 min-h-11 text-xs font-semibold text-muted underline-offset-4 hover:text-ink hover:underline">{t.reset}</button>
          </section>
          <section aria-labelledby="result-heading" className="flex flex-col bg-panel p-[26px] sm:p-[34px]">
            <div className="flex items-center gap-2.5"><Step number="02" /><h2 id="result-heading" className="text-[13px] font-semibold">{t.result}</h2></div>
            <output htmlFor="price rent" className="my-auto block pt-6 pb-2 md:pb-6 text-6xl font-semibold tracking-tighter break-words">{result === null ? '—' : formatPercent(result, language)}</output>
          </section>
        </div>
      </main>
    </div>
  );
}
