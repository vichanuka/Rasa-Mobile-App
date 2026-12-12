const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const twoDigits = (n: number) => String(n).padStart(2, '0');

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * "Updated 14:05" for data from today, "Updated 11 Dec, 09:30" for older data
 * (so an offline copy from yesterday isn't mistaken for today's).
 * 24-hour clock, device time zone.
 */
export function formatUpdatedAt(updatedAt: number, now: number = Date.now()) {
  const date = new Date(updatedAt);
  const time = `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
  if (isSameDay(date, new Date(now))) {
    return `Updated ${time}`;
  }
  return `Updated ${date.getDate()} ${MONTHS[date.getMonth()]}, ${time}`;
}
