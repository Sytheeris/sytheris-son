const vid = process.argv[2] || '1851644';
const bolum = process.argv[3] || '13270';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const jar = new Map();
const ck = () => [...jar].map(([k, v]) => k + '=' + v).join('; ');
const eat = r => { for (const c of (r.headers.getSetCookie?.() || [])) { const p = c.split(';')[0]; const i = p.indexOf('='); if (i > 0) jar.set(p.slice(0, i), p.slice(i + 1)); } };
const base = { 'User-Agent': UA, 'Accept-Language': 'tr-TR,tr;q=0.9' };
const bolumUrl = 'https://anizle.co/bolum/' + bolum;

await fetch(bolumUrl, { headers: { ...base, 'Accept': 'text/html' } }).then(eat);
const rj = await fetch(bolumUrl + '/video/' + vid, { headers: { ...base, 'Referer': bolumUrl, 'Accept': 'application/json', 'Cookie': ck() } });
eat(rj);
const url = JSON.parse(await rj.text()).url;
const r3 = await fetch(url, { redirect: 'manual', headers: { ...base, 'Referer': bolumUrl, 'Sec-Fetch-Dest': 'iframe', 'Sec-Fetch-Mode': 'navigate', 'Cookie': ck() } });
eat(r3);
const hash = (r3.headers.get('location') || '').split('/video/')[1];
const page = 'https://anizmplayer.com/video/' + hash;
await fetch(page, { headers: { ...base, 'Referer': bolumUrl, 'Cookie': ck() } }).then(eat);
await fetch(page, { headers: { ...base, 'Referer': bolumUrl, 'Cookie': ck() } }).then(eat);

const rv = await fetch('https://anizmplayer.com/player/index.php?data=' + hash + '&do=getVideo', {
  method: 'POST',
  headers: { 'User-Agent': UA, 'Referer': page, 'Origin': 'https://anizmplayer.com', 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'Cookie': ck() },
  body: 'hash=' + hash + '&r=' + encodeURIComponent(bolumUrl)
});
const j = JSON.parse(await rv.text());
console.log('hls:', j.hls, '\nsecured:', j.securedLink, '\nimg:', j.videoImage);

for (const [tag, ref] of [['refererli', page], ['referersiz', undefined], ['anizle referer', bolumUrl]]) {
  const h = { 'User-Agent': UA, 'Accept': '*/*', 'Origin': 'https://anizmplayer.com' };
  if (ref) h.Referer = ref;
  const r = await fetch(j.securedLink, { headers: h });
  const t = await r.text();
  console.log('\n[' + tag + ']', r.status, r.headers.get('content-type'), 'len', t.length, '| cors:', r.headers.get('access-control-allow-origin'));
  console.log(t.split('\n').slice(0, 12).join('\n'));
  const seg = t.split('\n').map(s => s.trim()).find(s => s && !s.startsWith('#'));
  if (seg) {
    const abs = new URL(seg, j.securedLink).href;
    const rs = await fetch(abs, { headers: h });
    const buf = await rs.arrayBuffer();
    console.log('SEGMENT', abs.slice(0, 110), rs.status, buf.byteLength, 'bayt');
  }
  break;
}
