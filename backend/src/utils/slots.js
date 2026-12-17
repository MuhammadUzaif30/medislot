// All booking rules are expressed in clinic time, whatever zone the server runs in.
const CLINIC_TIME_ZONE = 'Asia/Karachi';

export const BOOKING_WINDOW_DAYS = 7; // today + the next 6 days
export const SLOT_MINUTES = 30;
const FIRST_SLOT_MINUTE = 10 * 60; // 10:00
const CLOSING_MINUTE = 21 * 60; // 21:00, so the last slot starts at 20:30

const clinicFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: CLINIC_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const pad = (n) => String(n).padStart(2, '0');

/** Every slot start in a working day: 10:00, 10:30 … 20:30. */
export const DAY_SLOTS = Array.from(
  { length: (CLOSING_MINUTE - FIRST_SLOT_MINUTE) / SLOT_MINUTES },
  (_, i) => {
    const minute = FIRST_SLOT_MINUTE + i * SLOT_MINUTES;
    return `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;
  },
);

/** Current clinic date (`YYYY-MM-DD`) and time (`HH:mm`). */
export function clinicNow(now = new Date()) {
  const parts = Object.fromEntries(clinicFormat.formatToParts(now).map((p) => [p.type, p.value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

/** Calendar arithmetic on a `YYYY-MM-DD` string. */
export function addDays(date, days) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** True for a well-formed date that exists on the calendar (rejects 2025-02-30). */
export function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Explains why a date can't be booked, or returns null when it can. */
export function dateProblem(date, now = new Date()) {
  const today = clinicNow(now).date;
  // ISO dates compare correctly as strings
  if (date < today) return 'That date has already passed. Choose today or a later date.';
  if (date > addDays(today, BOOKING_WINDOW_DAYS - 1)) {
    return 'Appointments open 7 days at a time. Choose a date within the next 6 days.';
  }
  return null;
}

/** Explains why a time can't be booked on an otherwise valid date, or returns null. */
export function timeProblem(date, time, now = new Date()) {
  if (!DAY_SLOTS.includes(time)) {
    return 'Choose a half-hour slot between 10:00 and 20:30.';
  }
  const current = clinicNow(now);
  if (date === current.date && time <= current.time) {
    return 'That time has already passed. Choose a later slot.';
  }
  return null;
}

/** Slots that have not started yet on the given date. */
export function upcomingSlots(date, now = new Date()) {
  return DAY_SLOTS.filter((time) => timeProblem(date, time, now) === null);
}
