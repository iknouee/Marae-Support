const Giveaway = require('../models/Giveaway');

async function handleGiveawayButton(interaction) {
  if (interaction.customId !== 'giveaway_enter') return;

  const giveaway = await Giveaway.findOne({
    messageId: interaction.message.id,
    ended: false,
  });

  if (!giveaway) {
    return interaction.reply({ content: '❌ This giveaway has ended.', ephemeral: true });
  }

  if (giveaway.participants.includes(interaction.user.id)) {
    // Remove from giveaway
    giveaway.participants = giveaway.participants.filter(id => id !== interaction.user.id);
    await giveaway.save();
    return interaction.reply({
      content: `❌ You left the giveaway. (${giveaway.participants.length} entries)`,
      ephemeral: true,
    });
  }

  giveaway.participants.push(interaction.user.id);
  await giveaway.save();

  return interaction.reply({
    content: `🎉 You entered the giveaway! (${giveaway.participants.length} entries)`,
    ephemeral: true,
  });
}

module.exports = { handleGiveawayButton };
