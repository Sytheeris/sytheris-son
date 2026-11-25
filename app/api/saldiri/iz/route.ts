import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const maxDuration = 30

type Kind = 'status' | 'bsky' | 'mastodon'

type Platform = { id: string; name: string; weight: number; kind: Kind; url: (h: string) => string }

const PLATFORMS: Platform[] = [
  { id: 'github', name: 'GitHub', weight: 18, kind: 'status', url: (h) => `https://github.com/${h}` },
  { id: 'gitlab', name: 'GitLab', weight: 12, kind: 'status', url: (h) => `https://gitlab.com/${h}` },
  { id: 'codeberg', name: 'Codeberg', weight: 10, kind: 'status', url: (h) => `https://codeberg.org/${h}` },
  { id: 'keybase', name: 'Keybase', weight: 20, kind: 'status', url: (h) => `https://keybase.io/${h}` },
  { id: 'bsky', name: 'Bluesky', weight: 16, kind: 'bsky', url: (h) => `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${h.includes('.') ? h : h + '.bsky.social'}` },
  { id: 'mastodon', name: 'Mastodon', weight: 10, kind: 'mastodon', url: (h) => `https://mastodon.social/api/v1/accounts/lookup?acct=${h}` },
  { id: 'telegram', name: 'Telegram', weight: 12, kind: 'status', url: (h) => `https://t.me/${h}` },
  { id: 'reddit', name: 'Reddit', weight: 12, kind: 'status', url: (h) => `https://old.reddit.com/user/${h}/` },
  { id: 'steam', name: 'Steam', weight: 12, kind: 'status', url: (h) => `https://steamcommunity.com/id/${h}` },
  { id: 'soundcloud', name: 'SoundCloud', weight: 8, kind: 'status', url: (h) => `https://soundcloud.com/${h}` },
  { id: 'vimeo', name: 'Vimeo', weight: 8, kind: 'status', url: (h) => `https://vimeo.com/${h}` },
  { id: 'dribbble', name: 'Dribbble', weight: 10, kind: 'status', url: (h) => `https://dribbble.com/${h}` },
  { id: 'behance', name: 'Behance', weight: 10, kind: 'status', url: (h) => `https://www.behance.net/${h}` },
  { id: 'deviantart', name: 'DeviantArt', weight: 10, kind: 'status', url: (h) => `https://www.deviantart.com/${h}` },
  { id: 'letterboxd', name: 'Letterboxd', weight: 8, kind: 'status', url: (h) => `https://letterboxd.com/${h}/` },
  { id: 'lastfm', name: 'Last.fm', weight: 6, kind: 'status', url: (h) => `https://www.last.fm/user/${h}` },
  { id: 'kaggle', name: 'Kaggle', weight: 8, kind: 'status', url: (h) => `https://www.kaggle.com/${h}` },
  { id: 'huggingface', name: 'Hugging Face', weight: 8, kind: 'status', url: (h) => `https://huggingface.co/${h}` },
  { id: 'npm', name: 'npm', weight: 6, kind: 'status', url: (h) => `https://www.npmjs.com/~${h}` },
  { id: 'pypi', name: 'PyPI', weight: 6, kind: 'status', url: (h) => `https://pypi.org/user/${h}/` },
  { id: 'dockerhub', name: 'Docker Hub', weight: 6, kind: 'status', url: (h) => `https://hub.docker.com/u/${h}` },
  { id: 'substack', name: 'Substack', weight: 8, kind: 'status', url: (h) => `https://${h}.substack.com` },
  { id: 'medium', name: 'Medium', weight: 8, kind: 'status', url: (h) => `https://medium.com/@${h}` },
  { id: 'tumblr', name: 'Tumblr', weight: 8, kind: 'status', url: (h) => `https://${h}.tumblr.com` },
  { id: 'pinterest', name: 'Pinterest', weight: 8, kind: 'status', url: (h) => `https://www.pinterest.com/${h}/` },
  { id: 'aboutme', name: 'About.me', weight: 6, kind: 'status', url: (h) => `https://about.me/${h}` },
  { id: 'linktree', name: 'Linktree', weight: 10, kind: 'status', url: (h) => `https://linktr.ee/${h}` },
]

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

type Finding = {
  platform: string
  url: string
  name: string
  avatar: string
  bio: string
  confidence: number
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 200)

