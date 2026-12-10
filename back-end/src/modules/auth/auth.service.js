const bcrypt = require('bcrypt');
const User = require('../users/user.model');
const AppError = require('../../utils/AppError');

const ROUNDS = 12;
// Compared against when the email is unknown, so a wrong email takes as long
// as a wrong password and nobody can tell which accounts exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', ROUNDS);

async function register({ firstName, lastName, email, password }) {
  if (await User.exists({ email })) {
    throw new AppError(409, 'EMAIL_IN_USE', 'An account with this email already exists.', {
      email: 'An account with this email already exists.',
    });
  }
  const passwordHash = await bcrypt.hash(password, ROUNDS);
  try {
    return await User.create({ firstName, lastName, email, passwordHash });
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError(409, 'EMAIL_IN_USE', 'An account with this email already exists.', {
        email: 'An account with this email already exists.',
      });
    }
    throw err;
  }
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !ok) throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  return user;
}

module.exports = { register, login, ROUNDS };
