const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
for (const u of ['https://anizm.net/sitemap.xml', 'https://anizm.net/arama?q=one+piece']) {
  const r = await fetch(u, { headers: { 'User-Agent': UA, Accept: '*/*' } })
  const t = await r.text()
  console.log(u, r.status, r.headers.get('content-type'), t.length)
  console.log(' ornek:', t.slice(0, 200).replace(/\s+/g, ' '))
}