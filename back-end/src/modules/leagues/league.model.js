const mongoose = require('mongoose');

const { ObjectId } = mongoose.Schema.Types;

// One entry per member. Scores are calculated on the server when the entry
// is submitted; the browser never sends them.
const entrySchema = new mongoose.Schema(
  {
    userId: { type: ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    frequency: { type: String, required: true },
    triggers: { type: Object, default: null },
    roi: { type: Number, required: true },
    maxDrawdown: { type: Number, required: true },
    finalValue: { type: Number, required: true },
    totalInvested: { type: Number, required: true },
    submittedAt: { type: Date, required: true },
  },
  { _id: false },
);

const leagueSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    symbol: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    inviteCode: { type: String, required: true, unique: true },
    ownerId: { type: ObjectId, ref: 'User', required: true },
    memberIds: { type: [{ type: ObjectId, ref: 'User' }], index: true },
    entries: { type: [entrySchema], default: [] },
  },
  { timestamps: true },
);

module.exports = mongoose.model('League', leagueSchema);
