import {
  cleanup,
  render,
  screen,
  userEvent,
  within,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { setupStore, type AppStore } from '../../../app/store';
import { mealsApi } from '../mealsApi';
import { CookingModeScreen } from './CookingModeScreen';

/** A recipe with two steps, as lookup.php?i=52772 would send it. */
const apiMeal = {
  idMeal: '52772',
  strMeal: 'Teriyaki Chicken Casserole',
  strMealThumb: 'https://example.com/teriyaki.jpg',
  strCategory: 'Chicken',
  strArea: 'Japanese',
  strInstructions: '1. Preheat the oven.\r\n2. Bake for 30 minutes.',
  strTags: null,
  strYoutube: null,
  strSource: null,
  strIngredient1: 'soy sauce',
  strMeasure1: '3/4 cup',
};

let store: AppStore;
const goBack = jest.fn();

async function renderCookingMode() {
  store = setupStore();
  await render(
    <Provider store={store}>
      <CookingModeScreen
        navigation={{ goBack } as never}
        route={
          {
            key: 'cooking',
            name: 'CookingMode',
            params: { mealId: '52772' },
          } as never
        }
      />
    </Provider>,
  );
}

const button = (name: string) => screen.getByRole('button', { name });
const currentStep = () => within(screen.getByTestId('current-step'));

describe('<CookingModeScreen />', () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => {
    fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(
        async () => new Response(JSON.stringify({ meals: [apiMeal] })),
      );
    goBack.mockClear();
  });

  afterEach(async () => {
    // Same teardown as the other store-backed tests (see FavouriteButton.test.tsx).
    await Promise.all(store.dispatch(mealsApi.util.getRunningQueriesThunk()));
    await cleanup();
    store.dispatch(mealsApi.util.resetApiState());
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    fetchSpy.mockRestore();
  });

  it('shows one step at a time with progress', async () => {
    await renderCookingMode();

    await screen.findByTestId('current-step');
    expect(currentStep().getByText('Preheat the oven.')).toBeOnTheScreen();
    expect(currentStep().queryByText('Bake for 30 minutes.')).toBeNull();
    expect(screen.getByText('Step 1 of 2')).toBeOnTheScreen();
    expect(screen.getByText('50% done')).toBeOnTheScreen();
    // The next step is previewed below the card.
    expect(screen.getByText('Up next · Step 2')).toBeOnTheScreen();
    expect(screen.getByText('Bake for 30 minutes.')).toBeOnTheScreen();
    expect(button('Previous step')).toBeDisabled();
  });

  it('goes forward and back between steps', async () => {
    const user = userEvent.setup();
    await renderCookingMode();
    await screen.findByTestId('current-step');

    await user.press(button('Next step'));
    expect(currentStep().getByText('Bake for 30 minutes.')).toBeOnTheScreen();
    expect(screen.getByText('Step 2 of 2')).toBeOnTheScreen();
    expect(screen.getByText('Last step')).toBeOnTheScreen();
    expect(button('Finish')).toBeOnTheScreen();

    await user.press(button('Previous step'));
    expect(currentStep().getByText('Preheat the oven.')).toBeOnTheScreen();
  });

  it('jumps to a step from the numbered circles', async () => {
    const user = userEvent.setup();
    await renderCookingMode();
    await screen.findByTestId('current-step');

    await user.press(button('Go to step 2'));

    expect(currentStep().getByText('Bake for 30 minutes.')).toBeOnTheScreen();
    expect(button('Go to step 2')).toBeSelected();
  });

  it('shows the completion screen after the last step', async () => {
    const user = userEvent.setup();
    await renderCookingMode();
    await screen.findByTestId('current-step');

    await user.press(button('Next step'));
    await user.press(button('Finish'));

    expect(screen.getByText('Recipe completed!')).toBeOnTheScreen();
    expect(
      screen.getByText('Loved it? Save it to favourites.'),
    ).toBeOnTheScreen();

    await user.press(button('Cook again'));
    expect(screen.getByText('Step 1 of 2')).toBeOnTheScreen();

    await user.press(button('Next step'));
    await user.press(button('Finish'));
    await user.press(button('Done'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  it('can be left at any time', async () => {
    const user = userEvent.setup();
    await renderCookingMode();
    await screen.findByTestId('current-step');

    await user.press(button('Exit cooking mode'));

    expect(goBack).toHaveBeenCalledTimes(1);
  });
});
