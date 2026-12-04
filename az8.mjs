const page = process.argv[2];
if (!page) { console.log('kullanim: node az8.mjs "https://anizmplayer.com/video/HASH"'); process.exit(1); }
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Referer': page, 'Accept': '*/*', 'Accept-Language': 'tr-TR,tr;q=0.9' };
const base = 'https://anizmplayer.com';
const hash = (page.split('/video/')[1] || '').split(/[?#]/)[0];
console.log('hash:', hash);

try {
  const r = await fetch(base + '/player/assets/scripts.php?v=9', { headers: H });
  const js = await r.text();
  console.log('scripts.php', r.status, js.length);

  console.log('\n=== PATTERN CONTEXT ===');
  const re = /(m3u8|\.mp4|ajax|\.php|fetch\(|\$\.(get|post|ajax)|sources|playlist|master|cdn|video\/|file\s*:|url\s*:)/gi;
  let m, n = 0;
  while ((m = re.exec(js)) && n < 120) {
    console.log('---', js.slice(Math.max(0, m.index - 130), m.index + 170).replace(/\s+/g, ' '));
    n++;
  }

  console.log('\n=== ILGINC STRINGLER ===');
  const strs = [...new Set((js.match(/["'`][^"'`\r\n]{2,140}["'`]/g) || [])
    .filter(s => /php|m3u8|ajax|play|cdn|hash|id=|source/i.test(s)))];
  console.log(strs.slice(0, 120).join('\n'));

  console.log('\n=== ADAY UCLAR ===');
  for (const u of [
    `/player/ajax.php?v=${hash}`, `/player/ajax.php?video=${hash}`, `/player/ajax.php?id=${hash}`,
    `/player/m3u8/${hash}.m3u8`, `/player/playlist/${hash}.m3u8`, `/player/${hash}.m3u8`,
    `/video/${hash}/playlist`, `/video/${hash}/m3u8`, `/player/api/${hash}`, `/player/assets/player.php?v=${hash}`
  ]) {
    try {
      const rr = await fetch(base + u, { headers: H });
      const t = await rr.text();
      console.log(u, rr.status, t.length, /#EXTM3U|\.m3u8/.test(t) ? '<<< M3U8' : t.slice(0, 90).replace(/\s+/g, ' '));
    } catch (e) { console.log(u, 'ERR', e.message); }
  }
} catch (e) { console.log('HATA', e.message); }
