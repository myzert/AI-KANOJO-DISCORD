const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
  VoiceConnectionStatus,
  entersState,
  EndBehaviorType,
} = require('@discordjs/voice');
const prism = require('prism-media');
const config = require('./config');
const { transcribeAudio } = require('./stt');
const { getAIResponse, clearMemory } = require('./ai');
const { generateTTS } = require('./tts');
const { updateBotPresence } = require('./motion');

// Active voice sessions: guildId -> session
const voiceSessions = new Map();

// Known Whisper hallucinations
const HALLUCINATIONS = new Set([
  'terima kasih',
  'terima kasih.',
  'terima kasih banyak',
  'terima kasih banyak.',
  'thank you',
  'thank you.',
  'thank you so much',
  'thank you for watching',
  'thanks for watching',
  'subtitles by',
  'ご視聴ありがとうございました',
  'ご視聴ありがとうございました。',
  'チャンネル登録よろしくお願いします',
  'チャンネル登録よろしくお願いします。',
  'uh',
  'hmm',
  'ah',
  'oh',
  'you',
  'bye',
]);

/**
 * Connect to voice channel and wait until fully ready
 */
async function joinAndListen(channel, textChannel, targetUser = null, options = {}) {
  const guildId = channel.guild.id;
  const botName = channel.client.user.displayName || channel.client.user.username || config.BOT_NAME;

  if (voiceSessions.has(guildId)) {
    const existing = voiceSessions.get(guildId);
    if (targetUser) {
      existing.targetUserId = targetUser.id;
      existing.targetUsername = targetUser.displayName || targetUser.username;
    }
    return existing;
  }

  console.log(`[Voice] ${botName} joining ${channel.name}...`);
  updateBotPresence(channel.client, `Ngobrol di ${channel.name} 🎙️`);

  const connection = joinVoiceChannel({
    channelId: channel.id,
    guildId: channel.guild.id,
    adapterCreator: channel.guild.voiceAdapterCreator,
    selfDeaf: false,
    selfMute: false,
  });

  const player = createAudioPlayer();
  connection.subscribe(player);

  const session = {
    guildId,
    connection,
    player,
    isBotSpeaking: false,
    lastBotSpeakTime: 0,
    activeUsers: new Set(),
    textChannel,
    targetUserId: targetUser ? targetUser.id : null,
    targetUsername: targetUser ? (targetUser.displayName || targetUser.username) : null,
    languageMode: options.languageMode || config.DEFAULT_LANGUAGE || 'auto',
    persona: options.persona || config.AI_PERSONA || 'default',
    botName,
  };

  voiceSessions.set(guildId, session);

  try {
    await entersState(connection, VoiceConnectionStatus.Ready, 20000);
    console.log(`[Voice] Connection READY in ${channel.name}!`);

    const targetInfo = session.targetUsername
      ? `\n🎯 **Target Fokus**: ${session.targetUsername}`
      : `\n🎯 **Target Fokus**: Siapa saja (bisa diatur dengan \`/target @user\`)`;

    if (textChannel) {
      textChannel.send(
        `✨ **${botName}** sudah bergabung di **${channel.name}**!\n` +
        `🌐 **Mode Bahasa**: \`${session.languageMode.toUpperCase()}\` | 🎭 **Persona**: \`${session.persona}\`${targetInfo}\n` +
        `💬 *Mulai berbicara, aku siap mendengarkan!*`
      ).catch(() => {});
    }

    const receiver = connection.receiver;

    receiver.speaking.on('start', (userId) => {
      if (session.isBotSpeaking) {
        console.log(`[Voice] Ignored: bot is currently speaking.`);
        return;
      }
      if (Date.now() - session.lastBotSpeakTime < 1200) {
        console.log(`[Voice] Ignored: cooldown period.`);
        return;
      }
      if (session.targetUserId && userId !== session.targetUserId) {
        console.log(`[Voice] Ignored: user is not the target (${session.targetUserId}).`);
        return;
      }
      if (session.activeUsers.has(userId)) return;
      if (userId === channel.client.user.id) return;

      handleUserSpeech(userId, channel, session);
    });

  } catch (err) {
    console.error('[Voice] Failed to establish connection within 20s:', err.message);
    leaveVoice(guildId, channel.client);
    return;
  }

  connection.on(VoiceConnectionStatus.Disconnected, async () => {
    try {
      await Promise.race([
        entersState(connection, VoiceConnectionStatus.Signalling, 5000),
        entersState(connection, VoiceConnectionStatus.Connecting, 5000),
      ]);
    } catch {
      leaveVoice(guildId, channel.client);
    }
  });

  player.on(AudioPlayerStatus.Idle, () => {
    session.isBotSpeaking = false;
    session.lastBotSpeakTime = Date.now();
    updateBotPresence(channel.client, `Mendengarkan di ${channel.name} 🎧`);
  });

  player.on(AudioPlayerStatus.Playing, () => {
    session.isBotSpeaking = true;
    updateBotPresence(channel.client, `Berbicara di ${channel.name} 🗣️`);
  });

  player.on('error', (err) => {
    console.error('[Voice Player Error]:', err.message);
    session.isBotSpeaking = false;
    session.lastBotSpeakTime = Date.now();
  });

  return session;
}

