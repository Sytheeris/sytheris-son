import 'server-only'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

export type Look = { id: string; src: string; thumb: string; alt: string; link: string }

export const LOOK_HOSTS = ['burst.shopifycdn.com']

export function isLookHost(raw: string) {
  try {
    return LOOK_HOSTS.includes(new URL(raw).hostname)
  } catch {
    return false
  }
}

/* Burst kategori yollari; koleksiyon kimligi bunlara eslenir. */
export const LOOK_PATHS: Record<string, string> = {
  sokak: 'street-style',
  'ic-giyim': 'lingerie',
  cosplay: 'fashion',
  minimal: 'minimal',
  gece: 'fashion',
  spor: 'activewear',
  hepsi: 'fashion',
}

const IMG = /https:\/\/burst\.shopifycdn\.com\/photos\/([a-z0-9-]+)\.(?:jpe?g|png|webp)/g

function toLook(slug: string): Look {
  const src = `https://burst.shopifycdn.com/photos/${slug}.jpg`
  return {
    id: slug,
    src,
    thumb: src + '?width=700',
    alt: slug.replace(/-/g, ' '),
    link: `https://burst.shopify.com/photos/${slug}`,
  }
}

async function grab(path: string): Promise<Look[]> {
  const res = await fetch(`https://burst.shopify.com/${path}`, {
    headers: { 'User-Agent': UA, Accept: 'text/html', 'Accept-Language': 'en-US,en;q=0.9' },
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  })
  if (!res.ok) throw new Error('kaynak ' + res.status)
  const html = await res.text()
  const seen = new Set<string>()
  const out: Look[] = []
  for (const m of html.matchAll(IMG)) {
    const slug = m[1]
    if (seen.has(slug)) continue
    seen.add(slug)
    out.push(toLook(slug))
  }
  return out
}

export async function searchLooks(collection: string): Promise<Look[]> {
  const path = LOOK_PATHS[collection] ?? 'fashion'
  let items: Look[] = []
  try {
    items = await grab(path)
  } catch {
    items = []
  }
  if (items.length < 6 && path !== 'fashion') {
    try {
      items = await grab('fashion')
    } catch {
      /* yedek de dustu */
    }
  }
  return items
}