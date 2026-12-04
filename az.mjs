const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const H = { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'tr-TR,tr;q=0.9' }

for (const path of ['/arama?q=shingeki', '/arama?q=one+piece']) {
  const r = await fetch('https://anizle.co' + path, { headers: H })
  const t = await r.text()
  console.log(path, r.status, t.length)
  const links = [...new Set((t.match(/href="[^"]*(?:dizi|anime|seri)[^"]*"/gi) || []).slice(0, 12))]
  console.log(links)
}