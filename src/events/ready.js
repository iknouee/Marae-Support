const { Events, ActivityType } = require('discord.js');
const { checkGiveaways } = require('../utils/giveawayManager');

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log(`✅ ${client.user.tag} is online!`);

    client.user.setActivity('over Marae ♡', { type: ActivityType.Watching });

    // Check giveaways every 30 seconds
    setInterval(() => checkGiveaways(client), 30000);
  },
};
