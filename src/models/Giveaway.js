const { Schema, model } = require('mongoose');

const giveawaySchema = new Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  messageId: { type: String, required: true },
  hostId: { type: String, required: true },
  prize: { type: String, required: true },
  winners: { type: Number, default: 1 },
  endsAt: { type: Date, required: true },
  ended: { type: Boolean, default: false },
  participants: [{ type: String }], // user IDs
  winnerIds: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

giveawaySchema.index({ ended: 1, endsAt: 1 });

module.exports = model('Giveaway', giveawaySchema);
