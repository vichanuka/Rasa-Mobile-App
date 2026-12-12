import { useCallback, useState } from 'react';

/**
 * Position in Cooking mode. `index` runs 0…total-1 for the steps;
 * `index === total` means the recipe is finished (completion screen).
 */
export function useCookingProgress(total: number) {
  const [index, setIndex] = useState(0);

  const next = useCallback(
    () => setIndex(current => Math.min(current + 1, total)),
    [total],
  );
  const previous = useCallback(
    () => setIndex(current => Math.max(current - 1, 0)),
    [],
  );
  const restart = useCallback(() => setIndex(0), []);
  /** Jump straight to a step (0-based), e.g. from the step dots. */
  const goTo = useCallback(
    (step: number) => setIndex(Math.min(Math.max(step, 0), total - 1)),
    [total],
  );

  const isDone = total > 0 && index >= total;

  return {
    index,
    /** 1-based number of the current step, for "Step 2 of 5". */
    stepNumber: Math.min(index + 1, total),
    isFirst: index === 0,
    isLast: index === total - 1,
    isDone,
    /** 0…1: how far through the recipe the current step is (step 2 of 5 → 0.4). */
    progress: total === 0 ? 0 : Math.min(index + 1, total) / total,
    next,
    previous,
    restart,
    goTo,
  };
}
