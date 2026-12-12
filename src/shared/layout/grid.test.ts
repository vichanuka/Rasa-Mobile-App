import { getColumnCount, getGridLayout } from './grid';

describe('getColumnCount', () => {
  it.each([
    [360, 1], // small phone
    [411, 1], // typical Android phone
    [599, 1],
    [600, 2], // breakpoint
    [800, 2], // phone in landscape
    [899, 2],
    [900, 3], // breakpoint
    [1280, 3], // tablet
  ])('width %i → %i column(s)', (width, expected) => {
    expect(getColumnCount(width)).toBe(expected);
  });
});

describe('getGridLayout', () => {
  it('uses the full width minus padding for one column', () => {
    expect(getGridLayout(400, 16, 12)).toEqual({ columns: 1, itemWidth: 368 });
  });

  it('splits the remaining width evenly between columns', () => {
    // 800 - 2×16 padding - 1×12 gap = 756 → 378 each
    expect(getGridLayout(800, 16, 12)).toEqual({ columns: 2, itemWidth: 378 });
  });

  it('rounds down so items never overflow the row', () => {
    // 1000 - 32 - 24 = 944 / 3 = 314.67 → 314
    const { columns, itemWidth } = getGridLayout(1000, 16, 12);
    expect(columns).toBe(3);
    expect(itemWidth * columns + 12 * 2 + 32).toBeLessThanOrEqual(1000);
  });
});

describe('getGridLayout with minColumns', () => {
  it('uses at least the minimum on phones', () => {
    // 360 wide, 16 padding each side, 12 gap → (360 - 32 - 12) / 2
    expect(getGridLayout(360, 16, 12, 2)).toEqual({
      columns: 2,
      itemWidth: 158,
    });
  });

  it('still uses more columns on wide screens', () => {
    expect(getGridLayout(1000, 16, 12, 2).columns).toBe(3);
  });
});
