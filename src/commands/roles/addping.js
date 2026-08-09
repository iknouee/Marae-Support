const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const RolePanel = require('../../models/RolePanel');
const { refreshPanel } = require('../../utils/panelManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('addping')
    .setDescription('Add a role to the pings panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addRoleOption(opt =>
      opt.setName('role').setDescription('The ping role to add').setRequired(true))
    .addStringOption(opt =>
      opt.setName('label').setDescription('Label shown in dropdown').setRequired(true))
    .addStringOption(opt =>
      opt.setName('emoji').setDescription('Emoji for this option').setRequired(false)),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const role = interaction.options.getRole('role');
    const label = interaction.options.getString('label');
    const emoji = interaction.options.getString('emoji') || null;

    let panel = await RolePanel.findOne({ guildId: interaction.guild.id, type: 'ping' });

    if (!panel) {
      panel = await RolePanel.create({
        guildId: interaction.guild.id,
        channelId: interaction.channel.id,
        type: 'ping',
        roles: [],
      });
    }

    if (panel.roles.length >= 25) {
      return interaction.editReply({ content: 'max 25 roles per panel.' });
    }

    if (panel.roles.some(r => r.roleId === role.id)) {
      return interaction.editReply({ content: 'that role is already on the panel.' });
    }

    panel.roles.push({ roleId: role.id, label, emoji });
    await panel.save();

    await refreshPanel(interaction.guild, 'ping');

    await interaction.editReply({ content: `done ♡ added **${role.name}** to pings panel.` });
  },
};
