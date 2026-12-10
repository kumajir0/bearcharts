import { z } from 'zod';

const name = (label) => z.string().trim().min(1, `Enter your ${label}.`).max(50, 'Use 50 characters or fewer.');
const email = z.string().trim().min(1, 'Enter your email.').pipe(z.email('Enter a valid email address.'));
const newPassword = z.string().min(8, 'Use at least 8 characters.').max(128, 'Use 128 characters or fewer.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});

export const signupSchema = z
  .object({
    firstName: name('first name'),
    lastName: name('last name'),
    email,
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'The passwords do not match.' });

export const profileSchema = z.object({
  firstName: name('first name'),
  lastName: name('last name'),
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'The passwords do not match.' });
