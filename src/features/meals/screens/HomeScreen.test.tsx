import {
  cleanup,
  fireEvent,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { setupStore, type AppStore } from '../../../app/store';
import { storage } from '../../../shared/storage/storage';
import { mealsApi } from '../mealsApi';
import { HomeScreen } from './HomeScreen';

// HomeHeader uses navigation hooks; this test renders Home on its own.
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn() }),
  useFocusEffect: jest.fn(),
}));

/** Five categories → "All" loads them as batches of 3 + 2. */
const names = ['Beef', 'Chicken', 'Dessert', 'Lamb', 'Pasta'];

type FakeRoutes = Record<string, { status?: number; body: unknown }>;

/** Fake TheMealDB: one meal ("Beef meal", …) per category, unless overridden. */
function fakeMealDb(overrides: FakeRoutes = {}) {
  const routes: FakeRoutes = {
    'categories.php': {
      body: {
        categories: names.map((name, index) => ({
          idCategory: String(index),
          strCategory: name,
          strCategoryThumb: `https://example.com/${name}.png`,
          strCategoryDescription: '',
        })),
      },
    },
    ...Object.fromEntries(
      names.map(name => [
        `filter.php?c=${name}`,
        {
          body: {
            meals: [
              {
                idMeal: name,
                strMeal: `${name} meal`,
                strMealThumb: `https://example.com/${name}.jpg`,
              },
            ],
          },
        },
      ]),
    ),
    ...overrides,
  };
  return jest.spyOn(globalThis, 'fetch').mockImplementation(async input => {
    const url = (input as Request).url;
    const match = Object.keys(routes).find(route => url.endsWith(route));
    const { status = 200, body } = match
      ? routes[match]
      : { status: 404, body: {} };
    return new Response(JSON.stringify(body), { status });
  });
}

const requestedCategories = (spy: jest.SpyInstance) =>
  spy.mock.calls
    .map(([input]) => (input as Request).url)
    .filter(url => url.includes('filter.php'))
    .map(url => new URL(url).searchParams.get('c'));

let store: AppStore;

async function renderHome(category?: string) {
  store = setupStore();
  await render(
    <Provider store={store}>
      <HomeScreen
        navigation={{ navigate: jest.fn(), setParams: jest.fn() } as never}
        route={
          {
            key: 'home',
            name: 'HomeList',
            params: category ? { category } : undefined,
          } as never
        }
      />
    </Provider>,
  );
}

const scrollToEnd = () =>
  fireEvent(screen.getByTestId('meal-list'), 'onEndReached');

describe('<HomeScreen /> "All" recipes', () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => storage.clearAll()); // no offline copies from other tests

  afterEach(async () => {
    // Same teardown as the other store-backed tests (see FavouriteButton.test.tsx).
    await Promise.all(store.dispatch(mealsApi.util.getRunningQueriesThunk()));
    await cleanup();
    store.dispatch(mealsApi.util.resetApiState());
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    fetchSpy.mockRestore();
  });

  it('first loads only the first 3 categories', async () => {
    fetchSpy = fakeMealDb();
    await renderHome();

    expect(await screen.findByText('Beef meal')).toBeOnTheScreen();
    expect(screen.getByText('Dessert meal')).toBeOnTheScreen();
    expect(screen.queryByText('Lamb meal')).not.toBeOnTheScreen();
    expect(requestedCategories(fetchSpy)).toEqual([
      'Beef',
      'Chicken',
      'Dessert',
    ]);
  });

  it('loads the next categories when scrolled to the end, then stops', async () => {
    fetchSpy = fakeMealDb();
    await renderHome();
    await screen.findByText('Beef meal');

    await scrollToEnd();

    expect(await screen.findByText('Lamb meal')).toBeOnTheScreen();
    expect(screen.getByText('Pasta meal')).toBeOnTheScreen();
    expect(screen.getByText('Beef meal')).toBeOnTheScreen(); // still there
    expect(screen.getByText('You’ve seen every recipe')).toBeOnTheScreen();

    await scrollToEnd(); // nothing left: no new requests
    expect(requestedCategories(fetchSpy)).toHaveLength(5);
  });

  it('offers a retry when the next batch fails', async () => {
    const user = userEvent.setup();
    fetchSpy = fakeMealDb({
      'filter.php?c=Lamb': { status: 500, body: {} },
      'filter.php?c=Pasta': { status: 500, body: {} },
    });
    await renderHome();
    await screen.findByText('Beef meal');

    await scrollToEnd();
    expect(
      await screen.findByText('Couldn’t load more recipes.'),
    ).toBeOnTheScreen();

    // Scrolling again doesn't hammer the server…
    await scrollToEnd();
    expect(requestedCategories(fetchSpy)).toHaveLength(5);

    // …the button retries.
    await user.press(screen.getByRole('button', { name: 'Try again' }));
    expect(requestedCategories(fetchSpy)).toHaveLength(7);
  });

  it('loads a single category as before, without batches', async () => {
    fetchSpy = fakeMealDb();
    await renderHome('Chicken');

    expect(await screen.findByText('Chicken meal')).toBeOnTheScreen();
    expect(requestedCategories(fetchSpy)).toEqual(['Chicken']);
    expect(
      screen.queryByText('You’ve seen every recipe'),
    ).not.toBeOnTheScreen();
  });
});
