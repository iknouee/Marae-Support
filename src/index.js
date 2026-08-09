require('dotenv').config();
const http = require('http');
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const mongoose = require('mongoose');
const { loadEvents } = require('./handlers/eventHandler');
const { loadCommands } = require('./handlers/commandHandler');

// Keep-alive server for Render free tier
const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('marae is alive');
}).listen(PORT, () => {
  console.log(`✅ HTTP server listening on port ${PORT}`);
});

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction,
    Partials.GuildMember,
  ],
});

client.commands = new Collection();
client.cooldowns = new Collection();

// Load handlers
loadCommands(client);
loadEvents(client);

// Connect to MongoDB then login
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    return client.login(process.env.DISCORD_TOKEN);
  })
  .then(() => {
    console.log(`✅ Logged in as ${client.user.tag}`);
  })
  .catch((err) => {
    console.error('❌ Startup error:', err);
    process.exit(1);
  });

// Prevent unhandled rejections from crashing the bot
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error.message || error);
});

client.on('error', (error) => {
  console.error('Client error:', error.message || error);
});
