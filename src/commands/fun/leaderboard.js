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
      return interaction.editReply({ content: 'no one has earned xp yet.' });
    }

    const list = users.map((u, i) => {
      const medal = i === 0 ? '♡' : i === 1 ? '⊹' : i === 2 ? '⁺' : `${i + 1}.`;
      return `${medal} <@${u.userId}> — lvl **${u.level}** (${u.xp} xp)`;
    }).join('\n');

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setDescription(
        `── ⊹ ⁺ ── leaderboard ── ⁺ ⊹ ──\n\n` +
        list
      )
      .setImage(embedImage)
      .setFooter({ text: `marae ♡ ${users.length} members ranked` });

    await interaction.editReply({ embeds: [embed] });
  },
};
