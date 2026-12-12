import { formatUpdatedAt } from './formatUpdatedAt';

// Local times, so the test passes in any time zone.
const at = (day: number, hours: number, minutes: number) =>
  new Date(2026, 11, day, hours, minutes).getTime();

describe('formatUpdatedAt', () => {
  it('shows only the time for data from today', () => {
    expect(formatUpdatedAt(at(12, 14, 5), at(12, 18, 0))).toBe('Updated 14:05');
  });

  it('pads hours and minutes to two digits', () => {
    expect(formatUpdatedAt(at(12, 9, 3), at(12, 10, 0))).toBe('Updated 09:03');
  });

  it('adds the date for data from an earlier day', () => {
    expect(formatUpdatedAt(at(11, 23, 50), at(12, 0, 10))).toBe(
      'Updated 11 Dec, 23:50',
    );
  });
});
