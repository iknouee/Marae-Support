const { EmbedBuilder } = require('discord.js');
const Poll = require('../models/Poll');
const { embedColor } = require('../config');

async function handlePollButton(interaction) {
  const parts = interaction.customId.split('_');
  // Format: poll_{pollId}_{optionIndex}
  if (parts.length < 3) return;

  const pollId = parts[1];
  const optionIndex = parts[2];

  const poll = await Poll.findById(pollId);
  if (!poll) {
    return interaction.reply({ content: '❌ This poll no longer exists.', ephemeral: true });
  }

  if (poll.ended) {
    return interaction.reply({ content: '❌ This poll has ended.', ephemeral: true });
  }

  // Remove user from all options first
  for (const [key, voters] of poll.votes.entries()) {
    const idx = voters.indexOf(interaction.user.id);
    if (idx !== -1) {
      voters.splice(idx, 1);
      poll.votes.set(key, voters);
    }
  }

  // Add vote to selected option
  const currentVotes = poll.votes.get(optionIndex) || [];
  if (!currentVotes.includes(interaction.user.id)) {
    currentVotes.push(interaction.user.id);
    poll.votes.set(optionIndex, currentVotes);
  }

  await poll.save();

  // Calculate results
  let totalVotes = 0;
  for (const voters of poll.votes.values()) {
    totalVotes += voters.length;
  }

  const resultsLines = poll.options.map((opt, idx) => {
    const votes = (poll.votes.get(String(idx)) || []).length;
    const percentage = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
    const bar = '█'.repeat(Math.floor(percentage / 10)) + '░'.repeat(10 - Math.floor(percentage / 10));
    return `${opt.emoji || '•'} **${opt.label}** — ${votes} votes (${percentage}%)\n${bar}`;
  });

  await interaction.reply({
    content: `✅ You voted for **${poll.options[parseInt(optionIndex)].label}**!\n\n📊 **Current Results:**\n${resultsLines.join('\n\n')}\n\nTotal votes: ${totalVotes}`,
    ephemeral: true,
  });
}

module.exports = { handlePollButton };
