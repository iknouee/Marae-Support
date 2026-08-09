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
  MessageFlags,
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
    .setTitle('open a ticket');

  const subjectInput = new TextInputBuilder()
    .setCustomId('ticket_subject')
    .setLabel('what do you need help with?')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('brief description...')
    .setRequired(true)
    .setMaxLength(100);

  const detailsInput = new TextInputBuilder()
    .setCustomId('ticket_details')
    .setLabel('additional details')
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('provide more context...')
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

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
  if (!config || !config.ticketCategory) {
    return interaction.editReply({ content: 'ticket system isn\'t configured yet. ask an admin.' });
  }

  const existingTicket = await Ticket.findOne({
    guildId: interaction.guild.id,
    userId: interaction.user.id,
    status: 'open',
  });

  if (existingTicket) {
    return interaction.editReply({
      content: `you already have an open ticket: <#${existingTicket.channelId}>`,
    });
  }

  const subject = interaction.fields.getTextInputValue('ticket_subject');
  const details = interaction.fields.getTextInputValue('ticket_details') || 'no additional details.';

  const lastTicket = await Ticket.findOne({ guildId: interaction.guild.id }).sort({ ticketNumber: -1 });
  const ticketNumber = (lastTicket?.ticketNumber || 0) + 1;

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

  await Ticket.create({
    guildId: interaction.guild.id,
    channelId: channel.id,
    userId: interaction.user.id,
    ticketNumber,
    subject,
  });

  const embed = new EmbedBuilder()
    .setColor(embedColor)
    .setDescription(
      `── ⊹ ⁺ ── ticket #${ticketNumber.toString().padStart(4, '0')} ── ⁺ ⊹ ──\n\n` +
      `**subject:** ${subject}\n` +
      `**details:** ${details}\n\n` +
      `opened by ${interaction.user} ♡\n` +
      `a staff member will assist you shortly.`
    )
    .setImage(embedImage)
    .setFooter({ text: 'marae ♡ support' });

  const buttons = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket_close').setLabel('close').setStyle(ButtonStyle.Secondary).setEmoji('🔒'),
    new ButtonBuilder().setCustomId('ticket_claim').setLabel('claim').setStyle(ButtonStyle.Secondary).setEmoji('🙋'),
  );

  await channel.send({ content: `${interaction.user}`, embeds: [embed], components: [buttons] });

  await interaction.editReply({ content: `done ♡ ticket created: ${channel}` });
}

async function closeTicket(interaction) {
  const ticket = await Ticket.findOne({ channelId: interaction.channel.id, status: 'open' });
  if (!ticket) {
    return interaction.reply({ content: 'this isn\'t an open ticket.', flags: MessageFlags.Ephemeral });
  }

  await interaction.reply({ content: 'closing in 5 seconds...' });

  ticket.status = 'closed';
  ticket.closedAt = new Date();
  await ticket.save();

  setTimeout(async () => {
    await interaction.channel.delete().catch(() => {});

    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (config?.ticketLogChannel) {
      const logChannel = interaction.guild.channels.cache.get(config.ticketLogChannel);
      if (logChannel) {
        const logEmbed = new EmbedBuilder()
          .setColor(embedColor)
          .setDescription(
            `── ⊹ ⁺ ── ticket closed ── ⁺ ⊹ ──\n\n` +
            `**ticket:** #${ticket.ticketNumber.toString().padStart(4, '0')}\n` +
            `**opened by:** <@${ticket.userId}>\n` +
            `**closed by:** ${interaction.user}\n` +
            `**subject:** ${ticket.subject}`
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
    return interaction.reply({ content: 'this isn\'t an open ticket.', flags: MessageFlags.Ephemeral });
  }

  if (ticket.claimedBy) {
    return interaction.reply({ content: `already claimed by <@${ticket.claimedBy}>.`, flags: MessageFlags.Ephemeral });
  }

  ticket.claimedBy = interaction.user.id;
  await ticket.save();

  await interaction.reply({ content: `${interaction.user} claimed this ticket ♡` });
}

module.exports = { handleTicketButton, handleTicketModal };
