const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const UserLevel = require('../../models/UserLevel');
const { embedColor, embedImage } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('View the server XP leaderboard'),

  async execute(interaction) {
    await interaction.deferReply();

    const users = await UserLevel.find({ guildId: interaction.guild.id })
      .sort({ level: -1, xp: -1 })
      .limit(10);

    if (users.length === 0) {
      return interaction.editReply({ content: 'No one has earned XP yet!' });
    }

    const medals = ['🥇', '🥈', '🥉'];
    const list = users.map((u, i) => {
      const medal = medals[i] || `**${i + 1}.**`;
      return `${medal} <@${u.userId}> — Level **${u.level}** (${u.xp} XP)`;
    }).join('\n');

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('˚₊‧ Marae Leaderboard ‧₊˚')
      .setDescription(list)
      .setImage(embedImage)
      .setFooter({ text: `${users.length} members ranked` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
