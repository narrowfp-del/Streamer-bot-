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
    MessageFlags
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;

const CLIENT_ID = '1539308969103855726';
const GUILD_ID = '1539307488459882536';

if (!TOKEN) {
    console.error('❌ DISCORD_TOKEN is missing from .env');
    process.exit(1);
}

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
        Partials.Reaction
    ]
});

// ============================================================
// SLASH COMMANDS — ALL 8
// ============================================================

const commands = [

    // 1. SETUP
    new SlashCommandBuilder()
        .setName('setup')
        .setDescription('Build the Narrow_fp streamer server')
        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator.toString()
        )
        .toJSON(),

    // 2. WARN
    new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Warn a member')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('Member to warn')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the warning')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers.toString()
        )
        .toJSON(),

    // 3. TIMEOUT
    new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Timeout a member')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('Member to timeout')
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName('minutes')
                .setDescription('Timeout duration in minutes')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(40320)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the timeout')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers.toString()
        )
        .toJSON(),

    // 4. KICK
    new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a member')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('Member to kick')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the kick')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.KickMembers.toString()
        )
        .toJSON(),

    // 5. BAN
    new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a member')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('Member to ban')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the ban')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.BanMembers.toString()
        )
        .toJSON(),

    // 6. PURGE
    new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Delete recent messages')
        .addIntegerOption(option =>
            option
                .setName('amount')
                .setDescription('Number of messages to delete')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ManageMessages.toString()
        )
        .toJSON(),

    // 7. LOCK
    new SlashCommandBuilder()
        .setName('lock')
        .setDescription('Lock the current channel')
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ManageChannels.toString()
        )
        .toJSON(),

    // 8. UNLOCK
    new SlashCommandBuilder()
        .setName('unlock')
        .setDescription('Unlock the current channel')
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ManageChannels.toString()
        )
        .toJSON()
];


// ============================================================
// COMMAND REGISTRATION
// ============================================================

const rest = new REST({ version: '10' }).setToken(TOKEN);

async function registerCommands() {
    try {
        console.log('🔄 Registering 8 slash commands...');

        await rest.put(
            Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
            {
                body: commands
            }
        );

        console.log('✅ All 8 slash commands registered!');
    } catch (error) {
        console.error('❌ Command registration failed:', error);
    }
}


// ============================================================
// HELPER — MOD LOG
// ============================================================

async function sendModLog(guild, message) {
    try {
        const channel = guild.channels.cache.find(
            channel =>
                channel.name === '📋・mod-logs' &&
                channel.type === ChannelType.GuildText
        );

        if (channel) {
            await channel.send(message);
        }
    } catch (error) {
        console.error('❌ Mod log error:', error);
    }
}


// ============================================================
// /SETUP
// ============================================================

