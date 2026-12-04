const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const H = { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', Referer: 'https://anizle.co/' }

const u = 'https://anizmplayer.com/video/2da6e25aede22efb8e210f96d7977df8'
const r = await fetch(u, { headers: H, redirect: 'follow' })
const t = await r.text()
console.log('status', r.status, 'len', t.length)
console.log('m3u8', (t.match(/https?:[^"'\s\\]+\.m3u8[^"'\s\\]*/g) || []).slice(0, 5))
console.log('mp4', (t.match(/https?:[^"'\s\\]+\.mp4[^"'\s\\]*/g) || []).slice(0, 5))
console.log('script src', (t.match(/<script[^>]+src="[^"]+"/g) || []).slice(0, 6))
console.log('parca', t.slice(0, 500).replace(/\s+/g, ' '))