const { Events, EmbedBuilder } = require('discord.js');
const GuildConfig = require('../models/GuildConfig');
const { embedImage, embedColor } = require('../config');

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member) {
    const config = await GuildConfig.findOne({ guildId: member.guild.id });
    if (!config || !config.welcomeChannel) return;

    const channel = member.guild.channels.cache.get(config.welcomeChannel);
    if (!channel) return;

    const message = config.welcomeMessage
      .replace(/{user}/g, member.toString())
      .replace(/{username}/g, member.user.username)
      .replace(/{server}/g, member.guild.name)
      .replace(/{membercount}/g, member.guild.memberCount);

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('˚₊‧ Welcome to Marae ‧₊˚')
      .setDescription(message)
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
      .setImage(embedImage)
      .setFooter({ text: `Member #${member.guild.memberCount}` })
      .setTimestamp();

    await channel.send({ content: member.toString(), embeds: [embed] });
  },
};
