const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const H = {
  'User-Agent': UA,
  Accept: 'text/html,application/xhtml+xml',
  'Accept-Language': 'tr-TR,tr;q=0.9',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Dest': 'document',
}

const sites = [
  'https://anizle.co',
  'https://tranimeizle.live',
  'https://animecix.tv',
  'https://www.animedepo.com',
  'https://diziwatch.net',
  'https://anizm.net',
  'https://anizm.net/bolum/13270/cevirmen/1',
]

for (const u of sites) {
  try {
    const r = await fetch(u, { headers: H, redirect: 'follow' })
    const t = await r.text()
    const cf = /Just a moment/.test(t)
    console.log(r.status, cf ? 'CF' : 'acik', t.length, u)
  } catch (e) {
    console.log('HATA', String(e).slice(0, 50), u)
  }
}