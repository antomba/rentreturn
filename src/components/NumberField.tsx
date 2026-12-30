import { useId } from 'react';
import { useI18n } from '../hooks/useApp';
import { formatInput } from '../utils/format';
import { validateField, type FieldError, type FieldSpec } from '../utils/validation';

interface Props {
  label: string;
  spec: FieldSpec;
  value: string;
  onChange(value: string): void;
  error?: FieldError;
  hint?: string;
  placeholder?: string;
  required?: boolean;
  /** Large type for the inputs that matter most. */
  prominent?: boolean;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
}

export function NumberField({ label, spec, value, onChange, error, hint, placeholder, required, prominent, hideLabel }: Props) {
  const id = useId();
  const { t, language } = useI18n();
  const unit = { money: '€', percent: '%', days: t('daysUnit'), years: t('yearsUnit') }[spec.kind];
  const limits = { min: formatInput(spec.min, language, 2), max: formatInput(spec.max, language, 2) };
  const message = !error ? null
    : error === 'negative' ? t('errorNegative')
    : error === 'range' ? t('errorRange', limits)
    : t('errorFormat', { example: formatInput(spec.kind === 'money' ? 200000 : spec.decimals ? 2.5 : 25, language, 2) });
  const describedBy = [message && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;

  const tidy = () => {
    const checked = validateField(spec, value);
    if (checked.value !== null) {
      const text = formatInput(checked.value, language, spec.decimals);
      if (text !== value) onChange(text);
    }
  };

  return (
    <div className="flex min-w-0 flex-col">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-2 block text-xs font-semibold'}>
        {label}{required && <span aria-hidden="true" className="text-accent"> *</span>}
      </label>
      <div className="relative mt-auto">
        <input id={id} type="text" inputMode={spec.min < 0 ? 'text' : 'decimal'} autoComplete="off" spellCheck={false} aria-required={required}
          value={value} placeholder={placeholder} onChange={event => onChange(event.target.value)} onBlur={tidy}
          aria-invalid={Boolean(error)} aria-describedby={describedBy}
          className={`field tabular-nums ${spec.kind === 'money' || spec.kind === 'percent' ? 'pr-9!' : 'pr-16!'} ${prominent ? 'min-h-14! text-[22px]! tracking-tight' : ''}`} />
        <span aria-hidden="true" className={`pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muted ${prominent ? 'text-lg' : 'text-sm'}`}>{unit}</span>
      </div>
      {message && <p id={`${id}-error`} className="mt-2 text-xs leading-normal text-negative">{message}</p>}
      {hint && <p id={`${id}-hint`} className="mt-2 text-xs leading-normal text-muted">{hint}</p>}
    </div>
  );
}