async function setupServer(interaction) {

    const guild = interaction.guild;

    // ========================================================
    // ROLES
    // ========================================================

    const roles = [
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
            name: '🎮 Gamer',
            color: 0x1ABC9C
        },
        {
            name: '🔔 Stream Notifications',
            color: 0xF39C12
        },
        {
            name: '👤 Member',
            color: 0x95A5A6
        }
    ];

    for (const roleData of roles) {

        const exists = guild.roles.cache.find(
            role => role.name === roleData.name
        );

        if (!exists) {
            await guild.roles.create({
                name: roleData.name,
                color: roleData.color,
                reason: 'Narrow_fp server setup'
            });
        }
    }


    // ========================================================
    // CATEGORIES
    // ========================================================

    const categories = [
        '📌 INFORMATION',
        '💬 COMMUNITY',
        '🎥 STREAMER',
        '🎫 SUPPORT',
        '🔊 VOICE',
        '🛡️ STAFF',
        '📋 LOGS'
    ];

    const categoryMap = {};

    for (const categoryName of categories) {

        let category = guild.channels.cache.find(
            channel =>
                channel.name === categoryName &&
                channel.type === ChannelType.GuildCategory
        );

        if (!category) {
            category = await guild.channels.create({
                name: categoryName,
                type: ChannelType.GuildCategory,
                reason: 'Narrow_fp server setup'
            });
        }

        categoryMap[categoryName] = category;
    }


    // ========================================================
    // CHANNELS
    // ========================================================

    const channels = {

        '📌 INFORMATION': [
            '👋・welcome',
            '📜・rules',
            '📢・announcements',
            '📅・stream-schedule'
        ],

        '💬 COMMUNITY': [
            '💬・general',
            '🎮・gaming',
            '😂・memes',
            '📸・clips'
        ],

        '🎥 STREAMER': [
            '🔴・live-now',
            '🎬・stream-chat',
            '📹・stream-clips',
            '💡・content-ideas'
        ],

        '🎫 SUPPORT': [
            '🎟️・tickets',
            '❓・help'
        ],

        '🔊 VOICE': [
            '🎮・Gaming',
            '💬・Community',
            '🔴・Live Lounge'
        ],

        '🛡️ STAFF': [
            '🛡️・staff-chat',
            '🔨・mod-room'
        ],

        '📋 LOGS': [
            '📋・mod-logs',
            '📋・server-logs'
        ]
    };


    for (const [categoryName, channelNames] of Object.entries(channels)) {

        const parent = categoryMap[categoryName];

        for (const channelName of channelNames) {

            const exists = guild.channels.cache.find(
                channel =>
                    channel.name === channelName &&
                    channel.parentId === parent.id
            );

            if (exists) continue;

            const isVoice = categoryName === '🔊 VOICE';

            await guild.channels.create({
                name: channelName,
                type: isVoice
                    ? ChannelType.GuildVoice
                    : ChannelType.GuildText,
                parent: parent.id,
                reason: 'Narrow_fp server setup'
            });
        }
    }


    // ========================================================
    // WELCOME MESSAGE
    // ========================================================

    const welcomeChannel = guild.channels.cache.find(
        channel =>
            channel.name === '👋・welcome' &&
            channel.type === ChannelType.GuildText
    );

    if (welcomeChannel) {

        const existing = await welcomeChannel.messages.fetch({
            limit: 20
        });

        const alreadyPosted = existing.some(
            message =>
                message.author.id === client.user.id &&
                message.content.includes(
                    'Welcome to the Narrow_fp community'
                )
        );

        if (!alreadyPosted) {
            await welcomeChannel.send(
                '👋 **Welcome to the Narrow_fp community!**\n\n' +
                '🎥 Stream updates\n' +
                '🎮 Gaming\n' +
                '💬 Community\n' +
                '📸 Clips\n\n' +
                '🔥 Enjoy your stay!'
            );
        }
    }


    // ========================================================
    // RULES MESSAGE
    // ========================================================

    const rulesChannel = guild.channels.cache.find(
        channel =>
            channel.name === '📜・rules' &&
            channel.type === ChannelType.GuildText
    );

    if (rulesChannel) {

        const existing = await rulesChannel.messages.fetch({
            limit: 20
        });

        const alreadyPosted = existing.some(
            message =>
                message.author.id === client.user.id &&
                message.content.includes('SERVER RULES')
        );

        if (!alreadyPosted) {
            await rulesChannel.send(
                '📜 **SERVER RULES**\n\n' +
                '1️⃣ Respect everyone.\n' +
                '2️⃣ No spam.\n' +
                '3️⃣ No harassment.\n' +
                '4️⃣ No NSFW content.\n' +
                '5️⃣ No unauthorized advertising.\n' +
                '6️⃣ Follow Discord Terms of Service.\n\n' +
                '🔥 Have fun and enjoy the community!'
            );
        }
    }


    // ========================================================
    // REACTION ROLE CHANNEL
    // ========================================================

    await setupReactionRolesForGuild(guild);


    await sendModLog(
        guild,
        '⚙️ **SERVER SETUP COMPLETED**\n\n' +
        'Roles, categories, channels, rules, welcome message and reaction roles are ready.'
    );
}


// ============================================================
// REACTION ROLES
// ============================================================

const reactionRoles = {
    '🎮': '🎮 Gamer',
    '🎥': '🎥 Streamer',
    '🔔': '🔔 Stream Notifications',
    '💎': '💎 Subscriber'
};


async function setupReactionRolesForGuild(guild) {

    try {

        let channel = guild.channels.cache.find(
            ch =>
                ch.name === '🎭・reaction-roles' &&
                ch.type === ChannelType.GuildText
        );

        if (!channel) {

            const communityCategory = guild.channels.cache.find(
                ch =>
                    ch.name === '💬 COMMUNITY' &&
                    ch.type === ChannelType.GuildCategory
            );

            channel = await guild.channels.create({
                name: '🎭・reaction-roles',
                type: ChannelType.GuildText,
                parent: communityCategory
                    ? communityCategory.id
                    : undefined,
                reason: 'Narrow_fp reaction roles'
            });
        }


        const messages = await channel.messages.fetch({
            limit: 50
        });

        let panel = messages.find(
            message =>
                message.author.id === client.user.id &&
                message.content.includes('Choose your roles')
        );


        if (!panel) {

            panel = await channel.send(
                '🎭 **Choose your roles!**\n\n' +
                'React to this message to receive a role.\n\n' +
                '🎮 — **Gamer**\n' +
                '🎥 — **Streamer**\n' +
                '🔔 — **Stream Notifications**\n' +
                '💎 — **Subscriber**\n\n' +
                'Remove your reaction to remove the role.'
            );

            for (const emoji of Object.keys(reactionRoles)) {
                await panel.react(emoji);
            }

            console.log('🎭 Reaction-role panel created!');
        }

    } catch (error) {
        console.error('❌ Reaction-role setup error:', error);
    }
}


