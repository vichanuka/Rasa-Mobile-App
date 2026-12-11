import { z } from 'zod';

import { loginSchema, registerSchema } from './schemas';

/** First error message for each field, or {} when the input is valid. */
function firstErrors(schema: z.ZodType, input: unknown) {
  const result = schema.safeParse(input);
  if (result.success) {
    return {};
  }
  const { fieldErrors } = z.flattenError(result.error) as {
    fieldErrors: Record<string, string[] | undefined>;
  };
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [
      field,
      messages?.[0],
    ]),
  );
}

describe('loginSchema', () => {
  const valid = { username: 'emilys', password: 'emilyspass' };

  it('accepts a valid username and password', () => {
    expect(firstErrors(loginSchema, valid)).toEqual({});
  });

  it('requires both fields', () => {
    expect(firstErrors(loginSchema, { username: '', password: '' })).toEqual({
      username: 'Username is required',
      password: 'Password is required',
    });
  });

  it('treats a username of only spaces as empty', () => {
    expect(firstErrors(loginSchema, { ...valid, username: '   ' })).toEqual({
      username: 'Username is required',
    });
  });

  it('rejects a short username and password', () => {
    expect(firstErrors(loginSchema, { username: 'em', password: '123' })).toEqual(
      {
        username: 'Username must be at least 3 characters',
        password: 'Password must be at least 6 characters',
      },
    );
  });

  it('trims spaces around the username', () => {
    const result = loginSchema.parse({ ...valid, username: '  emilys  ' });
    expect(result.username).toBe('emilys');
  });
});

describe('registerSchema', () => {
  const valid = {
    firstName: 'Chanuka',
    lastName: 'Perera',
    email: 'chanuka@example.com',
    username: 'chanuka_p',
    password: 'recipes123',
    confirmPassword: 'recipes123',
  };

  it('accepts a valid registration', () => {
    expect(firstErrors(registerSchema, valid)).toEqual({});
  });

  it('rejects an invalid email', () => {
    expect(
      firstErrors(registerSchema, { ...valid, email: 'not-an-email' }),
    ).toEqual({ email: 'Enter a valid email address' });
  });

  it('rejects a username with spaces or symbols', () => {
    expect(
      firstErrors(registerSchema, { ...valid, username: 'chef rasa!' }),
    ).toEqual({
      username: 'Username can only use letters, numbers, dots and underscores',
    });
  });

  it('rejects names containing numbers', () => {
    expect(firstErrors(registerSchema, { ...valid, firstName: 'R2D2' })).toEqual(
      { firstName: 'First name can only contain letters' },
    );
  });

  it.each([
    ['short', 'abc12', 'Password must be at least 8 characters'],
    ['no number', 'onlyletters', 'Password must contain at least one number'],
    ['no letter', '12345678', 'Password must contain at least one letter'],
  ])('rejects a weak password (%s)', (_case, password, message) => {
    expect(
      firstErrors(registerSchema, {
        ...valid,
        password,
        confirmPassword: password,
      }),
    ).toEqual({ password: message });
  });

  it('reports mismatched passwords on confirmPassword', () => {
    expect(
      firstErrors(registerSchema, { ...valid, confirmPassword: 'different1' }),
    ).toEqual({ confirmPassword: 'Passwords do not match' });
  });
});
