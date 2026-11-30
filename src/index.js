const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  AttachmentBuilder,
} = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const { joinAndListen, leaveVoice, voiceSessions } = require('./voice');
const { getAIResponse, clearMemory } = require('./ai');
const { generateTTS } = require('./tts');
const { initMotionEngine, updateBotPresence } = require('./motion');
const { PERSONA_PRESETS } = require('./persona');

// Define Slash Commands
const commands = [
  new SlashCommandBuilder()
    .setName('join')
    .setDescription('Panggil AI bergabung ke Voice Channel kamu')
    .addUserOption(opt =>
      opt.setName('target')
         .setDescription('Kunci fokus hanya ke 1 orang tertentu (opsional)')
         .setRequired(false)
    )
    .addStringOption(opt =>
      opt.setName('mode')
         .setDescription('Pilih mode bahasa')
         .setRequired(false)
         .addChoices(
           { name: '🌐 Auto (Deteksi Otomatis)', value: 'auto' },
           { name: '🇮🇩 Indonesia (Santai / Gaul)', value: 'id' },
           { name: '🇺🇸 English (Fluent & Casual)', value: 'en' },
           { name: '🇯🇵 Jepang (Anime & Cute)', value: 'jp' }
         )
    )
    .addStringOption(opt =>
      opt.setName('persona')
         .setDescription('Pilih persona karakter')
         .setRequired(false)
         .addChoices(
           { name: 'Default (Ramah & Natural)', value: 'default' },
           { name: 'Anime Girl (Ceria & Imut)', value: 'anime_girl' },
           { name: 'Tsundere (Gengsi & Lucu)', value: 'tsundere' },
           { name: 'Kuudere (Cool & Tenang)', value: 'kuudere' },
           { name: 'Maid (Sopan & Perhatian)', value: 'maid' },
           { name: 'Assistant (Pintar & Tanggap)', value: 'assistant' },
           { name: 'Yuri (Gadis Hokkaido)', value: 'yuri' }
         )
    ),

  new SlashCommandBuilder()
    .setName('leave')
    .setDescription('Keluarkan AI dari Voice Channel'),

  new SlashCommandBuilder()
    .setName('chat')
    .setDescription('Ngobrol dengan AI via teks atau kirim gambar untuk dianalisis (Vision)')
    .addStringOption(opt =>
      opt.setName('pesan')
         .setDescription('Pesan atau pertanyaan kamu')
         .setRequired(true)
    )
    .addAttachmentOption(opt =>
      opt.setName('gambar')
         .setDescription('Upload gambar untuk dianalisis oleh AI (Vision)')
         .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName('mode')
    .setDescription('Ubah mode bahasa AI (Auto / Indo / English / Jepang)')
    .addStringOption(opt =>
      opt.setName('bahasa')
         .setDescription('Pilih mode bahasa')
         .setRequired(true)
         .addChoices(
           { name: '🌐 Auto (Deteksi Otomatis)', value: 'auto' },
           { name: '🇮🇩 Indonesia', value: 'id' },
           { name: '🇺🇸 English', value: 'en' },
           { name: '🇯🇵 Jepang', value: 'jp' }
         )
    ),

  new SlashCommandBuilder()
    .setName('persona')
    .setDescription('Ganti persona kepribadian AI')
    .addStringOption(opt =>
      opt.setName('tipe')
         .setDescription('Pilih persona')
         .setRequired(true)
         .addChoices(
           { name: 'Default', value: 'default' },
           { name: 'Anime Girl', value: 'anime_girl' },
           { name: 'Tsundere', value: 'tsundere' },
           { name: 'Kuudere', value: 'kuudere' },
           { name: 'Maid', value: 'maid' },
           { name: 'Assistant', value: 'assistant' },
           { name: 'Yuri', value: 'yuri' }
         )
    ),

  new SlashCommandBuilder()
    .setName('tts')
    .setDescription('Ubah teks menjadi suara audio (TTS Multi-Bahasa)')
    .addStringOption(opt =>
      opt.setName('teks')
         .setDescription('Teks yang ingin disuarakan')
         .setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('bahasa')
         .setDescription('Pilih bahasa suara (opsional)')
         .setRequired(false)
         .addChoices(
           { name: 'Auto', value: 'auto' },
           { name: 'Indonesia', value: 'id' },
           { name: 'English', value: 'en' },
           { name: 'Jepang', value: 'jp' }
         )
    ),

  new SlashCommandBuilder()
    .setName('target')
    .setDescription('Atur target orang yang didengarkan AI di Voice Channel')
    .addUserOption(opt =>
      opt.setName('user')
         .setDescription('User yang ingin ditargetkan (kosongkan jika ingin dengarkan siapa saja)')
         .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName('status')
    .setDescription('Lihat status sistem bot (AI Provider, Voice, Latency)'),

  new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Reset ingatan/konteks percakapan di server ini'),

  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Cek latensi bot'),
].map(c => c.toJSON());

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once('clientReady', async () => {
  const botName = client.user.displayName || client.user.username;
  console.log(`=========================================`);
  console.log(`🌸 Logged in as: ${client.user.tag} (${botName})`);
  console.log(`🚀 Primary AI Provider: ${config.AI_PROVIDER}`);
  console.log(`🎙️ TTS Engine: ${config.TTS_PROVIDER}`);
  console.log(`=========================================`);

  // Initialize Motion / VTube Studio
  initMotionEngine();

  // Dynamic Presence Update
  updateBotPresence(client, 'Siap ngobrol! 🌸 Ketik /chat atau /join');

  // Register Slash Commands
  try {
    const rest = new REST({ version: '10' }).setToken(config.DISCORD_TOKEN);
    console.log('[Discord] Registering slash commands...');
    await rest.put(Routes.applicationCommands(client.user.id), {
      body: commands,
    });
    console.log('[Discord] All Slash commands registered successfully!');
  } catch (err) {
    console.warn('[Discord] Slash registration warning:', err.message);
  }
});

// Handle Slash Commands
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName, member, guild, channel, options } = interaction;
  const botName = client.user.displayName || client.user.username;
  const session = voiceSessions.get(guild.id);

  if (commandName === 'ping') {
    return interaction.reply(`🏓 Pong! Latency: ${client.ws.ping}ms`);
  }

  if (commandName === 'status') {
    const activeSession = voiceSessions.get(guild?.id);
    const statusMsg = 
      `📊 **Status Sistem ${botName}**:\n` +
      `- **Active AI Provider**: \`${config.AI_PROVIDER.toUpperCase()}\`\n` +
      `- **Models**: Groq (\`${config.GROQ_MODEL}\`), Gemini (\`${config.GEMINI_MODEL}\`), OpenAI (\`${config.OPENAI_MODEL}\`)\n` +
      `- **TTS Engine**: \`${config.TTS_PROVIDER}\` (Edge-TTS / ElevenLabs)\n` +
      `- **Motion Engine**: VTS: ${config.VTS_ENABLED ? '✅ Aktif' : '⚪ Nonaktif'}\n` +
      `- **Discord Latency**: ${client.ws.ping}ms\n` +
      `- **Voice Status**: ${activeSession ? `✅ Aktif di VC (Mode: ${activeSession.languageMode}, Persona: ${activeSession.persona})` : '⚪ Tidak ada di VC'}`;
    return interaction.reply({ content: statusMsg, ephemeral: true });
  }

  if (commandName === 'clear') {
    clearMemory(guild.id);
    return interaction.reply('🧹 Ingatan percakapan telah dibersihkan!');
  }

  if (commandName === 'chat') {
    await interaction.deferReply();
    const prompt = options.getString('pesan');
    const attachment = options.getAttachment('gambar');
    const imageUrl = attachment ? attachment.url : null;
    const username = interaction.member?.displayName || interaction.user.username;

    try {
      const response = await getAIResponse(interaction.channelId, prompt, {
        username,
        botName,
        image: imageUrl,
        isVoice: false,
      });

      const emotionTag = response.emotion ? ` *[${response.emotion}]*` : '';
      let replyContent = `**${botName}**${emotionTag}:\n${response.cleanDisplay}`;
      if (replyContent.length > 2000) {
        replyContent = replyContent.slice(0, 1990) + '...';
      }
      return interaction.editReply({ content: replyContent });
    } catch (err) {
      return interaction.editReply({ content: `❌ Gagal memproses chat: ${err.message}` });
    }
  }

  if (commandName === 'tts') {
    await interaction.deferReply();
    const text = options.getString('teks');
    const lang = options.getString('bahasa') || 'auto';
    const tempFile = path.join(config.TEMP_DIR, `tts_${Date.now()}.mp3`);

    try {
      await generateTTS(text, tempFile, { language: lang });
      if (fs.existsSync(tempFile)) {
        const audio = new AttachmentBuilder(tempFile, { name: 'speech.mp3' });
        await interaction.editReply({
          content: `🔊 **TTS Audio (${lang})**: "${text.slice(0, 100)}"`,
          files: [audio],
        });
        setTimeout(() => {
          try { fs.unlinkSync(tempFile); } catch {}
        }, 5000);
      } else {
        interaction.editReply({ content: '❌ Gagal menghasilkan audio TTS.' });
      }
    } catch (err) {
      interaction.editReply({ content: `❌ Error TTS: ${err.message}` });
    }
  }

  if (commandName === 'join') {
    const voiceChannel = member.voice.channel;
    if (!voiceChannel) {
      return interaction.reply({
        content: '❌ Kamu harus masuk ke Voice Channel terlebih dahulu!',
        ephemeral: true,
      });
    }

    const explicitTarget = options.getUser('target') || null;
    const mode = options.getString('mode') || config.DEFAULT_LANGUAGE || 'auto';
    const persona = options.getString('persona') || config.AI_PERSONA || 'default';

    await interaction.reply(`🌸 **${botName}** sedang menuju ke **${voiceChannel.name}**...`);
    try {
      await joinAndListen(voiceChannel, channel, explicitTarget, { languageMode: mode, persona });
    } catch (err) {
      interaction.followUp({ content: `❌ Gagal bergabung: ${err.message}` });
    }
  }

  if (commandName === 'leave') {
    leaveVoice(guild.id, client);
    return interaction.reply(`👋 Sampai jumpa! **${botName}** pamit dari Voice Channel.`);
  }

  if (commandName === 'mode') {
    const selectedMode = options.getString('bahasa');
    if (!session) {
      return interaction.reply({
        content: `❌ ${botName} belum berada di Voice Channel! Panggil dulu dengan \`/join\`.`,
        ephemeral: true
      });
    }

    session.languageMode = selectedMode;
    clearMemory(guild.id);
    return interaction.reply(`✨ Mode bahasa diubah ke: \`${selectedMode.toUpperCase()}\``);
  }

  if (commandName === 'persona') {
    const selectedPersona = options.getString('tipe');
    if (session) {
      session.persona = selectedPersona;
    }
    clearMemory(guild.id);
    return interaction.reply(`✨ Persona diubah ke: \`${selectedPersona}\`!`);
  }

  if (commandName === 'target') {
    if (!session) {
      return interaction.reply({
        content: `❌ ${botName} belum ada di Voice Channel! Panggil dengan \`/join\` dulu.`,
        ephemeral: true
      });
    }

    const targetUser = options.getUser('user');
    if (targetUser) {
      session.targetUserId = targetUser.id;
      session.targetUsername = targetUser.displayName || targetUser.username;
      return interaction.reply(`🎯 Fokus mendengarkan **${session.targetUsername}**.`);
    } else {
      session.targetUserId = null;
      session.targetUsername = null;
      return interaction.reply(`🎯 Target di-reset! Sekarang mendengarkan siapa saja.`);
    }
  }
});

