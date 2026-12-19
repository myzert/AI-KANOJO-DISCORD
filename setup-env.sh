#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="$ROOT_DIR/.env"
TEMPLATE="$ROOT_DIR/.env.example"

if [[ -e "$ENV_FILE" ]]; then
  printf 'A .env file already exists. It was left unchanged.\nBack it up or remove it before running setup again.\n'
  exit 1
fi
if [[ ! -f "$TEMPLATE" ]]; then
  printf 'Cannot find .env.example. Run this script from the project repository.\n' >&2
  exit 1
fi

printf '%s\n' 'Kanojo AI environment setup' '' \
  'Discord bot token: https://discord.com/developers/applications' \
  'AI provider keys:' \
  '  Groq:       https://console.groq.com/keys (chat, vision, and Whisper speech-to-text)' \
  '  Gemini:     https://aistudio.google.com/app/apikey' \
  '  OpenAI:     https://platform.openai.com/api-keys (chat and Whisper speech-to-text)' \
  '  DeepSeek:   https://platform.deepseek.com/api_keys' \
  '  OpenRouter: https://openrouter.ai/keys' \
  '  xKiro:      https://xkiro.com/dashboard/api/keys' \
  '  ElevenLabs: https://elevenlabs.io/ (optional text-to-speech)' \
  '' 'Groq provides speech-to-text, not text-to-speech. TTS uses Edge-TTS by default; ElevenLabs is optional.' ''

read -r -s -p 'Discord bot token (input is hidden): ' DISCORD_TOKEN
printf '\n'

printf '%s\n' 'Choose the primary AI chat provider:' \
  '  1) Groq' '  2) Gemini' '  3) OpenAI' '  4) DeepSeek' \
  '  5) OpenRouter' '  6) xKiro' '  7) Custom OpenAI-compatible backup endpoint'
read -r -p 'Provider [1-7, default 1]: ' PROVIDER_CHOICE

declare -A PROVIDER_KEY=([groq]=GROQ_API_KEY [gemini]=GEMINI_API_KEY [openai]=OPENAI_API_KEY \
  [deepseek]=DEEPSEEK_API_KEY [openrouter]=OPENROUTER_API_KEY [xkiro]=XKIRO_API_KEY)
declare -A API_KEYS=()
case "${PROVIDER_CHOICE:-1}" in
  1) AI_PROVIDER=groq ;;
  2) AI_PROVIDER=gemini ;;
  3) AI_PROVIDER=openai ;;
  4) AI_PROVIDER=deepseek ;;
  5) AI_PROVIDER=openrouter ;;
  6) AI_PROVIDER=xkiro ;;
  7) AI_PROVIDER=backup ;;
  *) printf 'Invalid provider choice. No .env file was created.\n' >&2; exit 1 ;;
esac

if [[ "$AI_PROVIDER" == backup ]]; then
  read -r -p 'OpenAI-compatible chat completions URL: ' BACKUP_API_URL
  read -r -p 'Model name [gpt-3.5-turbo]: ' BACKUP_MODEL
  BACKUP_MODEL="${BACKUP_MODEL:-gpt-3.5-turbo}"
  read -r -s -p 'Endpoint API key (input is hidden; leave blank if not required): ' BACKUP_API_KEY
  printf '\n'
else
  read -r -s -p "${AI_PROVIDER} API key (input is hidden): " PRIMARY_KEY
  printf '\n'
  API_KEYS["$AI_PROVIDER"]="$PRIMARY_KEY"
  BACKUP_API_URL=''
  BACKUP_API_KEY=''
  BACKUP_MODEL='gpt-3.5-turbo'
fi

# Groq Whisper powers voice input even when another provider handles chat.
if [[ "$AI_PROVIDER" != groq ]]; then
  read -r -s -p 'Optional Groq API key for voice speech-to-text (Enter to skip): ' GROQ_STT_KEY
  printf '\n'
  if [[ -n "$GROQ_STT_KEY" ]]; then API_KEYS[groq]="$GROQ_STT_KEY"; fi
else
  GROQ_STT_KEY=''
fi

# OpenAI Whisper is the paid speech-to-text fallback after Groq.
if [[ "$AI_PROVIDER" != openai ]]; then
  read -r -s -p 'Optional OpenAI API key for speech-to-text fallback (Enter to skip): ' OPENAI_STT_KEY
  printf '\n'
  if [[ -n "$OPENAI_STT_KEY" ]]; then API_KEYS[openai]="$OPENAI_STT_KEY"; fi
