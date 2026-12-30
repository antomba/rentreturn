import { signClass } from './ui';

interface Props {
  label: string;
  value: string;
  note?: string;
  /** When given, the sign colours the value. */
  signed?: number | null;
}

export function KpiCard({ label, value, note, signed }: Props) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] leading-normal text-muted">{label}</dt>
      <dd className={`mt-1 text-lg leading-tight font-semibold tracking-tight break-words ${signed === undefined ? '' : signClass(signed)}`}>{value}</dd>
      {note && <dd className="mt-1 text-[11px] leading-normal text-muted">{note}</dd>}
    </div>
  );
}
