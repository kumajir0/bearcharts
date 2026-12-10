const { z } = require('zod');
const { name, password } = require('../auth/auth.schema');

const updateMeSchema = z
  .object({
    firstName: name('first name').optional(),
    lastName: name('last name').optional(),
    currentPassword: z.string().optional(),
    newPassword: password.optional(),
  })
  .refine((d) => !d.newPassword || d.currentPassword, {
    path: ['currentPassword'],
    message: 'Enter your current password to set a new one.',
  });

module.exports = { updateMeSchema };
