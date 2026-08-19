require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    Partials,
    REST,
    Routes,
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    MessageFlags,
    Events
} = require('discord.js');

const fs = require('fs');
const path = require('path');

const TOKEN = process.env.DISCORD_TOKEN;

const CLIENT_ID = '1539308969103855726';
const GUILD_ID = '1539307488459882536';

if (!TOKEN) {
    console.error('❌ DISCORD_TOKEN is missing from .env');
    process.exit(1);
}

/* =========================================================
   CLIENT
========================================================= */

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions
    ],

    partials: [
        Partials.Message,
        Partials.Channel,
        Partials.Reaction,
        Partials.User
    ]
});

/* =========================================================
   FILES
========================================================= */

const WARNINGS_FILE = path.join(__dirname, 'warnings.json');

if (!fs.existsSync(WARNINGS_FILE)) {
    fs.writeFileSync(WARNINGS_FILE, '{}');
}

function loadWarnings() {
    try {
        return JSON.parse(
            fs.readFileSync(WARNINGS_FILE, 'utf8')
        );
    } catch {
        return {};
    }
}

function saveWarnings(data) {
    fs.writeFileSync(
        WARNINGS_FILE,
        JSON.stringify(data, null, 2)
    );
}

/* =========================================================
   ROLES
========================================================= */

const ROLE_DATA = [
    {
        name: '👑 Owner',
        color: 0xF1C40F
    },
    {
        name: '🛡️ Admin',
        color: 0xE74C3C
    },
    {
        name: '🔨 Moderator',
        color: 0x3498DB
    },
    {
        name: '⭐ VIP',
        color: 0x9B59B6
    },
    {
        name: '🎥 Streamer',
        color: 0xE91E63
    },
    {
        name: '💎 Subscriber',
        color: 0x2ECC71
    },
    {
        name: '🔔 Stream Notifications',
        color: 0xF39C12
    },
    {
        name: '🎮 Gamer',
        color: 0x1ABC9C
    },
    {
        name: '👤 Member',
        color: 0x95A5A6
    }
];

/* =========================================================
   CATEGORIES + CHANNELS
========================================================= */

const CATEGORY_DATA = {

    '📌 INFORMATION': [
        {
            name: '👋・welcome',
            type: ChannelType.GuildText
        },
        {
            name: '📜・rules',
            type: ChannelType.GuildText
        },
        {
            name: '📢・announcements',
            type: ChannelType.GuildText
        },
        {
            name: '📅・stream-schedule',
            type: ChannelType.GuildText
        },
        {
            name: '🎭・reaction-roles',
            type: ChannelType.GuildText
        }
    ],

    '💬 COMMUNITY': [
        {
            name: '💬・general',
            type: ChannelType.GuildText
        },
        {
            name: '🎮・gaming',
            type: ChannelType.GuildText
        },
        {
            name: '😂・memes',
            type: ChannelType.GuildText
        },
        {
            name: '📸・clips',
            type: ChannelType.GuildText
        }
    ],

    '🎥 STREAMER': [
        {
            name: '🔴・live-now',
            type: ChannelType.GuildText
        },
        {
            name: '🎬・stream-chat',
            type: ChannelType.GuildText
        },
        {
            name: '📹・stream-clips',
            type: ChannelType.GuildText
        },
        {
            name: '💡・content-ideas',
            type: ChannelType.GuildText
        }
    ],

    '🎫 SUPPORT': [
        {
            name: '🎟️・tickets',
            type: ChannelType.GuildText
        },
        {
            name: '❓・help',
            type: ChannelType.GuildText
        }
    ],

    '🔊 VOICE': [
        {
            name: '🎮・Gaming',
            type: ChannelType.GuildVoice
        },
        {
            name: '💬・Community',
            type: ChannelType.GuildVoice
        },
        {
            name: '🔴・Live Lounge',
            type: ChannelType.GuildVoice
        }
    ],

    '🛡️ STAFF': [
        {
            name: '🛡️・staff-chat',
            type: ChannelType.GuildText
        },
        {
            name: '🔨・mod-room',
            type: ChannelType.GuildText
        }
    ],

    '📋 LOGS': [
        {
            name: '📋・mod-logs',
            type: ChannelType.GuildText
        },
        {
            name: '📋・server-logs',
            type: ChannelType.GuildText
        }
    ]
};

/* =========================================================
   REACTION ROLES
========================================================= */

const REACTION_ROLES = {
    '🎮': '🎮 Gamer',
    '🎥': '🎥 Streamer',
    '🔔': '🔔 Stream Notifications',
    '💎': '💎 Subscriber'
};

/* =========================================================
   HELPERS
========================================================= */

function findRole(guild, name) {
    return guild.roles.cache.find(
        role => role.name === name
    );
}

function findChannel(guild, name, type = null) {
    return guild.channels.cache.find(channel => {

        if (channel.name !== name) {
            return false;
        }

        if (
            type !== null &&
            channel.type !== type
        ) {
            return false;
        }

        return true;
    });
}