// ============================================================
// INTERACTIONS
// ============================================================

client.on('interactionCreate', async interaction => {

    if (!interaction.isChatInputCommand()) return;


    // ========================================================
    // /SETUP
    // ========================================================

    if (interaction.commandName === 'setup') {

        if (
            !interaction.memberPermissions.has(
                PermissionFlagsBits.Administrator
            )
        ) {
            return interaction.reply({
                content: '❌ You need Administrator permission.',
                flags: MessageFlags.Ephemeral
            });
        }

        await interaction.reply({
            content: '🚀 Building the Narrow_fp streamer server...',
            flags: MessageFlags.Ephemeral
        });

        try {

            await setupServer(interaction);

            await interaction.editReply({
                content:
                    '✅ **Narrow_fp server setup complete!**\n\n' +
                    '🎭 Roles created\n' +
                    '📁 Categories created\n' +
                    '💬 Channels created\n' +
                    '📜 Rules added\n' +
                    '👋 Welcome message added\n' +
                    '🎭 Reaction roles added\n\n' +
                    '🔥 All systems are ready!'
            });

        } catch (error) {

            console.error('❌ SETUP ERROR:', error);

            await interaction.editReply({
                content:
                    '❌ Setup failed.\n\n' +
                    'Check the Termux console for the exact error.'
            });
        }

        return;
    }


    // ========================================================
    // /WARN
    // ========================================================

    if (interaction.commandName === 'warn') {

        try {

            const user = interaction.options.getUser('user');
            const reason =
                interaction.options.getString('reason') ||
                'No reason given';

            const member =
                await interaction.guild.members.fetch(user.id);

            if (!member) {
                return interaction.reply({
                    content: '❌ Member not found.',
                    flags: MessageFlags.Ephemeral
                });
            }

            try {
                await user.send(
                    `⚠️ You have received a warning in **${interaction.guild.name}**.\n\n` +
                    `Reason: ${reason}`
                );
            } catch {
                console.log('⚠️ Could not DM warned user.');
            }

            await interaction.reply(
                `⚠️ **${user.tag} has been warned.**\n\n` +
                `Reason: ${reason}`
            );

            await sendModLog(
                interaction.guild,
                '⚠️ **WARN**\n' +
                `User: ${user.tag} (${user.id})\n` +
                `Moderator: ${interaction.user.tag}\n` +
                `Reason: ${reason}`
            );

        } catch (error) {

            console.error('❌ WARN ERROR:', error);

            if (!interaction.replied) {
                await interaction.reply({
                    content: '❌ Could not warn that member.',
                    flags: MessageFlags.Ephemeral
                });
            }
        }

        return;
    }


    // ========================================================
    // /TIMEOUT
    // ========================================================

    if (interaction.commandName === 'timeout') {

        try {

            const user = interaction.options.getUser('user');

            const minutes =
                interaction.options.getInteger('minutes');

            const reason =
                interaction.options.getString('reason') ||
                'No reason given';

            const member =
                await interaction.guild.members.fetch(user.id);

            if (!member.moderatable) {
                return interaction.reply({
                    content:
                        '❌ I cannot timeout this member. ' +
                        'They may be higher than my role.',
                    flags: MessageFlags.Ephemeral
                });
            }

            await member.timeout(
                minutes * 60 * 1000,
                reason
            );

            await interaction.reply(
                `⏱️ **${user.tag} has been timed out.**\n\n` +
                `Duration: ${minutes} minutes\n` +
                `Reason: ${reason}`
            );

            await sendModLog(
                interaction.guild,
                '⏱️ **TIMEOUT**\n' +
                `User: ${user.tag} (${user.id})\n` +
                `Moderator: ${interaction.user.tag}\n` +
                `Duration: ${minutes} minutes\n` +
                `Reason: ${reason}`
            );

        } catch (error) {

            console.e
