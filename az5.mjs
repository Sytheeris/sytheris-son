const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const H = {
  'User-Agent': UA,
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'tr-TR,tr;q=0.9',
  'X-Requested-With': 'XMLHttpRequest',
  Referer: 'https://anizle.co/shingeki-no-kyojin-1-bolum-izle',
}

const r = await fetch('https://anizle.co/bolum/13270/cevirmen/109542', { headers: H })
const t = await r.text()
console.log('cevirmen', r.status, t.slice(0, 300))

const ids = [...t.matchAll(/"id":(\d+)/g)].map((m) => m[1])
console.log('video id adayi', ids.slice(0, 5))

if (ids[0]) {
  const v = await fetch('https://anizle.co/bolum/13270/video/' + ids[0], { headers: H })
  const vt = await v.text()
  console.log('video', v.status, vt.slice(0, 300))
}