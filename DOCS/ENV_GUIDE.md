# Environment Setup and API Keys

This guide explains how to configure Kanojo AI and where to create the credentials it uses. The interactive setup wizard is the easiest way to create a local `.env` file:

```bash
npm install
npm run setup
```

The wizard asks for a Discord bot token, one AI provider key, and a default reply language. It prints the official key pages below as part of setup. It creates `.env` with private file permissions and will not overwrite an existing file.

## Official credential pages

| Service | Used for | Create credentials |
| --- | --- | --- |
| Discord | Bot login token | [Discord Developer Portal](https://discord.com/developers/applications) |
| Groq | Chat and speech recognition | [Groq API Keys](https://console.groq.com/keys) |
| Google Gemini | Chat and image analysis | [Google AI Studio](https://aistudio.google.com/app/apikey) |
| OpenAI | Chat and speech recognition | [OpenAI API Keys](https://platform.openai.com/api-keys) |
| DeepSeek | Chat | [DeepSeek API Keys](https://platform.deepseek.com/api_keys) |
| OpenRouter | Multiple AI models | [OpenRouter Keys](https://openrouter.ai/keys) |
| xKiro | OpenAI-compatible AI gateway | [xKiro API Keys](https://xkiro.com/dashboard/api/keys) |
| ElevenLabs | Optional premium text-to-speech | [ElevenLabs](https://elevenlabs.io/) |

Edge-TTS is enabled by default and does not require an API key. ElevenLabs is optional.

## Create and invite a Discord bot

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications).
2. Open **Bot**, create or reset the bot token, and copy it into the setup wizard when prompted. Treat this token like a password.
3. Enable the Gateway Intents required by the bot: **Message Content Intent**, **Server Members Intent**, and **Presence Intent**.
4. Under **OAuth2 → URL Generator**, select the `bot` and `applications.commands` scopes. Choose the permissions the bot needs in your server, then use the generated invite link.

## Choose a provider

The bot needs one Discord token and at least one AI provider key. Choose a provider in the setup wizard and create its key from the official link above. The wizard saves the key under the matching setting (`GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `DEEPSEEK_API_KEY`, `OPENROUTER_API_KEY`, or `XKIRO_API_KEY`). You can add other provider keys to `.env` later for fallback use.

For xKiro, the default API endpoint is `https://api.xkiro.com/v1`; you usually do not need to change `XKIRO_BASE_URL`.

## Default reply language

The wizard lets you choose the bot's default reply language:

| Value | Language |
| --- | --- |
| `en` | English (default) |
| `id` | Indonesian |
| `jp` | Japanese |
| `auto` | Detect the conversation language |

Change `DEFAULT_LANGUAGE` in `.env` whenever you want. Users can also switch language with the bot's `/mode` command.

## Manual setup

If you prefer not to use the wizard, copy the template and edit it:

```bash
cp .env.example .env
```

Set `DISCORD_TOKEN`, `AI_PROVIDER`, the API key for that provider, and `DEFAULT_LANGUAGE`. The remaining settings have defaults in the application.

## Keep credentials private

- Keep `.env` on your deployment host and never commit it or paste its contents into issues, chat, or screenshots.
- `.env` is ignored by Git. `.env.example` contains placeholders and is safe to share.
- If a credential has been exposed, revoke it in the provider dashboard and create a replacement.
