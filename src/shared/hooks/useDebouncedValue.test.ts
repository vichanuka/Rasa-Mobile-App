import { act, renderHook } from '@testing-library/react-native';

import { useDebouncedValue } from './useDebouncedValue';

describe('useDebouncedValue', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('updates only after the value stops changing for the delay', async () => {
    const { result, rerender } = await renderHook(
      ({ text }: { text: string }) => useDebouncedValue(text, 400),
      { initialProps: { text: 'p' } },
    );

    await rerender({ text: 'pa' });
    await act(async () => {
      jest.advanceTimersByTime(300);
    });
    await rerender({ text: 'pasta' }); // typing again restarts the wait
    await act(async () => {
      jest.advanceTimersByTime(300);
    });
    expect(result.current).toBe('p');

    await act(async () => {
      jest.advanceTimersByTime(100);
    });
    expect(result.current).toBe('pasta');
  });
});
