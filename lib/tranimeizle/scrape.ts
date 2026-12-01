import 'server-only'

const WORKER = process.env.HANIME_WORKER_URL || ''
const BASES = process.env.TRANIME_BASE
  ? [process.env.TRANIME_BASE]
  : ['https://tranimeizle.org', 'https://www.tranimeizle.live']

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

/** Cloudflare worker uzerinden gecir; geo engelini ve IP kisitini boylece asariz. */
export function via(url: string, manual = false) {
  if (!WORKER) return url
  return WORKER + '/proxy?u=' + Buffer.from(url, 'utf8').toString('base64url') + (manual ? '&r=manual' : '')
}

export function headersFor(base: string): Record<string, string> {
  return {
    'User-Agent': UA,
    Referer: base + '/',
    'Accept-Language': 'tr-TR,tr;q=0.9,en;q=0.8',
    Accept: 'text/html,application/xhtml+xml',
  }
}

export const HEADERS: Record<string, string> = headersFor(BASES[0])

export type EpisodeInfo = {
  title: string
  series: string
  poster: string
  episodeId: number
  translators: { id: number; name: string }[]
  episodes: { slug: string; label: string }[]
}

async function get(path: string, extra?: Record<string, string>) {
  let last: Response | null = null
  for (const base of BASES) {
    try {
      const res = await fetch(via(base + path), {
        headers: { ...headersFor(base), ...extra },
        cache: 'no-store',
      })
      if (res.ok) return res
      last = res
      if (res.status !== 404) return res
    } catch {
      /* sonraki taban */
    }
  }
  if (!last) throw new Error('tranimeizle erisilemedi')
  return last
}

async function getHtml(path: string) {
  const res = await get(path)
  if (!res.ok) throw new Error('tranimeizle ' + res.status)
  return res.text()
}

async function getJson(path: string) {
  const res = await get(path, { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' })
  if (!res.ok) throw new Error('tranimeizle ' + res.status)
  return (await res.json()) as Record<string, unknown>
}

function cleanTitle(raw: string) {
  return raw
    .replace(/\s*\|\s*.*$/i, '')
    .replace(/\s*izle\s*$/i, '')
    .trim()
}

export async function parseEpisode(slug: string): Promise<EpisodeInfo> {
  if (!/^[a-z0-9-]{2,160}$/.test(slug)) throw new Error('slug gecersiz')
  const html = await getHtml('/' + slug)

  const idMatch = html.match(/\/bolum\/(\d+)\/(?:ilerleme|izleme)/)
  if (!idMatch) throw new Error('bolum kimligi bulunamadi')
  const episodeId = Number(idMatch[1])

  const translators = [
    ...html.matchAll(/data-sources="https?:\/\/[^"]*\/bolum\/\d+\/cevirmen\/(\d+)"[^>]*?title="([^"]*)"/g),
  ].map((m) => ({ id: Number(m[1]), name: m[2] || 'Kaynak' }))

  const rawTitle = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || ''
  const title = cleanTitle(rawTitle) || slug

  const poster = (html.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || ''
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || ''
  const seriesSlug = (canonical.match(/tranimeizle\.[a-z]+\/([a-z0-9-]+?)(?:-\d+-bolum)?(?:-izle)?$/) || [])[1] || ''

  const episodes: { slug: string; label: string }[] = []
  for (const m of html.matchAll(
    /href="https?:\/\/[^"]*\/([a-z0-9-]+)"[^>]*data-v3-episode-item[\s\S]*?v3-episode-list-title">([^<]*)</g,
  )) {
    episodes.push({ slug: m[1], label: m[2].trim() })
  }

  return { title, series: seriesSlug, poster, episodeId, translators, episodes }
}

export async function getVideos(episodeId: number, translatorId: number) {
  const data = await getJson(`/bolum/${episodeId}/cevirmen/${translatorId}`)
  if (!data.success || !Array.isArray(data.videos)) throw new Error('kaynak bulunamadi')
  return data.videos as { id: number; name: string }[]
}

export async function getPlayer(episodeId: number, videoId: number) {
  const data = await getJson(`/bolum/${episodeId}/video/${videoId}`)
  if (!data.success || typeof data.url !== 'string') throw new Error('oynatici bulunamadi')
  return {
    player: data.url as string,
    source: (data.source as string) || '',
    translator: (data.translator as string) || '',
  }
}