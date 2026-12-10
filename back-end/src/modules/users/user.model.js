const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Never returned by queries unless asked for with .select('+passwordHash').
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

userSchema.set('toJSON', {
  transform(doc, ret) {
    return { id: String(ret._id), firstName: ret.firstName, lastName: ret.lastName, email: ret.email, createdAt: ret.createdAt };
  },
});

module.exports = mongoose.model('User', userSchema);
