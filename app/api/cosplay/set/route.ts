import { NextRequest } from 'next/server'
import { cosplaySet, fileUrl } from '@/lib/cosplay'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams.get('p') || ''
  try {
    const s = await cosplaySet(p)
    return Response.json({ title: s.title, author: s.author, images: s.images.map(fileUrl) })
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 })
  }
}