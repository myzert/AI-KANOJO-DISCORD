const { exec } = require('child_process');
const axios = require('axios');

// IP STB yang terhubung di jaringan lokal
const TV_IP = process.env.ANDROID_TV_IP || '192.168.1.5:5555';

/**
 * Jalankan perintah ADB dengan auto-reconnect
 */
function runAdb(command) {
  return new Promise((resolve, reject) => {
    exec(`adb connect ${TV_IP} && adb -s ${TV_IP} ${command}`, (err, stdout, stderr) => {
      if (err) {
        console.warn(`[Android TV ADB Error]:`, stderr || err.message);
        return reject(err);
      }
      resolve(stdout.trim());
    });
  });
}

/**
 * Cari videoId pertama di YouTube secara otomatis
 */
async function searchFirstVideoId(query) {
  try {
    const url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query);
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 5000,
    });
    const match = res.data.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
    if (match && match[1]) {
      return match[1];
    }
  } catch (err) {
    console.warn('[Android TV Search Warning]:', err.message);
  }
  return null;
}

/**
 * Putar lagu di YouTube Resmi Android TV langsung auto-play!
 */
async function playSongOnTv(songTitle) {
  if (!songTitle) return;
  console.log(`[Android TV] Mencari & memutar lagu: "${songTitle}" di STB (${TV_IP})...`);

  // Cari videoId agar langsung muter otomatis tanpa cuma buka list pencarian
  const videoId = await searchFirstVideoId(songTitle);

  let targetUrl;
  if (videoId) {
    console.log(`[Android TV] Ditemukan video ID: ${videoId}, langsung memutar...`);
    targetUrl = `vnd.youtube.launch://www.youtube.com/watch?v=${videoId}`;
  } else {
    // Fallback jika scraping gagal
    targetUrl = `vnd.youtube.launch://www.youtube.com/results?search_query=${encodeURIComponent(songTitle)}`;
  }

  const intentCmd = `shell am start -a android.intent.action.VIEW "${targetUrl}" -p com.google.android.youtube.tv`;

  try {
    await runAdb(intentCmd);
    console.log(`[Android TV] Sukses mengirim & memutar lagu "${songTitle}" di TV!`);
  } catch (err) {
    console.error(`[Android TV] Gagal memutar lagu:`, err.message);
  }
}

/**
 * Kontrol Play / Pause
 */
async function pauseOrResumeTv() {
  await runAdb('shell input keyevent 85');
}

/**
 * Kontrol Volume
 */
async function setTvVolume(action = 'up') {
  const key = action === 'up' ? 24 : 25;
  await runAdb(`shell input keyevent ${key}`);
}

module.exports = {
  playSongOnTv,
  pauseOrResumeTv,
  setTvVolume,
};
