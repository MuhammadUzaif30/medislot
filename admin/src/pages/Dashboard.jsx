import { Badge } from '@site/components/ui/Badge.jsx';
import { CountUp } from '@site/components/ui/CountUp.jsx';
import { Skeleton } from '@site/components/ui/Skeleton.jsx';
import { TextLink } from '@site/components/ui/TextLink.jsx';
import { cx } from '@site/lib/cx.js';
import { formatShortDay } from '@site/lib/format.js';
import { useQuery } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { Avatar } from '../components/Avatar.jsx';
import { LoadError } from '../components/LoadError.jsx';
import { dashboardQuery } from '../lib/queries.js';

// The chart library is large, so the rest of the dashboard doesn't wait for it
const TrendChart = lazy(() => import('../components/TrendChart.jsx'));

const PANEL = 'rounded-card border border-sand-200 p-5 shadow-soft sm:p-6';

const FIGURES = {
  admin: [
    { key: 'revenue', label: 'Revenue', money: true, note: 'Paid and completed visits' },
    { key: 'appointments', label: 'Appointments', note: 'All time' },
    { key: 'patients', label: 'Patients', note: 'Registered accounts' },
    { key: 'doctors', label: 'Doctors', note: 'On MediSlot' },
  ],
  doctor: [
    { key: 'earnings', label: 'Earnings', money: true, note: 'Paid and completed visits' },
    { key: 'appointments', label: 'Appointments', note: 'All time' },
    { key: 'patients', label: 'Patients', note: 'Who booked with you' },
  ],
};

function Figures({ role, data }) {
  const figures = FIGURES[role];
  return (
    // The gaps show the background through, which draws the hairlines between the cells
    <dl
      className={cx(
        'grid gap-px overflow-hidden rounded-card border border-sand-200 bg-sand-200 shadow-soft',
        figures.length === 4 ? 'grid-cols-2 xl:grid-cols-4' : 'sm:grid-cols-3',
      )}
    >
      {figures.map(({ key, label, money, note }) => (
        <div key={key} className="flex flex-col bg-sand-50 p-4 sm:p-6">
          <dt className="text-sm font-medium text-ink-600">{label}</dt>
          <dd className="heading-sm mt-2 text-h3 whitespace-nowrap tabular-nums sm:text-h2">
            {money && 'Rs '}
            <CountUp value={data[key]} data-testid={`stat-${key}`} />
          </dd>
          <dd className="mt-1 text-sm text-ink-600">{note}</dd>
        </div>
      ))}
    </dl>
  );
}

function LatestAppointments({ role, appointments }) {
  return (
    <section aria-labelledby="latest-title" className={PANEL}>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <h2 id="latest-title" className="heading-sm text-h4">
          Latest bookings
        </h2>
        <TextLink to={`/${role}/appointments`} className="text-sm" data-testid="latest-see-all">
          See all
        </TextLink>
      </div>
      {appointments.length === 0 ? (
        <p className="py-6 text-ink-600" data-testid="latest-empty">
          No bookings yet. New ones will show up here.
        </p>
      ) : (
        <ul data-testid="latest-list">
          {appointments.map(({ _id, userData, docData, slotDate, slotTime, displayStatus }) => (
            <li
              key={_id}
              data-testid={`latest-${_id}`}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-sand-200 py-3 last:border-0 last:pb-0"
            >
              <Avatar src={userData.image} className="size-10" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{userData.name}</p>
                {role === 'admin' && (
                  <p className="truncate text-sm text-ink-600">Dr. {docData.name}</p>
                )}
              </div>
              <p className="text-sm tabular-nums max-sm:order-last max-sm:basis-full max-sm:pl-14">
                {formatShortDay(slotDate)} at {slotTime}
              </p>
              <span className="flex sm:w-28 sm:justify-end">
                <Badge status={displayStatus} data-testid={`latest-status-${_id}`} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard" className="grid gap-6">
      <Skeleton className="h-36 w-full rounded-card" />
      <Skeleton className="h-88 w-full rounded-card" />
      <Skeleton className="h-64 w-full rounded-card" />
    </div>
  );
}

export function Dashboard({ role }) {
  const { data, error, isPending, refetch } = useQuery(dashboardQuery(role));

  if (isPending) return <DashboardSkeleton />;
  if (!data) {
    return (
      <LoadError
        title="The dashboard didn’t load"
        error={error}
        onRetry={refetch}
        testId="dashboard-error"
      />
    );
  }

  return (
    <div className="grid gap-6">
      <Figures role={role} data={data} />
      <div className="grid gap-6 xl:grid-cols-[1fr_18rem]">
        <section aria-labelledby="trend-title" className={cx(PANEL, 'min-w-0')}>
          <h2 id="trend-title" className="heading-sm text-h4">
            Appointments per day
          </h2>
          <p className="mt-1 mb-2 text-sm text-ink-600">
            By visit date: the past week and the week ahead, cancellations included.
          </p>
          <Suspense fallback={<Skeleton className="h-70 w-full rounded-control" />}>
            <TrendChart trend={data.trend} />
          </Suspense>
        </section>
        <section aria-labelledby="status-title" className={PANEL}>
          <h2 id="status-title" className="heading-sm mb-2 text-h4">
            By status
          </h2>
          <ul>
            {['booked', 'paid', 'completed', 'cancelled'].map((status) => (
              <li
                key={status}
                className="flex items-center justify-between border-b border-sand-200 py-4 last:border-0 last:pb-0"
              >
                <Badge status={status} />
                <span className="heading-sm text-h4 tabular-nums" data-testid={`status-${status}`}>
                  {data.byStatus[status]}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <LatestAppointments role={role} appointments={data.latestAppointments} />
    </div>
  );
}
