import { motion } from 'framer-motion';
import { useId } from 'react';
import { cx } from '../../lib/cx.js';
import { DURATION, EASE } from '../../lib/motion.js';
import { groupByPeriod } from '../../lib/schedule.js';
import { Skeleton } from '../ui/Skeleton.jsx';

const GRID = 'grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3 lg:grid-cols-6';

/** Free times for one date, grouped by part of the day. */
export function SlotPicker({ slots, selected, onSelect }) {
  const id = useId();
  return (
    <div className="grid gap-8" data-testid="slot-list">
      {groupByPeriod(slots).map(({ name, times }) => (
        <div
          key={name}
          role="group"
          aria-labelledby={`${id}-${name}`}
          className="grid gap-3 md:grid-cols-[8rem_1fr]"
        >
          <h3 id={`${id}-${name}`} className="text-sm font-medium text-ink-600 md:pt-3">
            {name}
          </h3>
          <div className={GRID}>
            {times.map((time) => {
              const isSelected = time === selected;
              return (
                <button
                  key={time}
                  type="button"
                  aria-pressed={isSelected}
                  data-testid={`slot-${time.replace(':', '')}`}
                  onClick={() => onSelect(time)}
                  className={cx(
                    'relative h-12 rounded-control border border-sand-200 font-medium tabular-nums transition-colors',
                    isSelected ? 'text-sand-50' : 'hover:border-teal-800 hover:bg-teal-50',
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="slot-highlight"
                      transition={{ duration: DURATION.base, ease: EASE }}
                      className="absolute -inset-px rounded-control bg-teal-800"
                    />
                  )}
                  <span className="relative">{time}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function SlotPickerSkeleton() {
  return (
    <div className="grid gap-3 md:grid-cols-[8rem_1fr]" role="status" aria-label="Loading times">
      <Skeleton className="h-5 w-20 rounded-full md:mt-3" />
      <div className={GRID}>
        {Array.from({ length: 12 }, (_, i) => (
          <Skeleton key={i} className="h-12 rounded-control" />
        ))}
      </div>
    </div>
  );
}
