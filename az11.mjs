const vid = process.argv[2] || '1851644';
const bolum = process.argv[3] || '13270';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const jar = new Map();
const ck = () => [...jar].map(([k, v]) => k + '=' + v).join('; ');
const eat = r => { for (const c of (r.headers.getSetCookie?.() || [])) { const p = c.split(';')[0]; const i = p.indexOf('='); if (i > 0) jar.set(p.slice(0, i), p.slice(i + 1)); } };
const base = { 'User-Agent': UA, 'Accept-Language': 'tr-TR,tr;q=0.9,en;q=0.8' };

const r1 = await fetch('https://anizle.co/bolum/' + bolum, { headers: { ...base, 'Accept': 'text/html' } });
eat(r1); console.log('bolum', r1.status, (await r1.text()).length, '| cerez:', ck() || '(yok)');

const r2 = await fetch('https://anizle.co/bolum/' + bolum + '/video/' + vid, {
  headers: { ...base, 'Referer': 'https://anizle.co/bolum/' + bolum, 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'Cookie': ck() }
});
eat(r2);
const jt = await r2.text();
console.log('video json', r2.status, jt);

const url = (() => { try { return JSON.parse(jt).url; } catch { return null; } })();
if (!url) process.exit(1);

const r3 = await fetch(url, {
  redirect: 'manual',
  headers: { ...base, 'Referer': 'https://anizle.co/bolum/' + bolum, 'Accept': 'text/html,application/xhtml+xml', 'Sec-Fetch-Dest': 'iframe', 'Sec-Fetch-Mode': 'navigate', 'Sec-Fetch-Site': 'same-origin', 'Cookie': ck() }
});
eat(r3);
console.log('\nplayer', r3.status, '| location:', r3.headers.get('location'));
console.log('set-cookie:', (r3.headers.getSetCookie?.() || []).join(' | ') || '(yok)');
const body = await r3.text();
console.log('len', body.length);
console.log(body.slice(0, 1200));
