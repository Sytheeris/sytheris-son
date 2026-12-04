const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const H = { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'tr-TR,tr;q=0.9' }

const r = await fetch('https://anizle.co/arama?q=shingeki', { headers: H })
const t = await r.text()
const hrefs = [...new Set((t.match(/href="[^"]+"/g) || []).map((x) => x.slice(6, -1)))]
console.log('toplam href', hrefs.length)
console.log(hrefs.filter((h) => !/\.(css|js|png|jpg|svg|ico|woff)/.test(h)).slice(0, 40))