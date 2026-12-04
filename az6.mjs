const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const H = { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', Referer: 'https://anizle.co/' }

const u = 'https://anizle.co/player/1851644'
const r = await fetch(u, { headers: H, redirect: 'manual' })
const t = await r.text()
console.log('status', r.status, 'loc', r.headers.get('location'))
console.log('len', t.length)
console.log('m3u8/mp4', (t.match(/https?:[^"'\s\\]+\.(?:m3u8|mp4)[^"'\s\\]*/g) || []).slice(0, 6))
console.log('iframe', (t.match(/<iframe[^>]+src="[^"]+"/g) || []).slice(0, 3))
console.log('parca', t.slice(0, 400).replace(/\s+/g, ' '))