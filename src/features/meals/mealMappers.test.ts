import {
  categoryBatch,
  mergeCategoryLists,
  nextCategoryBatch,
  normaliseSearchTerm,
  thumbnailUrl,
  toIngredients,
  toCookingSteps,
  toInstructionSteps,
  toMeal,
  toMealSearchResult,
  toShareMessage,
} from './mealMappers';
import type { ApiMeal, Meal } from './types';

/** A recipe as TheMealDB sends it (trimmed down from lookup.php?i=52772). */
const apiMeal: ApiMeal = {
  idMeal: '52772',
  strMeal: 'Teriyaki Chicken Casserole',
  strMealThumb:
    'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg',
  strCategory: 'Chicken',
  strArea: 'Japanese',
  strInstructions: '  Preheat oven to 350° F.\r\nBake.  ',
  strTags: 'Meat,Casserole',
  strYoutube: 'https://www.youtube.com/watch?v=4aZr5hZXP_s',
  strSource: '',
  strIngredient1: 'soy sauce',
  strMeasure1: '3/4 cup',
  strIngredient2: ' water ',
  strMeasure2: ' 1/2 cup ',
  strIngredient3: 'salt',
  strMeasure3: null, // ingredient with no amount
  strIngredient4: '', // unused slots: '' or null
  strMeasure4: '',
  strIngredient5: null,
  strMeasure5: null,
};

describe('toIngredients', () => {
  it('pairs each ingredient with its measure and skips empty slots', () => {
    expect(toIngredients(apiMeal)).toEqual([
      { name: 'soy sauce', measure: '3/4 cup' },
      { name: 'water', measure: '1/2 cup' },
      { name: 'salt', measure: '' },
    ]);
  });

  it('returns an empty list when a recipe has no ingredients', () => {
    expect(
      toIngredients({
        ...apiMeal,
        strIngredient1: '',
        strIngredient2: null,
        strIngredient3: ' ',
      }),
    ).toEqual([]);
  });

  it('reads all 20 slots, including the last one', () => {
    expect(
      toIngredients({
        ...apiMeal,
        strIngredient20: 'parsley',
        strMeasure20: 'to garnish',
      }),
    ).toContainEqual({ name: 'parsley', measure: 'to garnish' });
  });
});

describe('toMeal', () => {
  it('maps the raw API fields to the app model', () => {
    expect(toMeal(apiMeal)).toMatchObject({
      id: '52772',
      name: 'Teriyaki Chicken Casserole',
      category: 'Chicken',
      area: 'Japanese',
      instructions: 'Preheat oven to 350° F.\r\nBake.',
      tags: ['Meat', 'Casserole'],
      youtubeUrl: 'https://www.youtube.com/watch?v=4aZr5hZXP_s',
      sourceUrl: null, // '' becomes null so the UI can just check for a value
    });
  });

  it('handles missing optional fields', () => {
    const meal = toMeal({
      ...apiMeal,
      strTags: null,
      strYoutube: null,
      strArea: null,
      strInstructions: null,
    });
    expect(meal).toMatchObject({
      tags: [],
      youtubeUrl: null,
      area: null,
      instructions: '',
    });
  });

  it('ignores stray commas in tags', () => {
    expect(toMeal({ ...apiMeal, strTags: 'Meat,,Casserole,' }).tags).toEqual([
      'Meat',
      'Casserole',
    ]);
  });
});

describe('thumbnailUrl', () => {
  const url = 'https://www.themealdb.com/images/media/meals/abc.jpg';

  it('appends the requested size', () => {
    expect(thumbnailUrl(url, 'medium')).toBe(`${url}/medium`);
  });

  it('replaces a size that is already there', () => {
    expect(thumbnailUrl(`${url}/small`, 'large')).toBe(`${url}/large`);
  });

  it('leaves an empty URL alone', () => {
    expect(thumbnailUrl('', 'medium')).toBe('');
  });
});

describe('toInstructionSteps', () => {
  it('splits lines into steps and drops blank lines', () => {
    expect(toInstructionSteps('Boil water.\r\n\r\nAdd pasta.\r\n')).toEqual([
      'Boil water.',
      'Add pasta.',
    ]);
  });

  it('removes "STEP n" label lines', () => {
    expect(
      toInstructionSteps('STEP 1\r\nPat out rice.\r\n\r\nstep 2:\r\nRoll it.'),
    ).toEqual(['Pat out rice.', 'Roll it.']);
  });

  it('strips numbering at the start of a line', () => {
    expect(
      toInstructionSteps('1. Chop onions\n2) Fry them\n3 - Serve'),
    ).toEqual(['Chop onions', 'Fry them', 'Serve']);
  });

  it('keeps numbers that are part of the sentence', () => {
    expect(toInstructionSteps('Bake for 20 minutes at 180C.')).toEqual([
      'Bake for 20 minutes at 180C.',
    ]);
  });

  it('returns no steps for empty instructions', () => {
    expect(toInstructionSteps('')).toEqual([]);
  });
});

describe('toMealSearchResult', () => {
  it('keeps the card fields and the category', () => {
    expect(toMealSearchResult(apiMeal)).toEqual({
      id: apiMeal.idMeal,
      name: 'Teriyaki Chicken Casserole',
      thumbnail: apiMeal.strMealThumb,
      category: 'Chicken',
    });
  });

  it('leaves the category out when the API has none', () => {
    expect(
      toMealSearchResult({ ...apiMeal, strCategory: null }).category,
    ).toBeUndefined();
  });
});

