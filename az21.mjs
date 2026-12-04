const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Accept': '*/*', 'Referer': 'https://anisub.co/altyazi/3624' };
for (const u of ['https://anisub.co/download/3624', 'https://anisub.co/onizle/3624']) {
  const r = await fetch(u, { headers: H, redirect: 'manual' });
  const ct = r.headers.get('content-type');
  const cd = r.headers.get('content-disposition');
  console.log(u, '->', r.status, '| ct:', ct, '| cd:', cd, '| loc:', r.headers.get('location'));
  if (r.status >= 300 && r.status < 400 && r.headers.get('location')) {
    const r2 = await fetch(new URL(r.headers.get('location'), u).href, { headers: H });
    const buf = await r2.arrayBuffer();
    console.log('   takip ->', r2.status, r2.headers.get('content-type'), buf.byteLength, 'bayt | imza:',
      Buffer.from(buf.slice(0, 4)).toString('hex'));
  }
}
