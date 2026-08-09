const { Events, InteractionType } = require('discord.js');
const { handleReactionRoleSelect } = require('../utils/reactionRoleHandler');
const { handleTicketButton, handleTicketModal } = require('../utils/ticketHandler');
const { handleGiveawayButton } = require('../utils/giveawayHandler');
const { handlePollButton } = require('../utils/pollHandler');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    // Slash commands
    if (interaction.isChatInputCommand()) {
      const command = interaction.client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (error) {
        console.error(`Error executing ${interaction.commandName}:`, error);
        const reply = { content: '❌ There was an error executing this command.', ephemeral: true };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(reply);
        } else {
          await interaction.reply(reply);
        }
      }
      return;
    }

    // Select menus (reaction roles)
    if (interaction.isStringSelectMenu()) {
      if (interaction.customId.startsWith('reactionrole_')) {
        await handleReactionRoleSelect(interaction);
      }
      return;
    }

    // Buttons
    if (interaction.isButton()) {
      if (interaction.customId.startsWith('ticket_')) {
        await handleTicketButton(interaction);
      } else if (interaction.customId.startsWith('giveaway_')) {
        await handleGiveawayButton(interaction);
      } else if (interaction.customId.startsWith('poll_')) {
        await handlePollButton(interaction);
      }
      return;
    }

    // Modals
    if (interaction.type === InteractionType.ModalSubmit) {
      if (interaction.customId.startsWith('ticket_')) {
        await handleTicketModal(interaction);
      }
      return;
    }
  },
};
