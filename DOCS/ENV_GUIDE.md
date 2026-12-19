# Environment Setup and API Keys

This guide explains how to configure Kanojo AI and where to create the credentials it uses. The interactive setup wizard is the easiest way to create a local `.env` file:

```bash
npm install
npm run setup
```

The wizard reads `.env.example` as its template, fills in the values you provide, and preserves the template's remaining settings. It asks for a Discord bot token, AI chat provider, voice input/output options, and a default reply language. It prints the official key pages below as part of setup, creates `.env` with private file permissions, and will not overwrite an existing file.

## Official credential pages

| Service | Used for | Create credentials |
| --- | --- | --- |
| Discord | Bot login token | [Discord Developer Portal](https://discord.com/developers/applications) |
| Groq | Chat, image analysis, and Whisper speech-to-text | [Groq API Keys](https://console.groq.com/keys) |
| Google Gemini | Chat and image analysis | [Google AI Studio](https://aistudio.google.com/app/apikey) |
| OpenAI | Chat and speech recognition | [OpenAI API Keys](https://platform.openai.com/api-keys) |
| DeepSeek | Chat | [DeepSeek API Keys](https://platform.deepseek.com/api_keys) |
| OpenRouter | Multiple AI models | [OpenRouter Keys](https://openrouter.ai/keys) |
| xKiro | OpenAI-compatible AI gateway | [xKiro API Keys](https://xkiro.com/dashboard/api/keys) |
| ElevenLabs | Optional premium text-to-speech | [ElevenLabs](https://elevenlabs.io/) |

Groq handles chat, image analysis, and Whisper speech-to-text. **Groq does not provide speech output in this application.** Speech output uses free Edge-TTS by default. ElevenLabs can be selected as the primary text-to-speech service and Edge-TTS remains its fallback; an ElevenLabs key is optional if you use Edge-TTS.

## Create and invite a Discord bot

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications).
2. Open **Bot**, create or reset the bot token, and copy it into the setup wizard when prompted. Treat this token like a password.
3. Enable the Gateway Intents required by the bot: **Message Content Intent**, **Server Members Intent**, and **Presence Intent**.
4. Under **OAuth2 → URL Generator**, select the `bot` and `applications.commands` scopes. Choose the permissions the bot needs in your server, then use the generated invite link.

## Choose a provider

The bot needs one Discord token and at least one AI provider key. Choose a provider in the setup wizard and create its key from the official link above. The wizard saves the key under the matching setting (`GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `DEEPSEEK_API_KEY`, `OPENROUTER_API_KEY`, or `XKIRO_API_KEY`). Optional provider keys can be added during setup or later for chat fallback. Comma-separated `*_API_KEYS` variables are also available for key rotation.

Voice input first uses Groq Whisper when a Groq key is configured, then OpenAI Whisper when an OpenAI key is configured, and finally the free Google Web Speech fallback. If you choose a provider other than Groq, the wizard offers to configure a separate Groq key for voice input.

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

## Optional settings

- **Custom backup endpoint:** The wizard can configure an OpenAI-compatible Chat Completions URL, model, and optional key. This provider is used for text chat fallback.
- **VTube Studio:** The wizard can enable the local WebSocket connection and set its host and port. VTube Studio must be running on the machine or network host that the bot can reach.
- **Bot profile:** The wizard also lets you set the display name, command prefix, and optional Discord owner ID.
- **Android TV:** `ANDROID_TV_IP` can be edited in `.env` to point to an ADB-enabled TV or set-top box. This integration requires ADB on the host.

Model names, voice names, timeout, persona, and other advanced options are included in the generated `.env` and can be edited there. See `.env.example` for their defaults.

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
