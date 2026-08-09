const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const ReactionRole = require('../../models/ReactionRole');
const { embedImage, embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('reactionrole')
    .setDescription('Setup reaction roles with dropdown menus')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(sub =>
      sub.setName('create')
        .setDescription('Create a new reaction role panel')
        .addStringOption(opt =>
          opt.setName('title')
            .setDescription('Title for the embed')
            .setRequired(true))
        .addStringOption(opt =>
          opt.setName('description')
            .setDescription('Description for the embed')
            .setRequired(true))
        .addStringOption(opt =>
          opt.setName('placeholder')
            .setDescription('Placeholder text for the dropdown')
            .setRequired(false))
        .addChannelOption(opt =>
          opt.setName('channel')
            .setDescription('Channel to send the panel in (default: current)')
            .setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('add')
        .setDescription('Add a role to an existing reaction role panel')
        .addStringOption(opt =>
          opt.setName('message_id')
            .setDescription('Message ID of the reaction role panel')
            .setRequired(true))
        .addRoleOption(opt =>
          opt.setName('role')
            .setDescription('Role to add')
            .setRequired(true))
        .addStringOption(opt =>
          opt.setName('label')
            .setDescription('Label shown in dropdown')
            .setRequired(true))
        .addStringOption(opt =>
          opt.setName('emoji')
            .setDescription('Emoji for this option')
            .setRequired(false))
        .addStringOption(opt =>
          opt.setName('description')
            .setDescription('Description for this option')
            .setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('remove')
        .setDescription('Remove a role from a reaction role panel')
        .addStringOption(opt =>
          opt.setName('message_id')
            .setDescription('Message ID of the reaction role panel')
            .setRequired(true))
        .addRoleOption(opt =>
          opt.setName('role')
            .setDescription('Role to remove')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('delete')
        .setDescription('Delete a reaction role panel entirely')
        .addStringOption(opt =>
          opt.setName('message_id')
            .setDescription('Message ID of the reaction role panel')
            .setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    switch (sub) {
      case 'create':
        return createPanel(interaction);
      case 'add':
        return addRole(interaction);
      case 'remove':
        return removeRole(interaction);
      case 'delete':
        return deletePanel(interaction);
    }
  },
};

async function createPanel(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const title = interaction.options.getString('title');
  const description = interaction.options.getString('description');
  const placeholder = interaction.options.getString('placeholder') || 'Select your roles...';
  const channel = interaction.options.getChannel('channel') || interaction.channel;

  const embed = new EmbedBuilder()
    .setColor(embedColor)
    .setTitle(title)
    .setDescription(description)
    .setImage(embedImage)
    .setFooter({ text: 'Select roles from the dropdown below ♡' });

  // Send with a placeholder select menu
  const row = new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('reactionrole_placeholder')
      .setPlaceholder(placeholder)
      .setMinValues(0)
      .setMaxValues(1)
      .addOptions([{ label: 'No roles added yet', value: 'none', description: 'Use /reactionrole add to add roles' }])
      .setDisabled(true)
  );

  const message = await channel.send({ embeds: [embed], components: [row] });

  // Save to database
  await ReactionRole.create({
    guildId: interaction.guild.id,
    channelId: channel.id,
    messageId: message.id,
    roles: [],
    placeholder,
  });

  await interaction.editReply({
    content: `✅ Reaction role panel created in ${channel}! Use \`/reactionrole add\` with message ID \`${message.id}\` to add roles.`,
  });
}

async function addRole(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const messageId = interaction.options.getString('message_id');
  const role = interaction.options.getRole('role');
  const label = interaction.options.getString('label');
  const emoji = interaction.options.getString('emoji') || null;
  const description = interaction.options.getString('description') || null;

  const reactionRole = await ReactionRole.findOne({ messageId, guildId: interaction.guild.id });
  if (!reactionRole) {
    return interaction.editReply({ content: '❌ Reaction role panel not found with that message ID.' });
  }

  if (reactionRole.roles.length >= 25) {
    return interaction.editReply({ content: '❌ Maximum of 25 roles per panel.' });
  }

  if (reactionRole.roles.some(r => r.roleId === role.id)) {
    return interaction.editReply({ content: '❌ That role is already in this panel.' });
  }

  reactionRole.roles.push({ roleId: role.id, label, emoji, description });
  await reactionRole.save();

  // Update the message
  await updatePanelMessage(interaction, reactionRole);

  await interaction.editReply({ content: `✅ Added **${role.name}** to the reaction role panel.` });
}

async function removeRole(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const messageId = interaction.options.getString('message_id');
  const role = interaction.options.getRole('role');

  const reactionRole = await ReactionRole.findOne({ messageId, guildId: interaction.guild.id });
  if (!reactionRole) {
    return interaction.editReply({ content: '❌ Reaction role panel not found.' });
  }

  reactionRole.roles = reactionRole.roles.filter(r => r.roleId !== role.id);
  await reactionRole.save();

  await updatePanelMessage(interaction, reactionRole);

  await interaction.editReply({ content: `✅ Removed **${role.name}** from the panel.` });
}

async function deletePanel(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const messageId = interaction.options.getString('message_id');

  const reactionRole = await ReactionRole.findOneAndDelete({ messageId, guildId: interaction.guild.id });
  if (!reactionRole) {
    return interaction.editReply({ content: '❌ Reaction role panel not found.' });
  }

  // Try to delete the message
  try {
    const channel = interaction.guild.channels.cache.get(reactionRole.channelId);
    const message = await channel.messages.fetch(messageId);
    await message.delete();
  } catch (e) {
    // Message may already be deleted
  }

  await interaction.editReply({ content: '✅ Reaction role panel deleted.' });
}

async function updatePanelMessage(interaction, reactionRole) {
  try {
    const channel = interaction.guild.channels.cache.get(reactionRole.channelId);
    const message = await channel.messages.fetch(reactionRole.messageId);

    if (reactionRole.roles.length === 0) {
      const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId(`reactionrole_${reactionRole.messageId}`)
          .setPlaceholder(reactionRole.placeholder)
          .setMinValues(0)
          .setMaxValues(1)
          .addOptions([{ label: 'No roles added yet', value: 'none' }])
          .setDisabled(true)
      );
      await message.edit({ components: [row] });
    } else {
      const options = reactionRole.roles.map(r => {
        const opt = { label: r.label, value: r.roleId };
        if (r.emoji) opt.emoji = r.emoji;
        if (r.description) opt.description = r.description;
        return opt;
      });

      const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId(`reactionrole_${reactionRole.messageId}`)
          .setPlaceholder(reactionRole.placeholder)
          .setMinValues(0)
          .setMaxValues(reactionRole.roles.length)
          .addOptions(options)
      );

      await message.edit({ components: [row] });
    }
  } catch (error) {
    console.error('Error updating panel message:', error);
  }
}
