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
            .setRequired(false))),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const channel = interaction.options.getChannel('channel') || interaction.channel;

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setDescription(
        `── ⊹ ⁺ ── support ── ⁺ ⊹ ──\n\n` +
        `need help with something?\nclick below to open a ticket.\n\n` +
        `a staff member will be with you shortly ♡`
      )
      .setImage(embedImage)
      .setFooter({ text: 'marae ♡ support' });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('ticket_create')
        .setLabel('open ticket')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji('🎫'),
    );

    await channel.send({ embeds: [embed], components: [row] });
    await interaction.editReply({ content: `done ♡ ticket panel sent in ${channel}.` });
  },
};
