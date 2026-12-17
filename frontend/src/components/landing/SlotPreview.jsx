import { useQuery } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { imageUrl } from '../../lib/api.js';
import { cx } from '../../lib/cx.js';
import { doctorsQuery } from '../../lib/queries.js';

const TIMES = ['10:00', '10:30', '11:30', '12:00', '14:30', '15:00', '16:30', '18:00', '19:30'];
const TAKEN = new Set(['10:30', '15:00']);
// What each step of the scene shows: browse, try two times, settle on one, booked
const CHOICES = [null, '12:00', '16:30', '18:00', '18:00'];
const DAY = 2;

const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });

const nextDays = () =>
  Array.from({ length: 5 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i + 1);
    return { name: weekday.format(date), number: date.getDate() };
  });

/** A booking playing itself out as the visitor scrolls. Decorative: the copy says the same. */
export function SlotPreview({ step }) {
  const { data: doctors } = useQuery(doctorsQuery);
  const [days] = useState(nextDays);
  const doctor = doctors?.find(({ available }) => available);
  const chosen = CHOICES[step];
  const booked = step === CHOICES.length - 1;

  return (
    <div
      aria-hidden="true"
      className="w-full max-w-[25rem] rounded-panel bg-sand-50 p-4 text-ink-900 shadow-lift md:p-6"
    >
      <div className="flex items-center gap-4">
        <div className="size-12 shrink-0 overflow-hidden rounded-image bg-sand-200 md:size-14">
          {doctor && (
            <img
              src={imageUrl(doctor.image)}
              alt=""
              className="size-full object-cover object-top"
            />
          )}
        </div>
        <div className="min-w-0">
          <p className="heading-sm truncate text-h4">
            {doctor ? `Dr. ${doctor.name}` : 'Your doctor'}
          </p>
          <p className="truncate text-sm text-ink-600">{doctor?.speciality ?? 'This week'}</p>
        </div>
      </div>

      <div className="mt-5 hidden grid-cols-5 gap-2 md:grid">
        {days.map((day, i) => (
          <div
            key={day.number}
            className={cx(
              'rounded-control py-2 text-center',
              i === DAY ? 'bg-teal-800 text-sand-50' : 'text-ink-600',
            )}
          >
            <p className="text-sm">{day.name}</p>
            <p className="heading-sm text-h4 tabular-nums">{day.number}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {TIMES.map((time, i) => (
          <div
            key={time}
            className="hero-rise relative grid h-10 place-items-center overflow-hidden rounded-control border border-sand-200 text-sm font-medium tabular-nums md:h-11"
            style={{ '--delay': `${300 + i * 45}ms` }}
          >
            <span className={cx(TAKEN.has(time) && 'text-ink-600 line-through opacity-60')}>
              {time}
            </span>
            <span
              className={cx(
                'absolute inset-0 grid place-items-center bg-teal-800 text-sand-50 transition duration-320',
                time !== chosen && 'scale-90 opacity-0',
              )}
            >
              {time}
            </span>
          </div>
        ))}
      </div>

      <div className="relative mt-4 h-12 overflow-hidden rounded-control bg-coral-500 font-medium">
        <div
          className={cx(
            'grid h-full place-items-center transition duration-650',
            booked && '-translate-y-full',
          )}
        >
          {chosen ? `Book ${days[DAY].name} at ${chosen}` : 'Choose a time'}
        </div>
        <div
          className={cx(
            'absolute inset-0 flex items-center justify-center gap-2 bg-success text-sand-50 transition duration-650',
            !booked && 'translate-y-full',
          )}
        >
          <Check size={20} strokeWidth={2} />
          Booked for {days[DAY].name} {days[DAY].number}, {CHOICES.at(-1)}
        </div>
      </div>
    </div>
  );
}
