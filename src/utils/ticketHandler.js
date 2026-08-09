const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ChannelType,
  PermissionFlagsBits,
} = require('discord.js');
const Ticket = require('../models/Ticket');
const GuildConfig = require('../models/GuildConfig');
const { embedImage, embedColor } = require('../config');

async function handleTicketButton(interaction) {
  const action = interaction.customId.split('_')[1];

  switch (action) {
    case 'create':
      return showTicketModal(interaction);
    case 'close':
      return closeTicket(interaction);
    case 'claim':
      return claimTicket(interaction);
    default:
      break;
  }
}

async function showTicketModal(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('ticket_modal')
    .setTitle('Create a Ticket');

  const subjectInput = new TextInputBuilder()
    .setCustomId('ticket_subject')
    .setLabel('What do you need help with?')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Brief description of your issue...')
    .setRequired(true)
    .setMaxLength(100);

  const detailsInput = new TextInputBuilder()
    .setCustomId('ticket_details')
    .setLabel('Additional details')
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('Provide more context about your issue...')
    .setRequired(false)
    .setMaxLength(1000);

  modal.addComponents(
    new ActionRowBuilder().addComponents(subjectInput),
    new ActionRowBuilder().addComponents(detailsInput),
  );

  await interaction.showModal(modal);
}

async function handleTicketModal(interaction) {
  if (interaction.customId !== 'ticket_modal') return;

  await interaction.deferReply({ ephemeral: true });

  const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
  if (!config || !config.ticketCategory) {
    return interaction.editReply({ content: '❌ Ticket system is not configured. Ask an admin to set it up.' });
  }

  // Check if user already has an open ticket
  const existingTicket = await Ticket.findOne({
    guildId: interaction.guild.id,
    userId: interaction.user.id,
    status: 'open',
  });

  if (existingTicket) {
    return interaction.editReply({
      content: `❌ You already have an open ticket: <#${existingTicket.channelId}>`,
    });
  }

  const subject = interaction.fields.getTextInputValue('ticket_subject');
  const details = interaction.fields.getTextInputValue('ticket_details') || 'No additional details.';

  // Get next ticket number
  const lastTicket = await Ticket.findOne({ guildId: interaction.guild.id }).sort({ ticketNumber: -1 });
  const ticketNumber = (lastTicket?.ticketNumber || 0) + 1;

  // Create channel
  const permissionOverwrites = [
    { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
    { id: interaction.client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] },
  ];

  if (config.ticketSupportRole) {
    permissionOverwrites.push({
      id: config.ticketSupportRole,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
    });
  }

  const channel = await interaction.guild.channels.create({
    name: `ticket-${ticketNumber.toString().padStart(4, '0')}`,
    type: ChannelType.GuildText,
    parent: config.ticketCategory,
    permissionOverwrites,
  });

  // Save ticket
  await Ticket.create({
    guildId: interaction.guild.id,
    channelId: channel.id,
    userId: interaction.user.id,
    ticketNumber,
    subject,
  });

  // Send embed in ticket channel
  const embed = new EmbedBuilder()
    .setColor(embedColor)
    .setTitle(`Ticket #${ticketNumber.toString().padStart(4, '0')}`)
    .setDescription(`**Subject:** ${subject}\n**Details:** ${details}`)
    .addFields(
      { name: 'Created by', value: interaction.user.toString(), inline: true },
      { name: 'Status', value: '🟢 Open', inline: true },
    )
    .setImage(embedImage)
    .setTimestamp();

  const buttons = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket_close').setLabel('Close Ticket').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
    new ButtonBuilder().setCustomId('ticket_claim').setLabel('Claim').setStyle(ButtonStyle.Primary).setEmoji('🙋'),
  );

  await channel.send({ content: `${interaction.user} welcome to your ticket!`, embeds: [embed], components: [buttons] });

  await interaction.editReply({ content: `✅ Ticket created: ${channel}` });
}

async function closeTicket(interaction) {
  const ticket = await Ticket.findOne({ channelId: interaction.channel.id, status: 'open' });
  if (!ticket) {
    return interaction.reply({ content: '❌ This is not an open ticket.', ephemeral: true });
  }

  await interaction.reply({ content: '🔒 Closing this ticket in 5 seconds...' });

  ticket.status = 'closed';
  ticket.closedAt = new Date();
  await ticket.save();

  setTimeout(async () => {
    await interaction.channel.delete().catch(() => {});

    // Log to ticket log channel
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (config?.ticketLogChannel) {
      const logChannel = interaction.guild.channels.cache.get(config.ticketLogChannel);
      if (logChannel) {
        const logEmbed = new EmbedBuilder()
          .setColor(embedColor)
          .setTitle(`Ticket #${ticket.ticketNumber.toString().padStart(4, '0')} Closed`)
          .addFields(
            { name: 'Opened by', value: `<@${ticket.userId}>`, inline: true },
            { name: 'Closed by', value: interaction.user.toString(), inline: true },
            { name: 'Subject', value: ticket.subject, inline: false },
          )
          .setTimestamp();
        await logChannel.send({ embeds: [logEmbed] });
      }
    }
  }, 5000);
}

async function claimTicket(interaction) {
  const ticket = await Ticket.findOne({ channelId: interaction.channel.id, status: 'open' });
  if (!ticket) {
    return interaction.reply({ content: '❌ This is not an open ticket.', ephemeral: true });
  }

  if (ticket.claimedBy) {
    return interaction.reply({ content: `❌ Already claimed by <@${ticket.claimedBy}>.`, ephemeral: true });
  }

  ticket.claimedBy = interaction.user.id;
  await ticket.save();

  await interaction.reply({ content: `🙋 ${interaction.user} has claimed this ticket.` });
}

module.exports = { handleTicketButton, handleTicketModal };
