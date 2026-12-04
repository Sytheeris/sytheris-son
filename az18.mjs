const vid = process.argv[2] || '1851644';
const bolum = process.argv[3] || '13270';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const jar = new Map();
const ck = () => [...jar].map(([k, v]) => k + '=' + v).join('; ');
const eat = r => { for (const c of (r.headers.getSetCookie?.() || [])) { const p = c.split(';')[0]; const i = p.indexOf('='); if (i > 0) jar.set(p.slice(0, i), p.slice(i + 1)); } };
const base = { 'User-Agent': UA, 'Accept-Language': 'tr-TR,tr;q=0.9' };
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
eat(rv);
console.log('getVideo set-cookie:', (rv.headers.getSetCookie?.() || []).join(' | ') || '(yok)');
const j = JSON.parse(await rv.text());
console.log('cerezler:', [...jar.keys()].join(','));
console.log('secured:', j.securedLink);

const q = j.securedLink.split('master.m3u8')[1];
const host = 'https://anz-gth-3-04.com.tr';
const variants = [
  ['orijinal + ck', j.securedLink, { Cookie: ck(), Referer: page }],
  ['orijinal ck sadece', j.securedLink, { Cookie: ck() }],
  ['ayna host imzali', host + '/cdn/hls/' + hash + '/master.m3u8' + q, { Referer: page }],
  ['ayna host imzasiz', host + '/cdn/hls/' + hash + '/master.m3u8', { Referer: page }],
  ['txt imzali', 'https://anizmplayer.com/cdn/hls/' + hash + '/master.txt' + q, { Referer: page }],
  ['origin anizle', j.securedLink, { Origin: 'https://anizle.co', Referer: bolumUrl, 'Sec-Fetch-Site': 'cross-site' }]
];
for (const [tag, u, extra] of variants) {
  try {
    const r = await fetch(u, { headers: { 'User-Agent': UA, Accept: '*/*', ...extra } });
    const t = await r.text();
    console.log('\n[' + tag + ']', r.status, r.headers.get('content-type'), t.includes('#EXTM3U') ? '<<< M3U8' : t.slice(0, 50).replace(/\n/g, ' '));
    if (t.includes('#EXTM3U')) { console.log(t.split('\n').slice(0, 12).join('\n')); break; }
  } catch (e) { console.log('[' + tag + '] HATA', e.message); }
}
