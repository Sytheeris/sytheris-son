const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const H = { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'tr-TR,tr;q=0.9' }

const u = 'https://anizle.co/shingeki-no-kyojin-1-bolum-izle'
const r = await fetch(u, { headers: H })
const t = await r.text()
console.log('status', r.status, 'len', t.length)
console.log('bolumId', (t.match(/\/bolum\/(\d+)\//g) || []).slice(0, 6))
console.log('translator', (t.match(/data-translator-id="\d+"/g) || []).slice(0, 6))
console.log('iframe', (t.match(/<iframe[^>]+src="[^"]+"/g) || []).slice(0, 4))
console.log('player/m3u8', (t.match(/https?:\/\/[^"']+\.(?:m3u8|mp4)[^"']*/g) || []).slice(0, 5))