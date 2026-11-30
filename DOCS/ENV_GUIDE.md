# 🔑 Panduan Lengkap Mendapatkan Token & API Key (ENV Guide)

Dokumen ini memuat daftar lengkap tautan resmi, langkah pendaftaran, dan tips untuk mendapatkan semua token dan API key yang digunakan oleh **Kanojo AI**.

---

## 📋 Daftar Cepat Tempat Mendapatkan API Key

| Layanan | Kategori | Biaya | Link Registrasi & Buat API Key |
| :--- | :--- | :--- | :--- |
| **Discord Bot** | Bot Platform | **Gratis** | [Discord Developer Portal](https://discord.com/developers/applications) |
| **Groq Cloud** | STT & LLM Cepat (<300ms) | **Gratis** (Tingkat kuota sangat lega) | [Groq Console API Keys](https://console.groq.com/keys) |
| **Google Gemini** | LLM & Vision Multimodal | **Gratis** (Hingga 15 RPM / jutaan token) | [Google AI Studio](https://aistudio.google.com/app/apikey) |
| **OpenAI** | LLM (GPT-4o, Whisper) | Berbayar (Pay-per-use) | [OpenAI API Keys](https://platform.openai.com/api-keys) |
| **DeepSeek** | LLM Reasoning Hemat | Berbayar Sangat Murah | [DeepSeek Platform](https://platform.deepseek.com/api_keys) |
| **OpenRouter** | Akses Multi-Model (Claude, Llama, Qwen) | Tersedia Model Gratis & Berbayar | [OpenRouter Keys](https://openrouter.ai/keys) |
| **xKiro** | Gateway OpenAI-compatible, banyak model | Free dan berbayar sesuai akun | [xKiro API Keys](https://xkiro.com/dashboard/api/keys) |
| **ElevenLabs** | TTS Voice Ultra-Realistis | Gratis 10.000 karakter/bln | [ElevenLabs](https://elevenlabs.io/) |
| **Microsoft Edge-TTS**| TTS Alami Multi-Bahasa | **100% Gratis Tanpa API Key** | *Sudah langsung aktif di bot!* |

## 🔗 Link Alat Resmi

| Alat | Link | Kegunaan |
|---|---|---|
| Node.js | [nodejs.org](https://nodejs.org/) | Menjalankan bot JavaScript |
| Termux | [termux.dev](https://termux.dev/) | Menjalankan bot di Android |
| Git | [git-scm.com](https://git-scm.com/) | Clone dan update source code |
| GitHub | [github.com](https://github.com/) | Menyimpan source code dan release |
| Discord Developer Portal | [discord.com/developers/applications](https://discord.com/developers/applications) | Membuat bot dan mengambil token |
| Discord Permissions Calculator | [discordapi.com/permissions](https://discordapi.com/permissions.html) | Menghitung permission invite bot |
| Groq Console | [console.groq.com/keys](https://console.groq.com/keys) | AI cepat dan speech-to-text |
| Google AI Studio | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) | Gemini text dan vision |
| OpenAI Platform | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) | GPT dan Whisper |
| DeepSeek Platform | [platform.deepseek.com/api_keys](https://platform.deepseek.com/api_keys) | AI reasoning dan chat |
| OpenRouter | [openrouter.ai/keys](https://openrouter.ai/keys) | Banyak model melalui satu API |
| xKiro API Docs | [docs.xkiro.com/api/overview](https://docs.xkiro.com/api/overview) | Gateway model AI OpenAI-compatible |
| ElevenLabs | [elevenlabs.io](https://elevenlabs.io/) | TTS suara natural tambahan |
| VTube Studio | [denchisoft.com](https://denchisoft.com/) | Integrasi model Live2D |

### Penjelasan singkat

- **Discord Token**: identitas bot. Wajib untuk login Discord.
- **GROQ_API_KEY**: provider utama cepat untuk chat dan voice.
- **GEMINI_API_KEY**: cocok untuk vision dan analisis gambar.
- **OPENAI_API_KEY**: provider alternatif berbayar.
- **DEEPSEEK_API_KEY**: provider chat/reasoning alternatif.
- **OPENROUTER_API_KEY**: akses banyak model dari satu endpoint.
- **XKIRO_API_KEY**: akses gateway xKiro memakai format OpenAI-compatible. Buat key dari dashboard xKiro, bukan memakai password akun.
- **ELEVENLABS_API_KEY**: TTS premium opsional. Edge-TTS tidak perlu key.
- **VTS settings**: opsional untuk menggerakkan avatar Live2D.

Provider AI tidak harus diisi semua. Isi Discord token dan minimal satu API key AI. xKiro memakai endpoint `https://api.xkiro.com/v1` melalui `XKIRO_BASE_URL`.

## ⚡ Setup tercepat

```bash
cd AI-KANOJO-DISCORD
npm install
cp .env.example .env
```

Isi tiga nilai ini:

```env
DISCORD_TOKEN=token_bot_discord
AI_PROVIDER=xkiro
XKIRO_API_KEY=key_xkiro
```

Lalu jalankan:

```bash
npm start
```

Tidak perlu mengisi semua provider. Tambahkan provider lain hanya jika ingin fallback.

---

## 🛠️ Langkah Demi Langkah Memperoleh Kunci API

### 1. Discord Bot Token
1. Buka [Discord Developer Portal](https://discord.com/developers/applications).
2. Login dengan akun Discord Anda.
3. Klik tombol **New Application**, beri nama (contoh: `Kanojo AI`).
4. Buka tab **Bot**:
   - Klik **Reset Token** dan salin string token tersebut. Tempelkan ke `DISCORD_TOKEN` di file `.env`.
   - Scroll ke bagian **Privileged Gateway Intents**, centang:
     - ✅ **Presence Intent**
     - ✅ **Server Members Intent**
     - ✅ **Message Content Intent**
   - Klik **Save Changes**.
5. Buka tab **OAuth2 -> URL Generator**:
   - Di bagian **Scopes**: centang `bot` dan `applications.commands`.
   - Di bagian **Bot Permissions**: centang `Administrator` (atau minimal: `Send Messages`, `Embed Links`, `Attach Files`, `Connect`, `Speak`, `Use Voice Activity`, `Read Message History`).
   - Salin tautan yang muncul di bagian paling bawah, buka di browser, lalu undang bot ke server Discord Anda.

---

### 2. Groq API Key (Rekomendasi Voice Terbaik - Gratis!)
Groq menggunakan LPU (Language Processing Unit) khusus yang menghasilkan latensi di bawah 300ms, sempurna untuk percakapan suara real-time.
1. Kunjungi [Groq Cloud Console](https://console.groq.com/).
2. Login menggunakan akun Google atau GitHub.
3. Masuk ke menu [API Keys](https://console.groq.com/keys).
4. Klik **Create API Key**, beri nama bebas (misal: `Kanojo-Voice`), lalu salin key yang berawalan `gsk_...`.
5. Tempelkan ke `GROQ_API_KEY=` di file `.env`.

> [!TIP]
> **Key Rotation**: Jika Anda memiliki beberapa akun atau key, Anda bisa memasukkannya sekaligus di `GROQ_API_KEYS=key1,key2,key3`. Bot akan merotasi key secara otomatis jika kuota salah satu key sedang limit!

---

### 3. Google Gemini API Key (Vision & Multimodal Cerdas - Gratis!)
Gemini 2.0 Flash dan 1.5 Flash sangat handal untuk menganalisis gambar/foto (Vision) serta percakapan teks panjang dengan kuota gratis.
1. Buka [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Login dengan akun Google.
3. Klik **Create API key** -> Pilih project atau buat project baru.
4. Salin API Key yang dihasilkan.
5. Tempelkan ke `GEMINI_API_KEY=` di file `.env`.

---

### 4. OpenRouter API Key (Pusat Segala Model AI)
OpenRouter menyediakan satu API tunggal untuk ratusan model: Claude 3.5 Sonnet, LLaMA 3.3, Mistral, Qwen, dll.
1. Kunjungi [OpenRouter](https://openrouter.ai/).
2. Klik tombol **Sign In** dengan Google / GitHub / Metamask.
3. Buka halaman [Keys](https://openrouter.ai/keys).
4. Klik **Create Key**, beri nama, lalu salin token `sk-or-v1-...`.
5. Tempelkan ke `OPENROUTER_API_KEY=` di `.env`.
6. Tentukan model yang diinginkan di `OPENROUTER_MODEL=` (contoh: `meta-llama/llama-3.3-70b-instruct` atau model gratis `:free`).

---

### 5. DeepSeek API Key (Penalaran AI Super Murah)
1. Buka [DeepSeek Platform](https://platform.deepseek.com/).
2. Daftar atau login akun.
3. Buka menu **API Keys** di bilah navigasi kiri.
4. Buat kunci baru dan salin ke `DEEPSEEK_API_KEY=` di `.env`.

---

### 6. OpenAI API Key (GPT-4o & Whisper)
1. Buka [OpenAI API Portal](https://platform.openai.com/api-keys).
2. Buat API key baru (`sk-...`).
3. Tempelkan ke `OPENAI_API_KEY=` di `.env`.

---

### 7. ElevenLabs API Key (TTS Suara Alami Manusia)
ElevenLabs adalah opsi tambahan jika Anda menginginkan suara ultra-realistis:
1. Buka [ElevenLabs.io](https://elevenlabs.io/).
2. Buat akun gratis (mendapat 10.000 karakter per bulan).
3. Klik ikon profil di kiri bawah -> **Profile + API key**.
4. Salin API Key ke `ELEVENLABS_API_KEY=` di `.env`.
5. ID suara default sudah terisi di `.env.example`, atau Anda bisa memilih suara favorit di menu *Voices*.

---

### 8. Microsoft Edge-TTS (Gratis & Siap Pakai)
- **Tidak memerlukan API Key sama sekali!**
- Bot sudah terkonfigurasi menggunakan Edge-TTS secara default (`TTS_PROVIDER=edge-tts`).
- Mendukung suara bahasa Indonesia:
  - `id-ID-GadisNeural` (perempuan)
  - `id-ID-ArdiNeural` (laki-laki)
- Mendukung suara bahasa Inggris:
  - `en-US-AnaNeural`, `en-US-JennyNeural`, `en-US-GuyNeural`
- Mendukung suara bahasa Jepang:
  - `ja-JP-NanamiNeural` (anime girl), `ja-JP-KeitaNeural`

---

## 🔒 Tips Keamanan Penting Sebelum Upload ke GitHub!
> [!CAUTION]
> **JANGAN PERNAH** meng-commit file `.env` asli yang berisi token Anda ke repositori publik!
> Pastikan `.env` terdaftar di dalam `.gitignore`. Hanya bagikan file `.env.example` ke publik.
