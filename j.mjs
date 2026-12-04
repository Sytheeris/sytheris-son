const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36'

for (const target of ['https://anizm.net/arama?q=one+piece', 'https://anizm.net/shingeki-no-kyojin']) {
  for (const mode of ['md', 'html']) {
    const url = 'https://r.jina.ai/' + target
    const r = await fetch(url, {
      headers: { 'User-Agent': UA, ...(mode === 'html' ? { 'X-Return-Format': 'html' } : {}) },
    }).catch(() => null)
    if (!r) {
      console.log(mode, 'istek hatasi')
      continue
    }
    const t = await r.text()
    console.log(mode, r.status, t.length, t.slice(0, 120).replace(/\s+/g, ' '))
  }
}