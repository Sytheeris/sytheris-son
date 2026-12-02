import { NextResponse } from 'next/server'
import { getIndirState, listProjectFiles, setIndirRemoved, zipStream } from '@/lib/indir'
import { isAdmin } from '@/lib/session'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0', 'X-Robots-Tag': 'noindex, nofollow' }

function stamp() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`
}

/** Deliberately no session or gate check: the download must work from any browser, preview or deployment. */
export async function GET() {
  const state = await getIndirState()
  if (state.removed && !(await isAdmin())) return NextResponse.json({ ok: false, error: 'Bu sayfa kaldırıldı.' }, { status: 404, headers: NO_STORE })

  const files = await listProjectFiles()
  if (!files.length) return NextResponse.json({ ok: false, error: 'Paketlenecek dosya bulunamadı.' }, { status: 500, headers: NO_STORE })

  return new Response(zipStream(files), {
    status: 200,
    headers: {
      ...NO_STORE,
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="sytheris-${stamp()}.zip"`,
      'X-Content-Type-Options': 'nosniff',
      'X-Project-Files': String(files.length),
    },
  })
}

/** { action: 'remove', confirm: 'SİL' } hides the page; { action: 'restore' } brings it back (admin only). */
export async function POST(request: Request) {
  let body: { action?: string; confirm?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Geçersiz istek.' }, { status: 400, headers: NO_STORE })
  }

  if (body.action === 'remove') {
    if (String(body.confirm ?? '').trim().toLocaleUpperCase('tr') !== 'SİL') {
      return NextResponse.json({ ok: false, error: 'Onay için SİL yaz.' }, { status: 400, headers: NO_STORE })
    }
    await setIndirRemoved(true)
    return NextResponse.json({ ok: true, removed: true }, { headers: NO_STORE })
  }

  if (body.action === 'restore') {
    if (!(await isAdmin())) return NextResponse.json({ ok: false, error: 'Geri yüklemek için kontrol merkezinden giriş yap.' }, { status: 403, headers: NO_STORE })
    await setIndirRemoved(false)
    return NextResponse.json({ ok: true, removed: false }, { headers: NO_STORE })
  }

  return NextResponse.json({ ok: false, error: 'Bilinmeyen işlem.' }, { status: 400, headers: NO_STORE })
}
