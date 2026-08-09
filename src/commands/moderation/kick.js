const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const { embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('The user to kick')
        .setRequired(true))
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for the kick')
        .setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = interaction.guild.members.cache.get(user.id);

    if (!member) {
      return interaction.reply({ content: '❌ User not found in this server.', ephemeral: true });
    }
    if (user.id === interaction.user.id) {
      return interaction.reply({ content: '❌ You cannot kick yourself.', ephemeral: true });
    }
    if (!member.kickable) {
      return interaction.reply({ content: '❌ I cannot kick this user.', ephemeral: true });
    }
    if (member.roles.highest.position >= interaction.member.roles.highest.position) {
      return interaction.reply({ content: '❌ You cannot kick someone with equal or higher role.', ephemeral: true });
    }

    try {
      await user.send({
        embeds: [new EmbedBuilder().setColor(embedColor).setTitle('👢 You have been kicked from Marae').setDescription(`**Reason:** ${reason}`).setTimestamp()],
      });
    } catch (e) {}

    await member.kick(`${reason} | By: ${interaction.user.tag}`);

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('👢 Member Kicked')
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
