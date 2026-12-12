import reducer, {
  favouriteAdded,
  favouriteRemoved,
  favouritesLoaded,
  favouriteToggled,
  selectFavouriteIds,
  selectIsFavourite,
  type FavouriteInput,
  type FavouritesState,
} from './favouritesSlice';

const curry: FavouriteInput = {
  id: '52772',
  name: 'Teriyaki Chicken Casserole',
  thumbnail: 'https://example.com/curry.jpg',
  category: 'Chicken',
};
const pie: FavouriteInput = {
  id: '52874',
  name: 'Beef and Mustard Pie',
  thumbnail: 'https://example.com/pie.jpg',
  category: 'Beef',
};

const empty: FavouritesState = { items: [] };
const ids = (state: FavouritesState) => state.items.map(item => item.id);

describe('favouritesSlice', () => {
  it('starts empty', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(empty);
  });

  it('adds a favourite with a copy of the card data and a timestamp', () => {
    const state = reducer(empty, favouriteAdded(curry));
    expect(state.items).toEqual([{ ...curry, savedAt: expect.any(Number) }]);
  });

  it('never stores the same meal twice', () => {
    let state = reducer(empty, favouriteAdded(curry));
    state = reducer(state, favouriteAdded(curry));
    expect(ids(state)).toEqual(['52772']);
  });

  it('lists the newest favourite first', () => {
    let state = reducer(empty, favouriteAdded(curry));
    state = reducer(state, favouriteAdded(pie));
    expect(ids(state)).toEqual(['52874', '52772']);
  });

  it('removes a favourite by id and ignores unknown ids', () => {
    let state = reducer(empty, favouriteAdded(curry));
    state = reducer(state, favouriteAdded(pie));
    state = reducer(state, favouriteRemoved('52772'));
    expect(ids(state)).toEqual(['52874']);

    expect(reducer(state, favouriteRemoved('does-not-exist'))).toEqual(state);
  });

  it('toggling twice adds then removes', () => {
    let state = reducer(empty, favouriteToggled(curry));
    expect(ids(state)).toEqual(['52772']);
    state = reducer(state, favouriteToggled(curry));
    expect(ids(state)).toEqual([]);
  });

  it('stores null when the category is unknown', () => {
    const noCategory = {
      id: curry.id,
      name: curry.name,
      thumbnail: curry.thumbnail,
    };
    const state = reducer(empty, favouriteAdded(noCategory));
    expect(state.items[0].category).toBeNull();
  });

  it('replaces everything when saved favourites are loaded', () => {
    const saved = reducer(empty, favouriteAdded(pie)).items;
    const state = reducer(
      reducer(empty, favouriteAdded(curry)),
      favouritesLoaded(saved),
    );
    expect(ids(state)).toEqual(['52874']);
  });
});

describe('favourites selectors', () => {
  const state = {
    favourites: reducer(empty, favouriteAdded(curry)),
  };

  it('tells whether a meal is a favourite', () => {
    expect(selectIsFavourite(state, '52772')).toBe(true);
    expect(selectIsFavourite(state, '52874')).toBe(false);
  });

  it('memoises the id set while favourites are unchanged', () => {
    expect(selectFavouriteIds(state)).toBe(selectFavouriteIds(state));
  });
});
