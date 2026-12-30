import { Copy, MapPin, Pencil, Trash2 } from 'lucide-react';
import type { AnalysedProperty } from '../calculations/portfolio';
import { useI18n } from '../hooks/useApp';
import { signClass } from './ui';

interface Props {
  item: AnalysedProperty;
  onEdit(): void;
  onDuplicate(): void;
  onDelete(): void;
}

export function PropertyCard({ item: { property, metrics }, onEdit, onDuplicate, onDelete }: Props) {
  const { t, money, percent } = useI18n();
  const figures: { label: string; value: string; className?: string }[] = [
    { label: t('purchasePrice'), value: money(property.values.purchasePrice) },
    { label: t('monthlyRent'), value: money(property.values.monthlyRent) },
    { label: t('grossYield'), value: percent(metrics.grossYield) },
    { label: t('netYield'), value: percent(metrics.netYield), className: signClass(metrics.netYield) },
    { label: t('monthlyCashFlow'), value: money(metrics.monthlyCashFlow), className: signClass(metrics.monthlyCashFlow) },
    { label: t('cashOnCash'), value: percent(metrics.cashOnCash), className: signClass(metrics.cashOnCash) }
  ];
  return (
    <article aria-label={property.name} className="card flex min-w-0 flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold tracking-tight break-words">{property.name}</h3>
          {property.location && <p className="mt-1 flex items-center gap-1 text-xs text-muted"><MapPin aria-hidden="true" size={12} className="shrink-0" /><span className="min-w-0 break-words">{property.location}</span></p>}
        </div>
        {metrics.monthlyCashFlow === null || metrics.grossYield === null ? <span className="shrink-0 rounded-md bg-warn px-2 py-1 text-[11px] text-warn-ink">{t('incompleteBadge')}</span> : null}
      </div>
      <dl className="mt-5 mb-5 grid grid-cols-2 gap-x-4 gap-y-4">
        {figures.map(figure => (
          <div key={figure.label} className="flex min-w-0 flex-col">
            <dt className="text-[11px] leading-snug text-muted">{figure.label}</dt>
            <dd className={`mt-auto pt-1 text-sm font-semibold break-words ${figure.className ?? ''}`}>{figure.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto flex gap-2 border-t border-line pt-4">
        <button type="button" onClick={onEdit} className="btn min-w-0 flex-1 px-2!"><Pencil aria-hidden="true" className="max-[359px]:hidden" />{t('edit')}</button>
        <button type="button" onClick={onDuplicate} className="btn min-w-0 flex-1 px-2!"><Copy aria-hidden="true" className="max-[359px]:hidden" />{t('duplicate')}</button>
        <button type="button" onClick={onDelete} aria-label={`${t('remove')}: ${property.name}`} title={t('remove')} className="btn btn-danger w-11 shrink-0 px-0!"><Trash2 aria-hidden="true" /></button>
      </div>
    </article>
  );
}
