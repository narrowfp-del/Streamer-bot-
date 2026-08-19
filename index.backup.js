require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    Partials,
    REST,
    Routes,
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;

const CLIENT_ID = '1539308969103855726';
const GUILD_ID = '1539307488459882536';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessageReactions
    ],
    partials: [
        Partials.Message,
        Partials.Channel,
        Partials.Reaction
    ]
});

// ======================================================
// SLASH COMMANDS — ALL 8
// ======================================================

const commands = [

    // 1. SETUP
    new SlashCommandBuilder()
        .setName('setup')
        .setDescription('Build the Narrow_fp streamer server')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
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
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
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
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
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
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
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
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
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
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .toJSON(),

    // 7. LOCK
    new SlashCommandBuilder()
        .setName('lock')
        .setDescription('Lock the current channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
        .toJSON(),

    // 8. UNLOCK
    new SlashCommandBuilder()
        .setName('unlock')
        .setDescription('Unlock the current channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
        .toJSON()

];

const rest = new REST({ version: '10' }).setToken(TOKEN);

// ======================================================
// REGISTER COMMANDS
// ======================================================

async function registerCommands() {
    try {
        console.log('🔄 Registering all 8 slash commands...');

        await rest.put(
            Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
            { body: commands }
        );

        console.log('✅ All 8 slash commands registered!');
    } catch (error) {
        console.error('❌ Command registration failed:', error);
    }
}

// ======================================================
// MOD LOG
// ======================================================

async function sendModLog(guild, message) {
    try {
        const logChannel = guild.channels.cache.find(
            channel =>
                channel.name === '📋・mod-logs' &&
                channel.type === ChannelType.GuildText
        );

        if (logChannel) {
            await logChannel.send(message);
        }
    } catch (error) {
        console.error('❌ MOD LOG ERROR:', error);
    }
}

// ======================================================
// REACTION ROLES
// ======================================================

const reactionRoles = {
    '🎮': '🎮 Gamer',
    '🎥': '🎥 Streamer',
    '🔔': '🔔 Stream Notifications',
    '💎': '💎 Subscriber'
};

async function setupReactionRoles() {
    try {
        const guild = await client.guilds.fetch(GUILD_ID);

        let channel = guild.channels.cache.find(
            ch =>
                ch.name === '🎭・reaction-roles' &&
                ch.type === ChannelType.GuildText
        );

        if (!channel) {
            channel = await guild.channels.create({
                name: '🎭・reaction-roles',
                type: ChannelType.GuildText,
                reason: 'Narrow_fp reaction roles'
            });

            console.log('🎭 Reaction-role channel created!');
        }

        const messages = await channel.messages.fetch({ limit: 20 });

        let panel = messages.find(
            msg =>
                msg.author.id === client.user.id &&
                msg.content.includes('Choose your roles')
        );

        if (!panel) {
            panel = await channel.send(
                '🎭 **Choose your roles!**\n\n' +
                'React to this message to get a role.\n\n' +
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

// ======================================================
// READY
// ======================================================

client.once('clientReady', async () => {
    console.log(`🔥 ${client.user.tag} is ONLINE!`);

    await registerCommands();
    await setupReactionRoles();
});

// ======================================================
// INTERACTIONS
// ======================================================

client.on('interactionCreate', async interaction => {

    if (!interaction.isChatInputCommand()) return;

    // ==================================================
    // SETUP
    // ==================================================

    if (interaction.commandName === 'setup') {

        if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({
                content: '❌ You need Administrator permission.',
                ephemeral: true
            });
        }

        await interaction.reply({
            content: '🚀 Building the Narrow_fp streamer server...',
            ephemeral: true
        });

        try {

            const guild = interaction.guild;

            // ============================
            // ROLES
            // ============================

            const roles = [
                { name: '👑 Owner', color: 0xF1C40F },
                { name: '🛡️ Admin', color: 0xE74C3C },
                { name: '🔨 Moderator', color: 0x3498DB },
                { name: '⭐ VIP', color: 0x9B59B6 },
                { name: '🎥 Streamer', color: 0xE91E63 },
                { name: '💎 Subscriber', color: 0x2ECC71 },
                { name: '🎮 Gamer', color: 0x1ABC9C },
                { name: '🔔 Stream Notifications', color: 0xF39C12 },
                { name: '👤 Member', color: 0x95A5A6 }
            ];

            for (const roleData of roles) {

                const exists = guild.roles.cache.find(
                    role => role.name === roleData.name
                );

                if (!exists) {
                    await guild.roles.create({
                        name: roleData.name,
                        color: roleData.color,
                        reason: 'Narrow_fp Bot server setup'
                    });
                }
            }

            // ============================
            // CATEGORIES
            // ============================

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
                        reason: 'Narrow_fp Bot server setup'
                    });
                }

                categoryMap[categoryName] = category;
            }

            // ============================
            // CHANNELS
            // ============================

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
                        reason: 'Narrow_fp Bot server setup'
                    });
                }
            }

            // ============================
            // WELCOME
            // ============================

            const welcomeChannel = guild.channels.cache.find(
                channel => channel.name === '👋・welcome'
            );

            if (welcomeChannel) {

                const recent = await welcomeChannel.messages.fetch({ limit: 20 });

                const alreadySent = recent.some(
                    msg =>
                        msg.author.id === client.user.id &&
                        msg.content.includes('Welcome to the Narrow_fp community')
                );

                if (!alreadySent) {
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

            // ============================
            // RULES
            // ============================

            const rulesChannel = guild.channels.cache.find(
                channel => channel.name === '📜・rules'
            );

            if (rulesChannel) {

                const recent = await rulesChannel.messages.fetch({ limit: 20 });

                const alreadySent = recent.some(
                    msg =>
                        msg.author.id === client.user.id &&
                        msg.content.includes('SERVER RULES')
                );

                if (!alreadySent) {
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

            await interaction.editReply({
                content:
                    '✅ **Narrow_fp server setup complete!**\n\n' +
                    '🎭 Roles created\n' +
                    '📁 Categories created\n' +
                    '💬 Channels created\n' +
                    '📜 Rules added\n' +
                    '👋 Welcome message added\n' +
                    '🎭 Reaction roles ready\n\n' +
                    '🔥 All systems are ready!'
            });

        } catch (error) {

            console.error('❌ SETUP ERROR:', error);

            await interaction.editReply({
                content:
                    '❌ Setup failed.\n\n' +
                    'Check the Termux console for the error.'
            });
        }

        return;
    }

    // ==================================================
    // WARN
    // ==================================================

    if (interaction.commandName === 'warn') {

        try {

            const user = interaction.options.getUser('user');
            const reason =
                interaction.options.getString('reason') ||
                'No reason given';

            const member = await interaction.guild.members.fetch(user.id);

            await interaction.reply({
                content:
                    `⚠️ **${user.tag} has been warned.**\n\n` +
                    `Reason: ${reason}`
            });

            await sendModLog(
                interaction.guild,
                `⚠️ **WARN**\n` +
                `User: ${user.tag} (${user.id})\n` +
                `Moderator: ${interaction.user.tag}\n` +
                `Reason: ${reason}`
            );

            console.log(`⚠️ Warned ${member.user.tag}`);

        } catch (error) {

            console.error('❌ WARN ERROR:', error);

            if (!interaction.replied) {
                await interaction.reply({
                    content: '❌ Could not warn that member.',
                    ephemeral: true
                });
            }
        }

        return;
    }

    // ==================================================
    // TIMEOUT
    // ==================================================

    if (interaction.commandName === 'timeout') {

        try {

            const user = interaction.options.getUser('user');
            const minutes = interaction.options.getInteger('minutes');

            const reason =
                interaction.options.getString('reason') ||
                'No reason given';

            const member = await interaction.guild.members.fetch(user.id);

            if (!member.moderatable) {
                return interaction.reply({
                    content:
                        '❌ I cannot timeout this member. ' +
                        'Check my role position and permissions.',
                    ephemeral: true
                });
            }

            await member.timeout(
                minutes * 60 * 1000,
                reason
            );

            await interaction.reply({
                content:
                    `⏱️ **${user.tag} has been timed out.**\n\n` +
                    `Duration: ${minutes} minutes\n` +
                    `Reason: ${reason}`
            });

            await sendModLog(
                interaction.guild,
                `⏱️ **TIMEOUT**\n` +
                `User: ${user.tag} (${user.id})\n` +
                `Moderator: ${interaction.user.tag}\n` +
                `Duration: ${minutes} minutes\n` +
                `Reason: ${reason}`
            );

        } catch (error) {

            console.error('❌ TIMEOUT ERROR:', error);

            if (!interaction.replied) {
                await interaction.reply({
                    content: '❌ Could not timeout that member.',
                    ephemeral: true
                });
            }
        }

        return;
    }
});

client.login(TOKEN);
