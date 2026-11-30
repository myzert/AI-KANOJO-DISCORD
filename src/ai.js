const { Groq } = require('groq-sdk');
const OpenAI = require('openai');
const axios = require('axios');
const config = require('./config');
const { buildSystemPrompt } = require('./persona');
const { prepareImagePayload } = require('./vision');
const { parseEmotionAndAction, triggerMotion } = require('./motion');
const { playSongOnTv } = require('./androidTv');

// Client caches and key rotation indices
const keyIndices = {
  groq: 0,
  gemini: 0,
  openai: 0,
  deepseek: 0,
  openrouter: 0,
  xkiro: 0,
};

function getNextKey(provider, keysArray, singleKey) {
  if (keysArray && keysArray.length > 0) {
    const idx = keyIndices[provider] % keysArray.length;
    keyIndices[provider]++;
    return keysArray[idx];
  }
  return singleKey || '';
}

// Conversation histories per session (guildId, channelId, or userId)
const sessionHistories = new Map();

/**
 * Get or initialize conversation history
 */
function getHistory(sessionId) {
  if (!sessionHistories.has(sessionId)) {
    sessionHistories.set(sessionId, []);
  }
  const history = sessionHistories.get(sessionId);
  // Keep last 16 turns to avoid context overflow while maintaining deep context
  if (history.length > 16) {
    history.splice(0, 2);
  }
  return history;
}

/**
 * Clear conversation memory
 */
function clearMemory(sessionId) {
  sessionHistories.delete(sessionId);
}

/**
 * Call Groq API
 */
async function callGroq({ messages, imagePayload, isVoice = false }) {
  const apiKey = getNextKey('groq', config.GROQ_API_KEYS, config.GROQ_API_KEY);
  if (!apiKey) throw new Error('GROQ_API_KEY is not configured');

  const client = new Groq({ apiKey, timeout: config.AI_TIMEOUT_MS });
  const model = imagePayload ? config.GROQ_VISION_MODEL : config.GROQ_MODEL;

  let formattedMessages = [...messages];
  if (imagePayload) {
    // Inject image into latest user message
    const lastUserIdx = formattedMessages.map(m => m.role).lastIndexOf('user');
    if (lastUserIdx !== -1) {
      const originalText = formattedMessages[lastUserIdx].content;
      formattedMessages[lastUserIdx] = {
        role: 'user',
        content: [
          { type: 'text', text: originalText },
          {
            type: 'image_url',
            image_url: { url: imagePayload.dataUrl },
          },
        ],
      };
    }
  }

  const completion = await client.chat.completions.create({
    model,
    messages: formattedMessages,
    temperature: 0.8,
    max_tokens: isVoice ? 200 : 800,
  });

  return completion.choices[0]?.message?.content || '';
}

/**
 * Call Google Gemini API (via OpenAI-compatible endpoint or native REST)
 */
async function callGemini({ messages, imagePayload, isVoice = false }) {
  const apiKey = getNextKey('gemini', config.GEMINI_API_KEYS, config.GEMINI_API_KEY);
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured');

  // Use Gemini's official OpenAI-compatible endpoint
  const client = new OpenAI({
    apiKey,
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/', timeout: config.AI_TIMEOUT_MS,
  });

  let formattedMessages = [...messages];
  if (imagePayload) {
    const lastUserIdx = formattedMessages.map(m => m.role).lastIndexOf('user');
    if (lastUserIdx !== -1) {
      const originalText = formattedMessages[lastUserIdx].content;
      formattedMessages[lastUserIdx] = {
        role: 'user',
        content: [
          { type: 'text', text: originalText },
          {
            type: 'image_url',
            image_url: { url: imagePayload.dataUrl },
          },
        ],
      };
    }
  }

  const completion = await client.chat.completions.create({
    model: config.GEMINI_MODEL,
    messages: formattedMessages,
    temperature: 0.8,
    max_tokens: isVoice ? 200 : 800,
  });

  return completion.choices[0]?.message?.content || '';
}

/**
 * Call OpenAI API
 */
async function callOpenAI({ messages, imagePayload, isVoice = false }) {
  const apiKey = getNextKey('openai', config.OPENAI_API_KEYS, config.OPENAI_API_KEY);
  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured');

  const client = new OpenAI({ apiKey, timeout: config.AI_TIMEOUT_MS });
  let formattedMessages = [...messages];
  if (imagePayload) {
    const lastUserIdx = formattedMessages.map(m => m.role).lastIndexOf('user');
    if (lastUserIdx !== -1) {
      const originalText = formattedMessages[lastUserIdx].content;
      formattedMessages[lastUserIdx] = {
        role: 'user',
        content: [
          { type: 'text', text: originalText },
          {
            type: 'image_url',
            image_url: { url: imagePayload.dataUrl },
          },
        ],
      };
    }
  }

  const completion = await client.chat.completions.create({
    model: config.OPENAI_MODEL,
    messages: formattedMessages,
    temperature: 0.8,
    max_tokens: isVoice ? 200 : 800,
  });

  return completion.choices[0]?.message?.content || '';
}

