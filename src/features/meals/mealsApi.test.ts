import { setupStore } from '../../app/store';
import { storage } from '../../shared/storage/storage';
import { mealsApi } from './mealsApi';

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

const categories = {
  body: {
    categories: [
      { idCategory: '1', strCategory: 'Beef' },
      { idCategory: '2', strCategory: 'Chicken' },
    ],
  },
};

async function loadAllMeals() {
  const store = setupStore();
  const request = store.dispatch(mealsApi.endpoints.getAllMeals.initiate());
  const result = await request;
  request.unsubscribe();
  store.dispatch(mealsApi.util.resetApiState()); // clears RTK Query's timers
  return result;
}

describe('getAllMeals ("All" category)', () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => storage.clearAll()); // no offline copies from other tests
  afterEach(async () => {
    fetchSpy.mockRestore();
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  });

  it("combines every category's meals, mixed and tagged", async () => {
    fetchSpy = fakeMealDb({
      'categories.php': categories,
      'filter.php?c=Beef': { body: { meals: [summary('b1'), summary('b2')] } },
      'filter.php?c=Chicken': { body: { meals: [summary('c1')] } },
    });

    const { data } = await loadAllMeals();

    expect(data?.meals.map(m => `${m.id}:${m.category}`)).toEqual([
      'b1:Beef',
      'c1:Chicken',
      'b2:Beef',
    ]);
    expect(data?.fromCache).toBe(false);
  });

  it('still shows the categories that loaded when others fail', async () => {
    fetchSpy = fakeMealDb({
      'categories.php': categories,
      'filter.php?c=Beef': { body: { meals: [summary('b1')] } },
      'filter.php?c=Chicken': { status: 500, body: {} },
    });

    const { data } = await loadAllMeals();

    expect(data?.meals.map(m => m.id)).toEqual(['b1']);
  });

  it('returns an error when nothing can be loaded', async () => {
    fetchSpy = fakeMealDb({ 'categories.php': { status: 500, body: {} } });

    const result = await loadAllMeals();

    expect(result.isError).toBe(true);
    expect(result.error).toMatchObject({ status: 500 });
  });
});
