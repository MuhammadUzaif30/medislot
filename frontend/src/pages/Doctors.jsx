import { useQuery } from '@tanstack/react-query';
import { CloudOff, UserRoundSearch } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DoctorGrid, DoctorGridSkeleton } from '../components/doctors/DoctorGrid.jsx';
import { Button } from '../components/ui/Button.jsx';
import { StateMessage } from '../components/ui/StateMessage.jsx';
import { errorMessage } from '../lib/api.js';
import { cx } from '../lib/cx.js';
import { plural } from '../lib/format.js';
import { doctorsQuery } from '../lib/queries.js';
import { SPECIALITIES } from '../lib/specialities.js';

const FILTERS = [null, ...SPECIALITIES];

function summary(doctors) {
  const open = doctors.filter((doctor) => doctor.available).length;
  return `${plural(doctors.length, 'doctor')}, ${open} taking bookings`;
}

export function Doctors() {
  const [params, setParams] = useSearchParams();
  const { data, error, isPending, refetch } = useQuery(doctorsQuery);

  // Anything else in the address, such as a typo, shows every doctor
  const speciality = SPECIALITIES.find((name) => name === params.get('speciality')) ?? null;
  const doctors = speciality ? data?.filter((d) => d.speciality === speciality) : data;

  return (
    <div className="pt-28 pb-16 lg:pt-36 lg:pb-32">
      <div className="container-page">
        <h1 className="heading-lg text-h1">
          Find your <em className="italic">doctor</em>
        </h1>
        <p className="mt-4 max-w-[50ch] text-ink-600">
          Compare experience and fees, then open a profile to see every free time this week.
        </p>
      </div>

      <div className="sticky top-20 z-30 mt-8 border-b border-sand-200 bg-sand-50 before:absolute before:inset-x-0 before:bottom-full before:h-20 before:bg-sand-50">
        <div
          role="group"
          aria-label="Filter by speciality"
          className="no-scrollbar container-page flex scroll-px-6 gap-2 overflow-x-auto py-3"
        >
          {FILTERS.map((name) => {
            const selected = name === speciality;
            return (
              <button
                key={name ?? 'all'}
                type="button"
                aria-pressed={selected}
                data-testid={`doctors-filter-${(name ?? 'all').toLowerCase().replaceAll(' ', '-')}`}
                onClick={() => setParams(name ? { speciality: name } : {})}
                className={cx(
                  'h-11 shrink-0 rounded-full border px-5 text-sm font-medium whitespace-nowrap transition',
                  selected
                    ? 'border-teal-800 bg-teal-800 text-sand-50'
                    : 'border-sand-200 hover:border-teal-800 hover:bg-teal-50',
                )}
              >
                {name ?? 'All'}
              </button>
            );
          })}
        </div>
      </div>

      <section aria-labelledby="doctors-results" className="container-page pt-8">
        <div className="mb-8 flex min-h-7 flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="doctors-results" className="heading-sm text-h4">
            {speciality ?? 'All specialities'}
          </h2>
          <p role="status" data-testid="doctors-count" className="text-sm text-ink-600">
            {doctors && summary(doctors)}
          </p>
        </div>

        {isPending && <DoctorGridSkeleton />}
        {error && !data && (
          <StateMessage
            icon={CloudOff}
            title="The doctors didn’t load"
            data-testid="doctors-error"
            action={
              <Button variant="secondary" onClick={() => refetch()} data-testid="doctors-retry">
                Try again
              </Button>
            }
          >
            {errorMessage(error)}
          </StateMessage>
        )}
        {doctors?.length === 0 && (
          <StateMessage
            icon={UserRoundSearch}
            title="No doctors here yet"
            data-testid="doctors-empty"
            action={
              speciality && (
                <Button
                  variant="secondary"
                  onClick={() => setParams({})}
                  data-testid="doctors-clear"
                >
                  Show all doctors
                </Button>
              )
            }
          >
            We’re still adding specialists. Please check back soon.
          </StateMessage>
        )}
        {doctors?.length > 0 && (
          <DoctorGrid key={speciality} doctors={doctors} data-testid="doctors-list" />
        )}
      </section>
    </div>
  );
}
