const BASE = 'https://anizm.net'
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

export { BASE, UA }

export const H: Record<string, string> = {
  'User-Agent': UA,
  'Accept-Language': 'tr-TR,tr;q=0.9,en;q=0.8',
  Accept: 'text/html,application/xhtml+xml',
}

let sess: { csrf: string; cookie: string; at: number } | null = null

export async function session() {
  if (sess && Date.now() - sess.at < 300000) return sess
  const res = await fetch(BASE + '/', { headers: H, cache: 'no-store' })
  const html = await res.text()
  const csrf = (html.match(/name="csrf-token" content="([^"]+)"/) || [])[1] || ''
  const raw = res.headers.get('set-cookie') || ''
  const cookie = raw
    .split(/,(?=[^;=]+=)/)
    .map((c) => c.split(';')[0].trim())
    .filter(Boolean)
    .join('; ')
  sess = { csrf, cookie, at: Date.now() }
  return sess
}

export async function xhr(path: string) {
  const { csrf, cookie } = await session()
  const res = await fetch(BASE + path, {
    headers: {
      'User-Agent': UA,
      Accept: 'application/json',
      'Accept-Language': 'tr-TR,tr;q=0.9',
      'X-Requested-With': 'XMLHttpRequest',
      'X-CSRF-TOKEN': csrf,
      Referer: BASE + '/',
      Cookie: cookie,
    },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error('anizm ' + res.status)
  return res.json()
}
