const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const Warning = require('../../models/Warning');
const { embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('View warnings for a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('The user to check')
        .setRequired(true)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');

    const warnings = await Warning.find({
      guildId: interaction.guild.id,
      userId: user.id,
    }).sort({ createdAt: -1 }).limit(10);

    if (warnings.length === 0) {
      return interaction.reply({ content: `✅ ${user.tag} has no warnings.`, ephemeral: true });
    }

    const warningList = warnings.map((w, i) => {
      const date = `<t:${Math.floor(w.createdAt.getTime() / 1000)}:R>`;
      return `**${i + 1}.** ${w.reason}\n   By <@${w.moderatorId}> — ${date} | ID: \`${w._id}\``;
    }).join('\n\n');

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle(`⚠️ Warnings for ${user.tag}`)
      .setDescription(warningList)
      .setFooter({ text: `Total: ${warnings.length} warning(s)` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
