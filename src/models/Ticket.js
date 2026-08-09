const { Schema, model } = require('mongoose');

const ticketSchema = new Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  userId: { type: String, required: true },
  ticketNumber: { type: Number, required: true },
  subject: { type: String, default: 'No subject' },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  claimedBy: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date, default: null },
});

ticketSchema.index({ guildId: 1, userId: 1, status: 1 });

module.exports = model('Ticket', ticketSchema);
