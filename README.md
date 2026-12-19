<div align="center">

# 🌸 Kanojo AI (彼女AI) — MyZert
### *Next-Gen Multilingual Voice & Multimodal Vision Companion Bot*

[![Node.js Version](https://img.shields.io/badge/Node.js-v18%2B%20%7C%20v22%2B-brightgreen.svg)](https://nodejs.org)
[![Discord.js](https://img.shields.io/badge/Discord.js-v14-blue.svg)](https://discord.js.org)
[![Edge-TTS](https://img.shields.io/badge/TTS-Edge--TTS%20(Free)-informational.svg)](https://github.com/rany2/edge-tts)
[![Multi-Provider](https://img.shields.io/badge/AI-Groq%20%7C%20Gemini%20%7C%20OpenAI%20%7C%20DeepSeek-orange.svg)](#-dukungan-multi-ai-provider)
[![License](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)

*Bot Discord & Asisten Interaktif dengan percakapan suara real-time (Voice Channel), analisis gambar multimodal (Vision), Text-to-Speech multi-bahasa alami, deteksi emosi & integrasi gerakan model Live2D VTube Studio, serta dukungan CLI.*

[💬 Join Discord MyZert](https://discord.gg/2Kt2FFbpMg) • [Support & apresiasi](https://sociabuzz.com/myzert/tribe) • [🔑 ENV/API Guide](DOCS/ENV_GUIDE.md) • [✨ Fitur](#-fitur-utama)

---

</div>

## 🔗 Link Alat dan Bantuan

Semua link resmi, fungsi alat, dan panduan mendapatkan key tersedia di [DOCS/ENV_GUIDE.md](DOCS/ENV_GUIDE.md).

- Komunitas dan bantuan: [Discord MyZert](https://discord.gg/2Kt2FFbpMg)
- Dukungan proyek: [Sociabuzz MyZert](https://sociabuzz.com/myzert/tribe)
- Source code: [GitHub](https://github.com/myzert/AI-KANOJO-DISCORD)
- Runtime JavaScript: [Node.js](https://nodejs.org/)
- Android terminal: [Termux](https://termux.dev/)

## 🌟 Mengapa Kanojo AI Berbeda?

1. **Nama & Identitas Dinamis**: Nama bot tidak kaku! Bot otomatis menyesuaikan dengan nama display bot di Discord atau konfigurasi `BOT_NAME`.
2. **Personalisasi Bebas & Bersih**: Kepribadian tidak di-hardcode ke dalam kode sumber. Tersedia opsi kosong atau konfigurasi bebas di `.env` dengan preset persona siap pakai (*Default, Anime Girl, Tsundere, Kuudere, Maid, Assistant, Yuri*).
3. **Multi-AI Provider & Auto Failover**: Mendukung **Groq, Google Gemini, OpenAI (GPT-4o), DeepSeek, dan OpenRouter**. Jika satu API limit atau mengalami gangguan, sistem otomatis beralih (*fallback cascade*) ke provider cadangan tanpa henti.
4. **Key Rotation**: Masukkan banyak API key sekaligus (`GROQ_API_KEYS=key1,key2,key3`) untuk menghindari rate limit.
5. **Percakapan Multilingual Alami**: Memahami dan membalas dalam Bahasa Indonesia (santai/gaul), English, atau Bahasa Jepang sesuai lawan bicara atau preferensi Anda.
6. **Voice Channel Real-Time**: Berbicara langsung dua arah di Voice Channel Discord dengan latensi rendah (<300ms via Groq Whisper).
7. **Vision & Analisis Gambar**: Mengirim gambar atau foto ke chat akan langsung dianalisis oleh model multimodal (Gemini / GPT-4o / Groq Vision).
8. **Deteksi Emosi & Gerakan (Live2D / VTube Studio)**: Mendeteksi tag emosi (*happy, blush, surprised, angry, dll.*) dan dapat memicu ekspresi avatar Live2D di VTube Studio via WebSocket!
9. **Multi-Language TTS**: Edge-TTS gratis sebagai default, atau ElevenLabs sebagai pilihan utama dengan fallback ke Edge-TTS.
10. **Multi-App Ready**: Bisa dijalankan sebagai Bot Discord lengkap maupun melalui terminal interaktif (**Interactive CLI Mode**).

---

## ⚡ Fitur Utama

| Fitur | Deskripsi |
| :--- | :--- |
| 🎙️ **Full-Duplex Voice** | Mendengarkan dan berbicara di Discord Voice Channel secara lancar. |
| 👁️ **Multimodal Vision** | Upload gambar/foto di chat atau mention bot untuk dianalisis dan dibahas bersama. |
| 🗣️ **Natural TTS** | Suara Indonesia (`id-ID-GadisNeural`, `id-ID-ArdiNeural`), English (`en-US-AnaNeural`), & Jepang (`ja-JP-NanamiNeural`). |
| 🎧 **Smart STT** | Groq Whisper Large v3 Turbo (super cepat) dengan fallback Google Web Speech. |
| 🎭 **Persona Switcher** | Ganti gaya kepribadian secara instan kapan saja melalui command `/persona`. |
| 🎯 **Target Focus** | Fitur untuk mengunci pendengaran bot hanya ke 1 orang tertentu di voice channel yang ramai. |
| 🖥️ **Interactive CLI** | Ngobrol, tes Vision gambar lokal/URL, dan tes audio TTS langsung dari terminal tanpa perlu Discord. |

---

## 🛠️ Setup & Installation

### 1. Clone the Repository & Install Dependencies
```bash
git clone https://github.com/myzert/AI-KANOJO-DISCORD.git
cd AI-KANOJO-DISCORD
npm install
```

Never commit credentials or share your `.env` file.

> **Android Termux users:** install the required packages:
> ```bash
> pkg update && pkg install nodejs ffmpeg python
> ```

### 2. Generate `.env` Automatically

Run the setup wizard:

```bash
npm run setup
```

It asks for your Discord token, AI provider and API key, voice input/output options, and the bot's default language. It prints official credential links during setup. Groq provides chat and Whisper speech-to-text; speech output uses Edge-TTS or optional ElevenLabs. Choose English (`en`), Indonesian (`id`), Japanese (`jp`), or automatic detection (`auto`). You can change `DEFAULT_LANGUAGE` in `.env` at any time.

The wizard creates `.env` with restricted file permissions and will not overwrite an existing file. For manual setup, copy `.env.example` to `.env`. See the [Environment Setup Guide](DOCS/ENV_GUIDE.md) for provider links and instructions.

### Quick xKiro Setup

```env
AI_PROVIDER=xkiro
XKIRO_API_KEY=your_xkiro_key
XKIRO_BASE_URL=https://api.xkiro.com/v1
XKIRO_MODEL=deepseek/deepseek-v4.1-flash
```

Get a key from [xKiro API Keys](https://xkiro.com/dashboard/api/keys). The API endpoint is already set in `.env.example`.

---

## 🚀 Menjalankan Bot

### Mode Discord Bot (Lengkap)
```bash
npm start
```
Bot akan online di Discord, mendaftarkan slash command secara otomatis, dan memperbarui status aktivitas dinamisnya.

### Mode Interactive CLI (Uji Coba Cepat Tanpa Discord)
Ingin mencoba percakapan AI, tes analisis gambar Vision, atau menguji suara TTS tanpa membuka Discord?
```bash
npm run cli
```
Di dalam terminal CLI:
- Ketik teks biasa untuk mengobrol.
- Ketik `/image <url-atau-path-gambar> [pertanyaan]` untuk menguji kemampuan Vision.
- Ketik `/tts <kalimat>` untuk menghasilkan file suara MP3.
- Ketik `/mode <id|en|jp|auto>` untuk mengubah bahasa.
- Ketik `/persona <nama_persona>` untuk mengganti karakter.
- Ketik `/clear` untuk mereset ingatan.

---

## 💬 Daftar Perintah Lengkap

### Slash Commands (Discord)
- `/join [target] [mode] [persona]` : Memanggil bot ke Voice Channel Anda. Bisa langsung memilih target user, bahasa, dan persona.
- `/leave` : Mengeluarkan bot dari Voice Channel.
- `/chat <pesan> [gambar]` : Mengobrol dengan bot via pesan teks atau menyertakan gambar untuk dianalisis (Vision).
- `/mode <auto | id | en | jp>` : Mengubah mode bahasa bot secara langsung.
- `/persona <tipe>` : Mengganti kepribadian (*Default, Anime Girl, Tsundere, Kuudere, Maid, Assistant, Yuri*).
- `/tts <teks> [bahasa]` : Menghasilkan file audio MP3 dari teks dan mengirimkannya ke chat.
- `/target [user]` : Mengunci fokus pendengaran bot hanya ke orang tertentu saat voice sedang ramai.
- `/clear` : Membersihkan memori ingatan percakapan di server.
- `/status` : Memeriksa provider AI yang aktif, latensi, dan informasi sistem.
- `/ping` : Memeriksa respons dan latensi bot.

### Interaksi Mention & Gambar Langsung
- **Mention Bot**: `@NamaBot rekomendasi anime musim ini apa aja?`
- **Reply Gambar**: Balas gambar apa saja di Discord dan mention bot untuk meminta penjelasan gambar tersebut!

---

## 🎭 Personalisasi & Nama Dinamis

### 1. Nama Bot
Bot tidak lagi terkunci pada nama tertentu.
- Secara otomatis, bot akan memanggil dirinya sesuai **Display Name** atau **Username** bot di server Discord Anda.
- Anda juga dapat menentukan nama kustom melalui variabel `BOT_NAME` di file `.env`.

### 2. Mengatur Kepribadian Kustom
Jika Anda ingin membuat karakter AI sendiri dari awal, cukup isi variabel `AI_PERSONALITY` di `.env`:
```env
AI_PERSONALITY="Kamu adalah Luna, seorang penyihir bintang yang santai dan suka humor sarkas. Kamu berbicara dengan {userName} menggunakan gaya bahasa gaul anak muda."
```
Variabel yang dapat digunakan di dalam teks:
- `{botName}` : Nama bot
- `{userName}` : Nama pengguna lawan bicara
- `{timeStr}` : Jam saat ini (WIB)
- `{dateStr}` : Tanggal dan hari saat ini

Jika `AI_PERSONALITY` dikosongkan, bot akan secara cerdas menggunakan template bawaan yang natural, ramah, dan adaptif.

---

## 🎮 Integrasi VTube Studio (Gerakan Model Live2D)
Bot memiliki modul penggerak emosi bawaan. Jika Anda seorang streamer atau ingin menghubungkan bot ke model Live2D di **VTube Studio**:
1. Aktifkan fitur VTS di `.env`:
   ```env
   VTS_ENABLED=true
   VTS_HOST=localhost
   VTS_PORT=8001
   ```
2. Buka VTube Studio -> Masuk ke Settings -> Aktifkan **Start API (WebSocket)** pada port `8001`.
3. Saat AI merespons dengan emosi (*happy, blush, surprised, angry, wink, dll.*), bot akan secara otomatis mengirimkan sinyal hotkey ke model Live2D Anda!

---

## 🛡️ Lisensi & Kontribusi
Proyek ini open-source di bawah [MIT](LICENSE). Kredit, source license, dan copyright wajib dipertahankan.

## 🌐 Support MyZert
- Komunitas, update, bantuan: [Discord MyZert](https://discord.gg/2Kt2FFbpMg)
- Dukungan proyek: [Sociabuzz MyZert](https://sociabuzz.com/myzert/tribe)

## 🔐 Keamanan
`.env` masuk `.gitignore`. Jika token pernah ter-upload, revoke segera di dashboard provider lalu buat token baru. Jangan kirim token ke Discord, issue, atau README.
