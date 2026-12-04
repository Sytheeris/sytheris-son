const vid = process.argv[2] || '1851644';
const bolum = process.argv[3] || '13270';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const jar = new Map();
const ck = () => [...jar].map(([k, v]) => k + '=' + v).join('; ');
const eat = r => { for (const c of (r.headers.getSetCookie?.() || [])) { const p = c.split(';')[0]; const i = p.indexOf('='); if (i > 0) jar.set(p.slice(0, i), p.slice(i + 1)); } };
const base = { 'User-Agent': UA, 'Accept-Language': 'tr-TR,tr;q=0.9,en;q=0.8' };
const bolumUrl = 'https://anizle.co/bolum/' + bolum;
await fetch(bolumUrl, { headers: { ...base, Accept: 'text/html' } }).then(eat);
const rj = await fetch(bolumUrl + '/video/' + vid, { headers: { ...base, Referer: bolumUrl, Accept: 'application/json', Cookie: ck() } });
eat(rj);
const r3 = await fetch(JSON.parse(await rj.text()).url, { redirect: 'manual', headers: { ...base, Referer: bolumUrl, Cookie: ck() } });
eat(r3);
const hash = (r3.headers.get('location') || '').split('/video/')[1];
const page = 'https://anizmplayer.com/video/' + hash;
await fetch(page, { headers: { ...base, Referer: bolumUrl, Cookie: ck() } }).then(eat);
const rv = await fetch('https://anizmplayer.com/player/index.php?data=' + hash + '&do=getVideo', {
  method: 'POST',
  headers: { 'User-Agent': UA, Referer: page, Origin: 'https://anizmplayer.com', 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Cookie: ck() },
  body: 'hash=' + hash + '&r=' + encodeURIComponent(bolumUrl)
});
const j = JSON.parse(await rv.text());

const browser = {
  'User-Agent': UA, 'Accept': '*/*', 'Accept-Language': 'tr-TR,tr;q=0.9,en;q=0.8',
  'Accept-Encoding': 'gzip, deflate, br, zstd', 'Referer': page, 'Cookie': ck(),
  'Sec-Fetch-Dest': 'empty', 'Sec-Fetch-Mode': 'cors', 'Sec-Fetch-Site': 'same-origin',
  'sec-ch-ua': '"Chromium";v="131", "Not_A Brand";v="24"', 'sec-ch-ua-mobile': '?0', 'sec-ch-ua-platform': '"Windows"',
  'Range': 'bytes=0-'
};
const r1 = await fetch(j.securedLink, { headers: browser });
const t1 = await r1.text();
console.log('[tarayici tam]', r1.status, r1.headers.get('content-type'), t1.includes('#EXTM3U') ? '<<< M3U8' : t1.slice(0, 60).replace(/\n/g, ' '));
if (t1.includes('#EXTM3U')) console.log(t1.split('\n').slice(0, 12).join('\n'));

for (const p of ['https://api.allorigins.win/raw?url=', 'https://api.codetabs.com/v1/proxy?quest=']) {
  try {
    const rp = await fetch(p + encodeURIComponent(j.securedLink));
    const tp = await rp.text();
    console.log('\n[farkli IP ' + new URL(p).host + ']', rp.status, tp.includes('#EXTM3U') ? '<<< M3U8' : tp.slice(0, 70).replace(/\n/g, ' '));
    if (tp.includes('#EXTM3U')) console.log(tp.split('\n').slice(0, 12).join('\n'));
  } catch (e) { console.log('proxy HATA', e.message); }
}