else
  OPENAI_STT_KEY=''
fi

read -r -p 'Add other AI provider keys for chat fallback? [y/N]: ' ADD_FALLBACKS
if [[ "$ADD_FALLBACKS" =~ ^[Yy]$ ]]; then
  for provider in gemini groq openai openrouter deepseek xkiro; do
    [[ "$provider" == "$AI_PROVIDER" || -n "${API_KEYS[$provider]:-}" ]] && continue
    read -r -s -p "Optional ${provider} API key (Enter to skip): " EXTRA_KEY
    printf '\n'
    [[ -n "$EXTRA_KEY" ]] && API_KEYS["$provider"]="$EXTRA_KEY"
  done
fi

printf '%s\n' 'Choose text-to-speech:' '  1) Edge-TTS (free, default)' '  2) ElevenLabs (requires an API key; Edge-TTS remains the fallback)'
read -r -p 'TTS provider [1-2, default 1]: ' TTS_CHOICE
case "${TTS_CHOICE:-1}" in
  1) TTS_PROVIDER=edge-tts; ELEVENLABS_API_KEY='' ;;
  2)
    TTS_PROVIDER=elevenlabs
    read -r -s -p 'ElevenLabs API key (input is hidden): ' ELEVENLABS_API_KEY
    printf '\n'
    if [[ -z "$ELEVENLABS_API_KEY" ]]; then
      printf 'An ElevenLabs key is required for this selection. No .env file was created.\n' >&2
      exit 1
    fi
    ;;
  *) printf 'Invalid TTS choice. No .env file was created.\n' >&2; exit 1 ;;
esac

printf '%s\n' 'Choose the bot default reply language:' \
  '  1) English' '  2) Indonesian' '  3) Japanese' '  4) Automatic detection'
read -r -p 'Language [1-4, default 1]: ' LANGUAGE_CHOICE
case "${LANGUAGE_CHOICE:-1}" in
  1) DEFAULT_LANGUAGE=en ;;
  2) DEFAULT_LANGUAGE=id ;;
  3) DEFAULT_LANGUAGE=jp ;;
  4) DEFAULT_LANGUAGE=auto ;;
  *) printf 'Invalid language choice. No .env file was created.\n' >&2; exit 1 ;;
esac

read -r -p 'Enable optional VTube Studio / Live2D motion integration? [y/N]: ' VTS_CHOICE
if [[ "$VTS_CHOICE" =~ ^[Yy]$ ]]; then
  VTS_ENABLED=true
  read -r -p 'VTube Studio host [localhost]: ' VTS_HOST
  read -r -p 'VTube Studio port [8001]: ' VTS_PORT
  VTS_HOST="${VTS_HOST:-localhost}"
  VTS_PORT="${VTS_PORT:-8001}"
else
  VTS_ENABLED=false
  VTS_HOST=localhost
  VTS_PORT=8001
fi

read -r -p 'Bot display name [Kanojo AI]: ' BOT_NAME
read -r -p 'Bot command prefix [!]: ' PREFIX
read -r -p 'Optional Discord owner user ID (Enter to skip): ' OWNER_ID
if [[ "$AI_PROVIDER" != backup ]]; then
  read -r -p 'Optional custom backup API URL (Enter to skip): ' OPTIONAL_BACKUP_URL
  if [[ -n "$OPTIONAL_BACKUP_URL" ]]; then
    BACKUP_API_URL="$OPTIONAL_BACKUP_URL"
    read -r -p 'Backup model [gpt-3.5-turbo]: ' BACKUP_MODEL
    BACKUP_MODEL="${BACKUP_MODEL:-gpt-3.5-turbo}"
    read -r -s -p 'Optional backup API key (input is hidden): ' BACKUP_API_KEY
    printf '\n'
  fi
fi

BOT_NAME="${BOT_NAME:-Kanojo AI}"
PREFIX="${PREFIX:-!}"
BACKUP_API_URL="${BACKUP_API_URL:-}"
BACKUP_API_KEY="${BACKUP_API_KEY:-}"
BACKUP_MODEL="${BACKUP_MODEL:-gpt-3.5-turbo}"

for secret in "$DISCORD_TOKEN" "$BACKUP_API_KEY" "$ELEVENLABS_API_KEY" "${API_KEYS[groq]:-}" "${API_KEYS[gemini]:-}" "${API_KEYS[openai]:-}" "${API_KEYS[deepseek]:-}" "${API_KEYS[openrouter]:-}" "${API_KEYS[xkiro]:-}"; do
  if [[ "$secret" == *$'\n'* ]]; then
    printf 'Credentials cannot contain line breaks. No .env file was created.\n' >&2
    exit 1
  fi
