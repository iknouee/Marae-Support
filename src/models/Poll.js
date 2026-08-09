const { Schema, model } = require('mongoose');

const pollSchema = new Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  messageId: { type: String, required: true },
  question: { type: String, required: true },
  options: [{ label: String, emoji: String }],
  votes: { type: Map, of: [String], default: {} }, // option index -> array of user IDs
  createdBy: { type: String, required: true },
  endsAt: { type: Date, default: null },
  ended: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = model('Poll', pollSchema);
