import { useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, FilePlus2, Save } from 'lucide-react';
import { project, resolveAssumptions } from '../calculations/projection';
import { calculateMetrics } from '../calculations/rental';
import { InvestmentAnalysis } from '../components/InvestmentAnalysis';
import { NumberField } from '../components/NumberField';
import { ResultsPanel } from '../components/ResultsPanel';
import { SavedProperties } from '../components/SavedProperties';
import { PageHeading, SectionHeading, signClass } from '../components/ui';
import { useApp, useI18n } from '../hooks/useApp';
import type { NumericField } from '../types';
import { evaluateDraft } from '../utils/draft';
import { formatInput } from '../utils/format';
import { FIELD_SPECS, reviewInputs } from '../utils/validation';

const SECTIONS: { title: 'costs' | 'rental' | 'expenses' | 'financing'; fields: NumericField[] }[] = [
  { title: 'costs', fields: ['renovationCosts', 'acquisitionCosts', 'marketValue'] },
  { title: 'rental', fields: ['annualRentIncrease', 'vacancyDays'] },
  { title: 'expenses', fields: ['monthlyMaintenance', 'monthlyAssociation', 'managementFees', 'annualInsurance', 'annualPropertyTax', 'otherAnnualExpenses'] },
  { title: 'financing', fields: ['downPayment', 'mortgageAmount', 'interestRate', 'mortgageTermYears', 'monthlyPaymentOverride'] }
];

function Section({ title, startOpen, children }: { title: string; startOpen: boolean; children: ReactNode }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(startOpen);
  return (
    <details open={open} onToggle={event => setOpen(event.currentTarget.open)} className="group border-t border-line">
      <summary className="flex min-h-14 list-none items-center gap-2 text-[13px] font-semibold">
        {title}<span className="text-[11px] font-normal text-muted">{t('optional')}</span>
        <ChevronDown aria-hidden="true" size={18} className="ml-auto text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="grid gap-x-4 gap-y-5 pb-7 sm:grid-cols-2">{children}</div>
    </details>
  );
}

