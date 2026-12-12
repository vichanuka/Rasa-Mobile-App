import {
  cleanup,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { setupStore, type AppStore } from '../../../app/store';
import { storage } from '../../../shared/storage/storage';
import { mealsApi } from '../mealsApi';
import { saveRecipe } from '../savedRecipes';
import { SurpriseScreen } from './SurpriseScreen';

const recipe = (id: string, name: string) => ({
  idMeal: id,
  strMeal: name,
  strMealThumb: `https://example.com/${id}.jpg`,
  strCategory: 'Side',
  strArea: null,
  strCountry: 'Botswana',
  strInstructions: 'Mix the flour.\r\nBake the bread.',
  strTags: null,
  strYoutube: null,
  strSource: null,
  strIngredient1: 'Flour',
  strMeasure1: '2 cups',
});

/** Fake random.php: answers with the given recipes in turn. */
function fakeRandom(...meals: ReturnType<typeof recipe>[]) {
  let call = 0;
  return jest.spyOn(globalThis, 'fetch').mockImplementation(async () => {
    const meal = meals[Math.min(call++, meals.length - 1)];
    return new Response(JSON.stringify({ meals: [meal] }));
  });
}

const goOffline = () =>
  jest
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new TypeError('Network request failed'));

let store: AppStore;
const navigate = jest.fn();

async function renderSurprise() {
  store = setupStore();
  await render(
    <Provider store={store}>
      <SurpriseScreen
        navigation={{ navigate } as never}
        route={{ key: 'surprise', name: 'SurpriseHome' } as never}
      />
    </Provider>,
  );
}

const button = (name: string) => screen.getByRole('button', { name });

describe('<SurpriseScreen />', () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => {
    storage.clearAll();
    navigate.mockClear();
  });

  afterEach(async () => {
    // Same teardown as the other store-backed tests (see FavouriteButton.test.tsx).
    await Promise.all(store.dispatch(mealsApi.util.getRunningQueriesThunk()));
    await cleanup();
    store.dispatch(mealsApi.util.resetApiState());
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    fetchSpy.mockRestore();
  });

  it('downloads nothing until the button is tapped', async () => {
    fetchSpy = fakeRandom(recipe('1', 'Phaphatha Flatbreads'));
    await renderSurprise();

    expect(screen.getByText('Feeling hungry?')).toBeOnTheScreen();
    expect(button('Surprise me!')).toBeOnTheScreen();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('shows a random recipe, and a new one on every tap', async () => {
    const user = userEvent.setup();
    fetchSpy = fakeRandom(
      recipe('1', 'Phaphatha Flatbreads'),
      recipe('2', 'Pea Soup'),
    );
    await renderSurprise();

    await user.press(button('Surprise me!'));
    expect(await screen.findByText('Phaphatha Flatbreads')).toBeOnTheScreen();
    expect(screen.getByText('Botswana')).toBeOnTheScreen();
    expect(screen.getByText('1 ingredient · 2 steps')).toBeOnTheScreen();

    await user.press(button('Surprise me again'));
    expect(await screen.findByText('Pea Soup')).toBeOnTheScreen();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('opens Details with only the recipe id', async () => {
    const user = userEvent.setup();
    fetchSpy = fakeRandom(recipe('1', 'Phaphatha Flatbreads'));
    await renderSurprise();
    await user.press(button('Surprise me!'));
    await screen.findByText('Phaphatha Flatbreads');

    await user.press(button('View recipe for Phaphatha Flatbreads'));

    expect(navigate).toHaveBeenCalledWith('Details', { mealId: '1' });
    // Details can show it straight away, without another request.
    expect(
      mealsApi.endpoints.getMealById.select('1')(store.getState()).data,
    ).toMatchObject({ name: 'Phaphatha Flatbreads' });
  });

  it('offline: picks a recipe saved on this phone and says so', async () => {
    const user = userEvent.setup();
    saveRecipe(recipe('7', 'Saved Stew'));
    fetchSpy = goOffline();
    await renderSurprise();

    await user.press(button('Surprise me!'));

    expect(await screen.findByText('Saved Stew')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'You’re offline – picked from recipes saved on this phone.',
      ),
    ).toBeOnTheScreen();
  });

  it('offline with nothing saved: a friendly message and retry', async () => {
    const user = userEvent.setup();
    fetchSpy = goOffline();
    await renderSurprise();

    await user.press(button('Surprise me!'));

    expect(await screen.findByText('You’re offline')).toBeOnTheScreen();
    expect(button('Try again')).toBeOnTheScreen();
  });
});
