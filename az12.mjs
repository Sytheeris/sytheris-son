import { createDecipheriv, createHash } from 'node:crypto';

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

const r3 = await fetch(url, { redirect: 'manual', headers: { ...base, 'Referer': bolumUrl, 'Accept': 'text/html', 'Sec-Fetch-Dest': 'iframe', 'Sec-Fetch-Mode': 'navigate', 'Cookie': ck() } });
eat(r3);
const hash = (r3.headers.get('location') || '').split('/video/')[1];
console.log('HASH:', hash, '| cerez:', ck() ? 'var' : 'yok');
if (!hash) process.exit(1);

const page = 'https://anizmplayer.com/video/' + hash;
const rp = await fetch(page, { headers: { ...base, 'Referer': bolumUrl, 'Accept': 'text/html', 'Cookie': ck() } });
eat(rp);
console.log('player sayfa', rp.status, (await rp.text()).length, '| yeni cerez:', ck());

const md5 = b => createHash('md5').update(b).digest();
function dec(b64, pass) {
  const buf = Buffer.from(String(b64), 'base64');
  if (buf.length < 32 || buf.slice(0, 8).toString('latin1') !== 'Salted__') return null;
  const salt = buf.slice(8, 16), ct = buf.slice(16);
  const d1 = md5(Buffer.concat([Buffer.from(pass, 'utf8'), salt]));
  const d2 = md5(Buffer.concat([d1, salt]));
  const d3 = md5(Buffer.concat([d2, salt]));
  try {
    const x = createDecipheriv('aes-256-cbc', Buffer.concat([d1, d2]), d3.slice(0, 16));
    return Buffer.concat([x.update(ct), x.final()]).toString('utf8');
  } catch { return null; }
}

const H = {
  'User-Agent': UA, 'Referer': page, 'Origin': 'https://anizmplayer.com',
  'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json, text/javascript, */*; q=0.01',
  'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'Cookie': ck()
};

const rv = await fetch('https://anizmplayer.com/player/index.php?data=' + hash + '&do=getVideo', {
  method: 'POST', headers: H, body: 'hash=' + hash + '&r=' + encodeURIComponent(bolumUrl)
});
const t = await rv.text();
console.log('\ngetVideo', rv.status, 'len', t.length, '| ct:', rv.headers.get('content-type'));
console.log(t.slice(0, 2500));

try {
  const j = JSON.parse(t);
  console.log('anahtarlar:', Object.keys(j).join(','), '| ck:', j.ck);
  const items = [];
  if (j.videoSource) items.push(['videoSource', j.videoSource, '']);
  if (Array.isArray(j.videoSources)) j.videoSources.forEach((s, i) => items.push(['src[' + i + ']', s.file, s.label]));
  for (const [k, v, l] of items) {
    const d = dec(v, j.ck);
    console.log(k, l, d ? 'COZULDU -> ' + d : 'cozulemedi -> ' + String(v).slice(0, 40));
  }
} catch {}
