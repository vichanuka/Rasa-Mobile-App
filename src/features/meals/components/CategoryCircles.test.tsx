import { render, screen, userEvent } from '@testing-library/react-native';

import type { Category } from '../types';
import { CategoryCircles } from './CategoryCircles';

const category = (id: string, name: string): Category => ({
  id,
  name,
  thumbnail: `https://www.themealdb.com/images/category/${name}.png`,
  description: '',
});
const categories = [
  category('1', 'Beef'),
  category('2', 'Chicken'),
  category('3', 'Dessert'),
];

async function setup(selected = 'Beef') {
  const onSelect = jest.fn();
  const onSeeAll = jest.fn();
  await render(
    <CategoryCircles
      categories={categories}
      selected={selected}
      onSelect={onSelect}
      onSeeAll={onSeeAll}
    />,
  );
  return { onSelect, onSeeAll, user: userEvent.setup() };
}

describe('<CategoryCircles />', () => {
  it('shows every category and marks the selected one', async () => {
    await setup('Chicken');

    expect(
      screen.getByRole('button', { name: 'Chicken recipes' }),
    ).toBeSelected();
    expect(
      screen.getByRole('button', { name: 'Beef recipes' }),
    ).not.toBeSelected();
    expect(screen.getByText('Dessert')).toBeOnTheScreen();
  });

  it('selects a category when it is pressed', async () => {
    const { onSelect, user } = await setup();

    await user.press(screen.getByRole('button', { name: 'Dessert recipes' }));

    expect(onSelect).toHaveBeenCalledWith('Dessert');
  });

  it('opens "See all"', async () => {
    const { onSeeAll, user } = await setup();

    await user.press(
      screen.getByRole('button', { name: 'See all categories' }),
    );

    expect(onSeeAll).toHaveBeenCalledTimes(1);
  });
});
