const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const AFK = require('../../models/AFK');
const { embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('afk')
    .setDescription('Set your AFK status')
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for being AFK')
        .setRequired(false)),

  async execute(interaction) {
    const reason = interaction.options.getString('reason') || 'AFK';

    await AFK.findOneAndUpdate(
      { guildId: interaction.guild.id, userId: interaction.user.id },
      { reason, timestamp: new Date() },
      { upsert: true }
    );

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setDescription(`${interaction.user} is now afk — **${reason}** ♡`);

    await interaction.reply({ embeds: [embed] });
  },
};
