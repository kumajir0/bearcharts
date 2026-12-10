const bcrypt = require('bcrypt');
const User = require('./user.model');
const AppError = require('../../utils/AppError');
const { ROUNDS } = require('../auth/auth.service');

async function getMe(userId) {
  const user = await User.findById(userId);
  if (!user) throw new AppError(401, 'UNAUTHORIZED', 'Please log in.');
  return user;
}

async function updateMe(userId, { firstName, lastName, currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new AppError(401, 'UNAUTHORIZED', 'Please log in.');

  if (newPassword) {
    // 400, not 401: a wrong password here must not log the user out.
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Check the highlighted fields.', {
        currentPassword: 'Current password is incorrect.',
      });
    }
    user.passwordHash = await bcrypt.hash(newPassword, ROUNDS);
  }
  if (firstName !== undefined) user.firstName = firstName;
  if (lastName !== undefined) user.lastName = lastName;
  await user.save();
  return user;
}

module.exports = { getMe, updateMe };
