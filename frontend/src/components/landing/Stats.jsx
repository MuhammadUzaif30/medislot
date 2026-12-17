import { useQuery } from '@tanstack/react-query';
import { statsQuery } from '../../lib/queries.js';
import { CountUp } from '../ui/CountUp.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';

export function Stats() {
  const { data, isError } = useQuery(statsQuery);
  // Decorative figures: if they can't load, the page reads fine without them
  if (isError) return null;

  const figures = [
    { label: 'Doctors', value: data?.doctors },
    { label: 'Specialities', value: data?.specialities },
    { label: 'Appointments booked', value: data?.appointments },
    { label: 'Seconds to book, on average', value: 60, prefix: '<' },
  ];

  return (
    <section aria-label="MediSlot in numbers" className="on-dark bg-teal-950 py-16 lg:py-24">
      <dl className="container-page grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
        {figures.map(({ label, value, prefix }) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="mt-4 max-w-[16ch] text-sm text-sand-200">{label}</dt>
            <dd className="heading-lg text-[clamp(3.25rem,7vw,6rem)] leading-none text-sand-50 tabular-nums">
              {value === undefined ? (
                <Skeleton className="h-[1em] w-[1.4em] rounded-image opacity-20" />
              ) : (
                <>
                  {prefix && <span className="mr-[0.08em] text-teal-300">{prefix}</span>}
                  <CountUp value={value} />
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
