const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ChannelType,
} = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const { embedColor, embedImage } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('config')
    .setDescription('Configure bot settings')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub =>
      sub.setName('view')
        .setDescription('View current configuration'))
    .addSubcommand(sub =>
      sub.setName('welcome')
        .setDescription('Set welcome channel & message')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Welcome channel').setRequired(true))
        .addStringOption(opt =>
          opt.setName('message').setDescription('Welcome message ({user}, {username}, {server}, {membercount})').setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('goodbye')
        .setDescription('Set goodbye channel & message')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Goodbye channel').setRequired(true))
        .addStringOption(opt =>
          opt.setName('message').setDescription('Goodbye message ({user}, {username}, {server}, {membercount})').setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('modlog')
        .setDescription('Set modlog channel')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Modlog channel').setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('tickets')
        .setDescription('Configure ticket system')
        .addChannelOption(opt =>
          opt.setName('category').setDescription('Category for tickets').addChannelTypes(ChannelType.GuildCategory).setRequired(true))
        .addChannelOption(opt =>
          opt.setName('log_channel').setDescription('Channel for ticket logs').setRequired(false))
        .addRoleOption(opt =>
          opt.setName('support_role').setDescription('Support staff role').setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('leveling')
        .setDescription('Configure leveling system')
        .addBooleanOption(opt =>
          opt.setName('enabled').setDescription('Enable/disable leveling').setRequired(true))
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Level-up announcement channel').setRequired(false))
        .addIntegerOption(opt =>
          opt.setName('cooldown').setDescription('XP cooldown in seconds (default: 60)').setRequired(false))
        .addIntegerOption(opt =>
          opt.setName('xp_min').setDescription('Minimum XP per message (default: 15)').setRequired(false))
        .addIntegerOption(opt =>
          opt.setName('xp_max').setDescription('Maximum XP per message (default: 25)').setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('levelrole')
        .setDescription('Add a role reward for reaching a level')
        .addIntegerOption(opt =>
          opt.setName('level').setDescription('Level to award role at').setRequired(true))
        .addRoleOption(opt =>
          opt.setName('role').setDescription('Role to give').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    let config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!config) {
      config = await GuildConfig.create({ guildId: interaction.guild.id });
    }

    switch (sub) {
      case 'view': return viewConfig(interaction, config);
      case 'welcome': return setWelcome(interaction, config);
      case 'goodbye': return setGoodbye(interaction, config);
      case 'modlog': return setModlog(interaction, config);
      case 'tickets': return setTickets(interaction, config);
      case 'leveling': return setLeveling(interaction, config);
      case 'levelrole': return addLevelRole(interaction, config);
    }
  },
};

async function viewConfig(interaction, config) {
  let description = `── ⊹ ⁺ ── config ── ⁺ ⊹ ──\n\n`;
  description += `**welcome:** ${config.welcomeChannel ? `<#${config.welcomeChannel}>` : 'not set'}\n`;
  description += `**goodbye:** ${config.goodbyeChannel ? `<#${config.goodbyeChannel}>` : 'not set'}\n`;
  description += `**modlog:** ${config.modlogChannel ? `<#${config.modlogChannel}>` : 'not set'}\n\n`;
  description += `**tickets category:** ${config.ticketCategory ? `<#${config.ticketCategory}>` : 'not set'}\n`;
  description += `**ticket logs:** ${config.ticketLogChannel ? `<#${config.ticketLogChannel}>` : 'not set'}\n`;
  description += `**support role:** ${config.ticketSupportRole ? `<@&${config.ticketSupportRole}>` : 'not set'}\n\n`;
  description += `**leveling:** ${config.levelingEnabled ? 'on' : 'off'}\n`;
  description += `**level-up channel:** ${config.levelUpChannel ? `<#${config.levelUpChannel}>` : 'same channel'}\n`;
  description += `**xp:** ${config.xpMin}-${config.xpMax} per message / ${config.xpCooldown}s cooldown\n`;

  if (config.levelRoles && config.levelRoles.length > 0) {
    const roleList = config.levelRoles
      .sort((a, b) => a.level - b.level)
      .map(lr => `lvl ${lr.level} → <@&${lr.roleId}>`)
      .join('\n');
    description += `\n**level roles:**\n${roleList}`;
  }

  const embed = new EmbedBuilder()
    .setColor(embedColor)
    .setDescription(description)
    .setImage(embedImage)
    .setFooter({ text: 'marae ♡ config' });

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

async function setWelcome(interaction, config) {
  const channel = interaction.options.getChannel('channel');
  const message = interaction.options.getString('message');

  config.welcomeChannel = channel.id;
  if (message) config.welcomeMessage = message;
  await config.save();

  await interaction.reply({ content: `done ♡ welcome channel set to ${channel}.`, ephemeral: true });
}

async function setGoodbye(interaction, config) {
  const channel = interaction.options.getChannel('channel');
  const message = interaction.options.getString('message');

  config.goodbyeChannel = channel.id;
  if (message) config.goodbyeMessage = message;
  await config.save();

  await interaction.reply({ content: `done ♡ goodbye channel set to ${channel}.`, ephemeral: true });
}

async function setModlog(interaction, config) {
  const channel = interaction.options.getChannel('channel');

  config.modlogChannel = channel.id;
  await config.save();

  await interaction.reply({ content: `done ♡ modlog channel set to ${channel}.`, ephemeral: true });
}

async function setTickets(interaction, config) {
  const category = interaction.options.getChannel('category');
  const logChannel = interaction.options.getChannel('log_channel');
  const supportRole = interaction.options.getRole('support_role');

  config.ticketCategory = category.id;
  if (logChannel) config.ticketLogChannel = logChannel.id;
  if (supportRole) config.ticketSupportRole = supportRole.id;
  await config.save();

  await interaction.reply({ content: 'done ♡ ticket system configured.', ephemeral: true });
}

async function setLeveling(interaction, config) {
  const enabled = interaction.options.getBoolean('enabled');
  const channel = interaction.options.getChannel('channel');
  const cooldown = interaction.options.getInteger('cooldown');
  const xpMin = interaction.options.getInteger('xp_min');
  const xpMax = interaction.options.getInteger('xp_max');

  config.levelingEnabled = enabled;
  if (channel) config.levelUpChannel = channel.id;
  if (cooldown) config.xpCooldown = cooldown;
  if (xpMin) config.xpMin = xpMin;
  if (xpMax) config.xpMax = xpMax;
  await config.save();

  await interaction.reply({
    content: `done ♡ leveling ${enabled ? 'enabled' : 'disabled'}.`,
    ephemeral: true,
  });
}

async function addLevelRole(interaction, config) {
  const level = interaction.options.getInteger('level');
  const role = interaction.options.getRole('role');

  if (!config.levelRoles) config.levelRoles = [];

  // Remove existing entry for this level
  config.levelRoles = config.levelRoles.filter(lr => lr.level !== level);
  config.levelRoles.push({ level, roleId: role.id });
  await config.save();

  await interaction.reply({
    content: `done ♡ level ${level} will now award **${role.name}**.`,
    ephemeral: true,
  });
}
