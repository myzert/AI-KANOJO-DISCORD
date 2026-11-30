const readline = require('readline');
const path = require('path');
const config = require('./config');
const { getAIResponse, clearMemory } = require('./ai');
const { generateTTS } = require('./tts');
const { PERSONA_PRESETS } = require('./persona');

let currentLang = config.DEFAULT_LANGUAGE || 'auto';
let currentPersona = config.AI_PERSONA || 'default';
const botName = config.BOT_NAME || 'Kanojo AI';
const sessionId = 'cli-session';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

console.log(`\n============================================================`);
console.log(`  🌸 ${botName} - Interactive CLI Mode (Multi-App Test)`);
console.log(`============================================================`);
console.log(`  Provider : ${config.AI_PROVIDER.toUpperCase()} | TTS: ${config.TTS_PROVIDER}`);
console.log(`  Language : ${currentLang.toUpperCase()} | Persona: ${currentPersona}`);
console.log(`  Commands : /mode <id|en|jp|auto>, /persona <name>,`);
console.log(`             /image <path|url> [prompt], /tts <text>,`);
console.log(`             /clear, /exit`);
console.log(`============================================================\n`);

function promptUser() {
  rl.question(`\x1b[36mYou:\x1b[0m `, async (input) => {
    const text = (input || '').trim();
    if (!text) return promptUser();

    if (text === '/exit' || text === 'exit') {
      console.log('👋 Sampai jumpa!');
      rl.close();
      process.exit(0);
    }

    if (text === '/clear') {
      clearMemory(sessionId);
      console.log('🧹 Memory cleared!\n');
      return promptUser();
    }

    if (text.startsWith('/mode')) {
      const mode = text.split(' ')[1];
      if (['id', 'en', 'jp', 'auto'].includes(mode)) {
        currentLang = mode;
        clearMemory(sessionId);
        console.log(`✨ Language mode changed to: \x1b[32m${mode.toUpperCase()}\x1b[0m\n`);
      } else {
        console.log('❌ Pilihan mode: id, en, jp, auto\n');
      }
      return promptUser();
    }

    if (text.startsWith('/persona')) {
      const pName = text.split(' ')[1];
      if (PERSONA_PRESETS[pName]) {
        currentPersona = pName;
        clearMemory(sessionId);
        console.log(`✨ Persona changed to: \x1b[32m${pName}\x1b[0m\n`);
      } else {
        console.log(`❌ Available personas: ${Object.keys(PERSONA_PRESETS).join(', ')}\n`);
      }
      return promptUser();
    }

    if (text.startsWith('/tts')) {
      const speakText = text.replace('/tts', '').trim();
      if (!speakText) {
        console.log('❌ Ketik teks yang ingin disuarakan: /tts <teks>\n');
        return promptUser();
      }
      const outPath = path.join(config.TEMP_DIR, `cli_tts_${Date.now()}.mp3`);
      console.log('🔊 Generating TTS...');
      try {
        await generateTTS(speakText, outPath, { language: currentLang });
        console.log(`✅ Audio saved to: ${outPath}\n`);
      } catch (err) {
        console.log(`❌ TTS Error: ${err.message}\n`);
      }
      return promptUser();
    }

    let imageSource = null;
    let cleanPrompt = text;
    if (text.startsWith('/image')) {
      const parts = text.split(' ');
      imageSource = parts[1];
      cleanPrompt = parts.slice(2).join(' ') || 'Tolong jelaskan dan ceritakan tentang gambar ini secara detail!';
      console.log(`🔍 Analyzing image: ${imageSource}...`);
    }

    try {
      const response = await getAIResponse(sessionId, cleanPrompt, {
        username: 'User',
        botName,
        languageMode: currentLang,
        persona: currentPersona,
        image: imageSource,
        isVoice: false,
      });

      const emotionTag = response.emotion ? `\x1b[35m[${response.emotion}]\x1b[0m ` : '';
      console.log(`\n\x1b[32m${botName} (${response.provider}):\x1b[0m ${emotionTag}${response.cleanDisplay}\n`);
    } catch (err) {
      console.log(`\x1b[31mError:\x1b[0m ${err.message}\n`);
    }

    promptUser();
  });
}

promptUser();
