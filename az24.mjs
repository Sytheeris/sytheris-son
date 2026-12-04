import { promises as dns } from 'node:dns';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

for (const host of ['cdn.anisub.co', 'anisub.co', 'cdn.anizm.net']) {
  try { console.log('DNS', host, await dns.resolve4(host)); }
  catch (e) { console.log('DNS', host, 'HATA', e.code); }
}

const probe = async (url, re) => {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html' } });
    const t = await r.text();
    const hits = [...new Set((t.match(re) || []))].slice(0, 15);
    console.log('\n' + url, '->', r.status, 'len', t.length);
    console.log(hits.join('\n'));
  } catch (e) { console.log('\n' + url, 'HATA', e.message); }
};

await probe('https://animekalesi.com/anime_tanitim-186-shingeki-no-kyojin.html', /href="[^"]*(altyazi|indir|subtitle)[^"]*"/gi);
await probe('https://turkanime.live/shingeki-no-kyojin', /href="[^"]*(altyazi|indir|srt|subtitle)[^"]*"/gi);
