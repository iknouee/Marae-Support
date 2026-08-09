const { Schema, model } = require('mongoose');

const guildConfigSchema = new Schema({
  guildId: { type: String, required: true, unique: true },
  
  // Welcome/Goodbye
  welcomeChannel: { type: String, default: null },
  welcomeMessage: { type: String, default: 'Welcome to Marae, {user}! ♡' },
  goodbyeChannel: { type: String, default: null },
  goodbyeMessage: { type: String, default: 'Goodbye {user}, we hope to see you again. ♡' },
  
  // Moderation
  modlogChannel: { type: String, default: null },
  muteRole: { type: String, default: null },
  
  // Tickets
  ticketCategory: { type: String, default: null },
  ticketLogChannel: { type: String, default: null },
  ticketSupportRole: { type: String, default: null },
  
  // Leveling
  levelingEnabled: { type: Boolean, default: true },
  levelUpChannel: { type: String, default: null }, // null = same channel
  levelRoles: [{ level: Number, roleId: String }],
  xpCooldown: { type: Number, default: 60 }, // seconds
  xpMin: { type: Number, default: 15 },
  xpMax: { type: Number, default: 25 },
  
  // AFK
  afkEnabled: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = model('GuildConfig', guildConfigSchema);
