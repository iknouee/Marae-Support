const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
} = require('discord.js');
const RolePanel = require('../models/RolePanel');
const { embedImage, embedColor } = require('../config');

const panelMeta = {
  ping: {
    title: '── ⊹ ⁺ ── pings ── ⁺ ⊹ ──',
    description: 'choose which pings you wanna receive.\npick as many as you want, deselect to remove.',
    footer: 'marae ♡ pings',
    placeholder: 'pick your pings...',
  },
  color: {
    title: '── ⊹ ⁺ ── colors ── ⁺ ⊹ ──',
    description: 'pick a name color that fits your vibe.\nyou can only have one at a time.',
    footer: 'marae ♡ colors',
    placeholder: 'pick your color...',
  },
  role: {
    title: '── ⊹ ⁺ ── roles ── ⁺ ⊹ ──',
    description: 'grab some roles that describe you.\npick as many as you want, deselect to remove.',
    footer: 'marae ♡ roles',
    placeholder: 'pick your roles...',
  },
};

async function refreshPanel(guild, type) {
  const panel = await RolePanel.findOne({ guildId: guild.id, type });
  if (!panel) return null;

  const channel = guild.channels.cache.get(panel.channelId);
  if (!channel) return null;

  const meta = panelMeta[type];

  const embed = new EmbedBuilder()
    .setColor(embedColor)
    .setTitle(meta.title)
    .setDescription(
      meta.description + '\n\n' +
      panel.roles.map(r => `${r.emoji || '♡'} <@&${r.roleId}>`).join('\n')
    )
    .setImage(embedImage)
    .setFooter({ text: meta.footer });

  if (panel.roles.length === 0) {
    // No roles yet, send placeholder
    const row = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId(`panel_${type}`)
        .setPlaceholder(meta.placeholder)
        .setMinValues(0)
        .setMaxValues(1)
        .addOptions([{ label: 'no roles yet...', value: 'none' }])
        .setDisabled(true)
    );

    if (panel.messageId) {
      try {
        const msg = await channel.messages.fetch(panel.messageId);
        await msg.edit({ embeds: [embed], components: [row] });
      } catch {
        const msg = await channel.send({ embeds: [embed], components: [row] });
        panel.messageId = msg.id;
        await panel.save();
      }
    } else {
      const msg = await channel.send({ embeds: [embed], components: [row] });
      panel.messageId = msg.id;
      await panel.save();
    }
    return panel;
  }

  const options = panel.roles.map(r => ({
    label: r.label,
    value: r.roleId,
    emoji: r.emoji || undefined,
  }));

  const maxValues = type === 'color' ? 1 : panel.roles.length;

  const row = new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId(`panel_${type}`)
      .setPlaceholder(meta.placeholder)
      .setMinValues(0)
      .setMaxValues(maxValues)
      .addOptions(options)
  );

  if (panel.messageId) {
    try {
      const msg = await channel.messages.fetch(panel.messageId);
      await msg.edit({ embeds: [embed], components: [row] });
    } catch {
      const msg = await channel.send({ embeds: [embed], components: [row] });
      panel.messageId = msg.id;
      await panel.save();
    }
  } else {
    const msg = await channel.send({ embeds: [embed], components: [row] });
    panel.messageId = msg.id;
    await panel.save();
  }

  return panel;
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

  if (type === 'color') {
    // Remove all color roles first, then add selected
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

module.exports = { refreshPanel, handlePanelSelect, panelMeta };
