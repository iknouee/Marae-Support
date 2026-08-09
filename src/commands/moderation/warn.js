const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const Warning = require('../../models/Warning');
const GuildConfig = require('../../models/GuildConfig');
const { embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('The user to warn')
        .setRequired(true))
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for the warning')
        .setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = interaction.guild.members.cache.get(user.id);

    if (user.id === interaction.user.id) {
      return interaction.reply({ content: 'you can\'t warn yourself.', ephemeral: true });
    }
    if (user.bot) {
      return interaction.reply({ content: 'you can\'t warn bots.', ephemeral: true });
    }
    if (member && member.roles.highest.position >= interaction.member.roles.highest.position) {
      return interaction.reply({ content: 'you can\'t warn someone with an equal or higher role.', ephemeral: true });
    }

    await Warning.create({
      guildId: interaction.guild.id,
      userId: user.id,
      moderatorId: interaction.user.id,
      reason,
    });

    const totalWarnings = await Warning.countDocuments({
      guildId: interaction.guild.id,
      userId: user.id,
    });

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setDescription(
        `── ⊹ ⁺ ── warn ── ⁺ ⊹ ──\n\n` +
        `**user:** ${user} (${user.tag})\n` +
        `**by:** ${interaction.user}\n` +
        `**reason:** ${reason}\n` +
        `**total warnings:** ${totalWarnings}`
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    try {
      await user.send({
        embeds: [new EmbedBuilder().setColor(embedColor).setDescription(
          `you've been warned in **marae**.\n**reason:** ${reason}\n**total:** ${totalWarnings} warning(s)`
        )],
      });
    } catch (e) {}

    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (config?.modlogChannel) {
      const logChannel = interaction.guild.channels.cache.get(config.modlogChannel);
      if (logChannel) await logChannel.send({ embeds: [embed] });
    }
  },
};
