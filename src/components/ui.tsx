import type { ReactNode } from 'react';

/** Numbered tag and title, as in vahendustasu. */
export function SectionHeading({ step, title, aside, id }: { step?: string; title: string; aside?: ReactNode; id?: string }) {
  return (
    <div className="flex min-h-6 items-center gap-2.5">
      {step && <span aria-hidden="true" className="grid h-[23px] w-[25px] shrink-0 place-items-center rounded-[5px] border border-panel-line text-[10px] tracking-wide text-muted">{step}</span>}
      <h2 id={id} className="text-[13px] leading-normal font-semibold">{title}</h2>
      {aside && <span className="ml-auto text-right text-[11px] text-muted">{aside}</span>}
    </div>
  );
}

export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h1 tabIndex={-1} className="font-serif text-[28px] leading-tight tracking-tight">{title}</h1>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Notice({ children, tone = 'warn' }: { children: ReactNode; tone?: 'warn' | 'plain' }) {
  return <div className={`rounded-lg px-4 py-3 text-xs leading-relaxed ${tone === 'warn' ? 'bg-warn text-warn-ink' : 'border border-panel-line text-muted'}`}>{children}</div>;
}

interface SegmentedProps<T extends string | number> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange(value: T): void;
}
export function Segmented<T extends string | number>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-[11px] border border-line bg-canvas p-1">
      {options.map(option => (
        <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}
          className={`min-h-9 rounded-lg px-3 text-xs font-semibold whitespace-nowrap ${option.value === value ? 'bg-brand text-on-brand' : 'text-muted hover:bg-hover'}`}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Colour for a figure whose sign matters. */
export const signClass = (value: number | null): string =>
  value === null || Math.abs(value) < 0.005 ? '' : value > 0 ? 'text-positive' : 'text-negative';
