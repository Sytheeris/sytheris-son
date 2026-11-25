import { searchLooks } from '@/lib/moda-source'

export const runtime = 'nodejs'
export const maxDuration = 20

export async function GET() {
  const t = Date.now()
  try {
    const items = await searchLooks('fashion')
    return Response.json({ ok: true, ms: Date.now() - t, count: items.length, first: items[0] ?? null })
  } catch (e) {
    return Response.json({ ok: false, ms: Date.now() - t, error: e instanceof Error ? e.message : 'hata' })
  }
}