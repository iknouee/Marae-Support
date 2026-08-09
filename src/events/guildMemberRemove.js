const { Events, EmbedBuilder } = require('discord.js');
const GuildConfig = require('../models/GuildConfig');
const { embedImage, embedColor } = require('../config');

module.exports = {
  name: Events.GuildMemberRemove,
  async execute(member) {
    const config = await GuildConfig.findOne({ guildId: member.guild.id });
    if (!config || !config.goodbyeChannel) return;

    const channel = member.guild.channels.cache.get(config.goodbyeChannel);
    if (!channel) return;

    const message = config.goodbyeMessage
      .replace(/{user}/g, member.user.username)
      .replace(/{username}/g, member.user.username)
      .replace(/{server}/g, member.guild.name)
      .replace(/{membercount}/g, member.guild.memberCount);

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setDescription(
        `── ⊹ ⁺ ── goodbye ── ⁺ ⊹ ──\n\n` +
        `${message}\n\n` +
        `${member.guild.memberCount} members remaining.`
      )
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
      .setImage(embedImage)
      .setFooter({ text: 'marae' })
      .setTimestamp();

    await channel.send({ embeds: [embed] });
  },
};
