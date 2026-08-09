const { Schema, model } = require('mongoose');

const userLevelSchema = new Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 0 },
  totalMessages: { type: Number, default: 0 },
  lastXpAt: { type: Date, default: null },
});

userLevelSchema.index({ guildId: 1, userId: 1 }, { unique: true });
userLevelSchema.index({ guildId: 1, xp: -1 }); // For leaderboard

module.exports = model('UserLevel', userLevelSchema);
