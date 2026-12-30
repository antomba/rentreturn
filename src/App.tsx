import { useEffect, useRef, useState, type Ref } from 'react';
import { formatAmount, formatPercent, grossYield, parseAmount, parsePercent, priceForYield, tidyAmount, type Language } from './calculator';
import { HTML_LANG, LANGUAGE_NAMES, translations } from './translations';

const LANGUAGE_KEY = 'rentreturn.language';
const LANGUAGES: Language[] = ['EN', 'EE', 'RU'];

function loadLanguage(): Language {
  try {
    return LANGUAGES.find(language => language === localStorage.getItem(LANGUAGE_KEY)) ?? 'EN';
  } catch {
    return 'EN';
  }
}

interface NumberFieldProps {
  id: string;
  label: string;
  unit: string;
  value: string;
  error: string | null;
  onChange(value: string): void;
  onBlur?(): void;
  /** Shown on a field that holds a result. Typing there makes it an input. */
  calculated?: string | null;
  hint?: string;
  ref?: Ref<HTMLInputElement>;
}

function NumberField({ id, label, unit, value, error, onChange, onBlur, calculated, hint, ref }: NumberFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <div className="mb-2.5 flex h-4 items-center justify-between gap-3">
        <label htmlFor={id} className="text-xs font-semibold">{label}</label>
        {calculated && <span aria-hidden="true" className="text-[11px] font-semibold text-accent-ink">{calculated}</span>}
      </div>
      <div className="relative">
        <input ref={ref} id={id} type="text" inputMode="decimal" autoComplete="off" spellCheck={false} value={value}
          onChange={event => onChange(event.target.value)} onBlur={onBlur}
          // A result is replaced as a whole, not edited digit by digit.
          onFocus={event => { if (calculated) event.currentTarget.select(); }}
          aria-invalid={error !== null} aria-describedby={describedBy}
          className={`min-h-14 w-full rounded-[9px] border py-3 pr-11 pl-4 text-2xl tracking-tight tabular-nums ${calculated ? 'bg-panel' : 'bg-surface'} ${error ? 'border-negative' : calculated ? 'border-dashed border-accent' : 'border-line'}`} />
        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xl text-muted">{unit}</span>
      </div>
      {error ? <p id={`${id}-error`} className="mt-2 text-xs leading-normal text-negative">{error}</p>
        : hint && <p id={`${id}-hint`} className="mt-2.5 text-xs leading-normal text-muted">{hint}</p>}
    </div>
  );
}

const Step = ({ number }: { number: string }) => (
  <span aria-hidden="true" className="grid h-[23px] w-[25px] place-items-center rounded-[5px] border border-panel-line text-[10px] tracking-wide text-muted">{number}</span>
);

