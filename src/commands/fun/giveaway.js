const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
} = require('discord.js');
const ms = require('ms');
const Giveaway = require('../../models/Giveaway');
const { rerollGiveaway } = require('../../utils/giveawayManager');
const { embedImage, embedColor } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Giveaway commands')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub =>
      sub.setName('start')
        .setDescription('Start a new giveaway')
        .addStringOption(opt =>
          opt.setName('prize').setDescription('What is the prize?').setRequired(true))
        .addStringOption(opt =>
          opt.setName('duration').setDescription('Duration (e.g., 1h, 12h, 1d, 7d)').setRequired(true))
        .addIntegerOption(opt =>
          opt.setName('winners').setDescription('Number of winners (default: 1)').setMinValue(1).setMaxValue(20).setRequired(false))
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Channel (default: current)').setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('end')
        .setDescription('End a giveaway early')
        .addStringOption(opt =>
          opt.setName('message_id').setDescription('Message ID of the giveaway').setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('reroll')
        .setDescription('Reroll winners for a giveaway')
        .addStringOption(opt =>
          opt.setName('message_id').setDescription('Message ID of the giveaway').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    switch (sub) {
      case 'start': return startGiveaway(interaction);
      case 'end': return endGiveaway(interaction);
      case 'reroll': return reroll(interaction);
    }
  },
};

async function startGiveaway(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const prize = interaction.options.getString('prize');
  const durationStr = interaction.options.getString('duration');
  const winnersCount = interaction.options.getInteger('winners') || 1;
  const channel = interaction.options.getChannel('channel') || interaction.channel;

  const duration = ms(durationStr);
  if (!duration || duration < 10000) {
    return interaction.editReply({ content: '❌ Invalid duration. Min 10 seconds.' });
  }

  const endsAt = new Date(Date.now() + duration);
  const timestamp = Math.floor(endsAt.getTime() / 1000);

  const embed = new EmbedBuilder()
    .setColor(embedColor)
    .setTitle('🎉 GIVEAWAY 🎉')
    .setDescription(`**Prize:** ${prize}\n**Winners:** ${winnersCount}\n**Hosted by:** ${interaction.user}\n**Ends:** <t:${timestamp}:R>`)
    .addFields(
      { name: 'Entries', value: '0', inline: true },
    )
    .setImage(embedImage)
    .setFooter({ text: 'Click the button below to enter!' })
    .setTimestamp(endsAt);

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('giveaway_enter')
      .setLabel('Enter Giveaway 🎉')
      .setStyle(ButtonStyle.Primary),
  );

  const message = await channel.send({ embeds: [embed], components: [row] });

  await Giveaway.create({
    guildId: interaction.guild.id,
    channelId: channel.id,
    messageId: message.id,
    hostId: interaction.user.id,
    prize,
    winners: winnersCount,
    endsAt,
  });

  await interaction.editReply({ content: `✅ Giveaway started in ${channel}! Ends <t:${timestamp}:R>` });
}

async function endGiveaway(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const messageId = interaction.options.getString('message_id');
  const giveaway = await Giveaway.findOne({ messageId, guildId: interaction.guild.id, ended: false });

  if (!giveaway) {
    return interaction.editReply({ content: '❌ Active giveaway not found with that message ID.' });
  }

  // Set end time to now so the interval picks it up
  giveaway.endsAt = new Date(0);
  await giveaway.save();

  await interaction.editReply({ content: '✅ Giveaway will end in the next few seconds.' });
}

async function reroll(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const messageId = interaction.options.getString('message_id');
  const newWinners = await rerollGiveaway(messageId);

  if (newWinners === null) {
    return interaction.editReply({ content: '❌ Ended giveaway not found with that message ID.' });
  }
  if (newWinners.length === 0) {
    return interaction.editReply({ content: '❌ No other participants to reroll.' });
  }

  const winnerMentions = newWinners.map(id => `<@${id}>`).join(', ');
  
  const channel = interaction.channel;
  await channel.send(`🎉 **Reroll!** New winner(s): ${winnerMentions}`);

  await interaction.editReply({ content: '✅ Giveaway rerolled!' });
}