/**
 * Call DeepSeek API
 */
async function callDeepSeek({ messages, isVoice = false }) {
  const apiKey = getNextKey('deepseek', config.DEEPSEEK_API_KEYS, config.DEEPSEEK_API_KEY);
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY is not configured');

  const client = new OpenAI({
    apiKey,
    baseURL: 'https://api.deepseek.com/v1', timeout: config.AI_TIMEOUT_MS,
  });

  const completion = await client.chat.completions.create({
    model: config.DEEPSEEK_MODEL,
    messages,
    temperature: 0.8,
    max_tokens: isVoice ? 200 : 800,
  });

  return completion.choices[0]?.message?.content || '';
}

/**
 * Call OpenRouter API
 */
async function callOpenRouter({ messages, imagePayload, isVoice = false }) {
  const apiKey = getNextKey('openrouter', config.OPENROUTER_API_KEYS, config.OPENROUTER_API_KEY);
  if (!apiKey) throw new Error('OPENROUTER_API_KEY is not configured');

  const client = new OpenAI({
    apiKey,
    baseURL: 'https://openrouter.ai/api/v1', timeout: config.AI_TIMEOUT_MS,
    defaultHeaders: {
      'HTTP-Referer': 'https://github.com/myzert/AI-KANOJO-DISCORD',
      'X-Title': 'Kanojo AI - MyZert',
    },
  });

  let formattedMessages = [...messages];
  if (imagePayload) {
    const lastUserIdx = formattedMessages.map(m => m.role).lastIndexOf('user');
    if (lastUserIdx !== -1) {
      const originalText = formattedMessages[lastUserIdx].content;
      formattedMessages[lastUserIdx] = {
        role: 'user',
        content: [
          { type: 'text', text: originalText },
          {
            type: 'image_url',
            image_url: { url: imagePayload.dataUrl },
          },
        ],
      };
    }
  }

  const completion = await client.chat.completions.create({
    model: config.OPENROUTER_MODEL,
    messages: formattedMessages,
    temperature: 0.8,
    max_tokens: isVoice ? 200 : 800,
  });

  return completion.choices[0]?.message?.content || '';
}

async function callXKiro({ messages, imagePayload, isVoice = false }) {
  const apiKey = getNextKey('xkiro', config.XKIRO_API_KEYS, config.XKIRO_API_KEY);
  if (!apiKey) throw new Error('XKIRO_API_KEY is not configured');
  const client = new OpenAI({
    apiKey,
    baseURL: 'https://api.xkiro.com/v1',
    timeout: config.AI_TIMEOUT_MS,
    defaultHeaders: {
      'HTTP-Referer': 'https://github.com/myzert/AI-KANOJO-DISCORD',
      'X-Title': 'Kanojo AI - MyZert',
    },
  });
  const formattedMessages = imagePayload ? addImage(messages, imagePayload) : messages;
  const completion = await client.chat.completions.create({
    model: config.XKIRO_MODEL,
    messages: formattedMessages,
    temperature: 0.8,
    max_tokens: isVoice ? 200 : 800,
  });
  return completion.choices[0]?.message?.content || '';
}

function addImage(messages, imagePayload) {
  const result = [...messages];
  const index = result.map(m => m.role).lastIndexOf('user');
  if (index !== -1) result[index] = { role: 'user', content: [
    { type: 'text', text: result[index].content },
    { type: 'image_url', image_url: { url: imagePayload.dataUrl } },
  ] };
  return result;
}

/**
 * Call Custom Backup Endpoint
 */
