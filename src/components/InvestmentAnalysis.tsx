import { Suspense, lazy, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { HORIZONS, SCENARIO_IDS } from '../calculations/defaults';
import { project, resolveAssumptions, type ProjectionYear } from '../calculations/projection';
import { useApp, useI18n } from '../hooks/useApp';
import type { AssumptionField, ScenarioId } from '../types';
import { ASSUMPTION_FIELDS, type EvaluatedDraft } from '../utils/draft';
import { formatInput } from '../utils/format';
import type { TranslationKey } from '../utils/translations';
import { ASSUMPTION_SPECS } from '../utils/validation';
import { NumberField } from './NumberField';
import type { Projections } from './ProjectionCharts';
import { Notice, Segmented, signClass } from './ui';

// Recharts is the largest dependency, so it loads only when there is something to plot.
const ProjectionCharts = lazy(() => import('./ProjectionCharts'));

type MoneyRow = { label: TranslationKey; field: Exclude<keyof ProjectionYear, 'year' | 'roi'>; signed?: boolean };
const SUMMARY: MoneyRow[] = [
  { label: 'propertyValue', field: 'propertyValue' }, { label: 'loanBalance', field: 'loanBalance' }, { label: 'cumulativeRent', field: 'cumulativeRent' },
  { label: 'cumulativeCashFlow', field: 'cumulativeCashFlow', signed: true }, { label: 'totalProfit', field: 'profit', signed: true }, { label: 'realProfit', field: 'realProfit', signed: true }
];
const YEARLY: MoneyRow[] = [
  { label: 'rentReceived', field: 'rent' }, { label: 'annualExpenses', field: 'expenses' }, { label: 'annualCashFlow', field: 'cashFlow', signed: true },
  { label: 'cumulativeRent', field: 'cumulativeRent' }, { label: 'propertyValue', field: 'propertyValue' }, { label: 'loanBalance', field: 'loanBalance' }
];
const headCell = 'px-3 py-2.5 text-right font-semibold whitespace-nowrap';
const bodyCell = 'px-3 py-2.5 text-right tabular-nums whitespace-nowrap';
const rowHead = 'sticky left-0 bg-surface py-2.5 pr-3 text-left font-normal text-muted';

export function InvestmentAnalysis({ evaluated }: { evaluated: EvaluatedDraft }) {
  const { draft, setDraft, settings, updateSettings } = useApp();
  const { t, money, percent, language } = useI18n();
  const [open, setOpen] = useState(false);
  const [scenario, setScenario] = useState<ScenarioId>('base');
  const { values, scenarios, scenarioErrors } = evaluated;
  const { horizon } = settings;

  // Twenty years covers every period; shorter ones are its first rows.
  const full = useMemo(() => {
    const results = SCENARIO_IDS.map(id => [id, project(values, resolveAssumptions(id, scenarios[id], values), 20)] as const);
    return results.every(([, rows]) => rows !== null) ? Object.fromEntries(results) as Projections : null;
  }, [values, scenarios]);
  const visible = useMemo(() => full && Object.fromEntries(SCENARIO_IDS.map(id => [id, full[id].slice(0, horizon)])) as Projections, [full, horizon]);

  const change = (id: ScenarioId, field: AssumptionField, value: string) =>
    setDraft(current => ({ ...current, scenarios: { ...current.scenarios, [id]: { ...current.scenarios[id], [field]: value } } }));

  return (
    <section aria-labelledby="analysis-heading" className="card mt-6 px-6 py-3 sm:px-8">
      <h2 id="analysis-heading"><button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-12 w-full items-center text-left text-[13px] font-semibold">{t('analysis')}<ChevronDown aria-hidden="true" size={18} className={`ml-auto text-muted transition-transform ${open ? 'rotate-180' : ''}`} /></button></h2>
      {open && <div className="pb-5">
      <p className="mt-3 text-xs leading-relaxed text-muted">{t('analysisNote')}</p>

      <h3 className="mt-7 text-[13px] font-semibold">{t('assumptions')}</h3>
      <p className="mt-1 text-[11px] leading-normal text-muted">{t('assumptionsHint')}</p>
      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {SCENARIO_IDS.map(id => {
          const defaults = resolveAssumptions(id, { appreciation: null, rentGrowth: null, inflation: null, vacancyRate: null, expenseGrowth: null }, values);
          return (
            <fieldset key={id} className="min-w-0 rounded-xl border border-line p-4">
              <legend className="flex items-center gap-2 px-1.5 text-xs font-semibold"><span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: `var(--${id})` }} />{t(id)}</legend>
              <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                {ASSUMPTION_FIELDS.map(field => (
                  <NumberField key={field} label={t(field)} spec={ASSUMPTION_SPECS[field]} value={draft.scenarios[id][field]} onChange={value => change(id, field, value)}
                    error={scenarioErrors[`${id}.${field}`]} placeholder={formatInput(defaults[field], language, 2)} />
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>

      {!full || !visible ? <div className="mt-7"><Notice tone="plain">{t('analysisEmpty')}</Notice></div> : <>
        <div className="mt-9 mb-6 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold">{t('period')}</span>
          <Segmented label={t('period')} value={horizon} onChange={value => updateSettings({ horizon: value })} options={HORIZONS.map(value => ({ value, label: t('yearsCount', { n: value }) }))} />
        </div>
        <Suspense fallback={<p role="status" className="grid h-96 place-items-center text-xs text-muted">{t('loadingCharts')}</p>}>
          <ProjectionCharts projections={visible} />
        </Suspense>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[13px] font-semibold">{t('projection')}</h3>
          <Segmented label={t('scenario')} value={scenario} onChange={value => setScenario(value)} options={SCENARIO_IDS.map(id => ({ value: id, label: t(id) }))} />
        </div>
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={t('projection')}>
          <table className="w-full text-xs">
            <thead><tr className="border-b border-line"><th className={rowHead}><span className="sr-only">{t('metric')}</span></th>{HORIZONS.map(years => <th key={years} scope="col" className={headCell}>{t('yearsCount', { n: years })}</th>)}</tr></thead>
            <tbody>
              {SUMMARY.map(row => (
                <tr key={row.field} className="border-b border-line">
                  <th scope="row" className={rowHead}>{t(row.label)}</th>
                  {HORIZONS.map(years => { const value = full[scenario][years - 1][row.field]; return <td key={years} className={`${bodyCell} ${row.signed ? signClass(value) : ''}`}>{money(value)}</td>; })}
                </tr>
              ))}
              <tr><th scope="row" className={rowHead}>{t('totalRoi')}</th>{HORIZONS.map(years => { const { roi } = full[scenario][years - 1]; return <td key={years} className={`${bodyCell} font-semibold ${signClass(roi)}`}>{percent(roi)}</td>; })}</tr>
            </tbody>
          </table>
        </div>
        <details className="mt-5 border-t border-line pt-4">
          <summary className="min-h-8 text-xs font-semibold underline-offset-4 hover:underline">{t('yearByYear')} · {t(scenario)}</summary>
          <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label={t('yearByYear')}>
            <table className="w-full text-xs">
              <thead><tr className="border-b border-line"><th scope="col" className={`${rowHead} font-semibold!`}>{t('year')}</th>{YEARLY.map(row => <th key={row.field} scope="col" className={headCell}>{t(row.label)}</th>)}<th scope="col" className={headCell}>{t('totalRoi')}</th></tr></thead>
              <tbody>
                {visible[scenario].map(year => (
                  <tr key={year.year} className="border-b border-line last:border-0">
                    <th scope="row" className={rowHead}>{year.year}</th>
                    {YEARLY.map(row => <td key={row.field} className={`${bodyCell} ${row.signed ? signClass(year[row.field]) : ''}`}>{money(year[row.field])}</td>)}
                    <td className={`${bodyCell} ${signClass(year.roi)}`}>{percent(year.roi)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </>}
      </div>}
    </section>
  );
}
