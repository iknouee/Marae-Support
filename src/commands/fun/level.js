const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const UserLevel = require('../../models/UserLevel');
const { embedColor, embedImage } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('level')
    .setDescription('Check your or someone else\'s level')
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('User to check')
        .setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;

    const userLevel = await UserLevel.findOne({
      guildId: interaction.guild.id,
      userId: user.id,
    });

    if (!userLevel) {
      return interaction.reply({ content: `${user.tag} has no XP yet.`, ephemeral: true });
    }

    const xpNeeded = 5 * Math.pow(userLevel.level, 2) + 50 * userLevel.level + 100;
    const progress = Math.round((userLevel.xp / xpNeeded) * 100);
    const bar = '█'.repeat(Math.floor(progress / 10)) + '░'.repeat(10 - Math.floor(progress / 10));

    // Get rank
    const rank = await UserLevel.countDocuments({
      guildId: interaction.guild.id,
      $or: [
        { level: { $gt: userLevel.level } },
        { level: userLevel.level, xp: { $gt: userLevel.xp } },
      ],
    }) + 1;

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle(`˚₊‧ ${user.username}'s Level ‧₊˚`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 256 }))
      .addFields(
        { name: 'Level', value: `${userLevel.level}`, inline: true },
        { name: 'Rank', value: `#${rank}`, inline: true },
        { name: 'Messages', value: `${userLevel.totalMessages}`, inline: true },
        { name: 'Progress', value: `${bar} ${userLevel.xp}/${xpNeeded} XP (${progress}%)` },
      )
      .setImage(embedImage)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
