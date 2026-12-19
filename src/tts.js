const fs = require('fs');
const axios = require('axios');
const { EdgeTTS } = require('node-edge-tts');
const config = require('./config');

/**
 * Detect language of text automatically
 */
function detectTextLanguage(text) {
  if (!text) return 'id';

  // Check for Japanese characters (Hiragana, Katakana, Kanji)
  const jpRegex = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/;
  if (jpRegex.test(text)) {
    return 'jp';
  }

  // Indonesian common markers
  const idMarkers = /\b(aku|kamu|kita|kamu|nggak|enggak|iya|banget|udah|belum|lagi|apa|gimana|kenapa|dong|ya|halo|terima kasih|mau|kok|sih)\b/i;
  if (idMarkers.test(text)) {
    return 'id';
  }

  // English common markers
  const enMarkers = /\b(the|is|are|am|you|i|we|they|hello|hey|what|how|why|thanks|awesome|great|cool)\b/i;
  if (enMarkers.test(text)) {
    return 'en';
  }

  return 'id'; // default fallback to Indonesian
}

/**
 * Get Edge-TTS voice based on language or custom voice string
 */
function getEdgeVoice(langOrVoice) {
  if (langOrVoice && langOrVoice.includes('-') && langOrVoice.includes('Neural')) {
    return langOrVoice;
  }

  switch (langOrVoice) {
    case 'jp':
    case 'japanese':
      return config.TTS_VOICE_JP || 'ja-JP-NanamiNeural';
    case 'en':
    case 'english':
      return config.TTS_VOICE_EN || 'en-US-AnaNeural';
    case 'id':
    case 'indonesia':
    case 'indonesian':
    default:
      return config.TTS_VOICE_ID || 'id-ID-GadisNeural';
  }
}

/**
 * Get ElevenLabs voice ID based on language
 */
function getElevenLabsVoice(lang) {
  switch (lang) {
    case 'jp':
      return config.ELEVENLABS_VOICE_JP;
    case 'en':
      return config.ELEVENLABS_VOICE_EN;
    case 'id':
    default:
      return config.ELEVENLABS_VOICE_ID;
  }
}

/**
 * Synthesize speech using Microsoft Edge-TTS (Free, Ultra-High Quality)
 */
async function synthesizeEdgeTTS(text, outputPath, voiceName) {
  const isJp = voiceName.startsWith('ja-JP');
  const tts = new EdgeTTS({
    voice: voiceName,
    lang: voiceName.split('-').slice(0, 2).join('-'),
    outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
    rate: isJp ? '-2%' : '+2%',
    pitch: isJp ? '+3Hz' : '+0Hz',
    timeout: 10000,
  });

  await tts.ttsPromise(text, outputPath);
  if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 500) {
    return outputPath;
  }
  throw new Error('EdgeTTS output file empty or not generated');
}

/**
 * Synthesize speech using ElevenLabs (Optional Premium Fallback)
 */
async function synthesizeElevenLabs(text, outputPath, voiceId) {
  if (!config.ELEVENLABS_API_KEY || !voiceId) {
    throw new Error('ElevenLabs API key or Voice ID not configured');
  }

  const response = await axios({
    method: 'POST',
    url: `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    headers: {
      'xi-api-key': config.ELEVENLABS_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    data: {
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.8,
      },
    },
    responseType: 'arraybuffer',
    timeout: 10000,
  });

  fs.writeFileSync(outputPath, Buffer.from(response.data));
  return outputPath;
}

/**
 * Generate Multi-Language TTS
 *
 * @param {string} text - Text to speak
 * @param {string} outputPath - Destination mp3 file path
 * @param {object} options - Optional language ('id', 'en', 'jp', 'auto') or voice override
 */
async function generateTTS(text, outputPath, options = {}) {
  if (!fs.existsSync(config.TEMP_DIR)) {
    fs.mkdirSync(config.TEMP_DIR, { recursive: true });
  }

  if (!text || !text.trim()) {
    return outputPath;
  }

  // Determine language
  let lang = options.language || 'auto';
  if (lang === 'auto') {
    lang = detectTextLanguage(text);
  }

  const edgeVoice = options.voice || getEdgeVoice(lang);
  const elevenVoice = getElevenLabsVoice(lang);

  console.log(`[TTS Engine] Synthesizing speech (Lang: ${lang}, Voice: ${edgeVoice})...`);

  const providers = config.TTS_PROVIDER === 'elevenlabs'
    ? ['elevenlabs', 'edge-tts']
    : ['edge-tts', 'elevenlabs'];

  for (const provider of providers) {
    try {
      if (provider === 'elevenlabs') {
        if (!config.ELEVENLABS_API_KEY) continue;
        console.log('[TTS] Using ElevenLabs...');
        await synthesizeElevenLabs(text, outputPath, elevenVoice);
      } else {
        console.log('[TTS] Using Edge-TTS...');
        await synthesizeEdgeTTS(text, outputPath, edgeVoice);
      }
      return outputPath;
    } catch (providerErr) {
      console.warn(`[TTS ${provider} Notice]: ${providerErr.message}. Trying fallback...`);
    }
  }

  return outputPath;
}

module.exports = {
  generateTTS,
  detectTextLanguage,
  getEdgeVoice,
};
