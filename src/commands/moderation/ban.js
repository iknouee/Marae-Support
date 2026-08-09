const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const { embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('The user to ban')
        .setRequired(true))
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for the ban')
        .setRequired(false))
    .addIntegerOption(opt =>
      opt.setName('delete_days')
        .setDescription('Days of messages to delete (0-7)')
        .setMinValue(0)
        .setMaxValue(7)
        .setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const deleteDays = interaction.options.getInteger('delete_days') || 0;
    const member = interaction.guild.members.cache.get(user.id);

    if (user.id === interaction.user.id) {
      return interaction.reply({ content: 'you can\'t ban yourself.', ephemeral: true });
    }
    if (member && !member.bannable) {
      return interaction.reply({ content: 'i can\'t ban this user.', ephemeral: true });
    }
    if (member && member.roles.highest.position >= interaction.member.roles.highest.position) {
      return interaction.reply({ content: 'you can\'t ban someone with an equal or higher role.', ephemeral: true });
    }

    try {
      await user.send({
        embeds: [new EmbedBuilder().setColor(embedColor).setDescription(
          `you've been banned from **marae**.\n**reason:** ${reason}`
        )],
      });
    } catch (e) {}

    await interaction.guild.members.ban(user, {
      reason: `${reason} | By: ${interaction.user.tag}`,
      deleteMessageSeconds: deleteDays * 86400,
    });

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setDescription(
        `── ⊹ ⁺ ── ban ── ⁺ ⊹ ──\n\n` +
        `**user:** ${user} (${user.tag})\n` +
        `**by:** ${interaction.user}\n` +
        `**reason:** ${reason}`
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
