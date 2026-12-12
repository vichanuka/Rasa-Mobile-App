import {
  cleanup,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { setupStore, type AppStore } from '../../../app/store';
import { mealsApi } from '../../meals/mealsApi';
import { selectFavourites } from '../favouritesSlice';
import { FavouriteButton } from './FavouriteButton';

const curry = {
  id: '52772',
  name: 'Teriyaki Chicken Casserole',
  thumbnail: 'https://example.com/curry.jpg',
};

/** The store of the current test (needed for clean-up). */
let currentStore: AppStore;

/** Renders the button with a real Redux store, as in the app. */
async function renderButton() {
  const store = setupStore();
  currentStore = store;
  await render(
    <Provider store={store}>
      <FavouriteButton meal={curry} category="Chicken" />
    </Provider>,
  );
  return store;
}

describe('<FavouriteButton />', () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => {
    // Hearting a meal downloads its full recipe for offline use.
    fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ meals: null })));
  });

  afterEach(async () => {
    // Wait for the background recipe download, unmount, then let RTK's
    // batched updates run – so nothing runs after Jest has torn down.
    await Promise.all(
      currentStore.dispatch(mealsApi.util.getRunningQueriesThunk()),
    );
    await cleanup(); // unmount now (unsubscribing from the store schedules work)
    // Clears RTK Query's own timers (cache expiry, devtools sync).
    currentStore.dispatch(mealsApi.util.resetApiState());
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    fetchSpy.mockRestore();
  });

  it('adds the meal to favourites when pressed', async () => {
    const user = userEvent.setup();
    const store = await renderButton();

    await user.press(
      screen.getByRole('button', {
        name: 'Add Teriyaki Chicken Casserole to favourites',
      }),
    );

    expect(selectFavourites(store.getState())).toEqual([
      expect.objectContaining({ id: '52772', category: 'Chicken' }),
    ]);
    // The button now shows the "saved" state and offers to remove it.
    expect(
      screen.getByRole('button', {
        name: 'Remove Teriyaki Chicken Casserole from favourites',
      }),
    ).toBeSelected();
  });

  it('downloads the full recipe so it is available offline', async () => {
    const user = userEvent.setup();
    await renderButton();

    await user.press(screen.getByRole('button', { name: /^Add/ }));

    const request = fetchSpy.mock.calls[0][0] as Request;
    expect(request.url).toContain('/lookup.php?i=52772');
  });

  it('removes the meal when pressed again', async () => {
    const user = userEvent.setup();
    const store = await renderButton();

    await user.press(screen.getByRole('button', { name: /^Add/ }));
    await user.press(screen.getByRole('button', { name: /^Remove/ }));

    expect(selectFavourites(store.getState())).toEqual([]);
    expect(screen.getByRole('button', { name: /^Add/ })).not.toBeSelected();
  });
});
