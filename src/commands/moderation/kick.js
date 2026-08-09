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
      return interaction.reply({ content: 'user not found in this server.', ephemeral: true });
    }
    if (user.id === interaction.user.id) {
      return interaction.reply({ content: 'you can\'t kick yourself.', ephemeral: true });
    }
    if (!member.kickable) {
      return interaction.reply({ content: 'i can\'t kick this user.', ephemeral: true });
    }
    if (member.roles.highest.position >= interaction.member.roles.highest.position) {
      return interaction.reply({ content: 'you can\'t kick someone with an equal or higher role.', ephemeral: true });
    }

    try {
      await user.send({
        embeds: [new EmbedBuilder().setColor(embedColor).setDescription(
          `you've been kicked from **marae**.\n**reason:** ${reason}`
        )],
      });
    } catch (e) {}

    await member.kick(`${reason} | By: ${interaction.user.tag}`);

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setDescription(
        `── ⊹ ⁺ ── kick ── ⁺ ⊹ ──\n\n` +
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
