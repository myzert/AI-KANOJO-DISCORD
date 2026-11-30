const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { Groq } = require('groq-sdk');
const OpenAI = require('openai');
const config = require('./config');

let groqClient = null;
let openaiClient = null;

if (config.GROQ_API_KEY) {
  groqClient = new Groq({ apiKey: config.GROQ_API_KEY });
}

if (config.OPENAI_API_KEY) {
  openaiClient = new OpenAI({ apiKey: config.OPENAI_API_KEY });
}

// Fallback Google Speech Recognition via Python
function transcribeFree(audioFilePath, lang = 'id-ID') {
  return new Promise((resolve) => {
    const scriptPath = path.join(__dirname, 'stt_free.py');
    execFile('python3', [scriptPath, audioFilePath, lang], { timeout: 15000 }, (error, stdout) => {
      if (error) return resolve('');
      resolve((stdout || '').trim());
    });
  });
}

/**
 * Transcribe Audio into Text (Speech-to-Text)
 * Supports Multi-language: Indonesian ('id'), English ('en'), Japanese ('ja'), or Auto ('auto')
 *
 * @param {string} audioFilePath - Path to WAV audio file
 * @param {string} targetLang - Language hint ('id', 'en', 'ja', 'auto')
 */
async function transcribeAudio(audioFilePath, targetLang = 'auto') {
  try {
    if (!fs.existsSync(audioFilePath)) return '';

    const stats = fs.statSync(audioFilePath);
    if (stats.size < 8000) return '';

    // 1. Groq Whisper (Ultra-fast, ~200-300ms)
    if (groqClient) {
      try {
        console.log(`[STT] Transcribing via Groq Whisper (Lang hint: ${targetLang})...`);
        const fileStream = fs.createReadStream(audioFilePath);
        
        const params = {
          file: fileStream,
          model: 'whisper-large-v3-turbo',
          temperature: 0.0,
        };

        // If specific language is requested and not auto, specify it
        if (targetLang && targetLang !== 'auto') {
          params.language = targetLang === 'jp' ? 'ja' : targetLang;
        }

        const transcription = await groqClient.audio.transcriptions.create(params);
        return (transcription.text || '').trim();
      } catch (err) {
        console.warn('[STT Groq Whisper Notice]:', err.message);
      }
    }

    // 2. OpenAI Whisper Fallback
    if (openaiClient) {
      try {
        console.log(`[STT] Transcribing via OpenAI Whisper...`);
        const fileStream = fs.createReadStream(audioFilePath);
        const params = {
          file: fileStream,
          model: 'whisper-1',
        };
        if (targetLang && targetLang !== 'auto') {
          params.language = targetLang === 'jp' ? 'ja' : targetLang;
        }
        const transcription = await openaiClient.audio.transcriptions.create(params);
        return (transcription.text || '').trim();
      } catch (err) {
        console.warn('[STT OpenAI Whisper Notice]:', err.message);
      }
    }

    // 3. Free Local Google Web Speech Fallback
    console.log('[STT] Falling back to Free Google Web Speech engine...');
    const langCode = targetLang === 'en' ? 'en-US' : (targetLang === 'jp' || targetLang === 'ja' ? 'ja-JP' : 'id-ID');
    return await transcribeFree(audioFilePath, langCode);
  } catch (error) {
    console.error('[STT General Error]:', error.message || error);
    return '';
  }
}

module.exports = { transcribeAudio };
