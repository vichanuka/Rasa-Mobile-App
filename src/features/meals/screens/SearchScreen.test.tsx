import {
  cleanup,
  fireEvent,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { setupStore, type AppStore } from '../../../app/store';
import { mealsApi } from '../mealsApi';
import { SearchScreen } from './SearchScreen';

const arrabiata = {
  idMeal: '52771',
  strMeal: 'Spicy Arrabiata Penne',
  strMealThumb: 'https://example.com/penne.jpg',
  strCategory: 'Vegetarian',
  strArea: 'Italian',
};

/** Fake TheMealDB: "pasta" and "curry" have one result, everything else none. */
function fakeMealDb() {
  return jest.spyOn(globalThis, 'fetch').mockImplementation(async input => {
    const url = (input as Request).url;
    const meals = /search\.php\?s=(pasta|curry)$/.test(url)
      ? [arrabiata]
      : null;
    return new Response(JSON.stringify({ meals }));
  });
}

let store: AppStore;
const navigate = jest.fn();

async function renderSearch() {
  store = setupStore();
  await render(
    <Provider store={store}>
      <SearchScreen
        navigation={{ navigate } as never}
        route={{ key: 'search', name: 'Search' } as never}
      />
    </Provider>,
  );
}

const typeSearch = (text: string) =>
  fireEvent.changeText(screen.getByLabelText('Search recipes'), text);

describe('<SearchScreen />', () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => {
    fetchSpy = fakeMealDb();
    navigate.mockClear();
  });

  afterEach(async () => {
    // Let requests finish, unmount, clear RTK Query's timers – nothing may run
    // after Jest tears the test down (see FavouriteButton.test.tsx).
    await Promise.all(store.dispatch(mealsApi.util.getRunningQueriesThunk()));
    await cleanup();
    store.dispatch(mealsApi.util.resetApiState());
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    fetchSpy.mockRestore();
  });

  it('starts with a prompt and popular searches, and no request', async () => {
    await renderSearch();

    expect(screen.getByText('Find your next meal')).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: 'Search for Curry' }),
    ).toBeOnTheScreen();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('searches as you type and shows the results', async () => {
    await renderSearch();

    await typeSearch('  Pasta ');

    expect(await screen.findByText('Spicy Arrabiata Penne')).toBeOnTheScreen();
    expect(screen.getByText('1 recipe')).toBeOnTheScreen();
    // The term is normalised before the request.
    expect((fetchSpy.mock.calls[0][0] as Request).url).toContain(
      '/search.php?s=pasta',
    );
  });

  it('says so when nothing matches', async () => {
    await renderSearch();

    await typeSearch('zzz');

    expect(await screen.findByText('No recipes for “zzz”')).toBeOnTheScreen();
  });

  it('opens Details with only the recipe id', async () => {
    const user = userEvent.setup();
    await renderSearch();
    await typeSearch('pasta');

    await user.press(
      await screen.findByRole('button', {
        name: 'Spicy Arrabiata Penne, Vegetarian',
      }),
    );

    expect(navigate).toHaveBeenCalledWith('Details', { mealId: '52771' });
  });

  it('searches a popular suggestion when tapped', async () => {
    const user = userEvent.setup();
    await renderSearch();

    await user.press(screen.getByRole('button', { name: 'Search for Curry' }));

    expect(await screen.findByText('Spicy Arrabiata Penne')).toBeOnTheScreen();
  });
});