async function sendLog(guild, message) {

    const logChannel =
        findChannel(guild, '📋・mod-logs') ||
        findChannel(guild, '📋・server-logs');

    if (!logChannel) {
        return;
    }

    try {
        await logChannel.send(message);
    } catch (error) {
        console.error(
            '❌ Log error:',
            error.message
        );
    }
}

async function ensureRole(guild, roleData) {

    let role = findRole(
        guild,
        roleData.name
    );

    if (!role) {

        role = await guild.roles.create({
            name: roleData.name,

            colors: {
                primaryColor: roleData.color
            },

            reason:
                'Narrow_fp Bot server setup'
        });

        console.log(
            `🎭 Created role: ${role.name}`
        );
    }

    return role;
}

async function ensureCategory(guild, name) {

    let category = findChannel(
        guild,
        name,
        ChannelType.GuildCategory
    );

    if (!category) {

        category = await guild.channels.create({
            name,
            type: ChannelType.GuildCategory,

            reason:
                'Narrow_fp Bot server setup'
        });

        console.log(
            `📁 Created category: ${name}`
        );
    }

    return category;
}

async function ensureChannel(
    guild,
    channelData,
    parent
) {

    let channel = guild.channels.cache.find(
        ch =>
            ch.name === channelData.name &&
            ch.parentId === parent.id
    );

    if (!channel) {

        channel = await guild.channels.create({
            name: channelData.name,
            type: channelData.type,
            parent: parent.id,

            reason:
                'Narrow_fp Bot server setup'
        });

        console.log(
            `💬 Created channel: ${channel.name}`
        );
    }

    return channel;
}

function warningKey(guildId, userId) {
    return `${guildId}:${userId}`;
}

/* =========================================================
   COMMANDS
========================================================= */

const commands = [

    new SlashCommandBuilder()
        .setName('setup')
        .setDescription(
            'Build the Narrow_fp streamer server'
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator.toString()
        ),

    new SlashCommandBuilder()
        .setName('ping')
        .setDescription(
            'Check if the bot is alive'
        ),

    new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription(
            'Show server information'
        ),

    new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription(
            'Show information about a member'
        )
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription(
                    'The member to inspect'
                )
                .setRequired(false)
        ),

    new SlashCommandBuilder()
        .setName('warn')
        .setDescription(
            'Warn a member'
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers.toString()
        )
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription(
                    'Member to warn'
                )
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription(
                    'Reason for the warning'
                )
                .setRequired(true)
        ),

    new SlashCommandBuilder()
        .setName('warnings')
        .setDescription(
            'View a member warnings'
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers.toString()
        )
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription(
                    'Member to check'
                )
                .setRequired(true)
        ),

    new SlashCommandBuilder()
        .setName('clearwarnings')
        .setDescription(
            'Clear all warnings for a member'
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator.toString()
        )
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription(
                    'Member to clear'
                )
                .setRequired(true)
        ),

    new SlashCommandBuilder()
        .setName('kick')
        .setDescription(
            'Kick a member'
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.KickMembers.toString()
        )
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription(
                    'Member to kick'
                )
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription(
                    'Reason'
                )
                .setRequired(false)
        ),

    new SlashCommandBuilder()
        .setName('ban')
        .setDescription(
            'Ban a member'
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.BanMembers.toString()
        )
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription(
                    'Member to ban'
                )
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription(
                    'Reason'
                )
                .setRequired(false)
        ),

    new SlashCommandBuilder()
        .setName('timeout')
        .setDescription(
            'Timeout a member'
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers.toString()
        )
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription(
                    'Member to timeout'
                )
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName('minutes')
                .setDescription(
                    'Timeout duration'
                )
                .setMinValue(1)
                .setMaxValue(40320)
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription(
                    'Reason'
                )
                .setRequired(false)
        ),

    new SlashCommandBuilder()
        .setName('clear')
        .setDescription(
            'Delete messages'
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ManageMessages.toString()
        )
        .addIntegerOption(option =>
            option
                .setName('amount')
                .setDescription(
                    'Number of messages'
                )
                .setMinValue(1)
                .setMaxValue(100)
                .setRequired(true)
        )

].map(command => command.toJSON());

/* =========================================================
   REGISTER COMMANDS
========================================================= */

const rest = new REST({
    version: '10'
}).setToken(TOKEN);

async function registerCommands() {

    try {

        console.log(
            `🔄 Registering all ${commands.length} slash commands...`
        );

        await rest.put(
            Routes.applicationGuildCommands(
                CLIENT_ID,
                GUILD_ID
            ),
            {
                body: commands
            }
        );

        console.log(
            `✅ All ${commands.length} slash commands registered!`
        );

    } catch (error) {

        console.error(
            '❌ Command registration failed:',
            error
        );
    }
}

/* =========================================================
   SERVER SETUP
========================================================= */

