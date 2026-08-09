const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
} = require('discord.js');
const { embedImage, embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Ticket system commands')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addSubcommand(sub =>
      sub.setName('panel')
        .setDescription('Send a ticket creation panel')
        .addChannelOption(opt =>
          opt.setName('channel')
            .setDescription('Channel to send the panel in (default: current)')
            .setRequired(false))
        .addStringOption(opt =>
          opt.setName('title')
            .setDescription('Custom title for the panel')
            .setRequired(false))
        .addStringOption(opt =>
          opt.setName('description')
            .setDescription('Custom description for the panel')
            .setRequired(false))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'panel') {
      await interaction.deferReply({ ephemeral: true });

      const channel = interaction.options.getChannel('channel') || interaction.channel;
      const title = interaction.options.getString('title') || '˚₊‧ Support Tickets ‧₊˚';
      const description = interaction.options.getString('description') ||
        'Need help? Click the button below to create a support ticket.\n\nA staff member will assist you as soon as possible. ♡';

      const embed = new EmbedBuilder()
        .setColor(embedColor)
        .setTitle(title)
        .setDescription(description)
        .setImage(embedImage)
        .setFooter({ text: 'Marae Support ♡' });

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_create')
          .setLabel('Create Ticket')
          .setStyle(ButtonStyle.Primary)
          .setEmoji('🎫'),
      );

      await channel.send({ embeds: [embed], components: [row] });
      await interaction.editReply({ content: `✅ Ticket panel sent in ${channel}!` });
    }
  },
};
