const { Schema, model } = require('mongoose');

const reactionRoleSchema = new Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  messageId: { type: String, required: true },
  roles: [{
    roleId: String,
    label: String,
    emoji: String,
    description: String,
  }],
  type: { type: String, enum: ['dropdown', 'buttons'], default: 'dropdown' },
  placeholder: { type: String, default: 'Select your roles...' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = model('ReactionRole', reactionRoleSchema);
