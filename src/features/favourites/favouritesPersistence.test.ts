import { setupStore } from '../../app/store';
import { storage } from '../../shared/storage/storage';
import {
  loggedIn,
  loggedOut,
  sessionRestored,
  type AuthUser,
} from '../auth/authSlice';
import { favouriteRemoved, favouriteToggled } from './favouritesSlice';
import { loadFavourites } from './favouritesStorage';

const emily: AuthUser = {
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
  lastName: 'Johnson',
  email: 'emily@example.com',
};
const michael: AuthUser = { ...emily, id: 2, username: 'michaelw' };

const curry = {
  id: '52772',
  name: 'Teriyaki Chicken Casserole',
  thumbnail: 'https://example.com/curry.jpg',
  category: 'Chicken',
};

const favouriteIds = (store: ReturnType<typeof setupStore>) =>
  store.getState().favourites.items.map(item => item.id);

beforeEach(() => {
  storage.clearAll(); // MMKV's in-memory Jest mock
});

describe('favourites persistence', () => {
  it('saves changes and restores them after an app restart', () => {
    const firstRun = setupStore();
    firstRun.dispatch(loggedIn({ token: 't', user: emily }));
    firstRun.dispatch(favouriteToggled(curry));
    expect(loadFavourites(emily.id).map(item => item.id)).toEqual(['52772']);

    // "Restart": a brand-new store, then the saved session is restored.
    const secondRun = setupStore();
    expect(favouriteIds(secondRun)).toEqual([]);
    secondRun.dispatch(sessionRestored({ token: 't', user: emily }));
    expect(favouriteIds(secondRun)).toEqual(['52772']);
  });

  it('saves removals too', () => {
    const store = setupStore();
    store.dispatch(loggedIn({ token: 't', user: emily }));
    store.dispatch(favouriteToggled(curry));
    store.dispatch(favouriteRemoved('52772'));
    expect(loadFavourites(emily.id)).toEqual([]);
  });

  it('keeps each user’s favourites separate', () => {
    const store = setupStore();
    store.dispatch(loggedIn({ token: 't', user: emily }));
    store.dispatch(favouriteToggled(curry));

    store.dispatch(loggedOut());
    store.dispatch(loggedIn({ token: 't2', user: michael }));
    expect(favouriteIds(store)).toEqual([]);
  });

  it('clears the list on logout but brings it back on the next login', () => {
    const store = setupStore();
    store.dispatch(loggedIn({ token: 't', user: emily }));
    store.dispatch(favouriteToggled(curry));

    store.dispatch(loggedOut());
    expect(favouriteIds(store)).toEqual([]);

    store.dispatch(loggedIn({ token: 't', user: emily }));
    expect(favouriteIds(store)).toEqual(['52772']);
  });

  it('ignores corrupted saved data instead of crashing', () => {
    storage.set('favourites:1', '{not json');
    expect(loadFavourites(1)).toEqual([]);

    storage.set('favourites:1', JSON.stringify([{ id: 5 }, 'junk']));
    expect(loadFavourites(1)).toEqual([]);
  });
});
