const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const ms = require('ms');
const GuildConfig = require('../../models/GuildConfig');
const { embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Timeout/mute a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('The user to mute')
        .setRequired(true))
    .addStringOption(opt =>
      opt.setName('duration')
        .setDescription('Duration (e.g., 10m, 1h, 1d)')
        .setRequired(true))
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for the mute')
        .setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const durationStr = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = interaction.guild.members.cache.get(user.id);

    if (!member) {
      return interaction.reply({ content: '❌ User not found in this server.', ephemeral: true });
    }
    if (user.id === interaction.user.id) {
      return interaction.reply({ content: '❌ You cannot mute yourself.', ephemeral: true });
    }
    if (!member.moderatable) {
      return interaction.reply({ content: '❌ I cannot mute this user (role hierarchy).', ephemeral: true });
    }
    if (member.roles.highest.position >= interaction.member.roles.highest.position) {
      return interaction.reply({ content: '❌ You cannot mute someone with equal or higher role.', ephemeral: true });
    }

    const duration = ms(durationStr);
    if (!duration || duration < 1000 || duration > 2419200000) { // max 28 days
      return interaction.reply({ content: '❌ Invalid duration. Use format like `10m`, `1h`, `7d` (max 28 days).', ephemeral: true });
    }

    await member.timeout(duration, reason);

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('🔇 Member Muted')
      .addFields(
        { name: 'User', value: `${user} (${user.tag})`, inline: true },
        { name: 'Moderator', value: interaction.user.toString(), inline: true },
        { name: 'Duration', value: durationStr, inline: true },
        { name: 'Reason', value: reason, inline: false },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    // DM the user
    try {
      await user.send({
        embeds: [
          new EmbedBuilder()
            .setColor(embedColor)
            .setTitle('🔇 You have been muted in Marae')
            .setDescription(`**Duration:** ${durationStr}\n**Reason:** ${reason}`)
            .setTimestamp(),
        ],
      });
    } catch (e) {}

    // Modlog
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (config?.modlogChannel) {
      const logChannel = interaction.guild.channels.cache.get(config.modlogChannel);
      if (logChannel) await logChannel.send({ embeds: [embed] });
    }
  },
};
