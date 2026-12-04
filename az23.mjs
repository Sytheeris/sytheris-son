const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Accept': 'text/html' };
const r = await fetch('https://anisub.co/altyazi/3624', { headers: H });
const html = await r.text();
console.log('sayfa', r.status, html.length);
const links = [...new Set((html.match(/href="([^"]+)"/g) || []).map(s => s.slice(6, -1)))].filter(l => /3624|onizle|indir|download|arsiv|preview|subtitle/i.test(l));
console.log(links.join('\n'));

const path = '/subtitles/2026/11/3624-FX_Senshi_Kurumi-chan-Sonbahar_2026_Bolum-07-Trke-23_976-%5BSubsplease_1080p%5D-%5Banisub.co%5D.rar';
for (const base of ['https://anisub.co', 'https://www.anisub.co']) {
  const rr = await fetch(base + path, { headers: { ...H, Accept: '*/*' }, redirect: 'manual' });
  console.log('\n' + base + path.slice(0, 40), '->', rr.status, rr.headers.get('content-type'), rr.headers.get('content-length'), rr.headers.get('location'));
}
