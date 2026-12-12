import { setupStore } from '../../app/store';
import { storage } from '../../shared/storage/storage';
import { combineMealPages, mealsApi } from './mealsApi';

const summary = (id: string) => ({
  idMeal: id,
  strMeal: `Meal ${id}`,
  strMealThumb: `https://example.com/${id}.jpg`,
});

type FakeRoutes = Record<string, { status?: number; body: unknown }>;

/** Fake TheMealDB: answers by the end of the URL (e.g. "filter.php?c=Beef"). */
function fakeMealDb(routes: FakeRoutes) {
  return jest.spyOn(globalThis, 'fetch').mockImplementation(async input => {
    const url = (input as Request).url;
    const match = Object.keys(routes).find(route => url.endsWith(route));
    const { status = 200, body } = match
      ? routes[match]
      : { status: 404, body: {} };
    return new Response(JSON.stringify(body), { status });
  });
}

/** Five categories → batch 0 = 3 of them, batch 1 = the last 2. */
const names = ['Beef', 'Chicken', 'Dessert', 'Lamb', 'Pasta'];

const filterUrls = (spy: jest.SpyInstance) =>
  spy.mock.calls
    .map(([input]) => decodeURIComponent((input as Request).url))
    .map(url => url.slice(url.lastIndexOf('/') + 1));

/** Loads batch 0 of "All", then `extraPages` more, like scrolling would. */
async function loadAllMealsPages(extraPages = 0) {
  const store = setupStore();
  const endpoint = mealsApi.endpoints.getAllMealsPages;
  const subscription = store.dispatch(endpoint.initiate(names));
  await subscription;
  for (let i = 0; i < extraPages; i++) {
    await store.dispatch(endpoint.initiate(names, { direction: 'forward' }));
  }
  const state = endpoint.select(names)(store.getState());
  subscription.unsubscribe();
  store.dispatch(mealsApi.util.resetApiState()); // clears RTK Query's timers
  return state;
}

describe('getAllMealsPages ("All", 3 categories per batch)', () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => storage.clearAll()); // no offline copies from other tests
  afterEach(async () => {
    fetchSpy.mockRestore();
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  });

  const everyCategoryHasOneMeal = () =>
    fakeMealDb(
      Object.fromEntries(
        names.map(name => [
          `filter.php?c=${name}`,
          { body: { meals: [summary(name.toLowerCase())] } },
        ]),
      ),
    );

  it('first fetches only the first 3 categories, mixed and tagged', async () => {
    fetchSpy = fakeMealDb({
      'filter.php?c=Beef': { body: { meals: [summary('b1'), summary('b2')] } },
      'filter.php?c=Chicken': { body: { meals: [summary('c1')] } },
      'filter.php?c=Dessert': { body: { meals: [summary('d1')] } },
    });

    const state = await loadAllMealsPages();

    expect(filterUrls(fetchSpy)).toEqual([
      'filter.php?c=Beef',
      'filter.php?c=Chicken',
      'filter.php?c=Dessert',
    ]);
    expect(state.data?.pages).toHaveLength(1);
    expect(
      state.data?.pages[0].meals.map(meal => `${meal.id}:${meal.category}`),
    ).toEqual(['b1:Beef', 'c1:Chicken', 'd1:Dessert', 'b2:Beef']);
    expect(state.data?.pages[0].fromCache).toBe(false);
    expect(state.hasNextPage).toBe(true);
  });

  it('fetches the next batch on demand, and stops after the last one', async () => {
    fetchSpy = everyCategoryHasOneMeal();

    const state = await loadAllMealsPages(1);

    expect(filterUrls(fetchSpy).slice(3)).toEqual([
      'filter.php?c=Lamb',
      'filter.php?c=Pasta',
    ]);
    expect(state.data?.pages.map(page => page.meals.length)).toEqual([3, 2]);
    expect(state.hasNextPage).toBe(false);
  });

  it('still shows the categories that loaded when others fail', async () => {
    fetchSpy = fakeMealDb({
      'filter.php?c=Beef': { body: { meals: [summary('b1')] } },
      'filter.php?c=Chicken': { status: 500, body: {} },
      'filter.php?c=Dessert': { status: 500, body: {} },
    });

    const state = await loadAllMealsPages();

    expect(state.data?.pages[0].meals.map(meal => meal.id)).toEqual(['b1']);
  });

  it('returns an error when nothing in the batch can be loaded', async () => {
    fetchSpy = fakeMealDb({});

    const state = await loadAllMealsPages();

    expect(state.isError).toBe(true);
    expect(state.error).toMatchObject({ status: 404 });
  });

  it('serves a batch seen before from the offline cache', async () => {
    fetchSpy = everyCategoryHasOneMeal();
    await loadAllMealsPages(); // online: batch 0 is saved to disk
    fetchSpy.mockRestore();

    // Now offline: every request fails to connect.
    fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new TypeError('Network request failed'));
    const state = await loadAllMealsPages();

    expect(state.data?.pages[0].meals).toHaveLength(3);
    expect(state.data?.pages[0].fromCache).toBe(true);
  });

  it('fails a batch never seen before when offline', async () => {
    fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new TypeError('Network request failed'));

    const state = await loadAllMealsPages();

    expect(state.isError).toBe(true);
    expect(state.error).toMatchObject({ status: 'FETCH_ERROR' });
  });
});

describe('combineMealPages', () => {
  it('joins the batches, drops repeated ids and keeps the oldest time', () => {
    const meal = (id: string) => ({ id, name: id, thumbnail: '' });
    expect(
      combineMealPages([
        { meals: [meal('1'), meal('2')], updatedAt: 200, fromCache: false },
        { meals: [meal('2'), meal('3')], updatedAt: 100, fromCache: true },
      ]),
    ).toEqual({
      meals: [meal('1'), meal('2'), meal('3')],
      updatedAt: 100,
      fromCache: true,
    });
  });
});
