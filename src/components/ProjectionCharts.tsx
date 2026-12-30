import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SCENARIO_IDS } from '../calculations/defaults';
import type { ProjectionYear } from '../calculations/projection';
import { useI18n } from '../hooks/useApp';
import type { ScenarioId } from '../types';
import { formatAxisMoney, formatAxisPercent } from '../utils/format';
import type { TranslationKey } from '../utils/translations';

export type Projections = Record<ScenarioId, ProjectionYear[]>;
type ChartField = 'cashFlow' | 'propertyValue' | 'cumulativeRent' | 'roi';

const CHARTS: { field: ChartField; title: TranslationKey }[] = [
  { field: 'cashFlow', title: 'chartCashFlow' }, { field: 'propertyValue', title: 'chartValue' },
  { field: 'cumulativeRent', title: 'chartRent' }, { field: 'roi', title: 'chartRoi' }
];
// Line patterns repeat what colour says, for readers who cannot tell the colours apart.
const DASHES: Record<ScenarioId, string | undefined> = { conservative: '2 4', base: undefined, optimistic: '8 4' };

function Legend() {
  const { t } = useI18n();
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
      {SCENARIO_IDS.map(id => (
        <li key={id} className="flex items-center gap-2">
          <svg aria-hidden="true" width="26" height="6"><line x1="0" x2="26" y1="3" y2="3" stroke={`var(--${id})`} strokeWidth="2.5" strokeDasharray={DASHES[id]} /></svg>
          {t(id)}
        </li>
      ))}
    </ul>
  );
}

function ProjectionChart({ field, title, projections }: { field: ChartField; title: string; projections: Projections }) {
  const { t, money, percent, language } = useI18n();
  const isPercent = field === 'roi';
  const data = projections.base.map((row, index) => ({
    year: row.year,
    ...Object.fromEntries(SCENARIO_IDS.map(id => [id, projections[id][index][field]]))
  }));
  return (
    <figure className="min-w-0">
      <figcaption className="mb-3 text-[13px] font-semibold">{title}</figcaption>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }} title={title}>
            <CartesianGrid stroke="var(--line)" vertical={false} />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'var(--muted)' }} tickLine={false} axisLine={{ stroke: 'var(--line)' }} minTickGap={12} />
            <YAxis width={62} tick={{ fontSize: 11, fill: 'var(--muted)' }} tickLine={false} axisLine={false} domain={['auto', 'auto']}
              tickFormatter={(value: number) => isPercent ? formatAxisPercent(value, language) : formatAxisMoney(value, language)} />
            <ReferenceLine y={0} stroke="var(--muted)" />
            <Tooltip isAnimationActive={false} cursor={{ stroke: 'var(--muted)' }}
              contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 9, fontSize: 12 }}
              itemStyle={{ color: 'var(--ink)' }} labelStyle={{ color: 'var(--muted)' }}
              labelFormatter={year => `${t('year')} ${year}`}
              formatter={(value, name) => [isPercent ? percent(Number(value)) : money(Number(value)), t(name as ScenarioId)]} />
            {SCENARIO_IDS.map(id => (
              <Line key={id} dataKey={id} type="linear" stroke={`var(--${id})`} strokeWidth={2} strokeDasharray={DASHES[id]} dot={false} activeDot={{ r: 4, stroke: 'var(--surface)', strokeWidth: 2 }} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

export default function ProjectionCharts({ projections }: { projections: Projections }) {
  const { t } = useI18n();
  const hasRoi = projections.base.every(row => row.roi !== null);
  return (
    <div>
      <Legend />
      <div className="mt-6 grid gap-x-8 gap-y-9 md:grid-cols-2">
        {CHARTS.filter(chart => chart.field !== 'roi' || hasRoi).map(chart => (
          <ProjectionChart key={chart.field} field={chart.field} title={t(chart.title)} projections={projections} />
        ))}
      </div>
    </div>
  );
}
