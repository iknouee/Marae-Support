const { Schema, model } = require('mongoose');

const rolePanelSchema = new Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  messageId: { type: String, default: null },
  type: { type: String, enum: ['ping', 'color', 'role'], required: true },
  roles: [{
    roleId: String,
    label: String,
    emoji: String,
  }],
});

rolePanelSchema.index({ guildId: 1, type: 1 }, { unique: true });

module.exports = model('RolePanel', rolePanelSchema);
