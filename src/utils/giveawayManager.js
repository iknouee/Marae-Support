const { EmbedBuilder } = require('discord.js');
const Giveaway = require('../models/Giveaway');
const { embedColor, embedImage } = require('../config');

async function checkGiveaways(client) {
  const now = new Date();
  const endedGiveaways = await Giveaway.find({ ended: false, endsAt: { $lte: now } });

  for (const giveaway of endedGiveaways) {
    try {
      const guild = client.guilds.cache.get(giveaway.guildId);
      if (!guild) continue;

      const channel = guild.channels.cache.get(giveaway.channelId);
      if (!channel) continue;

      const message = await channel.messages.fetch(giveaway.messageId).catch(() => null);
      if (!message) continue;

      // Pick winners
      const winners = [];
      const participants = [...giveaway.participants];

      for (let i = 0; i < giveaway.winners && participants.length > 0; i++) {
        const idx = Math.floor(Math.random() * participants.length);
        winners.push(participants.splice(idx, 1)[0]);
      }

      giveaway.ended = true;
      giveaway.winnerIds = winners;
      await giveaway.save();

      const winnerMentions = winners.length > 0
        ? winners.map(id => `<@${id}>`).join(', ')
        : 'no one entered';

      const embed = new EmbedBuilder()
        .setColor(embedColor)
        .setDescription(
          `── ⊹ ⁺ ── giveaway ended ── ⁺ ⊹ ──\n\n` +
          `**${giveaway.prize}**\n\n` +
          `winner(s): ${winnerMentions}\n` +
          `entries: ${giveaway.participants.length} ⊹ hosted by <@${giveaway.hostId}>`
        )
        .setImage(embedImage)
        .setFooter({ text: 'marae ♡ congrats' })
        .setTimestamp();

      await message.edit({ embeds: [embed], components: [] });

      if (winners.length > 0) {
        await channel.send(`congrats ${winnerMentions}! you won **${giveaway.prize}** ♡`);
      }
    } catch (error) {
      console.error('Giveaway check error:', error);
    }
  }
}

async function rerollGiveaway(messageId) {
  const giveaway = await Giveaway.findOne({ messageId, ended: true });
  if (!giveaway) return null;

  const participants = giveaway.participants.filter(id => !giveaway.winnerIds.includes(id));
  if (participants.length === 0) return [];

  const newWinners = [];
  for (let i = 0; i < giveaway.winners && participants.length > 0; i++) {
    const idx = Math.floor(Math.random() * participants.length);
    newWinners.push(participants.splice(idx, 1)[0]);
  }

  giveaway.winnerIds = newWinners;
  await giveaway.save();

  return newWinners;
}

module.exports = { checkGiveaways, rerollGiveaway };
