const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const H = { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'tr-TR,tr;q=0.9' }

const r = await fetch('https://anizle.co/shingeki-no-kyojin', { headers: H })
const t = await r.text()
console.log('status', r.status, 'len', t.length)
const hrefs = [...new Set((t.match(/href="[^"]+"/g) || []).map((x) => x.slice(6, -1)))]
console.log('bolum linkleri', hrefs.filter((h) => /bolum/.test(h)).slice(0, 8))
console.log('translator', (t.match(/data-translator-id="\d+"/g) || []).slice(0, 5))
console.log('episodeId', (t.match(/\/bolum\/(\d+)\//g) || []).slice(0, 5))