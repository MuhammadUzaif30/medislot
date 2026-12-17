const number = new Intl.NumberFormat('en-PK');

export const formatNumber = (value) => number.format(value);
export const formatFee = (amount) => `Rs ${number.format(amount)}`;
export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

// Calendar dates (`YYYY-MM-DD`) have no time zone, so they are read and printed as UTC
const datePart = (options) => {
  const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options });
  return (date) => format.format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
};

export const formatWeekday = datePart({ weekday: 'short' });
export const formatDay = datePart({ day: 'numeric' });
export const formatMonth = datePart({ month: 'short' });
/** Friday 18 December */
export const formatLongDay = datePart({ weekday: 'long', day: 'numeric', month: 'long' });
/** Fri 18 Dec */
export const formatShortDay = (date) =>
  `${formatWeekday(date)} ${formatDay(date)} ${formatMonth(date)}`;
/** 18 December 1996 */
export const formatDate = datePart({ day: 'numeric', month: 'long', year: 'numeric' });