async function callBackup({ messages, isVoice = false }) {
  if (!config.BACKUP_API_URL) throw new Error('BACKUP_API_URL is not configured');

  const response = await axios.post(
    config.BACKUP_API_URL,
    {
      model: config.BACKUP_MODEL,
      messages,
      temperature: 0.8,
      max_tokens: isVoice ? 200 : 800,
    },
    {
      headers: {
        Authorization: `Bearer ${config.BACKUP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    }
  );

  return response.data?.choices?.[0]?.message?.content || '';
}

/**
 * Multi-Provider Failover Dispatcher
 */
async function dispatchWithFallback(options) {
  const providerPriority = [
    config.AI_PROVIDER,
    'gemini',
    'groq',
    'openai',
    'openrouter',
    'deepseek',
    'xkiro',
    'backup',
  ];

  // Remove duplicates while preserving order
  const uniqueProviders = [...new Set(providerPriority)];

  let lastError = null;
  for (const provider of uniqueProviders) {
    try {
      if (provider === 'groq' && (config.GROQ_API_KEY || config.GROQ_API_KEYS.length)) {
        return { text: await callGroq(options), provider: 'groq' };
      }
      if (provider === 'gemini' && (config.GEMINI_API_KEY || config.GEMINI_API_KEYS.length)) {
        return { text: await callGemini(options), provider: 'gemini' };
      }
      if (provider === 'openai' && (config.OPENAI_API_KEY || config.OPENAI_API_KEYS.length)) {
        return { text: await callOpenAI(options), provider: 'openai' };
      }
      if (provider === 'openrouter' && (config.OPENROUTER_API_KEY || config.OPENROUTER_API_KEYS.length)) {
        return { text: await callOpenRouter(options), provider: 'openrouter' };
      }
      if (provider === 'deepseek' && (config.DEEPSEEK_API_KEY || config.DEEPSEEK_API_KEYS.length)) {
        // DeepSeek text only
        if (!options.imagePayload) {
          return { text: await callDeepSeek(options), provider: 'deepseek' };
        }
      }
      if (provider === 'xkiro' && (config.XKIRO_API_KEY || config.XKIRO_API_KEYS.length)) {
        return { text: await callXKiro(options), provider: 'xkiro' };
      }
      if (provider === 'backup' && config.BACKUP_API_URL) {
        if (!options.imagePayload) {
          return { text: await callBackup(options), provider: 'backup' };
        }
      }
    } catch (err) {
      console.warn(`[AI Engine] Provider '${provider}' failed: ${err.message}. Trying next fallback...`);
      lastError = err;
    }
  }

  throw new Error(`All configured AI providers failed. Last error: ${lastError?.message || 'None available'}`);
}

/**
 * Main AI Response Function
 * Handles text, vision, motion parsing, and multi-language logic
 *
 * @param {string} sessionId - Identifier for conversation history (guildId, userId)
 * @param {string} userText - User's input text
 * @param {object} options - Optional parameters:
 *   - image: URL, file path, or Buffer for vision analysis
 *   - username: Name of speaker
 *   - botName: Name of AI
 *   - isVoice: Boolean if this is for voice channel (prompts shorter replies)
 *   - languageMode: 'auto', 'id', 'en', 'jp'
 *   - persona: Persona preset or custom
 */
async function getAIResponse(sessionId, userText, options = {}) {
  const username = options.username || 'Teman';
  const botName = options.botName || config.BOT_NAME || 'Kanojo AI';
  const languageMode = options.languageMode || config.DEFAULT_LANGUAGE || 'auto';
  const isVoice = !!options.isVoice;
  const imageSource = options.image || null;

  if ((!userText || !userText.trim()) && !imageSource) {
    return {
      rawText: '',
      cleanDisplay: '',
      spokenText: '',
      emotion: null,
      action: null,
      provider: null,
    };
  }

  const systemPrompt = buildSystemPrompt({
    botName,
    userName: username,
    languageMode,
    persona: options.persona,
    customPersonality: options.customPersonality,
  });

  const history = getHistory(sessionId);

  // Prepare user message
  const userPromptText = userText ? `${username}: ${userText}` : `${username}: [Sent an image to analyze]`;
  history.push({ role: 'user', content: userPromptText });

  const messages = [{ role: 'system', content: systemPrompt }, ...history];

  // Process Vision if image provided
  let imagePayload = null;
  if (imageSource) {
    imagePayload = await prepareImagePayload(imageSource);
  }

  try {
    const { text: rawReply, provider } = await dispatchWithFallback({
      messages,
      imagePayload,
      isVoice,
    });

    // Parse motion, emotion tags, and voice-safe text
    const parsed = parseEmotionAndAction(rawReply);

    // Save assistant reply in history
    history.push({ role: 'assistant', content: parsed.cleanDisplay || rawReply });

    // Trigger VTS motion if an emotion was detected
    if (parsed.emotion) {
      triggerMotion(parsed.emotion);
    }

    // Trigger Android TV playback if requested
    if (parsed.action && parsed.action.startsWith('play_tv')) {
      const songTitle = parsed.action.replace('play_tv', '').trim();
      if (songTitle) {
        playSongOnTv(songTitle).catch(() => {});
      }
    }

    return {
      rawText: rawReply,
      cleanDisplay: parsed.cleanDisplay,
      spokenText: parsed.spokenText,
      emotion: parsed.emotion,
      action: parsed.action,
      provider,
    };
  } catch (err) {
    console.error('[AI Engine Fatal Error]:', err.message);
    const fallbackText = languageMode === 'jp'
      ? 'ごめんなさい、ちょっと調子が悪いみたい…もう一度話しかけてね！'
      : (languageMode === 'en'
        ? 'Sorry, something went wrong on my side. Could you try asking again?'
        : 'Aduh, maaf ya, otakku agak lemot barusan... Boleh coba ulangi lagi?');

    return {
      rawText: fallbackText,
      cleanDisplay: fallbackText,
      spokenText: fallbackText,
      emotion: 'sad',
      action: null,
      provider: 'local-fallback',
    };
  }
}

module.exports = {
  getAIResponse,
  clearMemory,
};
