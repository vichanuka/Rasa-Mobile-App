import { Share } from 'react-native';
import { render, screen, userEvent } from '@testing-library/react-native';

import type { Meal } from '../types';
import { ShareRecipeButton } from './ShareRecipeButton';

const meal: Meal = {
  id: '52772',
  name: 'Teriyaki Chicken Casserole',
  thumbnail: 'https://example.com/a.jpg',
  category: 'Chicken',
  area: 'Japanese',
  instructions: '',
  tags: [],
  youtubeUrl: null,
  sourceUrl: null,
  ingredients: [{ name: 'soy sauce', measure: '3/4 cup' }],
};

it('opens the share sheet with the recipe', async () => {
  const shareSpy = jest
    .spyOn(Share, 'share')
    .mockResolvedValue({ action: Share.sharedAction, activityType: undefined });

  const user = userEvent.setup();
  await render(<ShareRecipeButton meal={meal} />);
  await user.press(
    screen.getByRole('button', { name: 'Share Teriyaki Chicken Casserole' }),
  );

  expect(shareSpy).toHaveBeenCalledTimes(1);
  const [content] = shareSpy.mock.calls[0];
  expect(content).toMatchObject({ title: 'Teriyaki Chicken Casserole' });
  expect('message' in content && content.message).toContain(
    'https://www.themealdb.com/meal/52772',
  );
  shareSpy.mockRestore();
});
