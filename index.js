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
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    Events,
    OverwriteType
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

// ======================================================
// ROLE NAMES
// ======================================================

const ROLE_NAMES = {
    OWNER: '👑 Owner',
    ADMIN: '🛡️ Admin',
    MOD: '🔨 Moderator',
    VIP: '⭐ VIP',
    STREAMER: '🎥 Streamer',
    SUBSCRIBER: '💎 Subscriber',
    GAMER: '🎮 Gamer',
    NOTIFICATIONS: '🔔 Stream Notifications',
    MEMBER: '👤 Member'
};

// ======================================================
// CHANNEL NAMES
// ======================================================

const CHANNELS = {
    WELCOME: '👋・welcome',
    RULES: '📜・rules',
    ANNOUNCEMENTS: '📢・announcements',
    SCHEDULE: '📅・stream-schedule',
    GENERAL: '💬・general',
    GAMING: '🎮・gaming',
    MEMES: '😂・memes',
    CLIPS: '📸・clips',
    LIVE: '🔴・live-now',
    STREAM_CHAT: '🎬・stream-chat',
    STREAM_CLIPS: '📹・stream-clips',
    IDEAS: '💡・content-ideas',
    TICKETS: '🎟️・tickets',
    HELP: '❓・help',
    STAFF_CHAT: '🛡️・staff-chat',
    MOD_ROOM: '🔨・mod-room',
    MOD_LOGS: '📋・mod-logs',
    SERVER_LOGS: '📋・server-logs',
    REACTION: '🎭・reaction-roles'
};

// ======================================================
// REACTION ROLES
// ======================================================

const reactionRoles = {
    '🎮': ROLE_NAMES.GAMER,
    '🎥': ROLE_NAMES.STREAMER,
    '🔔': ROLE_NAMES.NOTIFICATIONS,
    '💎': ROLE_NAMES.SUBSCRIBER
};

// ======================================================
// SLASH COMMANDS
// ======================================================

