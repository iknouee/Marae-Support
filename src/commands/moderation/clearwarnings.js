const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const Warning = require('../../models/Warning');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clearwarnings')
    .setDescription('Clear all warnings for a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('The user to clear warnings for')
        .setRequired(true)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');

    const result = await Warning.deleteMany({
      guildId: interaction.guild.id,
      userId: user.id,
    });

    await interaction.reply({
      content: `✅ Cleared **${result.deletedCount}** warning(s) for ${user.tag}.`,
    });
  },
};