async function setupServer(guild) {

    console.log(
        '🚀 Starting full server setup...'
    );

    /* ---------- ROLES ---------- */

    for (const roleData of ROLE_DATA) {

        await ensureRole(
            guild,
            roleData
        );
    }

    /* ---------- CATEGORIES ---------- */

    const categoryMap = {};

    for (
        const categoryName of
        Object.keys(CATEGORY_DATA)
    ) {

        categoryMap[categoryName] =
            await ensureCategory(
                guild,
                categoryName
            );
    }

    /* ---------- CHANNELS ---------- */

    for (
        const [categoryName, channelList]
        of Object.entries(CATEGORY_DATA)
    ) {

        const parent =
            categoryMap[categoryName];

        for (
            const channelData of channelList
        ) {

            await ensureChannel(
                guild,
                channelData,
                parent
            );
        }
    }

    /* ---------- STAFF ---------- */

    const staffCategory =
        categoryMap['🛡️ STAFF'];

    const adminRole =
        findRole(
            guild,
            '🛡️ Admin'
        );

    const moderatorRole =
        findRole(
            guild,
            '🔨 Moderator'
        );

    if (
        staffCategory &&
        adminRole &&
        moderatorRole
    ) {

        await staffCategory.permissionOverwrites.edit(
            guild.roles.everyone,
            {
                ViewChannel: false
            }
        );

        await staffCategory.permissionOverwrites.edit(
            adminRole,
            {
                ViewChannel: true,
                SendMessages: true,
                ReadMessageHistory: true
            }
        );

        await staffCategory.permissionOverwrites.edit(
            moderatorRole,
            {
                ViewChannel: true,
                SendMessages: true,
                ReadMessageHistory: true
            }
        );
    }

    /* ---------- LOGS ---------- */

    const logsCategory =
        categoryMap['📋 LOGS'];

    if (
        logsCategory &&
        adminRole &&
        moderatorRole
    ) {

        await logsCategory.permissionOverwrites.edit(
            guild.roles.everyone,
            {
                ViewChannel: false
            }
        );

        await logsCategory.permissionOverwrites.edit(
            adminRole,
            {
                ViewChannel: true,
                SendMessages: true,
                ReadMessageHistory: true
            }
        );

        await logsCategory.permissionOverwrites.edit(
            moderatorRole,
            {
                ViewChannel: true,
                SendMessages: true,
                ReadMessageHistory: true
            }
        );
    }

    /* ---------- WELCOME ---------- */

    const welcomeChannel =
        findChannel(
            guild,
            '👋・welcome'
        );

    if (welcomeChannel) {

        const existing =
            await welcomeChannel.messages.fetch({
                limit: 20
            });

        const alreadySent =
            existing.some(
                msg =>
                    msg.author.id === client.user.id &&
                    msg.content.includes(
                        'Welcome to the Narrow_fp community'
                    )
            );

        if (!alreadySent) {

            await welcomeChannel.send(
                '👋 **Welcome to the Narrow_fp community!**\n\n' +
                '🎥 Stream updates\n' +
                '🎮 Gaming\n' +
                '💬 Community\n' +
                '📸 Clips\n' +
                '🎉 Events\n\n' +
                '🔥 Enjoy your stay!'
            );
        }
    }

    /* ---------- RULES ---------- */

    const rulesChannel =
        findChannel(
            guild,
            '📜・rules'
        );

    if (rulesChannel) {

        const existing =
            await rulesChannel.messages.fetch({
                limit: 20
            });

        const alreadySent =
            existing.some(
                msg =>
                    msg.author.id === client.user.id &&
                    msg.content.includes(
                        'SERVER RULES'
                    )
            );

        if (!alreadySent) {

            await rulesChannel.send(
                '📜 **SERVER RULES**\n\n' +
                '1️⃣ Respect everyone.\n' +
                '2️⃣ No spam.\n' +
                '3️⃣ No harassment.\n' +
                '4️⃣ No NSFW content.\n' +
                '5️⃣ No unauthorized advertising.\n' +
                '6️⃣ Follow Discord Terms of Service.\n' +
                '7️⃣ Listen to staff.\n' +
                '8️⃣ Use the correct channels.\n\n' +
                '🔥 **Have fun and enjoy the community!**'
            );
        }
    }

    /* ---------- REACTION ROLES ---------- */

    await setupReactionRoles(guild);

    console.log(
        '✅ FULL SERVER SETUP COMPLETE!'
    );
}

/* =========================================================
   REACTION ROLE PANEL
========================================================= */

async function setupReactionRoles(guild) {

    const channel =
        findChannel(
            guild,
            '🎭・reaction-roles'
        );

    if (!channel) {

        console.log(
            '⚠️ Reaction-role channel missing.'
        );

        return;
    }

    const messages =
        await channel.messages.fetch({
            limit: 50
        });

    let panel =
        messages.find(
            msg =>
                msg.author.id === client.user.id &&
                msg.content.includes(
                    'Choose your roles'
                )
        );

    if (!panel) {

        panel = await channel.send(
            '🎭 **Choose your roles!**\n\n' +
            'React to this message to get a role.\n\n' +
            '🎮 — **Gamer**\n' +
            '🎥 — **Streamer**\n' +
            '🔔 — **Str