/**
 * Process incoming voice from a user
 */
async function handleUserSpeech(userId, channel, session) {
  session.activeUsers.add(userId);
  const timestamp = Date.now();
  const wavPath = path.join(config.TEMP_DIR, `in_${userId}_${timestamp}.wav`);
  const ttsPath = path.join(config.TEMP_DIR, `out_${userId}_${timestamp}.mp3`);

  try {
    const user = await channel.client.users.fetch(userId).catch(() => null);
    const username = user ? (user.displayName || user.username) : 'Teman';

    console.log(`[Voice Recording] Subscribing to audio stream for ${username}...`);

    const opusStream = session.connection.receiver.subscribe(userId, {
      end: {
        behavior: EndBehaviorType.AfterSilence,
        duration: 800,
      },
    });

    const opusDecoder = new prism.opus.Decoder({
      rate: 48000,
      channels: 2,
      frameSize: 960,
    });

    const ffmpeg = spawn('ffmpeg', [
      '-y',
      '-f', 's16le',
      '-ar', '48000',
      '-ac', '2',
      '-i', 'pipe:0',
      '-ar', '16000',
      '-ac', '1',
      wavPath,
    ]);

    opusStream.pipe(opusDecoder).pipe(ffmpeg.stdin);

    opusStream.on('error', (err) => console.warn('[OpusStream Error]:', err.message));
    opusDecoder.on('error', (err) => console.warn('[OpusDecoder Error]:', err.message));
    ffmpeg.stdin.on('error', () => {});

    ffmpeg.on('close', async (code) => {
      session.activeUsers.delete(userId);

      if (code !== 0 || !fs.existsSync(wavPath)) {
        cleanFile(wavPath);
        return;
      }

      const size = fs.statSync(wavPath).size;
      console.log(`[Audio Captured] Size: ${size} bytes for ${username}`);

      // Allow audio starting from ~8KB
      if (size < 8000) {
        console.log(`[Audio Skipped] Too small (${size} bytes).`);
        cleanFile(wavPath);
        return;
      }

      // 1. Speech-To-Text
      const transcript = await transcribeAudio(wavPath, session.languageMode);
      cleanFile(wavPath);

      if (!transcript || transcript.trim().length < 2) {
        console.log(`[STT Empty] No speech recognized.`);
        return;
      }

      const normalized = transcript.toLowerCase().trim().replace(/[.,!?;]/g, '');
      if (HALLUCINATIONS.has(normalized)) {
        console.log(`[Noise Filter] Ignored hallucination/noise: "${transcript}"`);
        return;
      }

      // 2. AI Response
      const response = await getAIResponse(
        session.guildId,
        transcript,
        {
          username,
          botName: session.botName,
          languageMode: session.languageMode,
          persona: session.persona,
          isVoice: true,
        }
      );

      const speakText = response.spokenText || response.cleanDisplay;
      if (!speakText) return;

      // DIALOG VOICELOG (Terminal)
      console.log(`\n================ DIALOG VOICELOG ================`);
      console.log(`🎙️ [USER] ${username}: "${transcript}"`);
      console.log(`🤖 [${session.botName}] (${response.provider}): "${response.cleanDisplay}"`);
      if (response.emotion) console.log(`🎭 [EMOTION]: ${response.emotion}`);
      console.log(`=================================================\n`);

      // Discord Text Channel Log
      if (session.textChannel) {
        const emotionIcon = response.emotion ? ` *[${response.emotion}]*` : '';
        session.textChannel.send(
          `🗣️ **${username}**: *"${transcript}"*\n` +
          `🤖 **${session.botName}**${emotionIcon}: ${response.cleanDisplay}`
        ).catch(() => {});
      }

      // 3. TTS Generation
      await generateTTS(speakText, ttsPath, { language: session.languageMode });

      if (!fs.existsSync(ttsPath)) return;

      // 4. Play audio in Voice Channel
      const resource = createAudioResource(ttsPath);
      session.player.play(resource);

      const checkIdle = () => {
        if (session.player.state.status === AudioPlayerStatus.Idle) {
          cleanFile(ttsPath);
        } else {
          setTimeout(checkIdle, 800);
        }
      };
      setTimeout(checkIdle, 1000);
    });
  } catch (err) {
    session.activeUsers.delete(userId);
    cleanFile(wavPath);
    cleanFile(ttsPath);
  }
}

function cleanFile(filePath) {
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {}
}

function leaveVoice(guildId, client = null) {
  const session = voiceSessions.get(guildId);
  if (session) {
    try {
      session.player.stop();
      session.connection.destroy();
    } catch {}
    clearMemory(session.guildId);
    voiceSessions.delete(guildId);
    console.log(`[Voice] Left guild ${guildId}`);
    if (client) {
      updateBotPresence(client, 'Santai / Standby 🌸');
    }
  }
}

module.exports = {
  joinAndListen,
  leaveVoice,
  voiceSessions,
};
