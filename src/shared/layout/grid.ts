import { useWindowDimensions } from 'react-native';

/**
 * Width breakpoints (dp) → number of grid columns.
 *   < 600   phones (portrait)                → 1
 *   600–899 large phones landscape, small tablets → 2
 *   ≥ 900   tablets                          → 3
 */
export const GRID_BREAKPOINTS = { twoColumns: 600, threeColumns: 900 } as const;

export function getColumnCount(width: number): 1 | 2 | 3 {
  if (width >= GRID_BREAKPOINTS.threeColumns) {
    return 3;
  }
  if (width >= GRID_BREAKPOINTS.twoColumns) {
    return 2;
  }
  return 1;
}

export type GridLayout = {
  columns: 1 | 2 | 3;
  /** Exact width of one item, so a half-empty last row keeps the same card size. */
  itemWidth: number;
};

/**
 * Pure maths, unit-tested: how many columns fit and how wide each item is.
 * `minColumns` raises the phone default (e.g. 2 for compact tiles).
 */
export function getGridLayout(
  width: number,
  horizontalPadding: number,
  gap: number,
  minColumns: 1 | 2 | 3 = 1,
): GridLayout {
  const columns = Math.max(minColumns, getColumnCount(width)) as 1 | 2 | 3;
  const usable = width - horizontalPadding * 2 - gap * (columns - 1);
  return { columns, itemWidth: Math.floor(usable / columns) };
}

/**
 * Grid layout for the current window; updates on rotation / resize.
 * `sideInsets` = left + right safe-area insets (notches in landscape).
 */
export function useGridLayout(
  horizontalPadding: number,
  gap: number,
  sideInsets = 0,
  minColumns: 1 | 2 | 3 = 1,
) {
  const { width } = useWindowDimensions();
  return getGridLayout(width - sideInsets, horizontalPadding, gap, minColumns);
}
