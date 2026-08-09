const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const { embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Unmute a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('The user to unmute')
        .setRequired(true))
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for the unmute')
        .setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = interaction.guild.members.cache.get(user.id);

    if (!member) {
      return interaction.reply({ content: '❌ User not found in this server.', ephemeral: true });
    }

    if (!member.isCommunicationDisabled()) {
      return interaction.reply({ content: '❌ This user is not muted.', ephemeral: true });
    }

    await member.timeout(null, reason);

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('🔊 Member Unmuted')
      .addFields(
        { name: 'User', value: `${user} (${user.tag})`, inline: true },
        { name: 'Moderator', value: interaction.user.toString(), inline: true },
        { name: 'Reason', value: reason, inline: false },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (config?.modlogChannel) {
      const logChannel = interaction.guild.channels.cache.get(config.modlogChannel);
      if (logChannel) await logChannel.send({ embeds: [embed] });
    }
  },
};
