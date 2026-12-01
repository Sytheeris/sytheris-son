import 'server-only'
import { aniEpisodes } from '@/lib/anime-source'
import { translate } from '@/lib/translate'

const g = globalThis as unknown as { __syEpT?: Map<string, { at: number; map: Record<number, string> }> }
const memo = (g.__syEpT ??= new Map())
const TTL = 6 * 60 * 60 * 1000

/** AniList bolum adlarini Turkceye cevirir; cevrilemeyenler bos kalir, cagiran taraf yedege duser. */
export async function turkishTitles(animeId: number, total: number): Promise<Record<number, string>> {
  const key = String(animeId)
  const hit = memo.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.map

  const map: Record<number, string> = {}
  try {
    const eps = await aniEpisodes(animeId, total)
    const todo = eps.filter((e) => e.title && e.title.trim()).slice(0, 60)
    await Promise.all(
      todo.map(async (e) => {
        const tr = await translate(e.title, 'tr').catch(() => null)
        if (tr && tr.trim()) map[e.number] = tr.trim()
      }),
    )
  } catch {
    /* basliksiz devam */
  }
  memo.set(key, { at: Date.now(), map })
  return map
}