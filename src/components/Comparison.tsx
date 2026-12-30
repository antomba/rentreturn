import { useState } from 'react';
import { Check } from 'lucide-react';
import type { AnalysedProperty } from '../calculations/portfolio';
import { useI18n } from '../hooks/useApp';
import { ComparisonTable } from './ComparisonTable';
import { Notice } from './ui';

/** Side-by-side comparison, shown once there are two properties. */
export function Comparison({ items }: { items: AnalysedProperty[] }) {
  const { t } = useI18n();
  const [choice, setChoice] = useState<string[] | null>(null);
  // Until the user chooses, compare the first three.
  const selected = choice ?? items.slice(0, 3).map(({ property }) => property.id);
  const chosen = items.filter(({ property }) => selected.includes(property.id));
  const toggle = (id: string) => setChoice(selected.includes(id) ? selected.filter(item => item !== id) : [...selected, id]);

  return (
    <section aria-labelledby="comparison-heading" className="mt-10">
      <h2 id="comparison-heading" className="mb-4 font-serif text-2xl tracking-tight">{t('comparison')}</h2>
      <fieldset className="mb-5">
        <legend className="mb-3 text-xs font-semibold">{t('chooseProperties')}</legend>
        <div className="flex flex-wrap gap-2">
          {items.map(({ property }) => {
            const active = selected.includes(property.id);
            return (
              <button key={property.id} type="button" aria-pressed={active} onClick={() => toggle(property.id)} className={`btn max-w-full ${active ? 'btn-primary' : 'bg-surface'}`}>
                {active && <Check aria-hidden="true" />}<span className="truncate">{property.name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      {chosen.length < 2 ? <Notice tone="plain">{t('comparisonSelect')}</Notice> : <>
        <ComparisonTable items={chosen} />
        <p className="mt-3 text-[11px] text-muted">{t('comparisonNote')}</p>
      </>}
    </section>
  );
}
