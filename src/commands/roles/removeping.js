const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const RolePanel = require('../../models/RolePanel');
const { refreshPanel } = require('../../utils/panelManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('removeping')
    .setDescription('Remove a role from the pings panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addRoleOption(opt =>
      opt.setName('role').setDescription('The ping role to remove').setRequired(true)),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const role = interaction.options.getRole('role');
    const panel = await RolePanel.findOne({ guildId: interaction.guild.id, type: 'ping' });

    if (!panel || !panel.roles.some(r => r.roleId === role.id)) {
      return interaction.editReply({ content: 'that role isn\'t on the pings panel.' });
    }

    panel.roles = panel.roles.filter(r => r.roleId !== role.id);
    await panel.save();

    await refreshPanel(interaction.guild, 'ping');

    await interaction.editReply({ content: `done ♡ removed **${role.name}** from pings panel.` });
  },
};
