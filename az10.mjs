import { createDecipheriv, createHash } from 'node:crypto';

const arg = process.argv[2];
if (!arg) { console.log('kullanim: node az10.mjs 1851644   (veya https://anizle.co/player/1851644)'); process.exit(1); }
const vid = arg.includes('/') ? (arg.split('/player/')[1] || arg).split(/[?#]/)[0] : arg;
console.log('video id:', vid);

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const anizlePage = 'https://anizle.co/player/' + vid;
const jar = new Map();
const cookieStr = () => [...jar].map(([k, v]) => k + '=' + v).join('; ');
const eat = res => { for (const c of (res.headers.getSetCookie?.() || [])) { const p = c.split(';')[0]; const i = p.indexOf('='); if (i > 0) jar.set(p.slice(0, i), p.slice(i + 1)); } };

let hash = null;
try {
  const r1 = await fetch(anizlePage, { headers: { 'User-Agent': UA, 'Accept': 'text/html' }, redirect: 'follow' });
  eat(r1);
  const html = await r1.text();
  console.log('anizle', r1.status, r1.url, 'len', html.length);
  const m = r1.url.match(/\/video\/([A-Za-z0-9]+)/) || html.match(/anizmplayer\.com\/video\/([A-Za-z0-9]+)/) || html.match(/\/video\/([0-9a-f]{8,})/);
  if (m) hash = m[1];
} catch (e) { console.log('anizle HATA', e.message); }

if (!hash) {
  const r2 = await fetch('https://anizle.co/bolum/13270/video/' + vid, { headers: { 'User-Agent': UA, 'Referer': 'https://anizle.co/' }, redirect: 'follow' });
  eat(r2);
  const t = await r2.text();
  console.log('bolum/video', r2.status, t.length, t.slice(0, 300));
  const m = t.match(/anizmplayer\.com\/video\/([A-Za-z0-9]+)/) || t.match(/\/video\/([0-9a-f]{8,})/);
  if (m) hash = m[1];
}
if (!hash) { console.log('hash bulunamadi'); process.exit(1); }
console.log('HASH:', hash);

const page = 'https://anizmplayer.com/video/' + hash;
try {
  const r3 = await fetch(page, { headers: { 'User-Agent': UA, 'Referer': anizlePage, 'Cookie': cookieStr() }, redirect: 'follow' });
  eat(r3);
  const h3 = await r3.text();
  console.log('player sayfa', r3.status, h3.length);
  console.log('cerezler:', cookieStr() || '(yok)');
} catch (e) { console.log('player HATA', e.message); }

const md5 = b => createHash('md5').update(b).digest();
function evpDecrypt(b64, pass) {
  const buf = Buffer.from(String(b64), 'base64');
  if (buf.length < 32 || buf.slice(0, 8).toString('latin1') !== 'Salted__') return null;
  const salt = buf.slice(8, 16), ct = buf.slice(16);
  const d1 = md5(Buffer.concat([Buffer.from(pass, 'utf8'), salt]));
  const d2 = md5(Buffer.concat([d1, salt]));
  const d3 = md5(Buffer.concat([d2, salt]));
  try {
    const dec = createDecipheriv('aes-256-cbc', Buffer.concat([d1, d2]), d3.slice(0, 16));
    return Buffer.concat([dec.update(ct), dec.final()]).toString('utf8');
  } catch { return null; }
}

const H = {
  'User-Agent': UA, 'Referer': page, 'Origin': 'https://anizmplayer.com',
  'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json, text/javascript, */*; q=0.01',
  'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'Cookie': cookieStr()
};

for (const [tag, url, body] of [
  ['POST data+body', 'https://anizmplayer.com/player/index.php?data=' + hash + '&do=getVideo', 'hash=' + hash + '&r=' + encodeURIComponent(anizlePage)],
  ['POST do only', 'https://anizmplayer.com/player/index.php?do=getVideo', 'hash=' + hash + '&r=' + encodeURIComponent(anizlePage)],
  ['GET data', 'https://anizmplayer.com/player/index.php?data=' + hash + '&do=getVideo&hash=' + hash + '&r=' + encodeURIComponent(anizlePage), null]
]) {
  try {
    const r = await fetch(url, { method: body ? 'POST' : 'GET', headers: H, body: body || undefined });
    const t = await r.text();
    console.log('\n[' + tag + ']', r.status, 'len', t.length, 'ct:', r.headers.get('content-type'));
    if (!t.length) continue;
    console.log(t.slice(0, 1500));
    let j = null; try { j = JSON.parse(t); } catch {}
    if (j) {
      console.log('anahtarlar:', Object.keys(j).join(', '), '| ck:', j.ck);
      const items = [];
      if (j.videoSource) items.push(['videoSource', j.videoSource, '']);
      if (Array.isArray(j.videoSources)) j.videoSources.forEach((s, i) => items.push(['src[' + i + ']', s.file, s.label]));
      for (const [k, v, l] of items) {
        const d = evpDecrypt(v, j.ck);
        console.log(k, l, d ? 'COZULDU -> ' + d : 'cozulemedi -> ' + String(v).slice(0, 50));
      }
      break;
    }
  } catch (e) { console.log('[' + tag + '] HATA', e.message); }
}