export function App() {
  const [language, setLanguage] = useState(loadLanguage);
  const [rent, setRent] = useState('');
  // Price and yield depend on each other. The one typed last is the input; the other is the result.
  const [source, setSource] = useState<'price' | 'yield'>('price');
  const [typed, setTyped] = useState('');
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
    setSource('price');
    setTyped('');
    setRent('');
    priceRef.current?.focus();
  };

  const enter = (field: typeof source) => (value: string) => {
    setSource(field);
    setTyped(value);
  };

  const parsedRent = parseAmount(rent);
  const parsedTyped = source === 'price' ? parseAmount(typed) : parsePercent(typed);
  const result = parsedRent.state !== 'valid' || parsedTyped.state !== 'valid' ? null
    : source === 'price' ? grossYield(parsedTyped.value, parsedRent.value) : priceForYield(parsedRent.value, parsedTyped.value);
  const resultText = result === null ? '' : source === 'price' ? formatPercent(result, language) : formatAmount(result, language);
  const typedError = parsedTyped.state === 'invalid' ? (source === 'price' ? t.invalid : t.invalidYield)
    : parsedTyped.state === 'valid' && parsedTyped.value === 0 ? (source === 'price' ? t.zeroPrice : t.zeroYield) : null;
  const field = (name: typeof source) => ({
    id: name,
    value: source === name ? typed : resultText,
    error: source === name ? typedError : null,
    calculated: source !== name && result !== null ? t.calculated : null,
    onChange: enter(name)
  });

  return (
    <div className="mx-auto flex min-h-svh max-w-[920px] flex-col pr-[max(16px,env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)] pl-[max(16px,env(safe-area-inset-left))]">
      <header className="flex min-h-[72px] items-center justify-between gap-4 border-b border-line pt-[env(safe-area-inset-top)] sm:min-h-[108px]">
        <div className="flex items-center gap-2.5 text-xl font-bold tracking-[-0.8px] sm:text-[23px]">
          <svg aria-hidden="true" viewBox="0 0 512 512" className="size-[34px]"><rect width="512" height="512" rx="150" fill="#254c3b" /><path d="M166 354V166h52v32c13-24 35-37 64-37 9 0 16 1 23 3v53c-8-2-16-3-25-3-39 0-61 22-61 64v76z" fill="#f4f5f0" /><circle cx="336" cy="331" r="23" fill="#bdcda5" /></svg>
          <span>rentreturn<span className="text-accent">.</span></span>
        </div>
        <div className="relative">
          <select aria-label={t.language} value={language} onChange={event => chooseLanguage(event.target.value as Language)}
            className="min-h-11 cursor-pointer appearance-none rounded-[9px] border border-line bg-surface py-2 pr-10 pl-4 text-base font-semibold sm:text-sm">
            {LANGUAGES.map(item => <option key={item} value={item} lang={HTML_LANG[item]}>{LANGUAGE_NAMES[item]}</option>)}
          </select>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted"><path d="m6 8 4 4 4-4" /></svg>
        </div>
      </header>

      <main className="flex-1 py-4 sm:py-8">
        <h1 className="sr-only">{t.title}</h1>
        <div className="mx-auto grid max-w-[460px] overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_12px_35px_#263c2c08] md:max-w-none md:grid-cols-2">
          <section aria-labelledby="input-heading" className="px-[26px] py-5 sm:px-[34px] sm:py-[33px]">
            <div className="mb-5 flex sm:mb-7 items-center gap-2.5"><Step number="01" /><h2 id="input-heading" className="text-[13px] font-semibold">{t.input}</h2><span className="ml-auto text-[10px] tracking-widest text-muted">EUR</span></div>
            <div className="space-y-5 sm:space-y-6">
              <NumberField ref={priceRef} {...field('price')} label={t.price} unit="€" onBlur={() => { if (source === 'price') setTyped(tidyAmount(typed)); }} />
              <NumberField id="rent" label={t.rent} unit="€" value={rent} onChange={setRent} onBlur={() => setRent(tidyAmount(rent))} error={parsedRent.state === 'invalid' ? t.invalid : null} />
            </div>
            <button type="button" onClick={reset} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-[9px] border border-line bg-panel text-sm font-semibold hover:border-accent sm:mt-6">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-[17px]"><path d="M4 4v5h5M4.6 14.5A8 8 0 1 0 6 6.7L4 9" /></svg>
              {t.reset}
            </button>
          </section>
          <section className="flex flex-col bg-panel px-[26px] py-5 sm:px-[34px] sm:pt-[33px]">
            <div className="mb-5 flex sm:mb-7 items-center gap-2.5">
              <Step number="02" /><h2 className="text-[13px] font-semibold">{t.output}</h2>
            </div>
            <NumberField {...field('yield')} label={t.result} unit="%" hint={source === 'price' ? t.yieldHint : t.priceHint} />
            <p role="status" className="sr-only">{result !== null && (source === 'price' ? `${t.result}: ${resultText}%` : `${t.price}: ${resultText} €`)}</p>
          </section>
        </div>
      </main>
    </div>
  );
}
