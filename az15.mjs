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
const j = JSON.parse(await rv.text());
const fp = 'fireplayer_player=' + (jar.get('fireplayer_player') || '');
const br = { 'Sec-Fetch-Dest': 'empty', 'Sec-Fetch-Mode': 'cors', 'Sec-Fetch-Site': 'same-origin', 'Accept-Encoding': 'identity;q=1, *;q=0' };

const trials = [
  ['fp + ref page + br', { Cookie: fp, Referer: page, ...br }],
  ['fp + ref kok', { Cookie: fp, Referer: 'https://anizmplayer.com/' }],
  ['fp sadece', { Cookie: fp }],
  ['ck yok + ref kok + br', { Referer: 'https://anizmplayer.com/', ...br }],
  ['ck yok + ref page', { Referer: page }],
  ['ck yok + ref anizle', { Referer: bolumUrl }],
  ['ck yok', {}],
  ['tam ck + ref kok', { Cookie: ck(), Referer: 'https://anizmplayer.com/' }],
  ['tam ck + br + ref kok', { Cookie: ck(), Referer: 'https://anizmplayer.com/', ...br }]
];

for (const [tag, extra] of trials) {
  const r = await fetch(j.securedLink, { headers: { 'User-Agent': UA, Accept: '*/*', ...extra } });
  const t = await r.text();
  console.log('[' + tag + ']', r.status, r.headers.get('content-type'), t.includes('#EXTM3U') ? '<<< M3U8' : t.slice(0, 60).replace(/\n/g, ' '));
  if (t.includes('#EXTM3U')) {
    console.log(t.split('\n').slice(0, 14).join('\n'));
    const seg = t.split('\n').map(s => s.trim()).find(s => s && !s.startsWith('#'));
    if (seg) {
      const abs = new URL(seg, j.securedLink).href;
      const rs = await fetch(abs, { headers: { 'User-Agent': UA, Accept: '*/*', ...extra } });
      console.log('  SEGMENT', rs.status, (await rs.arrayBuffer()).byteLength, 'bayt ->', abs.slice(0, 100));
    }
    break;
  }
}
