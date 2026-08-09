const { Events, EmbedBuilder } = require('discord.js');
const AFK = require('../models/AFK');
const UserLevel = require('../models/UserLevel');
const GuildConfig = require('../models/GuildConfig');
const { embedColor } = require('../config');

module.exports = {
  name: Events.MessageCreate,
  async execute(message) {
    if (message.author.bot || !message.guild) return;

    // ===== AFK SYSTEM =====
    // Check if the author is AFK and remove them
    const afkData = await AFK.findOneAndDelete({
      guildId: message.guild.id,
      userId: message.author.id,
    });

    if (afkData) {
      const duration = Math.floor((Date.now() - afkData.timestamp) / 1000);
      let timeStr;
      if (duration < 60) timeStr = `${duration}s`;
      else if (duration < 3600) timeStr = `${Math.floor(duration / 60)}m`;
      else timeStr = `${Math.floor(duration / 3600)}h ${Math.floor((duration % 3600) / 60)}m`;

      const reply = await message.reply({
        content: `Welcome back, ${message.author}! You were AFK for **${timeStr}**.`,
        allowedMentions: { repliedUser: false },
      });
      setTimeout(() => reply.delete().catch(() => {}), 5000);
    }

    // Check if mentioned users are AFK
    for (const user of message.mentions.users.values()) {
      const mentionedAfk = await AFK.findOne({
        guildId: message.guild.id,
        userId: user.id,
      });

      if (mentionedAfk) {
        const timestamp = Math.floor(mentionedAfk.timestamp.getTime() / 1000);
        await message.reply({
          content: `**${user.username}** is AFK: ${mentionedAfk.reason} — <t:${timestamp}:R>`,
          allowedMentions: { repliedUser: false },
        });
      }
    }

    // ===== LEVELING SYSTEM =====
    const config = await GuildConfig.findOne({ guildId: message.guild.id });
    if (!config || !config.levelingEnabled) return;

    const cooldown = (config.xpCooldown || 60) * 1000;

    let userLevel = await UserLevel.findOne({
      guildId: message.guild.id,
      userId: message.author.id,
    });

    if (!userLevel) {
      userLevel = new UserLevel({
        guildId: message.guild.id,
        userId: message.author.id,
      });
    }

    userLevel.totalMessages += 1;

    // Check cooldown
    if (userLevel.lastXpAt && Date.now() - userLevel.lastXpAt.getTime() < cooldown) {
      await userLevel.save();
      return;
    }

    // Add random XP
    const xpMin = config.xpMin || 15;
    const xpMax = config.xpMax || 25;
    const xpGain = Math.floor(Math.random() * (xpMax - xpMin + 1)) + xpMin;
    userLevel.xp += xpGain;
    userLevel.lastXpAt = new Date();

    // Check level up
    const xpNeeded = 5 * Math.pow(userLevel.level, 2) + 50 * userLevel.level + 100;
    if (userLevel.xp >= xpNeeded) {
      userLevel.level += 1;
      userLevel.xp -= xpNeeded;

      const levelUpEmbed = new EmbedBuilder()
        .setColor(embedColor)
        .setDescription(`🎉 ${message.author} reached **Level ${userLevel.level}**!`)
        .setFooter({ text: 'Keep chatting to level up ♡' });

      const targetChannel = config.levelUpChannel
        ? message.guild.channels.cache.get(config.levelUpChannel)
        : message.channel;

      if (targetChannel) {
        await targetChannel.send({ embeds: [levelUpEmbed] });
      }

      // Check for level roles
      if (config.levelRoles && config.levelRoles.length > 0) {
        for (const lr of config.levelRoles) {
          if (userLevel.level >= lr.level) {
            const role = message.guild.roles.cache.get(lr.roleId);
            if (role && !message.member.roles.cache.has(role.id)) {
              await message.member.roles.add(role).catch(() => {});
            }
          }
        }
      }
    }

    await userLevel.save();
  },
};
