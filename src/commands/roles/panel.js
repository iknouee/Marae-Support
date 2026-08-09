const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  MessageFlags,
} = require('discord.js');
const RolePanel = require('../../models/RolePanel');
const { refreshPanel, refreshPanels } = require('../../utils/panelManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('panel')
    .setDescription('Manage role panels')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(sub =>
      sub.setName('create')
        .setDescription('Create a new role panel')
        .addStringOption(opt =>
          opt.setName('name').setDescription('Panel name (e.g. colors, ages, continents)').setRequired(true))
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Channel to put the panel in').setRequired(true))
        .addBooleanOption(opt =>
          opt.setName('exclusive').setDescription('Only allow 1 selection? (default: false)').setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('add')
        .setDescription('Add a role to a panel')
        .addStringOption(opt =>
          opt.setName('name').setDescription('Panel name').setRequired(true).setAutocomplete(true))
        .addRoleOption(opt =>
          opt.setName('role').setDescription('The role to add').setRequired(true))
        .addStringOption(opt =>
          opt.setName('label').setDescription('Label shown in dropdown').setRequired(true))
        .addStringOption(opt =>
          opt.setName('emoji').setDescription('Emoji for this option').setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('remove')
        .setDescription('Remove a role from a panel')
        .addStringOption(opt =>
          opt.setName('name').setDescription('Panel name').setRequired(true).setAutocomplete(true))
        .addRoleOption(opt =>
          opt.setName('role').setDescription('The role to remove').setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('delete')
        .setDescription('Delete a panel entirely')
        .addStringOption(opt =>
          opt.setName('name').setDescription('Panel name').setRequired(true).setAutocomplete(true)))
    .addSubcommand(sub =>
      sub.setName('list')
        .setDescription('List all panels in this server')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    switch (sub) {
      case 'create': return createPanel(interaction);
      case 'add': return addRole(interaction);
      case 'remove': return removeRole(interaction);
      case 'delete': return deletePanel(interaction);
      case 'list': return listPanels(interaction);
    }
  },
};

async function createPanel(interaction) {
  const name = interaction.options.getString('name').toLowerCase().trim();
  const channel = interaction.options.getChannel('channel');
  const exclusive = interaction.options.getBoolean('exclusive') || false;

  const existing = await RolePanel.findOne({ guildId: interaction.guild.id, type: name });
  if (existing) {
    return interaction.reply({ content: `a panel called **${name}** already exists.`, flags: MessageFlags.Ephemeral });
  }

  await RolePanel.create({
    guildId: interaction.guild.id,
    channelId: channel.id,
    type: name,
    exclusive,
    roles: [],
  });

  await refreshPanel(interaction.guild, name);

  await interaction.reply({
    content: `done ♡ created **${name}** panel in ${channel}.${exclusive ? ' (exclusive — 1 pick only)' : ''}`,
    flags: MessageFlags.Ephemeral,
  });
}

async function addRole(interaction) {
  const name = interaction.options.getString('name').toLowerCase().trim();
  const role = interaction.options.getRole('role');
  const label = interaction.options.getString('label');
  const emoji = interaction.options.getString('emoji') || null;

  const panel = await RolePanel.findOne({ guildId: interaction.guild.id, type: name });
  if (!panel) {
    return interaction.reply({ content: `no panel called **${name}**. create one first with \`/panel create\`.`, flags: MessageFlags.Ephemeral });
  }

  if (panel.roles.length >= 25) {
    return interaction.reply({ content: 'max 25 roles per panel.', flags: MessageFlags.Ephemeral });
  }

  if (panel.roles.some(r => r.roleId === role.id)) {
    return interaction.reply({ content: 'that role is already on this panel.', flags: MessageFlags.Ephemeral });
  }

  panel.roles.push({ roleId: role.id, label, emoji });
  await panel.save();

  await refreshPanel(interaction.guild, name);

  await interaction.reply({ content: `done ♡ added **${role.name}** to **${name}** panel.`, flags: MessageFlags.Ephemeral });
}

async function removeRole(interaction) {
  const name = interaction.options.getString('name').toLowerCase().trim();
  const role = interaction.options.getRole('role');

  const panel = await RolePanel.findOne({ guildId: interaction.guild.id, type: name });
  if (!panel) {
    return interaction.reply({ content: `no panel called **${name}**.`, flags: MessageFlags.Ephemeral });
  }

  if (!panel.roles.some(r => r.roleId === role.id)) {
    return interaction.reply({ content: 'that role isn\'t on this panel.', flags: MessageFlags.Ephemeral });
  }

  panel.roles = panel.roles.filter(r => r.roleId !== role.id);
  await panel.save();

  await refreshPanel(interaction.guild, name);

  await interaction.reply({ content: `done ♡ removed **${role.name}** from **${name}** panel.`, flags: MessageFlags.Ephemeral });
}

async function deletePanel(interaction) {
  const name = interaction.options.getString('name').toLowerCase().trim();

  const panel = await RolePanel.findOneAndDelete({ guildId: interaction.guild.id, type: name });
  if (!panel) {
    return interaction.reply({ content: `no panel called **${name}**.`, flags: MessageFlags.Ephemeral });
  }

  // Refresh the combined message without this panel
  // Check if other panels exist in same channel
  const remaining = await RolePanel.find({ guildId: interaction.guild.id, channelId: panel.channelId });
  if (remaining.length > 0) {
    await refreshPanels(interaction.guild, panel.channelId);
  } else {
    // No panels left, delete the message
    try {
      const channel = interaction.guild.channels.cache.get(panel.channelId);
      const msg = await channel.messages.fetch(panel.messageId);
      await msg.delete();
    } catch {}
  }

  await interaction.reply({ content: `done ♡ deleted **${name}** panel.`, flags: MessageFlags.Ephemeral });
}

async function listPanels(interaction) {
  const panels = await RolePanel.find({ guildId: interaction.guild.id });

  if (panels.length === 0) {
    return interaction.reply({ content: 'no panels set up yet. use `/panel create` to make one.', flags: MessageFlags.Ephemeral });
  }

  const list = panels.map(p => {
    const exclusive = p.exclusive ? ' (exclusive)' : '';
    return `**${p.type}**${exclusive} — <#${p.channelId}> — ${p.roles.length} role(s)`;
  }).join('\n');

  await interaction.reply({ content: `── ⊹ ⁺ ── panels ── ⁺ ⊹ ──\n\n${list}`, flags: MessageFlags.Ephemeral });
}
