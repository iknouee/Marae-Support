const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const RolePanel = require('../../models/RolePanel');
const { refreshPanel } = require('../../utils/panelManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setpanel')
    .setDescription('Set which channel a role panel lives in')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addStringOption(opt =>
      opt.setName('type')
        .setDescription('Panel type')
        .setRequired(true)
        .addChoices(
          { name: 'Pings', value: 'ping' },
          { name: 'Colors', value: 'color' },
          { name: 'Roles', value: 'role' },
        ))
    .addChannelOption(opt =>
      opt.setName('channel').setDescription('Channel to put the panel in').setRequired(true)),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const type = interaction.options.getString('type');
    const channel = interaction.options.getChannel('channel');

    let panel = await RolePanel.findOne({ guildId: interaction.guild.id, type });

    if (!panel) {
      panel = await RolePanel.create({
        guildId: interaction.guild.id,
        channelId: channel.id,
        type,
        roles: [],
      });
    } else {
      // Delete old message if exists
      if (panel.messageId) {
        try {
          const oldChannel = interaction.guild.channels.cache.get(panel.channelId);
          const oldMsg = await oldChannel.messages.fetch(panel.messageId);
          await oldMsg.delete();
        } catch {}
      }
      panel.channelId = channel.id;
      panel.messageId = null;
      await panel.save();
    }

    await refreshPanel(interaction.guild, type);

    await interaction.editReply({ content: `done ♡ ${type} panel set to ${channel}.` });
  },
};