describe('normaliseSearchTerm', () => {
  it('makes equal searches identical (one request, one cache entry)', () => {
    expect(normaliseSearchTerm('  Chicken   Curry ')).toBe('chicken curry');
    expect(normaliseSearchTerm('PASTA')).toBe('pasta');
  });
});

describe('mergeCategoryLists', () => {
  const meal = (id: string) => ({ id, name: id, thumbnail: '' });

  it('takes one meal from each category in turn, tagged with its category', () => {
    const merged = mergeCategoryLists([
      { category: 'Beef', meals: [meal('b1'), meal('b2'), meal('b3')] },
      { category: 'Chicken', meals: [meal('c1')] },
    ]);

    expect(merged.map(m => `${m.id}:${m.category}`)).toEqual([
      'b1:Beef',
      'c1:Chicken',
      'b2:Beef',
      'b3:Beef',
    ]);
  });

  it('keeps a meal listed in two categories only once', () => {
    const merged = mergeCategoryLists([
      { category: 'Side', meals: [meal('x')] },
      { category: 'Vegan', meals: [meal('x'), meal('v')] },
    ]);

    expect(merged.map(m => m.id)).toEqual(['x', 'v']);
  });
});

describe('toShareMessage', () => {
  const meal: Meal = {
    id: '52772',
    name: 'Teriyaki Chicken Casserole',
    thumbnail: 'https://example.com/a.jpg',
    category: 'Chicken',
    area: 'Japanese',
    instructions: '',
    tags: [],
    youtubeUrl: 'https://www.youtube.com/watch?v=4aZr5hZXP_s',
    sourceUrl: null,
    ingredients: [
      { name: 'soy sauce', measure: '3/4 cup' },
      { name: 'Salt', measure: '' },
    ],
  };

  it('includes the name, cuisine, ingredients and links', () => {
    expect(toShareMessage(meal)).toBe(
      [
        'Teriyaki Chicken Casserole',
        'Chicken · Japanese',
        '',
        'Ingredients:',
        '• 3/4 cup soy sauce',
        '• Salt',
        '',
        'Full recipe: https://www.themealdb.com/meal/52772',
        'Video: https://www.youtube.com/watch?v=4aZr5hZXP_s',
        '',
        'Shared from Rasa',
      ].join('\n'),
    );
  });

  it('leaves out the parts a recipe does not have', () => {
    const message = toShareMessage({
      ...meal,
      category: null,
      area: null,
      youtubeUrl: null,
      ingredients: [],
    });
    expect(message).toBe(
      [
        'Teriyaki Chicken Casserole',
        '',
        'Full recipe: https://www.themealdb.com/meal/52772',
        '',
        'Shared from Rasa',
      ].join('\n'),
    );
  });
});

describe('toCookingSteps', () => {
  it('keeps recipes that already have one step per line', () => {
    expect(toCookingSteps('1. Boil water.\r\n2. Add pasta.')).toEqual([
      'Boil water.',
      'Add pasta.',
    ]);
  });

  it('splits a one-paragraph recipe into sentences', () => {
    expect(
      toCookingSteps(
        'Heat the oil in a large pan over a medium heat. Add the onions and fry until soft and golden. Stir in the spices and cook for one minute.',
      ),
    ).toEqual([
      'Heat the oil in a large pan over a medium heat.',
      'Add the onions and fry until soft and golden.',
      'Stir in the spices and cook for one minute.',
    ]);
  });

  it('joins very short sentences to the step before', () => {
    expect(
      toCookingSteps(
        'Preheat the oven to 180°C and grease a baking tin. Mix well. Bake for twenty five minutes until golden brown.',
      ),
    ).toEqual([
      'Preheat the oven to 180°C and grease a baking tin. Mix well.',
      'Bake for twenty five minutes until golden brown.',
    ]);
  });

  it('returns no steps for empty instructions', () => {
    expect(toCookingSteps('  \r\n ')).toEqual([]);
  });
});

describe('category batches ("All" loads 3 categories at a time)', () => {
  // TheMealDB's 14 categories, in the order categories.php returns them.
  const names = [
    'Beef',
    'Chicken',
    'Dessert',
    'Lamb',
    'Miscellaneous',
    'Pasta',
    'Pork',
    'Seafood',
    'Side',
    'Starter',
    'Vegan',
    'Vegetarian',
    'Breakfast',
    'Goat',
  ];

  it('splits the categories into batches of 3, in order', () => {
    expect(categoryBatch(names, 0)).toEqual(['Beef', 'Chicken', 'Dessert']);
    expect(categoryBatch(names, 1)).toEqual(['Lamb', 'Miscellaneous', 'Pasta']);
    expect(categoryBatch(names, 4)).toEqual(['Breakfast', 'Goat']);
    expect(categoryBatch(names, 5)).toEqual([]);
  });

  it('knows when there is no next batch', () => {
    expect(nextCategoryBatch(names, 0)).toBe(1);
    expect(nextCategoryBatch(names, 3)).toBe(4);
    expect(nextCategoryBatch(names, 4)).toBeUndefined();
    expect(nextCategoryBatch([], 0)).toBeUndefined();
  });
});
