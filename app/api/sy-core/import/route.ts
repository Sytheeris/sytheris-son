import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { addEpisode } from '@/lib/site'
import { safeEqual } from '@/lib/session'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

type Row = {
  animeId: number
  animeTitle: string
  animeCover?: string | null
  number: number
  title?: string
  videoUrl?: string
  magnetUrl?: string
  subtitleUrl?: string
  subtitleText?: string
  subtitleLang?: string
  thumbnail?: string
}

const isUrl = (u?: string) => {
  if (!u) return false
  try {
    const p = new URL(u).protocol
    return p === 'https:' || p === 'http:'
  } catch {
    return false
  }
}

export async function POST(req: Request) {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected) return NextResponse.json({ error: 'ADMIN_PASSWORD tanimli degil' }, { status: 500 })
  const key = req.headers.get('x-admin-key') ?? ''
  if (!key || !safeEqual(key, expected)) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  let body: { rows?: Row[] }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Gecersiz JSON' }, { status: 400 })
  }

  const rows = (body.rows ?? []).slice(0, 500)
  const ok: string[] = []
  const failed: { row: number; error: string }[] = []

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]
    try {
      if (!Number.isInteger(r.animeId) || r.animeId <= 0) throw new Error('animeId gecersiz')
      if (!Number.isInteger(r.number) || r.number <= 0 || r.number > 5000) throw new Error('bolum numarasi gecersiz')
      const hasVideo = isUrl(r.videoUrl)
      const hasMagnet = Boolean(r.magnetUrl && (r.magnetUrl.startsWith('magnet:?') || r.magnetUrl.endsWith('.torrent')))
      if (!hasVideo && !hasMagnet) throw new Error('videoUrl ya da magnetUrl gerekli')
      if (r.subtitleUrl && !isUrl(r.subtitleUrl)) throw new Error('subtitleUrl gecersiz')

      const ep = await addEpisode({
        animeId: r.animeId,
        animeTitle: String(r.animeTitle ?? '').slice(0, 200) || 'Anime',
        animeCover: r.animeCover ?? null,
        number: r.number,
        title: String(r.title ?? '').slice(0, 200),
        videoUrl: r.videoUrl || '',
        magnetUrl: r.magnetUrl || null,
        subtitleUrl: r.subtitleUrl || null,
        subtitleText: r.subtitleText ? r.subtitleText.slice(0, 500_000) : null,
        subtitleLang: (r.subtitleLang || 'tr').slice(0, 5),
        thumbnail: isUrl(r.thumbnail) ? r.thumbnail : null,
      })
      ok.push(r.animeTitle + ' #' + r.number + ' -> ' + ep.id)
    } catch (e) {
      failed.push({ row: i + 1, error: (e as Error).message })
    }
  }

  revalidatePath('/', 'layout')
  return NextResponse.json({ added: ok.length, failed, ok })
}
