const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
} = require('discord.js');
const RolePanel = require('../models/RolePanel');
const { embedImage, embedColor } = require('../config');

// Refreshes the combined panel message for a channel
// All panels in the same channel share one embed + multiple dropdowns
async function refreshPanels(guild, channelId) {
  const panels = await RolePanel.find({ guildId: guild.id, channelId }).sort({ createdAt: 1 });
  if (panels.length === 0) return;

  const channel = guild.channels.cache.get(channelId);
  if (!channel) return;

  // Build one embed with all panels listed
  let description = `── ⊹ ⁺ ── roles ── ⁺ ⊹ ──\n\npick your roles from the dropdowns below ♡\n`;

  for (const panel of panels) {
    if (panel.roles.length > 0) {
      description += `\n**${panel.type}**\n`;
      description += panel.roles.map(r => `${r.emoji || '♡'} <@&${r.roleId}>`).join('\n') + '\n';
    }
  }

  const embed = new EmbedBuilder()
    .setColor(embedColor)
    .setDescription(description)
    .setImage(embedImage)
    .setFooter({ text: 'marae ♡ roles' });

  // Build dropdown rows (max 5 per message)
  const rows = [];
  for (const panel of panels) {
    if (rows.length >= 5) break; // Discord max 5 action rows

    if (panel.roles.length === 0) {
      rows.push(
        new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId(`panel_${panel.type}`)
            .setPlaceholder(`pick your ${panel.type}...`)
            .setMinValues(0)
            .setMaxValues(1)
            .addOptions([{ label: 'no roles yet...', value: 'none' }])
            .setDisabled(true)
        )
      );
    } else {
      const options = panel.roles.map(r => ({
        label: r.label,
        value: r.roleId,
        emoji: r.emoji || undefined,
      }));

      const maxValues = panel.exclusive ? 1 : panel.roles.length;

      rows.push(
        new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId(`panel_${panel.type}`)
            .setPlaceholder(`pick your ${panel.type}...`)
            .setMinValues(0)
            .setMaxValues(maxValues)
            .addOptions(options)
        )
      );
    }
  }

  // Find existing message or send new one
  // Use the first panel's messageId as the shared message
  const firstPanel = panels[0];

  if (firstPanel.messageId) {
    try {
      const msg = await channel.messages.fetch(firstPanel.messageId);
      await msg.edit({ embeds: [embed], components: rows });
    } catch {
      // Message deleted, send new one
      const msg = await channel.send({ embeds: [embed], components: rows });
      // Update all panels with the new messageId
      for (const panel of panels) {
        panel.messageId = msg.id;
        await panel.save();
      }
    }
  } else {
    const msg = await channel.send({ embeds: [embed], components: rows });
    for (const panel of panels) {
      panel.messageId = msg.id;
      await panel.save();
    }
  }
}

// Called when a panel is added/removed — refreshes based on panel type
async function refreshPanel(guild, type) {
  const panel = await RolePanel.findOne({ guildId: guild.id, type });
  if (!panel) return;
  await refreshPanels(guild, panel.channelId);
}

async function handlePanelSelect(interaction) {
  const type = interaction.customId.replace('panel_', '');
  const panel = await RolePanel.findOne({ guildId: interaction.guild.id, type });
  if (!panel) return interaction.reply({ content: 'this panel no longer exists.', ephemeral: true });

  await interaction.deferReply({ ephemeral: true });

  const selectedRoleIds = interaction.values;
  const allRoleIds = panel.roles.map(r => r.roleId);

  const added = [];
  const removed = [];

  if (panel.exclusive) {
    // Remove all roles from this panel first, then add selected
    for (const roleId of allRoleIds) {
      if (interaction.member.roles.cache.has(roleId)) {
        await interaction.member.roles.remove(roleId).catch(() => {});
        if (!selectedRoleIds.includes(roleId)) removed.push(roleId);
      }
    }
    for (const roleId of selectedRoleIds) {
      await interaction.member.roles.add(roleId).catch(() => {});
      added.push(roleId);
    }
  } else {
    // Toggle: add selected, remove unselected
    for (const roleId of allRoleIds) {
      if (selectedRoleIds.includes(roleId)) {
        if (!interaction.member.roles.cache.has(roleId)) {
          await interaction.member.roles.add(roleId).catch(() => {});
          added.push(roleId);
        }
      } else {
        if (interaction.member.roles.cache.has(roleId)) {
          await interaction.member.roles.remove(roleId).catch(() => {});
          removed.push(roleId);
        }
      }
    }
  }

  const parts = [];
  if (added.length) parts.push(`**+** ${added.map(id => `<@&${id}>`).join(' ')}`);
  if (removed.length) parts.push(`**-** ${removed.map(id => `<@&${id}>`).join(' ')}`);

  await interaction.editReply({
    content: parts.length > 0 ? `done ♡\n${parts.join('\n')}` : 'no changes made.',
  });
}

module.exports = { refreshPanel, refreshPanels, handlePanelSelect };
