const axios = require('axios');

// Popular ongoing and seasonal anime database (updated cache)
let animeCache = [
  'DanDaDan (action supernatural komedi yang lagi hype banget)',
  'Re:Zero Season 3 (lanjutan petualangan Subaru yang seru)',
  'Bleach: Thousand-Year Blood War (pertempuran epik Quincy)',
  'Blue Lock Season 2 (U-20 match sepak bola intens)',
  'Sakamoto Days (mantan pembunuh bayaran legendaris yang kocak)',
  'Solo Leveling Season 2: Arise from the Shadow',
  'Frieren: Beyond Journey\'s End (petualangan fantasi penuh emosi)',
  'Oshi no Ko Season 2',
  'Spy x Family',
  'Chainsaw Man Reze Arc'
];

// Asynchronously refresh anime list in background without blocking voice
async function refreshAnimeList() {
  try {
    const res = await axios.get('https://api.jikan.moe/v4/seasons/now?limit=8', { timeout: 5000 });
    if (res.data && res.data.data) {
      const liveList = res.data.data.map(a => `${a.title} (${a.genres?.map(g => g.name).slice(0, 2).join(', ') || 'anime seru'})`);
      if (liveList.length > 0) {
        animeCache = liveList;
      }
    }
  } catch {}
}

// Background poll every 3 hours
setInterval(refreshAnimeList, 3 * 60 * 60 * 1000);
refreshAnimeList();

function getTimeInfo() {
  const now = new Date();
  const timeStr = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(now);

  const dateStr = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(now);

  const hour = parseInt(timeStr.split('.')[0] || '0', 10);
  let bagian = 'malam';
  if (hour >= 3 && hour < 6) bagian = 'subuh';
  else if (hour >= 6 && hour < 11) bagian = 'pagi';
  else if (hour >= 11 && hour < 15) bagian = 'siang';
  else if (hour >= 15 && hour < 18) bagian = 'sore';

  return { timeStr, dateStr, bagian, hour };
}

function getAnimeListSummary() {
  return animeCache.slice(0, 7).join('; ');
}

module.exports = { getTimeInfo, getAnimeListSummary };
