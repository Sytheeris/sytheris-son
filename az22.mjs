const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Accept': 'text/html', 'Referer': 'https://anisub.co/altyazi/3624' };
for (const u of ['https://anisub.co/onizle/3624', 'https://anisub.co/onizleme/3624', 'https://anisub.co/api/onizle/3624', 'https://anisub.co/altyazi/3624/onizle']) {
  try {
    const r = await fetch(u, { headers: H, redirect: 'manual' });
    const t = await r.text();
    console.log('\n' + u, '->', r.status, '| ct:', r.headers.get('content-type'), '| loc:', r.headers.get('location'), '| len:', t.length);
    if (r.status === 200) console.log(t.slice(0, 600));
  } catch (e) { console.log(u, 'HATA', e.message); }
}
