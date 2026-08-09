const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const RolePanel = require('../../models/RolePanel');
const { refreshPanel } = require('../../utils/panelManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('removerole')
    .setDescription('Remove a role from the self-roles panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addRoleOption(opt =>
      opt.setName('role').setDescription('The role to remove').setRequired(true)),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const role = interaction.options.getRole('role');
    const panel = await RolePanel.findOne({ guildId: interaction.guild.id, type: 'role' });

    if (!panel || !panel.roles.some(r => r.roleId === role.id)) {
      return interaction.editReply({ content: 'that role isn\'t on the roles panel.' });
    }

    panel.roles = panel.roles.filter(r => r.roleId !== role.id);
    await panel.save();

    await refreshPanel(interaction.guild, 'role');

    await interaction.editReply({ content: `done ♡ removed **${role.name}** from roles panel.` });
  },
};