const commands = [

    // SETUP
    new SlashCommandBuilder()
        .setName('setup')
        .setDescription('Build and configure the entire Narrow_fp server')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    // MODERATION
    new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Warn a member')
        .addUserOption(o =>
            o.setName('user')
                .setDescription('Member to warn')
                .setRequired(true)
        )
        .addStringOption(o =>
            o.setName('reason')
                .setDescription('Reason')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Timeout a member')
        .addUserOption(o =>
            o.setName('user')
                .setDescription('Member to timeout')
                .setRequired(true)
        )
        .addIntegerOption(o =>
            o.setName('minutes')
                .setDescription('Timeout duration')
                .setMinValue(1)
                .setMaxValue(40320)
                .setRequired(true)
        )
        .addStringOption(o =>
            o.setName('reason')
                .setDescription('Reason')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a member')
        .addUserOption(o =>
            o.setName('user')
                .setDescription('Member to kick')
                .setRequired(true)
        )
        .addStringOption(o =>
            o.setName('reason')
                .setDescription('Reason')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

    new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a member')
        .addUserOption(o =>
            o.setName('user')
                .setDescription('Member to ban')
                .setRequired(true)
        )
        .addStringOption(o =>
            o.setName('reason')
                .setDescription('Reason')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Delete recent messages')
        .addIntegerOption(o =>
            o.setName('amount')
                .setDescription('Number of messages')
                .setMinValue(1)
                .setMaxValue(100)
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    new SlashCommandBuilder()
        .setName('lock')
        .setDescription('Lock the current channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    new SlashCommandBuilder()
        .setName('unlock')
        .setDescription('Unlock the current channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    // ANNOUNCEMENTS
    new SlashCommandBuilder()
        .setName('announce')
        .setDescription('Send an announcement')
        .addStringOption(o =>
            o.setName('message')
                .setDescription('Announcement text')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    // STREAMER
    new SlashCommandBuilder()
        .setName('live')
        .setDescription('Announce that the stream is live')
        .addStringOption(o =>
            o.setName('message')
                .setDescription('Optional stream message')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    new SlashCommandBuilder()
        .setName('schedule')
        .setDescription('Post a stream schedule')
        .addStringOption(o =>
            o.setName('message')
                .setDescription('Schedule information')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    // TICKETS
    new SlashCommandBuilder()
        .setName('ticketpanel')
        .setDescription('Create the support ticket panel')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)

].map(command => command.toJSON());

// ======================================================
// REST
// ======================================================

const rest = new REST({ version: '10' }).setToken(TOKEN);

async function registerCommands() {
    console.log('🔄 Registering slash commands...');

    await rest.put(
        Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
        { body: commands }
    );

    console.log(`✅ ${commands.length} slash commands registered!`);
}

// ======================================================
// HELPERS
// ======================================================

function findChannel(guild, name) {
    return guild.channels.cache.find(
        channel => channel.name === name
    );
}

function findRole(guild, name) {
    return guild.roles.cache.find(
        role => role.name === name
    );
}

async function sendLog(guild, message) {
    try {
        const channel = findChannel(guild, CHANNELS.MOD_LOGS);

        if (channel && channel.isTextBased()) {
            await channel.send(message);
        }
    } catch (error) {
        console.error('❌ MOD LOG ERROR:', error);
    }
}

async function sendServerLog(guild, message) {
    try {
        const channel = findChannel(guild, CHANNELS.SERVER_LOGS);

        if (channel && channel.isTextBased()) {
            await channel.send(message);
        }
    } catch (error) {
        console.error('❌ SERVER LOG ERROR:', error);
    }
}

// ======================================================
// ROLE CREATION
// ======================================================

async function createRoles(guild) {

    const roles = [
        { name: ROLE_NAMES.OWNER, color: 0xF1C40F },
        { name: ROLE_NAMES.ADMIN, color: 0xE74C3C },
        { name: ROLE_NAMES.MOD, color: 0x3498DB },
        { name: ROLE_NAMES.VIP, color: 0x9B59B6 },
        { name: ROLE_NAMES.STREAMER, color: 0xE91E63 },
        { name: ROLE_NAMES.SUBSCRIBER, color: 0x2ECC71 },
        { name: ROLE_NAMES.GAMER, color: 0x1ABC9C },
        { name: ROLE_NAMES.NOTIFICATIONS, color: 0xF39C12 },
        { name: ROLE_NAMES.MEMBER, color: 0x95A5A6 }
    ];

    for (const roleData of roles) {

        let role = findRole(guild, roleData.name);

        if (!role) {
            role = await guild.roles.create({
                name: roleData.name,
                color: roleData.color,
                reason: 'Narrow_fp complete server setup'
            });

            console.log(`✅ Created role: ${role.name}`);
        }
    }
}

// ======================================================
// CATEGORY CREATION
// ======================================================

async function createCategory(guild, name) {

    let category = guild.channels.cache.find(
        channel =>
            channel.name === name &&
            channel.type === ChannelType.GuildCategory
    );

    if (!category) {
        category = await guild.channels.create({
            name,
            type: ChannelType.GuildCategory,
            reason: 'Narrow_fp complete server setup'
        });
    }

    return category;
}

// ======================================================
// CHANNEL CREATION
// ======================================================

async function createTextChannel(guild, name, parent) {

    let channel = guild.channels.cache.find(
        ch =>
            ch.name === name &&
            ch.parentId === parent.id
    );

    if (!channel) {
        channel = await guild.channels.create({
            name,
            type: ChannelType.GuildText,
            parent: parent.id,
            reason: 'Narrow_fp complete server setup'
        });
    }

    return channel;
}

async function createVoiceChannel(guild, name, parent) {

    let channel = guild.channels.cache.find(
        ch =>
            ch.name === name &&
            ch.parentId === parent.id
    );

    if (!channel) {
        channel = await guild.channels.create({
            name,
            type: ChannelType.GuildVoice,
            parent: parent.id,
            reason: 'Narrow_fp complete server setup'
        });
    }

    return channel;
}

// ======================================================
// PERMISSIONS
// ======================================================

async function configurePermissions(guild) {

    const staffRole =
        findRole(guild, ROLE_NAMES.MOD) ||
        findRole(guild, ROLE_NAMES.ADMIN);

    const adminRole = findRole(guild, ROLE_NAMES.ADMIN);
    const ownerRole = findRole(guild, ROLE_NAMES.OWNER);

    const staffChannels = [
        CHANNELS.STAFF_CHAT,
        CHANNELS.MOD_ROOM,
        CHANNELS.MOD_LOGS,
        CHANNELS.SERVER_LOGS
    ];

    for (const channelName of staffChannels) {

        const channel = findChannel(guild, channelName);

        if (!channel) continue;

        await channel.permissionOverwrites.edit(
            guild.roles.everyone,
            {
                ViewChannel: false
            }
        );

        if (staffRole) {
            await channel.permissionOverwrites.edit(
                staffRole,
                {
                    ViewChannel: true,
                    SendMessages: true,
                    ReadMessageHistory: true
                }
            );
        }

        if (adminRole) {
            await channel.permissionOverwrites.edit(
                adminRole,
                {
                    ViewChannel: true,
                    SendMessages: true,
                    ReadMessageHistory: true
                }
            );
        }

        if (ownerRole) {
            await channel.permissionOverwrites.edit(
                ownerRole,
                {
                    ViewChannel: true,
                    SendMessages: true,
                    ReadMessageHistory: true
                }
            );
        }
    }

    console.log('🔐 Staff permissions configured.');
}

// ======================================================
// WELCOME SYSTEM
// ======================================================

async function setupWelcome(guild) {

    const channel = findChannel(guild, CHANNELS.WELCOME);

    if (!channel) return;

    const messages = await channel.messages.fetch({ limit: 20 });

    const exists = messages.some(
        msg =>
            msg.author.id === client.user.id &&
            msg.content.includes('Welcome to the Narrow_fp community')
    );

    if (!exists) {

        await channel.send(
            '👋 **Welcome to the Narrow_fp community!**\n\n' +
            '🎮 Gaming\n' +
            '🎥 Streams\n' +
            '💬 Community\n' +
            '📸 Clips\n' +
            '🎭 Choose your roles in the reaction-role channel.\n\n' +
            '🔥 Have fun and enjoy your stay!'
        );
    }
}

// ======================================================
// RULES SYSTEM
// ======================================================

async function setupRules(guild) {

    const channel = findChannel(guild, CHANNELS.RULES);

    if (!channel) return;

    const messages = await channel.messages.fetch({ limit: 20 });

    const exists = messages.some(
        msg =>
            msg.author.id === client.user.id &&
            msg.content.includes('SERVER RULES')
    );

    if (!exists) {

        await channel.send(
            '📜 **SERVER RULES**\n\n' +
            '1️⃣ Respect everyone.\n' +
            '2️⃣ No harassment or bullying.\n' +
            '3️⃣ No spam or flooding.\n' +
            '4️⃣ No NSFW content.\n' +
            '5️⃣ No unauthorized advertising.\n' +
            '6️⃣ No hate speech.\n' +
            '7️⃣ Follow Discord Terms of Service.\n' +
            '8️⃣ Follow moderator instructions.\n\n' +
            '🔥 Have fun and enjoy the community!'
        );
    }
}

// ======================================================
// REACTION ROLE SYSTEM
// ======================================================

async function setupReactionRoles(guild) {

    let channel = findChannel(guild, CHANNELS.REACTION);

    if (!channel) return;

    const messages = await channel.messages.fetch({ limit: 20 });

    let panel = messages.find(
        msg =>
            msg.author.id === client.user.id &&
            msg.content.includes('Choose your roles')
    );

    if (!panel) {

        panel = await channel.send(
            '🎭 **Choose your roles!**\n\n' +
            'React to this message to receive a role.\n\n' +
            '🎮 — Gamer\n' +
            '🎥 — Streamer\n' +
            '🔔 — Stream Notifications\n' +
            '💎 — Subscriber\n\n' +
            'Remove your reaction to remove the role.'
        );

        for (const emoji of Object.keys(reactionRoles)) {
            await panel.react(emoji);
        }
    }
}

// ======================================================
// TICKET PANEL
// ======================================================

async function createTicketPanel(guild) {

    const channel = findChannel(guild, CHANNELS.TICKETS);

    if (!channel) return;

    const messages = await channel.messages.fetch({ limit: 20 });

    const exists = messages.some(
        msg =>
            msg.author.id === client.user.id &&
            msg.content.includes('Need help?')
    );

    if (exists) return;

    const button = new ButtonBuilder()
        .setCustomId('create_ticket')
        .setLabel('Create Ticket')
        .setEmoji('🎫')
        .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder()
        .addComponents(button);

    await channel.send({
        content:
            '🎫 **Need help?**\n\n' +
            'Click the button below to create a private support ticket.\n' +
            'Only you and the staff team will be able to see it.',
        components: [row]
    });
}

// ======================================================
// SETUP EVERYTHING
// ======================================================

async function fullSetup(guild) {

    console.log('🚀 Starting complete Narrow_fp setup...');

    await createRoles(guild);

    const categories = {};

    categories.info = await createCategory(guild, '📌 INFORMATION');
    categories.community = await createCategory(guild, '💬 COMMUNITY');
    categories.streamer = await createCategory(guild, '🎥 STREAMER');
    categories.support = await createCategory(guild, '🎫 SUPPORT');
    categories.voice = await createCategory(guild, '🔊 VOICE');
    categories.staff = await createCategory(guild, '🛡️ STAFF');
    categories.logs = await createCategory(guild, '📋 LOGS');

    // INFORMATION
    for (const name of [
        CHANNELS.WELCOME,
        CHANNELS.RULES,
        CHANNELS.ANNOUNCEMENTS,
        CHANNELS.SCHEDULE,
        CHANNELS.REACTION
    ]) {
        await createTextChannel(guild, name, categories.info);
    }

    // COMMUNITY
    for (const name of [
        CHANNELS.GENERAL,
        CHANNELS.GAMING,
        CHANNELS.MEMES,
        CHANNELS.CLIPS
    ]) {
        await createTextChannel(guild, name, categories.community);
    }

    // STREAMER
    for (const name of [
        CHANNELS.LIVE,
        CHANNELS.STREAM_CHAT,
        CHANNELS.STREAM_CLIPS,
        CHANNELS.IDEAS
    ]) {
        await createTextChannel(guild, name, categories.streamer);
    }

    // SUPPORT
    for (const name of [
        CHANNELS.TICKETS,
        CHANNELS.HELP
    ]) {
        await createTextChannel(guild, name, categories.support);
    }

    // VOICE
    for (const name of [
        '🎮・Gaming',
        '💬・Community',
        '🔴・Live Lounge'
    ]) {
        await createVoiceChannel(guild, name, categories.voice);
    }

    // STAFF
    for (const name of [
        CHANNELS.STAFF_CHAT,
        CHANNELS.MOD_ROOM
    ]) {
        await createTextChannel(guild, name, categories.staff);
    }

    // LOGS
    for (const name of [
        CHANNELS.MOD_LOGS,
        CHANNELS.SERVER_LOGS
    ]) {
        await createTextChannel(guild, name, categories.logs);
    }

    await configurePermissions(guild);
    await setupWelcome(guild);
    await setupRules(guild);
    await setupReactionRoles(guild);
    await createTicketPanel(guild);

    console.log('🎉 COMPLETE SERVER SETUP FINISHED!');
}

// ======================================================
// MEMBER JOIN
// ======================================================

client.on(Events.GuildMemberAdd, async member => {

    try {

        const welcome = findChannel(
            member.guild,
            CHANNELS.WELCOME
        );

        const memberRole = findRole(
            member.guild,
            ROLE_NAMES.MEMBER
        );

        if (memberRole) {
            await member.roles.add(memberRole);
        }

        if (welcome) {

            await welcome.send(
                `👋 Welcome ${member} to **Narrow_fp**!\n\n` +
                `🎮 Enjoy the gaming community!\n` +
                `🎭 Check out <#${findChannel(member.guild, CHANNELS.REACTION)?.id || ''}> for roles.\n` +
                `🔥 Have fun!`
            );
        }

        await sendServerLog(
            member.guild,
            `👋 **MEMBER JOINED**\n` +
`User: ${member.user.tag} (${member.id})`        );

    } catch (error) {
        console.error('❌ MEMBER JOIN ERROR:', error);
    }
});

// ======================================================
// MEMBER LEAVE LOG
// ======================================================

client.on(Events.GuildMemberRemove, async member => {

    try {

        await sendServerLog(
            member.guild,
            `🚪 **MEMBER LEFT**\n` +
            `User: ${member.user.tag} (${member.id})`
        );

    } catch (error) {
        console.error('❌ MEMBER LEAVE ERROR:', error);
    }
});

// ======================================================
// MESSAGE DELETE LOG
// ======================================================

client.on(Events.MessageDelete, async message => {

    try {

        if (!message.guild) return;

        if (message.author?.bot) return;

        await sendServerLog(
            message.guild,
            `🗑️ **MESSAGE DELETED**\n` +
            `User: ${message.author?.tag || 'Unknown'}\n` +
            `Channel: ${message.channel}\n` +
            `Message: ${message.content || '[No content]'}` 
        );

    } catch (error) {
        console.error('❌ MESSAGE DELETE ERROR:', error);
    }
});

// ======================================================
// MESSAGE UPDATE LOG
// ======================================================

client.on(Events.MessageUpdate, async (oldMessage, newMessage) => {

    try {

        if (!newMessage.guild) return;

        if (newMessage.author?.bot) return;

        if (oldMessage.content === newMessage.content) return;

        await sendServerLog(
            newMessage.guild,
            `✏️ **MESSAGE EDITED**\n` +
            `User: ${newMessage.author?.tag || 'Unknown'}\n` +
            `Channel: ${newMessage.channel}\n` +
            `Before: ${oldMessage.content || '[No content]'}\n` +
            `After: ${newMessage.content || '[No content]'}`
        );

    } catch (error) {
        console.error('❌ MESSAGE EDIT ERROR:', error);
    }
});

// ======================================================
// REACTION ROLES
// ======================================================

client.on(Events.MessageReactionAdd, async (reaction, user) => {

    try {

        if (user.bot) return;

        if (reaction.partial) {
            await reaction.fetch();
        }

        const roleName = reactionRoles[reaction.emoji.name];

        if (!roleName) return;

        const guild = reaction.message.guild;

        if (!guild) return;

        const member = await guild.members.fetch(user.id);

        const role = findRole(guild, roleName);

        if (role && !member.roles.cache.has(role.id)) {
            await member.roles.add(role);
        }

    } catch (error) {
        console.error('❌ REACTION ROLE ADD ERROR:', error);
    }
});

client.on(Events.MessageReactionRemove, async (reaction, user) => {

    try {

        if (user.bot) return;

        if (reaction.partial) {
            await reaction.fetch();
        }

        const roleName = reactionRoles[reaction.emoji.name];

        if (!roleName) return;

        const guild = reaction.message.guild;

        if (!guild) return;

        const member = await guild.members.fetch(user.id);

        const role = findRole(guild, roleName);

        if (role && member.roles.cache.has(role.id)) {
            await member.roles.remove(role);
        }

    } catch (error) {
        console.error('❌ REACTION ROLE REMOVE ERROR:', error);
    }
});

// ======================================================
// INTERACTIONS
// ======================================================

client.on(
    Events.InteractionCreate,
    async interaction => {

        try {

            // ==================================================
            // BUTTONS
            // ==================================================

            if (interaction.isButton()) {

                if (interaction.customId === 'create_ticket') {

                    const guild = interaction.guild;

                    if (!guild) return;

                    const existingTicket = guild.channels.cache.find(
                        channel =>
                            channel.name === `ticket-${interaction.user.username}` &&
                            channel.type === ChannelType.GuildText
                    );

                    if (existingTicket) {

                        return interaction.reply({
                            content:
                                `🎫 You already have a ticket: ${existingTicket}`,
                            ephemeral: true
                        });

                    }

                    const supportCategory = findChannel(
                        guild,
                        '🎫 SUPPORT'
                    );

                    const channel = await guild.channels.create({
                        name: `ticket-${interaction.user.username}`,
                        type: ChannelType.GuildText,
                        parent: supportCategory?.id || null,
                        permissionOverwrites: [
                            {
                                id: guild.roles.everyone.id,
                                deny: ['ViewChannel']
                            },
                            {
                                id: interaction.user.id,
                                allow: [
                                    'ViewChannel',
                                    'SendMessages',
                                    'ReadMessageHistory'
                                ]
                            }
                        ]
                    });

                    const staffRole =
                        findRole(guild, ROLE_NAMES.MOD) ||
                        findRole(guild, ROLE_NAMES.ADMIN);

                    if (staffRole) {

                        await channel.permissionOverwrites.edit(
                            staffRole,
                            {
                                ViewChannel: true,
                                SendMessages: true,
                                ReadMessageHistory: true
                            }
                        );
                    }

                    await channel.send(
                        `🎫 **Support Ticket**\n\n` +
                        `Welcome ${interaction.user}!\n` +
                        `Please explain what you need help with.\n\n` +
                        `🛡️ A staff member will assist you shortly.`
                    );

                    await interaction.reply({
                        content:
                            `✅ Ticket created: ${channel}`,
                        ephemeral: true
                    });

                    await sendServerLog(
                        guild,
                        `🎫 **TICKET CREATED**\n` +
                        `User: ${interaction.user.tag}\n` +
                        `Channel: ${channel}`
                    );

                    return;
                }
            }

            // ==================================================
            // SLASH COMMANDS
            // ==================================================

            if (!interaction.isChatInputCommand()) return;

            // ==================================================
            // SETUP
            // ==================================================

            if (interaction.commandName === 'setup') {

                await interaction.deferReply({
                    ephemeral: true
                });

                await fullSetup(interaction.guild);

                await interaction.editReply(
                    '🎉 **Complete server setup finished!**'
                );

                return;
            }

            // ==================================================
            // WARN
            // ==================================================

            if (interaction.commandName === 'warn') {

                const user = interaction.options.getUser('user');
                const reason =
                    interaction.options.getString('reason') ||
                    'No reason provided';

                const member =
                    await interaction.guild.members.fetch(user.id);

                await sendLog(
                    interaction.guild,
                    `⚠️ **MEMBER WARNED**\n` +
                    `Moderator: ${interaction.user.tag}\n` +
                    `Member: ${member.user.tag}\n` +
                    `Reason: ${reason}`
                );

                await interaction.reply({
                    content:
                        `⚠️ ${member} has been warned.\n` +
                        `**Reason:** ${reason}`,
                    ephemeral: true
                });

                return;
            }

            // ==================================================
            // TIMEOUT
            // ==================================================

            if (interaction.commandName === 'timeout') {

                const user =
                    interaction.options.getUser('user');

                const minutes =
                    interaction.options.getInteger('minutes');

                const reason =
                    interaction.options.getString('reason') ||
                    'No reason provided';

                const member =
                    await interaction.guild.members.fetch(user.id);

                await member.timeout(
                    minutes * 60 * 1000,
                    reason
                );

                await sendLog(
                    interaction.guild,
                    `⏱️ **MEMBER TIMEOUT**\n` +
                    `Moderator: ${interaction.user.tag}\n` +
                    `Member: ${member.user.tag}\n` +
                    `Duration: ${minutes} minutes\n` +
                    `Reason: ${reason}`
                );

                await interaction.reply({
                    content:
                        `⏱️ ${member} has been timed out for **${minutes} minutes**.\n` +
                        `**Reason:** ${reason}`,
                    ephemeral: true
                });

                return;
            }

            // ==================================================
            // KICK
            // ==================================================

            if (interaction.commandName === 'kick') {

                const user =
                    interaction.options.getUser('user');

                const reason =
                    interaction.options.getString('reason') ||
                    'No reason provided';

                const member =
                    await interaction.guild.members.fetch(user.id);

                await member.kick(reason);

                await sendLog(
                    interaction.guild,
                    `👢 **MEMBER KICKED**\n` +
                    `Moderator: ${interaction.user.tag}\n` +
                    `Member: ${user.tag}\n` +
                    `Reason: ${reason}`
                );

                await interaction.reply({
                    content:
                        `👢 **${user.tag}** has been kicked.`,
                    ephemeral: true
                });

                return;
            }

            // ==================================================
            // BAN
            // ==================================================

            if (interaction.commandName === 'ban') {

                const user =
                    interaction.options.getUser('user');

                const reason =
                    interaction.options.getString('reason') ||
                    'No reason provided';

                await interaction.guild.members.ban(
                    user.id,
                    { reason }
                );

                await sendLog(
                    interaction.guild,
                    `🔨 **MEMBER BANNED**\n` +
                    `Moderator: ${interaction.user.tag}\n` +
                    `Member: ${user.tag}\n` +
                    `Reason: ${reason}`
                );

                await interaction.reply({
                    content:
                        `🔨 **${user.tag}** has been banned.`,
                    ephemeral: true
                });

                return;
            }

            // ==================================================
            // PURGE
            // ==================================================

            if (interaction.commandName === 'purge') {

                const amount =
                    interaction.options.getInteger('amount');

                const deleted =
                    await interaction.channel.bulkDelete(
                        amount,
                        true
                    );

                await interaction.reply({
                    content:
                        `🧹 Deleted **${deleted.size} messages**.`,
                    ephemeral: true
                });

                await sendLog(
                    interaction.guild,
                    `🧹 **MESSAGES PURGED**\n` +
                    `Moderator: ${interaction.user.tag}\n` +
                    `Channel: ${interaction.channel}\n` +
                    `Deleted: ${deleted.size}`
                );

                return;
            }

            // ==================================================
            // LOCK
            // ==================================================

            if (interaction.commandName === 'lock') {

                await interaction.channel.permissionOverwrites.edit(
                    interaction.guild.roles.everyone,
                    {
                        SendMessages: false
                    }
                );

                await interaction.reply(
                    '🔒 **Channel locked.**'
                );

                await sendLog(
                    interaction.guild,
                    `🔒 **CHANNEL LOCKED**\n` +
                    `Moderator: ${interaction.user.tag}\n` +
                    `Channel: ${interaction.channel}`
                );

                return;
            }

            // ==================================================
            // UNLOCK
            // ==================================================

            if (interaction.commandName === 'unlock') {

                await interaction.channel.permissionOverwrites.edit(
                    interaction.guild.roles.everyone,
                    {
                        SendMessages: null
                    }
                );

                await interaction.reply(
                    '🔓 **Channel unlocked.**'
                );

                await sendLog(
                    interaction.guild,
                    `🔓 **CHANNEL UNLOCKED**\n` +
                    `Moderator: ${interaction.user.tag}\n` +
                    `Channel: ${interaction.channel}`
                );

                return;
            }

            // ==================================================
            // ANNOUNCE
            // ==================================================

            if (interaction.commandName === 'announce') {

                const message =
                    interaction.options.getString('message');

                await interaction.channel.send(
                    `📢 **ANNOUNCEMENT**\n\n${message}`
                );

                await interaction.reply({
                    content: '✅ Announcement sent.',
                    ephemeral: true
                });

                return;
            }

            // ==================================================
            // LIVE
            // ==================================================

            if (interaction.commandName === 'live') {

                const message =
                    interaction.options.getString('message');

                const liveChannel =
                    findChannel(
                        interaction.guild,
                        CHANNELS.LIVE
                    );

                const content =
                    `🔴 **NARROW_FP IS LIVE!**\n\n` +
                    `${message || 'The stream is now live!'}\n\n` +
                    `🔥 Come watch and hang out!`;

                if (liveChannel) {
                    await liveChannel.send(content);
                } else {
                    await interaction.channel.send(content);
                }

                await interaction.reply({
                    content: '🔴 Live announcement sent!',
                    ephemeral: true
                });

                return;
            }

            // ==================================================
            // SCHEDULE
            // ==================================================

            if (interaction.commandName === 'schedule') {

                const message =
                    interaction.options.getString('message');

                const scheduleChannel =
                    findChannel(
                        interaction.guild,
                        CHANNELS.SCHEDULE
                    );

                const content =
                    `📅 **STREAM SCHEDULE**\n\n${message}`;

                if (scheduleChannel) {
                    await scheduleChannel.send(content);
                } else {
                    await interaction.channel.send(content);
                }

                await interaction.reply({
                    content: '📅 Schedule posted!',
                    ephemeral: true
                });

                return;
            }

            // ==================================================
            // TICKET PANEL
            // ==================================================

            if (interaction.commandName === 'ticketpanel') {

                await createTicketPanel(
                    interaction.guild
                );

                await interaction.reply({
                    content:
                        '🎫 Ticket panel created!',
                    ephemeral: true
                });

                return;
            }

        } catch (error) {

            console.error(
                '❌ INTERACTION ERROR:',
                error
            );

            if (interaction.replied || interaction.deferred) {

                await interaction.followUp({
                    content:
                        '❌ Something went wrong while processing that command.',
                    ephemeral: true
                }).catch(() => {});

            } else {

                await interaction.reply({
                    content:
                        '❌ Something went wrong while processing that command.',
                    ephemeral: true
                }).catch(() => {});
            }
        }
    }
);

// ======================================================
// READY
// ======================================================

client.once(Events.ClientReady, async readyClient => {

    console.log(
        `✅ Logged in as ${readyClient.user.tag}`
    );

    console.log(
        `🌐 Connected to ${readyClient.guilds.cache.size} server(s)`
    );

    try {

        await registerCommands();

        const guild =
            readyClient.guilds.cache.get(GUILD_ID);

        if (guild) {

            console.log(
                `🚀 Running automatic setup for ${guild.name}...`
            );

            await fullSetup(guild);
        }

    } catch (error) {

        console.error(
            '❌ READY/SETUP ERROR:',
            error
        );
    }
});

// ======================================================
// L// ======================================================
// LOGIN
// ======================================================

client.login(TOKEN);
