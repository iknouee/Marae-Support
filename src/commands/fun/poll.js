const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const Poll = require('../../models/Poll');
const { embedImage, embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Create a poll')
    .addStringOption(opt =>
      opt.setName('question').setDescription('The poll question').setRequired(true))
    .addStringOption(opt =>
      opt.setName('option1').setDescription('Option 1').setRequired(true))
    .addStringOption(opt =>
      opt.setName('option2').setDescription('Option 2').setRequired(true))
    .addStringOption(opt =>
      opt.setName('option3').setDescription('Option 3').setRequired(false))
    .addStringOption(opt =>
      opt.setName('option4').setDescription('Option 4').setRequired(false))
    .addStringOption(opt =>
      opt.setName('option5').setDescription('Option 5').setRequired(false)),

  async execute(interaction) {
    await interaction.deferReply();

    const question = interaction.options.getString('question');
    const options = [];
    const emojis = ['♡', '⊹', '⁺', '✧', '˚'];

    for (let i = 1; i <= 5; i++) {
      const opt = interaction.options.getString(`option${i}`);
      if (opt) options.push({ label: opt, emoji: emojis[i - 1] });
    }

    const optionsList = options.map((opt, i) => `${opt.emoji} ${opt.label}`).join('\n');

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setDescription(
        `── ⊹ ⁺ ── poll ── ⁺ ⊹ ──\n\n` +
        `**${question}**\n\n` +
        optionsList + '\n\n' +
        `vote below ♡`
      )
      .setImage(embedImage)
      .setFooter({ text: `asked by ${interaction.user.username}` });

    const poll = await Poll.create({
      guildId: interaction.guild.id,
      channelId: interaction.channel.id,
      messageId: 'pending',
      question,
      options,
      createdBy: interaction.user.id,
    });

    const rows = [];
    let currentRow = new ActionRowBuilder();

    for (let i = 0; i < options.length; i++) {
      if (i > 0 && i % 5 === 0) {
        rows.push(currentRow);
        currentRow = new ActionRowBuilder();
      }
      currentRow.addComponents(
        new ButtonBuilder()
          .setCustomId(`poll_${poll._id}_${i}`)
          .setLabel(options[i].label)
          .setStyle(ButtonStyle.Secondary)
      );
    }
    rows.push(currentRow);

    const message = await interaction.editReply({ embeds: [embed], components: rows });

    poll.messageId = message.id;
    await poll.save();
  },
};
