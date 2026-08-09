const { Events, InteractionType } = require('discord.js');
const { handlePanelSelect } = require('../utils/panelManager');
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
        try {
          const reply = { content: 'something went wrong.', ephemeral: true };
          if (interaction.replied || interaction.deferred) {
            await interaction.followUp(reply);
          } else {
            await interaction.reply(reply);
          }
        } catch (e) {
          // Interaction expired, nothing we can do
        }
      }
      return;
    }

    // Select menus (role panels)
    if (interaction.isStringSelectMenu()) {
      if (interaction.customId.startsWith('panel_')) {
        await handlePanelSelect(interaction).catch(console.error);
      }
      return;
    }

    // Buttons
    if (interaction.isButton()) {
      try {
        if (interaction.customId.startsWith('ticket_')) {
          await handleTicketButton(interaction);
        } else if (interaction.customId.startsWith('giveaway_')) {
          await handleGiveawayButton(interaction);
        } else if (interaction.customId.startsWith('poll_')) {
          await handlePollButton(interaction);
        }
      } catch (error) {
        console.error('Button error:', error);
      }
      return;
    }

    // Modals
    if (interaction.type === InteractionType.ModalSubmit) {
      try {
        if (interaction.customId.startsWith('ticket_')) {
          await handleTicketModal(interaction);
        }
      } catch (error) {
        console.error('Modal error:', error);
      }
      return;
    }
  },
};