export function CalculatorPage() {
  const { draft, setDraft, draftKey, dirty, openDraft, properties, saveDraftAsProperty, settings } = useApp();
  const { t, money, percent, language } = useI18n();
  const [status, setStatus] = useState<'name' | 'fields' | 'saved' | null>(null);
  const nameId = useId();
  const nameRef = useRef<HTMLInputElement>(null);

  const evaluated = useMemo(() => evaluateDraft(draft), [draft]);
  const { values, scenarios, errors } = evaluated;
  const metrics = useMemo(() => calculateMetrics(values), [values]);
  const review = useMemo(() => reviewInputs(values), [values]);
  const final = useMemo(
    () => project(values, resolveAssumptions('base', scenarios.base, values), settings.horizon)?.at(-1) ?? null,
    [values, scenarios.base, settings.horizon]);
  const saved = properties.find(property => property.id === draft.editingId);
  const automaticPayment = calculateMetrics({ ...values, monthlyPaymentOverride: null }).mortgagePayment;

  const change = (update: Parameters<typeof setDraft>[0]) => {
    setStatus(null);
    setDraft(update);
  };
  const field = (name: NumericField, extra: Partial<Parameters<typeof NumberField>[0]> = {}) => (
    <NumberField key={name} label={t(name)} spec={FIELD_SPECS[name]} value={draft.fields[name]} error={errors[name]}
      onChange={value => change(current => ({ ...current, fields: { ...current.fields, [name]: value } }))}
      hint={name === 'marketValue' ? t('marketValueHint') : name === 'monthlyPaymentOverride' ? t('paymentHint') : undefined}
      placeholder={name === 'monthlyPaymentOverride' && values.mortgageAmount ? formatInput(automaticPayment, language, 2) : undefined}
      {...extra} />
  );

  const save = () => {
    if (!evaluated.valid) {
      setStatus('fields');
      document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus();
    } else if (!draft.name.trim()) {
      setStatus('name');
      nameRef.current?.focus();
    } else {
      saveDraftAsProperty();
      setStatus('saved');
    }
  };

  return (
    <>
      <PageHeading title={t('calculator')}>
        <button type="button" onClick={() => { setStatus(null); openDraft(null); }} className="btn"><FilePlus2 aria-hidden="true" />{t('startNew')}</button>
        <button type="submit" form="calculator-form" className="btn btn-primary"><Save aria-hidden="true" />{t(saved ? 'saveChanges' : 'save')}</button>
      </PageHeading>
      <p className="-mt-3 mb-5 min-h-5 text-xs text-muted" role="status">
        {saved ? t('editing', { name: saved.name }) : t('newProperty')}
        {status === 'saved' ? <span className="text-positive"> · {t('saved')}</span>
          : status === 'fields' ? <span className="text-negative"> · {t('errorFix')}</span>
          : dirty && <> · {t('unsaved')}</>}
      </p>

      <div className="card grid lg:grid-cols-2">
        <form id="calculator-form" noValidate onSubmit={event => { event.preventDefault(); save(); }} className="min-w-0 p-6 sm:p-8">
          <SectionHeading step="01" title={t('property')} aside="EUR" />
          <div className="mt-6 mb-7 grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {field('purchasePrice', { prominent: true, required: true })}
            {field('monthlyRent', { prominent: true, required: true })}
            <div className="min-w-0">
              <label htmlFor={nameId} className="mb-2 block text-xs font-semibold">{t('name')}</label>
              <input ref={nameRef} id={nameId} type="text" autoComplete="off" maxLength={80} value={draft.name} className="field"
                aria-invalid={status === 'name'} aria-describedby={status === 'name' ? `${nameId}-error` : undefined}
                onChange={event => change(current => ({ ...current, name: event.target.value }))} />
              {status === 'name' && <p id={`${nameId}-error`} className="mt-2 text-xs text-negative">{t('errorName')}</p>}
            </div>
            <div className="min-w-0">
              <label htmlFor={`${nameId}-location`} className="mb-2 block text-xs font-semibold">{t('location')}</label>
              <input id={`${nameId}-location`} type="text" autoComplete="off" maxLength={80} value={draft.location} className="field"
                onChange={event => change(current => ({ ...current, location: event.target.value }))} />
            </div>
          </div>
          {SECTIONS.map(section => (
            <Section key={`${draftKey}-${section.title}`} title={t(section.title)} startOpen={section.fields.some(name => draft.fields[name] !== '')}>
              {section.fields.map(name => field(name))}
            </Section>
          ))}
        </form>
        <div className="min-w-0 rounded-b-[17px] bg-panel p-6 sm:p-8 lg:rounded-l-none lg:rounded-r-[17px]">
          <div className="lg:sticky lg:top-6"><ResultsPanel metrics={metrics} review={review} final={final} horizon={settings.horizon} /></div>
        </div>
      </div>

      <InvestmentAnalysis key={draftKey} evaluated={evaluated} />
      <SavedProperties />

      {/* On phones the results sit below the form, so the key figures stay in view while typing. */}
      {metrics.grossYield !== null && (
        <dl className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 border-t border-panel-line bg-panel px-4 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] text-center lg:hidden">
          <div><dt className="text-[10px] text-muted">{t('grossReturns')}</dt><dd className="text-sm font-semibold">{percent(metrics.grossYield)}</dd></div>
          <div><dt className="text-[10px] text-muted">{t('netReturns')}</dt><dd className={`text-sm font-semibold ${signClass(metrics.netYield)}`}>{percent(metrics.netYield)}</dd></div>
          <div><dt className="text-[10px] text-muted">{t('monthlyCashFlow')}</dt><dd className={`text-sm font-semibold ${signClass(metrics.monthlyCashFlow)}`}>{money(metrics.monthlyCashFlow)}</dd></div>
        </dl>
      )}
    </>
  );
}
