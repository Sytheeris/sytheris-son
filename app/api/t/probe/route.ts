import { NextRequest } from 'next/server'
import { HEADERS, getPlayer, via } from '@/lib/tranimeizle/scrape'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const UA = HEADERS['User-Agent']

function decodeHex(s: string) {
  return s.replace(/\\x([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
}

function grabCk(body: string) {
  const patterns = [
    /ck\s*:\s*"((?:\\x[0-9a-fA-F]{2})+)"/,
    /ck\s*:\s*"([^"]{10,})"/,
    /ck\s*=\s*"((?:\\x[0-9a-fA-F]{2})+)"/,
    /ck\s*=\s*'([^']{10,})'/,
  ]
  for (const re of patterns) {
    const m = body.match(re)
    if (m) return { ck: decodeHex(m[1]), pattern: re.source }
  }
  return { ck: '', pattern: '' }
}

export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get('id'))
  const v = Number(req.nextUrl.searchParams.get('v'))
  if (!id || !v) return Response.json({ error: 'id ve v gerekli' }, { status: 400 })
  const log: Record<string, unknown> = {}
  try {
    const { player } = await getPlayer(id, v)
    const r1 = await fetch(via(player, true), { headers: HEADERS, redirect: 'manual', cache: 'no-store' })
    const loc = r1.headers.get('location') || ''
    const hash = (loc.match(/\/video\/([a-z0-9]+)/) || [])[1]
    if (!hash) return Response.json({ log, error: 'hash yok' })

    const page = await fetch('https://anizmplayer.com/video/' + hash, {
      headers: { 'User-Agent': UA, Referer: 'https://anizmplayer.com/', Accept: 'text/html' },
      cache: 'no-store',
    })
    const body = await page.text()
    const raw = page.headers.get('set-cookie') || ''
    const session = (raw.match(/fireplayer_player=([^;]+)/) || [])[1] || ''
    log.sessionLen = session.length

    const found = grabCk(body)
    log.ckLen = found.ck.length
    log.ckPattern = found.pattern
    log.ckSample = found.ck.slice(0, 20)

    const ref = 'https://anizmplayer.com/video/' + hash
    const gv = await fetch('https://anizmplayer.com/player/index.php?data=' + hash + '&do=getVideo', {
      method: 'POST',
      headers: {
        'User-Agent': UA,
        Referer: ref,
        Origin: 'https://anizmplayer.com',
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-Requested-With': 'XMLHttpRequest',
        Cookie: 'fireplayer_player=' + session,
      },
      body: 'hash=' + hash + '&r=' + encodeURIComponent(ref),
      cache: 'no-store',
    })
    const gvText = await gv.text()
    log.getVideo = gv.status
    let secured = ''
    try {
      secured = (JSON.parse(gvText).securedLink as string) || ''
    } catch {}
    if (!secured) return Response.json({ log, body: gvText.slice(0, 300) })

    const base: Record<string, string> = { 'User-Agent': UA, Accept: '*/*' }
    const variants: Record<string, Record<string, string>> = {
      session: { Cookie: 'fireplayer_player=' + session },
      sessionRef: { Cookie: 'fireplayer_player=' + session, Referer: ref },
      sessionRefCk: { Cookie: 'fireplayer_player=' + session + '; ck=' + found.ck, Referer: ref },
      sessionFull: {
        Cookie: 'fireplayer_player=' + session,
        Referer: ref,
        Origin: 'https://anizmplayer.com',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-origin',
      },
    }

    const statuses: Record<string, number> = {}
    for (const [name, extra] of Object.entries(variants)) {
      try {
        const r = await fetch(secured, { headers: { ...base, ...extra }, cache: 'no-store' })
        statuses[name] = r.status
      } catch {
        statuses[name] = -1
      }
    }

    if (found.ck) {
      try {
        const r = await fetch(secured + '&ck=' + encodeURIComponent(found.ck), {
          headers: { ...base, Cookie: 'fireplayer_player=' + session, Referer: ref },
          cache: 'no-store',
        })
        statuses.queryCk = r.status
      } catch {
        statuses.queryCk = -1
      }
    }

    return Response.json({ log, statuses })
  } catch (err) {
    return Response.json({ log, error: err instanceof Error ? err.message : 'hata' }, { status: 502 })
  }
}