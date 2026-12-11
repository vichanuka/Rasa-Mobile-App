import { z } from 'zod';

/**
 * Validation rules for the auth forms (used with react-hook-form from Step 3.2).
 * Kept in their own file – free of React – so they can be unit-tested directly.
 *
 * Within a field, rules run in order and the form shows the first failing
 * message, so "required" checks come first.
 */

const USERNAME_PATTERN = /^[a-zA-Z0-9._]+$/;
const NAME_PATTERN = /^[\p{L}\s'-]+$/u; // letters (any language), spaces, ' and -

const requiredText = (fieldName: string) =>
  z.string().trim().min(1, `${fieldName} is required`);

/* ---------------------------------- Login --------------------------------- */

export const loginSchema = z.object({
  username: requiredText('Username').min(
    3,
    'Username must be at least 3 characters',
  ),
  // Not trimmed: spaces can be part of a password.
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

/* -------------------------------- Register -------------------------------- */

export const registerSchema = z
  .object({
    firstName: requiredText('First name')
      .max(50, 'First name must be 50 characters or less')
      .regex(NAME_PATTERN, 'First name can only contain letters'),
    lastName: requiredText('Last name')
      .max(50, 'Last name must be 50 characters or less')
      .regex(NAME_PATTERN, 'Last name can only contain letters'),
    email: requiredText('Email').pipe(z.email('Enter a valid email address')),
    username: requiredText('Username')
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username must be 20 characters or less')
      .regex(
        USERNAME_PATTERN,
        'Username can only use letters, numbers, dots and underscores',
      ),
    password: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password must contain at least one letter')
      .regex(/\d/, 'Password must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  // Cross-field rule: reported on confirmPassword so the error shows under that field.
  .refine(values => values.password === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
