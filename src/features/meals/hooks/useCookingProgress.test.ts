import { act, renderHook } from '@testing-library/react-native';

import { useCookingProgress } from './useCookingProgress';

describe('useCookingProgress', () => {
  it('starts on step 1', async () => {
    const { result } = await renderHook(() => useCookingProgress(5));
    expect(result.current).toMatchObject({
      index: 0,
      stepNumber: 1,
      isFirst: true,
      isLast: false,
      isDone: false,
      progress: 0.2,
    });
  });

  it('moves forward and back, and never goes below step 1', async () => {
    const { result } = await renderHook(() => useCookingProgress(5));
    await act(() => result.current.next());
    expect(result.current).toMatchObject({ stepNumber: 2, progress: 0.4 });

    await act(() => result.current.previous());
    await act(() => result.current.previous());
    expect(result.current).toMatchObject({ index: 0, isFirst: true });
  });

  it('finishes after the last step and can restart', async () => {
    const { result } = await renderHook(() => useCookingProgress(2));
    await act(() => result.current.next());
    expect(result.current.isLast).toBe(true);

    await act(() => result.current.next());
    await act(() => result.current.next()); // extra presses are ignored
    expect(result.current).toMatchObject({
      index: 2,
      isDone: true,
      progress: 1,
    });

    await act(() => result.current.restart());
    expect(result.current).toMatchObject({ index: 0, isDone: false });
  });

  it('jumps to a step, staying within the recipe', async () => {
    const { result } = await renderHook(() => useCookingProgress(4));
    await act(() => result.current.goTo(2));
    expect(result.current.stepNumber).toBe(3);

    await act(() => result.current.goTo(10));
    expect(result.current).toMatchObject({ index: 3, isDone: false });
  });

  it('handles a recipe with no steps', async () => {
    const { result } = await renderHook(() => useCookingProgress(0));
    expect(result.current).toMatchObject({ isDone: false, progress: 0 });
  });
});