// Handle Mention, Replies & Direct Image Chat
client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;

  const botName = client.user.displayName || client.user.username;
  const prefix = config.PREFIX;

  // Prefix commands handling (!join, !leave, !clear, !ping, etc.)
  if (message.content.startsWith(prefix)) {
    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();
    const session = voiceSessions.get(message.guild.id);

    if (command === 'join') {
      const voiceChannel = message.member?.voice?.channel;
      if (!voiceChannel) {
        return message.reply('❌ Kamu harus masuk ke Voice Channel dulu!');
      }
      const explicitTarget = message.mentions.users.first() || null;
      message.reply(`🌸 **${botName}** sedang menuju ke **${voiceChannel.name}**...`);
      try {
        await joinAndListen(voiceChannel, message.channel, explicitTarget);
      } catch (err) {
        message.reply(`❌ Gagal bergabung: ${err.message}`);
      }
    } else if (command === 'leave') {
      leaveVoice(message.guild.id, client);
      message.reply(`👋 Sampai jumpa!`);
    } else if (command === 'clear') {
      clearMemory(message.guild.id);
      message.reply('🧹 Ingatan percakapan telah dibersihkan!');
    } else if (command === 'ping') {
      message.reply(`🏓 Pong! Latency: ${client.ws.ping}ms`);
    }
    return;
  }

  // Check if message mentions the bot or is replying to bot's message
  const isMentioned = message.mentions.has(client.user.id);
  const isReplyToBot = message.reference && (await message.channel.messages.fetch(message.reference.messageId).catch(() => null))?.author.id === client.user.id;

  if (isMentioned || isReplyToBot) {
    let cleanPrompt = message.content.replace(new RegExp(`<@!?${client.user.id}>`, 'g'), '').trim();
    const imageAttachment = message.attachments.find(att => att.contentType?.startsWith('image/'));
    const imageUrl = imageAttachment ? imageAttachment.url : null;

    if (!cleanPrompt && !imageUrl) return;

    const username = message.member?.displayName || message.author.username;
    try {
      await message.channel.sendTyping();
      const response = await getAIResponse(message.channelId, cleanPrompt, {
        username,
        botName,
        image: imageUrl,
        isVoice: false,
      });

      const emotionTag = response.emotion ? ` *[${response.emotion}]*` : '';
      let replyContent = `${emotionTag ? emotionTag + ' ' : ''}${response.cleanDisplay}`;
      if (replyContent.length > 2000) {
        replyContent = replyContent.slice(0, 1990) + '...';
      }
      return message.reply(replyContent);
    } catch (err) {
      console.warn('[Text Chat Error]:', err.message);
    }
  }
});

// Process Protection
process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]:', err.message || err);
});

process.on('unhandledRejection', (reason) => {
  console.error('[Unhandled Rejection]:', reason?.message || reason);
});

if (!config.DISCORD_TOKEN) {
  console.warn('⚠️ DISCORD_TOKEN is missing in .env! (Discord bot will not connect until token is provided)');
} else {
  client.login(config.DISCORD_TOKEN).catch((err) => {
    console.error('❌ Login error:', err.message);
  });
}
