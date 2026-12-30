import type { PortfolioSummary } from '../calculations/portfolio';
import { useI18n } from '../hooks/useApp';
import { KpiCard } from './KpiCard';

export function PortfolioTotals({ summary }: { summary: PortfolioSummary }) {
  const { t, money, percent } = useI18n();
  return (
    <>
      <dl className="card grid grid-cols-2 gap-x-5 gap-y-5 bg-panel! p-5 sm:grid-cols-4 sm:p-6">
        <KpiCard label={t('averageGross')} value={percent(summary.grossYield)} note={t('weightedPrice')} />
        <KpiCard label={t('averageNet')} value={percent(summary.netYield)} note={t('weightedCost')} signed={summary.netYield} />
        <KpiCard label={t('totalCashFlow')} value={money(summary.monthlyCashFlow)} signed={summary.monthlyCashFlow} />
        <KpiCard label={t('investedCapital')} value={money(summary.investedCapital)} note={t('investedNote')} />
        <KpiCard label={t('totalMonthlyRent')} value={money(summary.monthlyRent)} />
        <KpiCard label={t('totalAnnualRent')} value={money(summary.annualRent)} />
        <KpiCard label={t('portfolioValue')} value={money(summary.totalValue)} />
      </dl>
      {summary.incomplete > 0 && <p className="mt-3 text-[11px] text-muted">{t('incomplete', { n: summary.incomplete })}</p>}
    </>
  );
}
