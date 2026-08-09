const { Schema, model } = require('mongoose');

const rolePanelSchema = new Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  messageId: { type: String, default: null },
  type: { type: String, required: true }, // any custom name: "colors", "ages", "continents", "pings", etc.
  exclusive: { type: Boolean, default: false }, // if true, only 1 selection allowed
  roles: [{
    roleId: String,
    label: String,
    emoji: String,
  }],
  createdAt: { type: Date, default: Date.now },
});

rolePanelSchema.index({ guildId: 1, type: 1 }, { unique: true });

module.exports = model('RolePanel', rolePanelSchema);
