import { createDecipheriv, createHash } from 'node:crypto';

const arg = process.argv[2];
if (!arg) { console.log('kullanim: node az9.mjs "https://anizmplayer.com/video/HASH"'); process.exit(1); }
const page = arg.startsWith('http') ? arg : 'https://anizmplayer.com/video/' + arg;
const ID = (page.split('/video/')[1] || '').split(/[?#]/)[0];
if (ID.includes('.')) console.log('!! hash nokta iceriyor, tam hash gerekiyor');
console.log('ID:', ID);

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = {
  'User-Agent': UA, 'Referer': page, 'Origin': 'https://anizmplayer.com',
  'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json, text/javascript, */*; q=0.01',
  'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
};

const md5 = b => createHash('md5').update(b).digest();
function evpDecrypt(b64, pass) {
  const buf = Buffer.from(String(b64), 'base64');
  if (buf.length < 32) return null;
  if (buf.slice(0, 8).toString('latin1') !== 'Salted__') return null;
  const salt = buf.slice(8, 16), ct = buf.slice(16);
  const d1 = md5(Buffer.concat([Buffer.from(pass, 'utf8'), salt]));
  const d2 = md5(Buffer.concat([d1, salt]));
  const d3 = md5(Buffer.concat([d2, salt]));
  const key = Buffer.concat([d1, d2]);
  try {
    const dec = createDecipheriv('aes-256-cbc', key, d3.slice(0, 16));
    return Buffer.concat([dec.update(ct), dec.final()]).toString('utf8');
  } catch { return null; }
}

try {
  const r = await fetch('https://anizmplayer.com/player/index.php?data=' + ID + '&do=getVideo', {
    method: 'POST', headers: H, body: 'hash=' + encodeURIComponent(ID) + '&r=' + encodeURIComponent('https://anizle.co/')
  });
  const body = await r.text();
  console.log('getVideo', r.status, body.length);
  console.log('RAW >>>');
  console.log(body.slice(0, 3000));
  console.log('<<< RAW');

  let j = null;
  try { j = JSON.parse(body); } catch { console.log('JSON degil'); }
  if (j) {
    console.log('anahtarlar:', Object.keys(j).join(', '));
    console.log('ck:', j.ck);
    const all = [];
    if (j.videoSource) all.push(['videoSource', j.videoSource]);
    if (Array.isArray(j.videoSources)) j.videoSources.forEach((s, i) => all.push(['videoSources[' + i + ']', s.file, s.label]));
    for (const [tag, val, label] of all) {
      const d = evpDecrypt(val, j.ck);
      console.log(tag, label || '', d ? 'COZULDU -> ' + d : 'cozulemedi: ' + String(val).slice(0, 60));
    }
    if (Array.isArray(j.tracks)) console.log('tracks:', JSON.stringify(j.tracks).slice(0, 500));
  }
} catch (e) { console.log('HATA', e.message); }