function meta(html: string) {
  const pick = (re: RegExp) => html.match(re)?.[1] ?? ''
  return {
    title: clean(pick(/<meta[^>]+property="og:title"[^>]+content="([^"]*)"/i) || pick(/<title[^>]*>([^<]*)<\/title>/i)),
    avatar: pick(/<meta[^>]+property="og:image"[^>]+content="([^"]*)"/i),
    bio: clean(pick(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)),
  }
}

async function probe(p: Platform, handle: string): Promise<Finding | 'miss' | 'blocked' | 'error'> {
  const url = p.url(handle)
  let res: Response
  try {
    res = await fetch(url, {
      redirect: 'follow',
      cache: 'no-store',
      signal: AbortSignal.timeout(7000),
      headers: { 'User-Agent': UA, Accept: 'text/html,application/json;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9' },
    })
  } catch {
    return 'error'
  }

  if (res.status === 404 || res.status === 410) return 'miss'
  if (res.status === 403 || res.status === 429 || res.status === 999) return 'blocked'
  if (!res.ok) return 'error'

  if (p.kind === 'bsky' || p.kind === 'mastodon') {
    const j = (await res.json().catch(() => null)) as Record<string, unknown> | null
    if (!j) return 'error'
    const name = clean(String(j.displayName ?? j.display_name ?? j.username ?? j.acct ?? ''))
    const avatar = String(j.avatar ?? '')
    const bio = clean(String(j.description ?? j.note ?? ''))
    if (!name && !avatar) return 'miss'
    return { platform: p.name, url, name, avatar, bio, confidence: p.weight }
  }

  const text = (await res.text().catch(() => '')).slice(0, 200_000)
  if (!text.toLowerCase().includes(handle.toLowerCase())) return 'miss'
  const m = meta(text)
  return { platform: p.name, url, name: m.title || handle, avatar: m.avatar, bio: m.bio, confidence: p.weight }
}

function variants(base: string) {
  const out = new Set<string>([base])
  if (base.includes('.') || base.includes('_') || base.includes('-')) {
    out.add(base.replace(/[._-]/g, ''))
    out.add(base.replace(/[._-]/g, '.'))
    out.add(base.replace(/[._-]/g, '_'))
  } else {
    out.add(base + '_')
    out.add('_' + base)
    out.add(base + '.')
  }
  return [...out].filter((v) => /^[a-z0-9][a-z0-9._-]{1,32}$/.test(v)).slice(0, 4)
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { q?: string }
  let q = (body.q ?? '').trim().toLowerCase()
  q = q.replace(/^@/, '')
  q = q.replace(/^https?:\/\/[^/]+\//, '')
  q = q.replace(/\/+$/, '')
  q = q.split(/[?#]/)[0]

  if (!/^[a-z0-9][a-z0-9._-]{1,32}$/.test(q)) {
    return NextResponse.json({ error: 'Gecerli bir kullanici adi ver (2-32 karakter, harf, rakam, nokta, alt cizgi).' }, { status: 400 })
  }

  const names = variants(q)
  const jobs: { p: Platform; h: string }[] = []
  for (const n of names) for (const p of PLATFORMS) jobs.push({ p, h: n })

  const findings: Finding[] = []
  const blocked: string[] = []
  const seen = new Set<string>()
  let cursor = 0

  const worker = async () => {
    while (cursor < jobs.length) {
      const job = jobs[cursor++]
      const r = await probe(job.p, job.h)
      if (r === 'blocked') {
        if (!blocked.includes(job.p.name)) blocked.push(job.p.name)
        continue
      }
      if (r === 'miss' || r === 'error') continue
      const key = job.p.id + '|' + job.h
      if (seen.has(key)) continue
      seen.add(key)

      let confidence = r.confidence
      if (job.h === q) confidence += 30
      if (r.avatar) confidence += 20
      const tokens = q.split(/[._-]/).filter((t) => t.length > 2)
      if (tokens.some((t) => (r.name + ' ' + r.bio).toLowerCase().includes(t))) confidence += 15

      findings.push({ ...r, confidence: Math.min(100, confidence) })
    }
  }

  await Promise.all(Array.from({ length: 8 }, worker))

  findings.sort((a, b) => b.confidence - a.confidence)

  const tier = (c: number) => (c >= 70 ? 'kesin' : c >= 45 ? 'guclu' : 'zayif')

  return NextResponse.json({
    handle: q,
    variants: names,
    findings: findings.map((f) => ({ ...f, tier: tier(f.confidence) })),
    blocked,
    probed: jobs.length,
  })
}