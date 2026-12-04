const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const H = { 'User-Agent': UA, 'Accept-Language': 'tr-TR,tr;q=0.9', Accept: 'text/html,application/xhtml+xml' }

const r = await fetch('https://anizm.net/arama?q=' + encodeURIComponent('Shingeki no Kyojin'), { headers: H })
console.log('status', r.status, 'ct', r.headers.get('content-type'))
const html = await r.text()
console.log('len', html.length)
console.log('linkler', (html.match(/href="https:\/\/anizm\.net\/[a-z0-9-]{2,80}"/g) || []).slice(0, 15))
console.log('baslik', html.slice(0, 300).replace(/\s+/g, ' '))