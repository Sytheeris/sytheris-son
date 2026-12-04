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

const r = await fetch(j.securedLink, { headers: { 'User-Agent': UA, Accept: '*/*', Referer: page, Cookie: ck() } });
console.log('status', r.status, 'proto', r.headers.get('server'), r.headers.get('via'));
for (const [k, v] of r.headers) console.log('  ', k, ':', v);
console.log('\nURL:', j.securedLink);
console.log('THUMB test:');
const rt = await fetch(j.videoImage, { headers: { 'User-Agent': UA, Accept: '*/*', Referer: page } });
console.log(rt.status, rt.headers.get('content-type'), (await rt.arrayBuffer()).byteLength);
console.log('\nIMSIZ m3u8 test:');
const rn = await fetch(j.securedLink.split('?')[0], { headers: { 'User-Agent': UA, Accept: '*/*', Referer: page } });
console.log(rn.status, (await rn.text()).slice(0, 80));
