import { Trophy } from 'lucide-react';
import { compare, type ComparisonMetric } from '../calculations/comparison';
import type { AnalysedProperty } from '../calculations/portfolio';
import { useI18n } from '../hooks/useApp';
import { signClass } from './ui';

const PERCENT: ComparisonMetric[] = ['grossYield', 'netYield', 'cashOnCash'];
const SIGNED: ComparisonMetric[] = ['netYield', 'monthlyCashFlow', 'cashOnCash'];

export function ComparisonTable({ items }: { items: AnalysedProperty[] }) {
  const { t, money, percent } = useI18n();
  return (
    <div className="card overflow-x-auto" tabIndex={0} role="region" aria-label={t('comparison')}>
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="sticky left-0 z-10 w-32 min-w-32 bg-surface px-4 py-4 text-left text-xs font-semibold text-muted sm:w-52 sm:px-6">{t('metric')}</th>
            {items.map(({ property }) => (
              <th key={property.id} scope="col" className="min-w-40 px-4 py-4 text-right align-top font-semibold break-words">
                {property.name}{property.location && <span className="mt-1 block text-[11px] font-normal text-muted">{property.location}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {compare(items).map(row => (
            <tr key={row.metric} className="border-b border-line last:border-0">
              <th scope="row" className="sticky left-0 z-10 bg-surface px-4 py-3.5 text-left text-xs font-normal text-muted sm:px-6">{t(row.metric)}</th>
              {row.values.map((value, index) => {
                const best = row.best.includes(index);
                return (
                  <td key={items[index].property.id} data-best={best || undefined} className={`px-4 py-3.5 text-right tabular-nums ${best ? 'bg-panel font-semibold' : ''} ${SIGNED.includes(row.metric) ? signClass(value) : ''}`}>
                    <span className="whitespace-nowrap">{PERCENT.includes(row.metric) ? percent(value) : money(value)}</span>
                    {best && <span className="mt-1 flex items-center justify-end gap-1 text-[11px] font-semibold text-positive"><Trophy aria-hidden="true" size={12} />{t('best')}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