done

if [[ -z "$DISCORD_TOKEN" ]]; then
  printf 'A Discord token is required. No .env file was created.\n' >&2
  exit 1
fi
if [[ "$AI_PROVIDER" != backup && -z "${API_KEYS[$AI_PROVIDER]:-}" ]]; then
  printf 'An API key for the selected AI provider is required. No .env file was created.\n' >&2
  exit 1
fi
if [[ "$AI_PROVIDER" == backup && -z "$BACKUP_API_URL" ]]; then
  printf 'A backup endpoint URL is required. No .env file was created.\n' >&2
  exit 1
fi

dotenv_quote() {
  local value="$1"
  value="${value//\\/\\\\}"
  value="${value//\"/\\\"}"
  printf '"%s"' "$value"
}

umask 077
{
  printf '# Generated by setup-env.sh. Keep this file private.\n'
  printf 'DISCORD_TOKEN=%s\n' "$(dotenv_quote "$DISCORD_TOKEN")"
  printf 'BOT_NAME=%s\nPREFIX=%s\nOWNER_ID=%s\n' "$(dotenv_quote "$BOT_NAME")" "$(dotenv_quote "$PREFIX")" "$(dotenv_quote "$OWNER_ID")"
  printf 'AI_PROVIDER=%s\nAI_TIMEOUT_MS=30000\n' "$AI_PROVIDER"
  for provider in groq gemini openai deepseek openrouter xkiro; do
    key_name="${PROVIDER_KEY[$provider]}"
    printf '%s=%s\n' "$key_name" "$(dotenv_quote "${API_KEYS[$provider]:-}")"
  done
  printf 'GROQ_API_KEYS=\nGEMINI_API_KEYS=\nOPENAI_API_KEYS=\nDEEPSEEK_API_KEYS=\nOPENROUTER_API_KEYS=\nXKIRO_API_KEYS=\n'
  cat <<'ENV_DEFAULTS'
GROQ_MODEL=qwen/qwen3.8-27b
GROQ_VISION_MODEL=llama-3.2-11b-vision-preview
GEMINI_MODEL=gemini-2.0-flash
OPENAI_MODEL=gpt-4o-mini
DEEPSEEK_MODEL=deepseek-chat
OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct
XKIRO_MODEL=deepseek/deepseek-v4.1-flash
XKIRO_BASE_URL=https://api.xkiro.com/v1
ENV_DEFAULTS
  printf 'BACKUP_API_URL=%s\nBACKUP_API_KEY=%s\nBACKUP_MODEL=%s\n' "$(dotenv_quote "$BACKUP_API_URL")" "$(dotenv_quote "$BACKUP_API_KEY")" "$(dotenv_quote "$BACKUP_MODEL")"
  printf 'DEFAULT_LANGUAGE=%s\nAI_PERSONA=default\nAI_PERSONALITY=\n' "$DEFAULT_LANGUAGE"
  printf 'TTS_PROVIDER=%s\nTTS_VOICE_ID=id-ID-GadisNeural\nTTS_VOICE_EN=en-US-AnaNeural\nTTS_VOICE_JP=ja-JP-NanamiNeural\n' "$TTS_PROVIDER"
  printf 'ELEVENLABS_API_KEY=%s\nELEVENLABS_VOICE_ID=pFZP5JQG7iQjIQuC4Bku\nELEVENLABS_VOICE_JP=EXAVITQu4vr4xnSDxMaL\nELEVENLABS_VOICE_EN=21m00Tcm4TlvDq8ikWAM\n' "$(dotenv_quote "$ELEVENLABS_API_KEY")"
  printf 'VTS_ENABLED=%s\nVTS_HOST=%s\nVTS_PORT=%s\nVTS_AUTH_TOKEN=\n' "$VTS_ENABLED" "$(dotenv_quote "$VTS_HOST")" "$VTS_PORT"
  printf 'DYNAMIC_PRESENCE=true\nANDROID_TV_IP=192.168.1.5:5555\n'
} > "$ENV_FILE"

printf '\nCreated a complete .env file with restricted permissions.\n'
printf 'Groq enables Whisper voice input; Edge-TTS is free speech output, with ElevenLabs as an optional fallback.\n'
printf 'You can edit .env later. Install dependencies with npm install, then run npm start.\n'
