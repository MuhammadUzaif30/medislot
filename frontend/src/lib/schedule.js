// Booking dates and times are clinic time, whatever zone the visitor is in. Same rules as the API.
const CLINIC_TIME_ZONE = 'Asia/Karachi';
const BOOKING_WINDOW_DAYS = 7;
const LAST_SLOT = '20:30';

const clinicClock = new Intl.DateTimeFormat('en-CA', {
  timeZone: CLINIC_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Current clinic date (`YYYY-MM-DD`) and time (`HH:mm`). */
export function clinicNow() {
  const parts = Object.fromEntries(
    clinicClock.formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );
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

/** Today and the next 6 days. */
export const bookingDates = () => {
  const { date } = clinicNow();
  return Array.from({ length: BOOKING_WINDOW_DAYS }, (_, i) => addDays(date, i));
};

/** Today, or tomorrow once today's last slot has started. */
export function firstBookingDate() {
  const { date, time } = clinicNow();
  return time < LAST_SLOT ? date : addDays(date, 1);
}

export function hasStarted({ slotDate, slotTime }) {
  const now = clinicNow();
  return `${slotDate} ${slotTime}` <= `${now.date} ${now.time}`;
}

const PERIODS = [
  { name: 'Morning', until: '12:00' },
  { name: 'Afternoon', until: '17:00' },
  { name: 'Evening', until: '24:00' },
];

/** Splits sorted times into Morning, Afternoon and Evening, leaving out empty ones. */
export const groupByPeriod = (times) =>
  PERIODS.map(({ name, until }, i) => ({
    name,
    times: times.filter((time) => time < until && time >= (PERIODS[i - 1]?.until ?? '00:00')),
  })).filter((period) => period.times.length > 0);
