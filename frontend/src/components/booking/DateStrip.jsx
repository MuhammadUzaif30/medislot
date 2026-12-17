import { motion } from 'framer-motion';
import { cx } from '../../lib/cx.js';
import { formatDay, formatMonth, formatWeekday } from '../../lib/format.js';
import { DURATION, EASE } from '../../lib/motion.js';

/** The bookable week. Scrolls sideways with snap points when it doesn't fit. */
export function DateStrip({ dates, today, selected, onSelect }) {
  return (
    <div
      role="group"
      aria-label="Choose a date"
      className="no-scrollbar -mx-6 flex snap-x scroll-px-6 gap-2 overflow-x-auto px-6 py-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:gap-3 sm:px-0"
    >
      {dates.map((date) => {
        const isSelected = date === selected;
        return (
          <button
            key={date}
            type="button"
            aria-pressed={isSelected}
            data-testid={`date-${date}`}
            onClick={() => onSelect(date)}
            className={cx(
              'relative h-24 w-19 shrink-0 snap-start rounded-card border border-sand-200 transition-colors sm:w-auto',
              isSelected ? 'text-sand-50' : 'hover:border-teal-800 hover:bg-teal-50',
            )}
          >
            {isSelected && (
              <motion.span
                layoutId="date-highlight"
                transition={{ duration: DURATION.base, ease: EASE }}
                className="absolute -inset-px rounded-card bg-teal-800"
              />
            )}
            <span className="relative flex flex-col items-center">
              <span className="text-sm">{date === today ? 'Today' : formatWeekday(date)}</span>
              <span className="heading-sm text-h3 tabular-nums">{formatDay(date)}</span>
              <span className="text-sm">{formatMonth(date)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
