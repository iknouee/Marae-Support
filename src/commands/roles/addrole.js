const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const RolePanel = require('../../models/RolePanel');
const { refreshPanel } = require('../../utils/panelManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('addrole')
    .setDescription('Add a role to the self-roles panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addRoleOption(opt =>
      opt.setName('role').setDescription('The role to add').setRequired(true))
    .addStringOption(opt =>
      opt.setName('label').setDescription('Label shown in dropdown').setRequired(true))
    .addStringOption(opt =>
      opt.setName('emoji').setDescription('Emoji for this option').setRequired(false)),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const role = interaction.options.getRole('role');
    const label = interaction.options.getString('label');
    const emoji = interaction.options.getString('emoji') || null;

    let panel = await RolePanel.findOne({ guildId: interaction.guild.id, type: 'role' });

    if (!panel) {
      panel = await RolePanel.create({
        guildId: interaction.guild.id,
        channelId: interaction.channel.id,
        type: 'role',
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

    await refreshPanel(interaction.guild, 'role');

    await interaction.editReply({ content: `done ♡ added **${role.name}** to roles panel.` });
  },
};
