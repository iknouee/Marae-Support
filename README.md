# ˚₊‧ Marae Support Bot ‧₊˚

A feature-rich Discord bot built for the **Marae** hangout server. Built with discord.js v14 and MongoDB.

## ✨ Features

- **Reaction Roles** — Dropdown menus for self-assignable roles
- **Ticket System** — Button-based ticket creation with modals, claiming, and logging
- **Welcome & Goodbye** — Custom embed messages with variables
- **Rules Embed** — Beautiful formatted rules panel
- **Moderation** — Warn, mute, unmute, kick, ban with modlog
- **Leveling/XP** — Message-based XP system with level roles and leaderboard
- **AFK System** — Set AFK status, auto-notify when mentioned
- **Giveaways** — Button entry, auto-end, reroll support
- **Polls** — Multi-option polls with live vote tracking
- **Full Config** — Everything configurable via slash commands

---

## 🚀 Setup Guide

### Step 1: Create a Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **New Application** → name it "Marae" (or whatever you want)
3. Go to **Bot** tab → Click **Reset Token** → Copy the token (save it!)
4. Enable these **Privileged Intents**:
   - ✅ Presence Intent
   - ✅ Server Members Intent
   - ✅ Message Content Intent
5. Go to **OAuth2** → **URL Generator**:
   - Scopes: `bot`, `applications.commands`
   - Permissions: `Administrator`
   - Copy the generated URL and invite the bot to your server

### Step 2: Create a MongoDB Database (Free)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account → Create a **free shared cluster**
3. Click **Connect** → **Connect your application**
4. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/marae?retryWrites=true&w=majority`)
5. Replace `<password>` with your actual password

### Step 3: Deploy on Render

1. Go to [Render](https://render.com) and sign up / log in
2. Click **New** → **Background Worker**
3. Connect your GitHub repo (`iknouee/Marae-Support`)
4. Configure:
   - **Name:** `marae-bot`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add **Environment Variables** (see below)
6. Click **Deploy**

---

## 🔑 Environment Variables (for Render)

| Variable | Description | Where to get it |
|----------|-------------|-----------------|
| `DISCORD_TOKEN` | Bot token | Discord Developer Portal → Bot → Token |
| `CLIENT_ID` | Application/Client ID | Discord Developer Portal → General Information → Application ID |
| `MONGODB_URI` | MongoDB connection string | MongoDB Atlas → Connect → Connection String |

> ⚠️ **Do NOT set `GUILD_ID` on Render** — this ensures slash commands register globally (takes up to 1 hour to propagate worldwide).

---

## 🛠️ Bot Commands

### Admin
| Command | Description |
|---------|-------------|
| `/config view` | View all current settings |
| `/config welcome` | Set welcome channel & message |
| `/config goodbye` | Set goodbye channel & message |
| `/config modlog` | Set moderation log channel |
| `/config tickets` | Configure ticket system |
| `/config leveling` | Enable/disable leveling + settings |
| `/config levelrole` | Set role rewards for levels |
| `/rules` | Send the rules embed |

### Moderation
| Command | Description |
|---------|-------------|
| `/warn` | Warn a member |
| `/warnings` | View a user's warnings |
| `/clearwarnings` | Clear all warnings for a user |
| `/mute` | Timeout a member |
| `/unmute` | Remove timeout |
| `/kick` | Kick a member |
| `/ban` | Ban a member |

### Tickets
| Command | Description |
|---------|-------------|
| `/ticket panel` | Send a ticket creation panel |

### Roles
| Command | Description |
|---------|-------------|
| `/reactionrole create` | Create a reaction role panel |
| `/reactionrole add` | Add a role to a panel |
| `/reactionrole remove` | Remove a role from a panel |
| `/reactionrole delete` | Delete a panel |

### Fun & Utility
| Command | Description |
|---------|-------------|
| `/level` | Check your or someone's level |
| `/leaderboard` | View server XP leaderboard |
| `/afk` | Set your AFK status |
| `/giveaway start` | Start a giveaway |
| `/giveaway end` | End a giveaway early |
| `/giveaway reroll` | Reroll winners |
| `/poll` | Create a poll |

---

## 📝 First-Time Setup (After Bot Joins)

Run these commands in order in your server:

```
/config welcome channel:#welcome
/config goodbye channel:#goodbye
/config modlog channel:#mod-logs
/config tickets category:Tickets log_channel:#ticket-logs support_role:@Staff
/config leveling enabled:True channel:#level-ups
/config levelrole level:5 role:@Active
/config levelrole level:10 role:@Regular
/rules channel:#rules
/ticket panel channel:#create-ticket
/reactionrole create title:"Pick Your Roles" description:"Select from the dropdown!" channel:#roles
```

---

## 📁 Project Structure

```
src/
├── index.js              # Entry point
├── config.js             # Shared config (embed image, color)
├── handlers/
│   ├── commandHandler.js # Loads & registers slash commands
│   └── eventHandler.js   # Loads event files
├── events/
│   ├── ready.js          # Bot online + giveaway interval
│   ├── interactionCreate.js  # Routes all interactions
│   ├── messageCreate.js  # AFK + Leveling
│   ├── guildMemberAdd.js # Welcome messages
│   └── guildMemberRemove.js  # Goodbye messages
├── commands/
│   ├── admin/            # config, rules
│   ├── moderation/       # warn, mute, kick, ban, etc.
│   ├── tickets/          # ticket panel
│   ├── roles/            # reactionrole
│   └── fun/              # afk, level, leaderboard, giveaway, poll
├── models/               # Mongoose schemas
│   ├── GuildConfig.js
│   ├── Ticket.js
│   ├── ReactionRole.js
│   ├── Warning.js
│   ├── UserLevel.js
│   ├── Giveaway.js
│   ├── Poll.js
│   └── AFK.js
└── utils/
    ├── ticketHandler.js
    ├── reactionRoleHandler.js
    ├── giveawayHandler.js
    ├── giveawayManager.js
    └── pollHandler.js
```

---

## ♡ Welcome Message Variables

Use these in your custom welcome/goodbye messages:
- `{user}` — Mentions the user
- `{username}` — Username without mention
- `{server}` — Server name
- `{membercount}` — Current member count

---

Made with ♡ for Marae
