import { readFileSync } from 'node:fs'
import { Pool } from 'pg'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const url = (() => {
  const raw = (process.env.DATABASE_URL ?? '').trim().replace(/^["']+|["']+$/g, '')
  const proto = raw.indexOf('://')
  const at = raw.lastIndexOf('@')
  if (proto < 0 || at < 0) return raw
  const head = raw.slice(0, proto + 3)
  const auth = raw.slice(proto + 3, at)
  const tail = raw.slice(at + 1)
  const colon = auth.indexOf(':')
  const user = colon >= 0 ? auth.slice(0, colon) : auth
  const pw = colon >= 0 ? auth.slice(colon + 1) : ''
  let dec = pw
  try {
    dec = decodeURIComponent(pw)
  } catch {}
  return head + user + ':' + encodeURIComponent(dec) + '@' + tail
})()
if (!url) {
  console.error('DATABASE_URL yok: katalog kalici olmaz.')
  process.exit(1)
}

const pool = new Pool({
  connectionString: url,
  ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false },
  max: 4,
})

const GQL = 'https://graphql.anilist.co'
const PER = 50
const PAUSE = 1400

const QUERY = `query ($page: Int, $per: Int, $sort: [MediaSort]) {
  Page(page: $page, perPage: $per) {
    pageInfo { hasNextPage }
    media(type: ANIME, sort: $sort, isAdult: false) {
      id format episodes title { romaji native english } coverImage { extraLarge large } streamingEpisodes { title thumbnail } nextAiringEpisode { episode }
    }
  }
}`

type Media = {
  id: number
  format: string | null
  episodes: number | null
  title: { romaji: string | null; native: string | null; english: string | null }
  coverImage: { extraLarge: string | null; large: string | null } | null
  streamingEpisodes: { title: string | null; thumbnail: string | null }[] | null
  nextAiringEpisode: { episode: number | null } | null
}

type Page = { data?: { Page?: { pageInfo: { hasNextPage: boolean }; media: Media[] } } }

type Row = {
  id: string
  animeId: number
  animeTitle: string
  animeCover: string | null
  number: number
  title: string
  videoUrl: string
  subtitleLang: string
  thumbnail: string | null
  createdAt: number
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function get<T>(key: string): Promise<T | null> {
  const r = await pool.query<{ value: T }>('SELECT value FROM sytheris_kv WHERE key = $1', [key])
  return r.rows[0]?.value ?? null
}

async function set(key: string, value: unknown) {
  await pool.query(
    'INSERT INTO sytheris_kv (key, value, updated_at) VALUES ($1, $2::jsonb, now()) ON CONFLICT (key) DO UPDATE SET value = $2::jsonb, updated_at = now()',
    [key, JSON.stringify(value)],
  )
}

async function page(n: number, sort: string): Promise<Page | null> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(GQL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ query: QUERY, variables: { page: n, per: PER, sort: [sort] } }),
    })
    if (res.ok) return (await res.json()) as Page
    if (res.status === 429) {
      await sleep(8000)
      continue
    }
    return null
  }
  return null
}

function countOf(m: Media) {
  if (m.episodes) return m.episodes
  const aired = m.nextAiringEpisode?.episode ? m.nextAiringEpisode.episode - 1 : 0
  if (aired > 0) return aired
  if (m.format === 'MOVIE') return 1
  return m.streamingEpisodes?.length ?? 0
}

async function write(m: Media) {
  const total = Math.min(countOf(m), 2000)
  if (!total) return 0

  const title = m.title.english || m.title.romaji || m.title.native
  const cover = m.coverImage?.extraLarge || m.coverImage?.large || null
  if (!title || !cover) return 0

  const existing = (await get<Row[]>(`episodes:${m.id}`)) ?? []
  if (existing.length === total) return existing.length

  const stamp = Date.now()
  const rows: Row[] = Array.from({ length: total }, (_, i) => {
    const n = i + 1
    const ep = m.streamingEpisodes?.[i]
    return {
      id: `a${m.id}-e${n}`,
      animeId: m.id,
      animeTitle: title,
      animeCover: cover,
      number: n,
      title: ep?.title?.trim() || `${n}. Bolum`,
      videoUrl: `https://animeembed.com/embed/anilist/${m.id}/${n}?track=sub`,
      subtitleLang: 'tr',
      thumbnail: ep?.thumbnail ?? null,
      createdAt: stamp + n,
    }
  })

  await set(`episodes:${m.id}`, rows)

  const index = (await get<Record<string, number>>('episode-index')) ?? {}
  for (const r of rows) index[r.id] = m.id
  await set('episode-index', index)

  const catalog =
    (await get<Record<string, { title: string; cover: string | null; count: number; updatedAt: number }>>('episode-catalog')) ?? {}
  catalog[m.id] = { title, cover, count: rows.length, updatedAt: stamp }
  await set('episode-catalog', catalog)

  return rows.length
}

const SORTS = process.argv[3] === 'full' ? ['POPULARITY_DESC', 'SCORE_DESC', 'FAVOURITES_DESC'] : ['POPULARITY_DESC']

async function main() {
  const args = process.argv.slice(2)
  let anime = 0
  let episodes = 0
  const seen = new Set<number>()

  if (args[0] === 'all') {
    const maxPages = Number(args[1]) || 400
    for (const sort of SORTS) {
      for (let p = 1; p <= maxPages; p++) {
        const body = await page(p, sort)
        const media = body?.data?.Page?.media ?? []
        if (!media.length || body?.data?.Page?.pageInfo?.hasNextPage === false) break
        for (const m of media) {
          if (seen.has(m.id)) continue
          seen.add(m.id)
          const n = await write(m).catch((e) => {
            console.log('hata', m.id, e.message)
            return 0
          })
          if (n) {
            anime++
            episodes += n
          }
        }
        console.log(sort, 'sayfa', p, '| toplam', anime, 'anime /', episodes, 'bolum')
        await sleep(PAUSE)
      }
    }
    console.log('bitti:', anime, 'anime', episodes, 'bolum')
    await pool.end()
    return
  }

  const [from, to, sort = 'POPULARITY_DESC'] = args
  const start = Number(from) || 1
  const end = Number(to) || start

  for (let p = start; p <= end; p++) {
    const body = await page(p, sort)
    const media = body?.data?.Page?.media ?? []
    if (!media.length) {
      console.log('sayfa ' + p + ': bos, duruyorum')
      break
    }
    for (const m of media) {
      const n = await write(m).catch((e) => {
        console.log('hata', m.id, e.message)
        return 0
      })
      if (n) {
        anime++
        episodes += n
      }
    }
    console.log('sayfa ' + p + ': ' + media.length + ' baslik | toplam ' + anime + ' anime / ' + episodes + ' bolum')
    await sleep(PAUSE)
  }

  console.log('bitti: ' + anime + ' anime, ' + episodes + ' bolum')
  await pool.end()
}

main()