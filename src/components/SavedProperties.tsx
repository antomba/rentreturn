import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { analyse, sortProperties, summarise, type SortDirection, type SortKey } from '../calculations/portfolio';
import { Comparison } from './Comparison';
import { Dialog } from './Dialog';
import { PortfolioTotals } from './PortfolioTotals';
import { PropertyCard } from './PropertyCard';
import { Segmented } from './ui';
import { useApp, useI18n } from '../hooks/useApp';
import type { Property } from '../types';

const SORT_KEYS: SortKey[] = ['grossYield', 'monthlyCashFlow', 'purchasePrice'];

/** Everything the user has saved. Below the calculator. */
export function SavedProperties() {
  const { properties, openDraft, duplicateProperty, replaceProperties, loadExamples } = useApp();
  const { t } = useI18n();
  const [sortKey, setSortKey] = useState<SortKey>('grossYield');
  const [direction, setDirection] = useState<SortDirection>('desc');
  const [deleting, setDeleting] = useState<Property | null>(null);
  const items = useMemo(() => properties.map(analyse), [properties]);
  const sorted = useMemo(() => sortProperties(items, sortKey, direction), [items, sortKey, direction]);
  const DirectionIcon = direction === 'desc' ? ArrowDown : ArrowUp;

  if (items.length === 0) {
    return <p className="mt-6 text-center text-xs text-muted">{t('emptyText')} <button type="button" onClick={loadExamples} className="min-h-8 font-semibold text-ink underline underline-offset-4">{t('loadExamples')}</button></p>;
  }
  return (
    <section aria-labelledby="saved-heading" className="mt-12">
        <h2 id="saved-heading" className="mb-5 font-serif text-2xl tracking-tight">{t('portfolio')}</h2>
        <PortfolioTotals summary={summarise(items)} />
        <div className="mt-8 mb-4 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold">{t('sortBy')}</span>
          <Segmented label={t('sortBy')} value={sortKey} onChange={value => setSortKey(value)} options={SORT_KEYS.map(value => ({ value, label: t(value) }))} />
          <button type="button" onClick={() => setDirection(direction === 'desc' ? 'asc' : 'desc')} className="btn"><DirectionIcon aria-hidden="true" />{t(direction === 'desc' ? 'descending' : 'ascending')}</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map(item => (
            <PropertyCard key={item.property.id} item={item} onEdit={() => openDraft(item.property)} onDuplicate={() => duplicateProperty(item.property)} onDelete={() => setDeleting(item.property)} />
          ))}
        </div>
        {items.length > 1 && <Comparison items={items} />}
      {deleting && (
        <Dialog title={t('deleteTitle')} onClose={() => setDeleting(null)} actions={[
          { label: t('cancel'), onClick: () => setDeleting(null) },
          { label: t('remove'), tone: 'danger', onClick: () => { replaceProperties(properties.filter(property => property.id !== deleting.id)); setDeleting(null); } }
        ]}><p>{t('deleteText', { name: deleting.name })}</p></Dialog>
      )}
    </section>
  );
}
