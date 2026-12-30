import { useI18n } from '../hooks/useApp';

export interface YieldBar {
  label: string;
  value: number | null;
  color: string;
}

/** Bars on one shared scale that includes zero, each with its value written beside it. */
export function YieldBars({ bars, scale }: { bars: YieldBar[]; scale?: { min: number; max: number } }) {
  const { percent } = useI18n();
  const known = bars.map(bar => bar.value ?? 0);
  const min = Math.min(0, scale?.min ?? 0, ...known);
  const max = Math.max(0, scale?.max ?? 0, ...known);
  const span = max - min || 1;
  const zero = (-min / span) * 100;
  return (
    <ul className="space-y-2">
      {bars.map(bar => {
        const width = Math.abs(bar.value ?? 0) / span * 100;
        const negative = (bar.value ?? 0) < 0;
        return (
          <li key={bar.label} className="grid grid-cols-[minmax(4.5rem,8.5rem)_1fr_4.2rem] items-center gap-3 text-xs">
            <span className="text-muted">{bar.label}</span>
            <span aria-hidden="true" className="relative h-2.5">
              <span className="absolute inset-y-0" style={{ width: `${width}%`, left: `${negative ? zero - width : zero}%`, background: negative ? 'var(--negative)' : bar.color, borderRadius: negative ? '4px 0 0 4px' : '0 4px 4px 0' }} />
              <span className="absolute -inset-y-0.5 w-px bg-muted/50" style={{ left: `${zero}%` }} />
            </span>
            <span className={`text-right font-semibold tabular-nums ${negative ? 'text-negative' : ''}`}>{percent(bar.value)}</span>
          </li>
        );
      })}
    </ul>
  );
}
