import { describeLoadError } from './errorMessages';

describe('describeLoadError', () => {
  it('says the user is offline for network failures', () => {
    expect(
      describeLoadError({ status: 'FETCH_ERROR', error: 'Network' }, 'recipes'),
    ).toEqual({
      title: 'You’re offline',
      message: 'Connect to the internet to load recipes.',
    });
  });

  it('explains timeouts', () => {
    expect(
      describeLoadError({ status: 'TIMEOUT_ERROR', error: 'Abort' }, 'recipes')
        .title,
    ).toBe('This is taking too long');
  });

  it('blames the server for 5xx errors', () => {
    expect(
      describeLoadError({ status: 502, data: null }, 'categories').message,
    ).toMatch(/server is having problems/);
  });

  it('falls back to a generic message', () => {
    expect(describeLoadError(undefined, 'recipes')).toEqual({
      title: 'Couldn’t load recipes',
      message: 'Something went wrong. Please try again.',
    });
  });
});
