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
      .setTitle('˚₊‧ Marae Rules ‧₊˚')
      .setDescription(
        '**୨୧ 𝟭. 𝑹𝑬𝑺𝑷𝑬𝑪𝑻 ୨୧**\n' +
        '𝑡𝑟𝑒𝑎𝑡 𝑎𝑙𝑙 𝑚𝑒𝑚𝑏𝑒𝑟𝑠 𝑤𝑖𝑡ℎ 𝑟𝑒𝑠𝑝𝑒𝑐𝑡. 𝑎𝑛𝑦 ℎ𝑎𝑡𝑒 𝑠𝑝𝑒𝑒𝑐ℎ, ℎ𝑎𝑟𝑎𝑠𝑠𝑚𝑒𝑛𝑡, 𝑜𝑟 𝑝𝑒𝑟𝑠𝑜𝑛𝑎𝑙 𝑎𝑡𝑡𝑎𝑐𝑘𝑠 𝑎𝑟𝑒 𝑛𝑜𝑡 𝑡𝑜𝑙𝑒𝑟𝑎𝑡𝑒𝑑 𝑖𝑛 𝑚𝑎𝑟𝑎𝑒. ♡\n\n' +
        '**˚₊‧ 𝟮. 𝑨𝑷𝑷𝑹𝑶𝑷𝑹𝑰𝑨𝑻𝑬 𝑪𝑶𝑵𝑻𝑬𝑵𝑻 ‧₊˚**\n' +
        '𝑛𝑜 𝑛𝑠𝑓𝑤, 𝑑𝑖𝑠𝑡𝑢𝑟𝑏𝑖𝑛𝑔 𝑐𝑜𝑛𝑡𝑒𝑛𝑡, 𝑜𝑟 𝑔𝑜𝑟𝑒. 𝑘𝑒𝑒𝑝 𝑢𝑠𝑒𝑟𝑛𝑎𝑚𝑒𝑠, 𝑛𝑖𝑐𝑘𝑛𝑎𝑚𝑒𝑠, 𝑝𝑟𝑜𝑓𝑖𝑙𝑒 𝑝𝑖𝑐𝑡𝑢𝑟𝑒𝑠, 𝑎𝑛𝑑 𝑠𝑡𝑎𝑡𝑢𝑠𝑒𝑠 𝑎𝑝𝑝𝑟𝑜𝑝𝑟𝑖𝑎𝑡𝑒. 𐙚\n\n' +
        '**୨୧ 𝟯. 𝑵𝑶 𝑫𝑶𝑿𝑰𝑵𝑮 / 𝑻𝑯𝑹𝑬𝑨𝑻𝑺 ୨୧**\n' +
        '𝑝𝑒𝑟𝑠𝑜𝑛𝑎𝑙 𝑖𝑛𝑓𝑜𝑟𝑚𝑎𝑡𝑖𝑜𝑛 𝑎𝑛𝑑 𝑎𝑑𝑑𝑟𝑒𝑠𝑠𝑒𝑠 𝑚𝑎𝑦 𝑛𝑜𝑡 𝑏𝑒 𝑠ℎ𝑎𝑟𝑒𝑑. 𝑎𝑛𝑦 𝑡ℎ𝑟𝑒𝑎𝑡𝑠 𝑜𝑟 𝑎𝑡𝑡𝑒𝑚𝑝𝑡𝑠 𝑡𝑜 𝑒𝑥𝑝𝑜𝑠𝑒 𝑝𝑟𝑖𝑣𝑎𝑡𝑒 𝑖𝑛𝑓𝑜𝑟𝑚𝑎𝑡𝑖𝑜𝑛 𝑎𝑟𝑒 𝑠𝑡𝑟𝑖𝑐𝑡𝑙𝑦 𝑝𝑟𝑜ℎ𝑖𝑏𝑖𝑡𝑒𝑑. ♡\n\n' +
        '**˚₊‧ 𝟰. 𝑪𝑯𝑨𝑵𝑵𝑬𝑳𝑺 ‧₊˚**\n' +
        '𝑝𝑙𝑒𝑎𝑠𝑒 𝑢𝑠𝑒 𝑒𝑎𝑐ℎ 𝑐ℎ𝑎𝑛𝑛𝑒𝑙 𝑐𝑜𝑟𝑟𝑒𝑐𝑡𝑙𝑦. 𝑐𝑜𝑛𝑣𝑒𝑟𝑠𝑎𝑡𝑒 𝑖𝑛 𝑡ℎ𝑒 𝑐𝑜𝑟𝑟𝑒𝑐𝑡 𝑐ℎ𝑎𝑛𝑛𝑒𝑙𝑠 𝑡𝑜 𝑎𝑣𝑜𝑖𝑑 𝑜𝑓𝑓-𝑡𝑜𝑝𝑖𝑐 𝑐𝑜𝑛𝑣𝑒𝑟𝑠𝑎𝑡𝑖𝑜𝑛𝑠. 𐙚\n\n' +
        '**୨୧ 𝟱. 𝑰𝑵𝑺𝑻𝑹𝑼𝑪𝑻𝑰𝑶𝑵𝑺 ୨୧**\n' +
        '𝑎𝑙𝑙 𝑜𝑤𝑛𝑒𝑟𝑠\' 𝑑𝑒𝑐𝑖𝑠𝑖𝑜𝑛𝑠 𝑚𝑢𝑠𝑡 𝑏𝑒 𝑟𝑒𝑠𝑝𝑒𝑐𝑡𝑒𝑑 𝑎𝑛𝑑 𝑓𝑜𝑙𝑙𝑜𝑤𝑒𝑑 𝑖𝑚𝑚𝑒𝑑𝑖𝑎𝑡𝑒𝑙𝑦. 𝑖𝑓 𝑦𝑜𝑢 ℎ𝑎𝑣𝑒 𝑎𝑛 𝑖𝑠𝑠𝑢𝑒, 𝑑𝑖𝑟𝑒𝑐𝑡𝑙𝑦 𝑚𝑒𝑠𝑠𝑎𝑔𝑒 𝑢𝑠. ♡\n\n' +
        '**˚₊‧ 𝟲. 𝑫𝑰𝑺𝑪𝑶𝑹𝑫 𝑻𝑶𝑺 ‧₊˚**\n' +
        '𝑎𝑙𝑙 𝑚𝑒𝑚𝑏𝑒𝑟𝑠 𝑜𝑓 𝑚𝑎𝑟𝑎𝑒 𝑚𝑢𝑠𝑡 𝑓𝑜𝑙𝑙𝑜𝑤 𝑑𝑖𝑠𝑐𝑜𝑟𝑑\'𝑠 𝑡𝑒𝑟𝑚𝑠 𝑜𝑓 𝑠𝑒𝑟𝑣𝑖𝑐𝑒 𝑎𝑛𝑑 𝑐𝑜𝑚𝑚𝑢𝑛𝑖𝑡𝑦 𝑔𝑢𝑖𝑑𝑒𝑙𝑖𝑛𝑒𝑠. 𐙚\n\n' +
        '**୨୧ 𝑺𝑰𝑫𝑬 𝑵𝑶𝑻𝑬 ୨୧**\n' +
        '𝑛𝑜𝑡 𝑒𝑣𝑒𝑟𝑦 𝑟𝑢𝑙𝑒 𝑐𝑎𝑛 𝑏𝑒 𝑐𝑜𝑣𝑒𝑟𝑒𝑑 ℎ𝑒𝑟𝑒. 𝑎𝑙𝑙 𝑜𝑤𝑛𝑒𝑟𝑠 ℎ𝑎𝑣𝑒 𝑡ℎ𝑒 𝑟𝑖𝑔ℎ𝑡 𝑡𝑜 𝑎𝑐𝑡 𝑜𝑛 𝑎𝑛𝑦 𝑏𝑒ℎ𝑎𝑣𝑖𝑜𝑢𝑟 𝑡ℎ𝑎𝑡 𝑚𝑎𝑦 𝑛𝑒𝑔𝑎𝑡𝑖𝑣𝑒𝑙𝑦 𝑎𝑓𝑓𝑒𝑐𝑡 𝑡ℎ𝑒 𝑚𝑎𝑟𝑎𝑒 𝑐𝑜𝑚𝑚𝑢𝑛𝑖𝑡𝑦. ♡'
      )
      .setImage(embedImage)
      .setFooter({ text: 'Marae ♡ Respect the space.' });

    await channel.send({ embeds: [embed] });
    await interaction.editReply({ content: `✅ Rules sent in ${channel}!` });
  },
};
