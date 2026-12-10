const { z } = require('zod');

const name = (label) => z.string({ message: `Enter your ${label}.` }).trim().min(1, `Enter your ${label}.`).max(50, 'Use 50 characters or fewer.');
const email = z.string({ message: 'Enter your email.' }).trim().toLowerCase().pipe(z.email('Enter a valid email address.'));
const password = z.string({ message: 'Enter a password.' }).min(8, 'Use at least 8 characters.').max(128, 'Use 128 characters or fewer.');

const registerSchema = z.object({
  firstName: name('first name'),
  lastName: name('last name'),
  email,
  password,
});

const loginSchema = z.object({
  email,
  password: z.string({ message: 'Enter your password.' }).min(1, 'Enter your password.'),
});

module.exports = { registerSchema, loginSchema, name, password };
