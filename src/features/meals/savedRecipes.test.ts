import { storage, writeJson } from '../../shared/storage/storage';
import { listSavedRecipes, saveRecipe } from './savedRecipes';
import type { ApiMeal } from './types';

const recipe = (id: string): ApiMeal => ({
  idMeal: id,
  strMeal: `Meal ${id}`,
  strMealThumb: `https://example.com/${id}.jpg`,
  strCategory: 'Side',
  strArea: null,
  strInstructions: 'Cook.',
  strTags: null,
  strYoutube: null,
  strSource: null,
});

describe('saved recipes', () => {
  beforeEach(() => storage.clearAll());

  it('lists recipes saved under their lookup.php key', () => {
    saveRecipe(recipe('1'));
    saveRecipe(recipe('2'));

    expect(
      listSavedRecipes()
        .map(meal => meal.idMeal)
        .sort(),
    ).toEqual(['1', '2']);
  });

  it('ignores other saved responses and "not found" lookups', () => {
    writeJson('apiCache:mealsApi:/filter.php?c=Beef', {
      data: { meals: [recipe('3')] },
      savedAt: 1,
    });
    writeJson('apiCache:mealsApi:/lookup.php?i=999', {
      data: { meals: null },
      savedAt: 1,
    });
    writeJson('favourites', []);

    expect(listSavedRecipes()).toEqual([]);
  });

  it('saves in the same format lookup.php is cached in', () => {
    saveRecipe(recipe('7'), () => 1234);

    expect(
      JSON.parse(storage.getString('apiCache:mealsApi:/lookup.php?i=7')!),
    ).toEqual({ data: { meals: [recipe('7')] }, savedAt: 1234 });
  });
});
