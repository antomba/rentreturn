import type { ReactNode } from 'react';
import type { Metrics } from '../calculations/rental';
import type { ProjectionYear } from '../calculations/projection';
import { useI18n } from '../hooks/useApp';
import type { Horizon, NumericField } from '../types';
import type { InputReview } from '../utils/validation';
import { Notice, SectionHeading, signClass } from './ui';
import { YieldBars } from './YieldBars';

function Group({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="border-t border-panel-line pt-5">
      <h3 className="text-[13px] font-semibold">{title}</h3>
      <p className="mt-1 text-[11px] leading-normal text-muted">{note}</p>
      <dl className="mt-3.5 space-y-3 text-xs">{children}</dl>
    </section>
  );
}

function Row({ label, value, signed, strong }: { label: string; value: string; signed?: number | null; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className={`shrink-0 text-right tabular-nums ${strong ? 'text-base font-semibold' : 'font-medium'} ${signed === undefined ? '' : signClass(signed)}`}>{value}</dd>
    </div>
  );
}

interface Props {
  metrics: Metrics;
  review: InputReview;
  final: ProjectionYear | null;
  horizon: Horizon;
}

export function ResultsPanel({ metrics, review, final, horizon }: Props) {
  const { t, money, percent, number } = useI18n();
  const names = (fields: NumericField[]) => fields.map(field => t(field)).join('; ');
  const ready = review.required.length === 0;
  return (
    <div className="space-y-5">
      <SectionHeading step="02" title={t('results')} aside="EUR" />
      <div aria-live="polite" aria-atomic="true">
        <p className="text-xs text-muted">{t('grossYield')}</p>
        <p data-testid="gross-yield" className="mt-1 text-[44px] leading-none font-semibold tracking-tighter">{percent(metrics.grossYield)}</p>
      </div>
      {!ready && <Notice tone="plain">{t('missingRequired', { fields: names(review.required) })}</Notice>}
      {review.financing.length > 0 && <Notice>{t('missingFinancing', { fields: names(review.financing) })}</Notice>}
      {review.warnings.map(warning => (
        <Notice key={warning.kind}>
          {warning.kind === 'downPayment' ? t('warnDownPayment', { amount: money(warning.expected) })
            : warning.kind === 'belowInterest' ? t('warnBelowInterest') : t('warnNoInitialCash')}
        </Notice>
      ))}
      {ready && <YieldBars bars={[
        { label: t('grossReturns'), value: metrics.grossYield, color: 'var(--bar-gross)' },
        { label: t('netReturns'), value: metrics.netYield, color: 'var(--bar-net)' },
        { label: t('leveragedReturns'), value: metrics.cashOnCash, color: 'var(--accent)' }
      ]} />}

      <Group title={t('grossReturns')} note={t('grossNote')}>
        <Row label={t('annualRent')} value={money(metrics.annualRent)} />
        <Row label={t('priceToRent')} value={number(metrics.priceToRent)} />
      </Group>
      <Group title={t('netReturns')} note={t('netNote')}>
        <Row label={t('netYield')} value={percent(metrics.netYield)} signed={metrics.netYield} strong />
        <Row label={t('noi')} value={money(metrics.noi)} signed={metrics.noi} />
        <Row label={t('vacancyLoss')} value={money(metrics.vacancyLoss)} />
        <Row label={t('annualExpenses')} value={money(metrics.annualExpenses)} />
        <Row label={t('totalCost')} value={money(metrics.totalCost)} />
      </Group>
      <Group title={t('leveragedReturns')} note={t('leveragedNote')}>
        <Row label={t('monthlyCashFlow')} value={money(metrics.monthlyCashFlow)} signed={metrics.monthlyCashFlow} strong />
        <Row label={t('cashOnCash')} value={percent(metrics.cashOnCash)} signed={metrics.cashOnCash} strong />
        <Row label={t('mortgagePayment')} value={money(metrics.mortgagePayment)} />
        <Row label={t('initialCash')} value={money(metrics.initialCash)} />
        <Row label={t('breakEvenRent')} value={money(metrics.breakEvenRent)} />
      </Group>
      <Group title={`${t('totalReturns')} · ${t('yearsCount', { n: horizon })}`} note={t('totalNote')}>
        <Row label={t('totalRoi')} value={percent(final?.roi ?? null)} signed={final?.roi ?? null} strong />
        <Row label={t('totalProfit')} value={money(final?.profit ?? null)} signed={final?.profit ?? null} />
      </Group>
      {ready && review.blankCosts.length > 0 && <p className="border-t border-panel-line pt-4 text-[11px] leading-relaxed text-muted">{t('blankCosts', { fields: names(review.blankCosts) })}</p>}
    </div>
  );
}
