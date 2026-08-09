const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const { embedImage, embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rules')
    .setDescription('Send the server rules embed')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption(opt =>
      opt.setName('channel')
        .setDescription('Channel to send rules in (default: current)')
        .setRequired(false)),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const channel = interaction.options.getChannel('channel') || interaction.channel;

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setDescription(
        `── ⊹ ⁺ ── rules ── ⁺ ⊹ ──\n\n` +
        `**୨୧ 1. respect ୨୧**\n` +
        `treat all members with respect. any hate speech, harassment, or personal attacks are not tolerated in marae. ♡\n\n` +
        `**˚₊‧ 2. appropriate content ‧₊˚**\n` +
        `no nsfw, disturbing content, or gore. keep usernames, nicknames, profile pictures, and statuses appropriate. 𐙚\n\n` +
        `**୨୧ 3. no doxing / threats ୨୧**\n` +
        `personal information and addresses may not be shared. any threats or attempts to expose private information are strictly prohibited. ♡\n\n` +
        `**˚₊‧ 4. channels ‧₊˚**\n` +
        `please use each channel correctly. converse in the correct channels to avoid off-topic conversations. 𐙚\n\n` +
        `**୨୧ 5. instructions ୨୧**\n` +
        `all owners' decisions must be respected and followed immediately. if you have an issue, directly message us. ♡\n\n` +
        `**˚₊‧ 6. discord tos ‧₊˚**\n` +
        `all members of marae must follow discord's terms of service and community guidelines. 𐙚\n\n` +
        `── ⊹ ⁺ ── side note ── ⁺ ⊹ ──\n\n` +
        `not every rule can be covered here. all owners have the right to act on any behaviour that may negatively affect the marae community. ♡`
      )
      .setImage(embedImage)
      .setFooter({ text: 'marae ♡ respect the space' });

    await channel.send({ embeds: [embed] });
    await interaction.editReply({ content: `done ♡ rules sent in ${channel}.` });
  },
};
