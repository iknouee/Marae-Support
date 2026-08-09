const ReactionRole = require('../models/ReactionRole');

async function handleReactionRoleSelect(interaction) {
  const messageId = interaction.customId.replace('reactionrole_', '');
  
  const reactionRole = await ReactionRole.findOne({ messageId });
  if (!reactionRole) {
    return interaction.reply({ content: '❌ This reaction role setup no longer exists.', ephemeral: true });
  }

  await interaction.deferReply({ ephemeral: true });

  const selectedValues = interaction.values;
  const allRoleIds = reactionRole.roles.map(r => r.roleId);
  
  const rolesToAdd = [];
  const rolesToRemove = [];

  for (const roleId of allRoleIds) {
    if (selectedValues.includes(roleId)) {
      if (!interaction.member.roles.cache.has(roleId)) {
        rolesToAdd.push(roleId);
      }
    } else {
      if (interaction.member.roles.cache.has(roleId)) {
        rolesToRemove.push(roleId);
      }
    }
  }

  try {
    for (const roleId of rolesToAdd) {
      await interaction.member.roles.add(roleId);
    }
    for (const roleId of rolesToRemove) {
      await interaction.member.roles.remove(roleId);
    }

    const added = rolesToAdd.map(id => `<@&${id}>`).join(', ') || 'None';
    const removed = rolesToRemove.map(id => `<@&${id}>`).join(', ') || 'None';

    await interaction.editReply({
      content: `✅ **Roles updated!**\n+ Added: ${added}\n- Removed: ${removed}`,
    });
  } catch (error) {
    console.error('Reaction role error:', error);
    await interaction.editReply({
      content: '❌ Failed to update roles. Please check bot permissions.',
    });
  }
}

module.exports = { handleReactionRoleSelect };
