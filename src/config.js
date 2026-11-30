require('dotenv').config();
const path = require('path');

// Helper to parse comma-separated keys for load balancing / rotation
function parseKeys(envValue, singleValue) {
  if (envValue) {
    return envValue.split(',').map(k => k.trim()).filter(Boolean);
  }
  if (singleValue) {
    return [singleValue.trim()];
  }
  return [];
}

const groqKeys = parseKeys(process.env.GROQ_API_KEYS, process.env.GROQ_API_KEY);
const geminiKeys = parseKeys(process.env.GEMINI_API_KEYS, process.env.GEMINI_API_KEY);
const openaiKeys = parseKeys(process.env.OPENAI_API_KEYS, process.env.OPENAI_API_KEY);
const deepseekKeys = parseKeys(process.env.DEEPSEEK_API_KEYS, process.env.DEEPSEEK_API_KEY);
const openrouterKeys = parseKeys(process.env.OPENROUTER_API_KEYS, process.env.OPENROUTER_API_KEY);
const xkiroKeys = parseKeys(process.env.XKIRO_API_KEYS, process.env.XKIRO_API_KEY);

module.exports = {
  // App & Bot Profile
  BOT_NAME: process.env.BOT_NAME || 'Kanojo AI',
  PREFIX: process.env.PREFIX || '!',
  OWNER_ID: process.env.OWNER_ID || '',

  // AI Providers & Keys
  AI_PROVIDER: (process.env.AI_PROVIDER || 'groq').toLowerCase(), // 'groq', 'gemini', 'openai', 'deepseek', 'openrouter', 'backup'
  
  GROQ_API_KEYS: groqKeys,
  GROQ_API_KEY: groqKeys[0] || '',
  GROQ_MODEL: process.env.GROQ_MODEL || 'qwen/qwen3.8-27b',
  GROQ_VISION_MODEL: process.env.GROQ_VISION_MODEL || 'llama-3.2-11b-vision-preview',

  GEMINI_API_KEYS: geminiKeys,
  GEMINI_API_KEY: geminiKeys[0] || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-2.0-flash',

  OPENAI_API_KEYS: openaiKeys,
  OPENAI_API_KEY: openaiKeys[0] || '',
  OPENAI_MODEL: process.env.OPENAI_MODEL || 'gpt-4o-mini',

  DEEPSEEK_API_KEYS: deepseekKeys,
  DEEPSEEK_API_KEY: deepseekKeys[0] || '',
  DEEPSEEK_MODEL: process.env.DEEPSEEK_MODEL || 'deepseek-chat',

  OPENROUTER_API_KEYS: openrouterKeys,
  OPENROUTER_API_KEY: openrouterKeys[0] || '',
  OPENROUTER_MODEL: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct',

  XKIRO_API_KEYS: xkiroKeys,
  XKIRO_API_KEY: xkiroKeys[0] || '',
  XKIRO_MODEL: process.env.XKIRO_MODEL || 'deepseek/deepseek-v4.1-flash',
  XKIRO_BASE_URL: process.env.XKIRO_BASE_URL || 'https://api.xkiro.com/v1',

  // Custom Backup OpenAI-Compatible Endpoint
  BACKUP_API_URL: process.env.BACKUP_API_URL || '',
  BACKUP_API_KEY: process.env.BACKUP_API_KEY || '',
  BACKUP_MODEL: process.env.BACKUP_MODEL || 'gpt-3.5-turbo',
  AI_TIMEOUT_MS: Number.parseInt(process.env.AI_TIMEOUT_MS || '30000', 10),

  // Personality & Language
  AI_PERSONA: process.env.AI_PERSONA || 'default', // 'default', 'yuri', 'tsundere', 'kuudere', 'maid', 'assistant', 'custom'
  AI_PERSONALITY: process.env.AI_PERSONALITY || '', // Custom personality from .env
  DEFAULT_LANGUAGE: (process.env.DEFAULT_LANGUAGE || 'auto').toLowerCase(), // 'auto', 'id', 'en', 'jp'

  // Voice & TTS Settings
  TTS_PROVIDER: (process.env.TTS_PROVIDER || 'edge-tts').toLowerCase(), // 'edge-tts', 'elevenlabs'
  TTS_VOICE_ID: process.env.TTS_VOICE_ID || 'id-ID-GadisNeural', // Indonesian female (alternative: id-ID-ArdiNeural)
  TTS_VOICE_EN: process.env.TTS_VOICE_EN || 'en-US-AnaNeural',   // English female (alternative: en-US-GuyNeural)
  TTS_VOICE_JP: process.env.TTS_VOICE_JP || 'ja-JP-NanamiNeural',// Japanese female (alternative: ja-JP-KeitaNeural)

  // ElevenLabs (Optional Premium TTS)
  ELEVENLABS_API_KEY: process.env.ELEVENLABS_API_KEY || '',
  ELEVENLABS_VOICE_ID: process.env.ELEVENLABS_VOICE_ID || 'pFZP5JQG7iQjIQuC4Bku',
  ELEVENLABS_VOICE_JP: process.env.ELEVENLABS_VOICE_JP || 'EXAVITQu4vr4xnSDxMaL',
  ELEVENLABS_VOICE_EN: process.env.ELEVENLABS_VOICE_EN || '21m00Tcm4TlvDq8ikWAM',

  // Discord
  DISCORD_TOKEN: process.env.DISCORD_TOKEN || '',

  // Motion / Live2D / VTube Studio Integration
  VTS_ENABLED: process.env.VTS_ENABLED === 'true',
  VTS_HOST: process.env.VTS_HOST || 'localhost',
  VTS_PORT: parseInt(process.env.VTS_PORT || '8001', 10),
  VTS_AUTH_TOKEN: process.env.VTS_AUTH_TOKEN || '',

  // Dynamic Presence (Discord Status Animation)
  DYNAMIC_PRESENCE: process.env.DYNAMIC_PRESENCE !== 'false',

  // Directories
  TEMP_DIR: path.join(__dirname, '..', 'temp'),
};
