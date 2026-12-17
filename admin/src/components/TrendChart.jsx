import { usePrefersReducedMotion } from '@site/hooks/useMediaQuery.js';
import { formatDay, formatLongDay, formatMonth, formatWeekday, plural } from '@site/lib/format.js';
import { clinicNow } from '@site/lib/schedule.js';
import { Area, AreaChart, CartesianGrid, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts';

const TICK = { fill: 'var(--color-ink-600)', fontSize: 14 };

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { date, count } = payload[0].payload;
  return (
    <div className="rounded-control border border-sand-200 bg-sand-50 px-3 py-2 text-sm shadow-lift">
      <p className="font-medium tabular-nums">{plural(count, 'appointment')}</p>
      <p className="text-ink-600">{formatLongDay(date)}</p>
    </div>
  );
}

/** Appointments per day. Screen readers get the same numbers as a table. */
export default function TrendChart({ trend }) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <>
      <div aria-hidden="true" data-testid="trend-chart">
        <AreaChart
          responsive
          accessibilityLayer={false}
          data={trend}
          margin={{ top: 24, right: 12, bottom: 0, left: 0 }}
          style={{ width: '100%', height: 280 }}
        >
          <CartesianGrid vertical={false} stroke="var(--color-sand-200)" />
          <XAxis
            dataKey="date"
            tickFormatter={(date) => `${formatDay(date)} ${formatMonth(date)}`}
            tick={TICK}
            tickLine={false}
            axisLine={{ stroke: 'var(--color-sand-200)' }}
            tickMargin={10}
            minTickGap={28}
          />
          <YAxis
            allowDecimals={false}
            domain={[0, (max) => Math.max(max, 4)]}
            tick={TICK}
            tickLine={false}
            axisLine={false}
            width={32}
          />
          <ReferenceLine
            x={clinicNow().date}
            stroke="var(--color-sand-500)"
            strokeDasharray="3 3"
            label={{ value: 'Today', position: 'top', ...TICK }}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ stroke: 'var(--color-teal-600)' }}
            isAnimationActive={false}
          />
          <Area
            dataKey="count"
            type="linear"
            stroke="var(--color-teal-600)"
            strokeWidth={2}
            fill="var(--color-teal-600)"
            fillOpacity={0.15}
            activeDot={{ r: 5, stroke: 'var(--color-sand-50)', strokeWidth: 2 }}
            isAnimationActive={!reducedMotion}
            animationDuration={650}
          />
        </AreaChart>
      </div>
      <table className="sr-only" data-testid="trend-table">
        <caption>Appointments per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Appointments</th>
          </tr>
        </thead>
        <tbody>
          {trend.map(({ date, count }) => (
            <tr key={date}>
              <th scope="row">
                {formatWeekday(date)} {formatDay(date)} {formatMonth(date)}
              </th>
              <td>{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
