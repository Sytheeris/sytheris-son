export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const H = { 'User-Agent': UA, Accept: 'text/html', 'Accept-Language': 'en-US,en;q=0.9' }
const count = (t: string, re: RegExp) => (t.match(re) || []).length

export async function GET() {
  const out: Record<string, unknown> = {}

  try {
    const r = await fetch('https://xhamster.com/newest', { headers: H, cache: 'no-store' })
    const t = await r.text()
    out.xhList = { status: r.status, len: t.length, links: count(t, /href="https:\/\/xhamster\.com\/videos\//g) }
    const first = (t.match(/https:\/\/xhamster\.com\/videos\/[a-z0-9-]+/i) || [])[0]
    out.xhFirst = first || null
    if (first) {
      const v = await fetch(first, { headers: { ...H, Referer: 'https://xhamster.com/' }, cache: 'no-store' })
      const vt = await v.text()
      out.xhVideo = {
        status: v.status,
        len: vt.length,
        initials: count(vt, /window\.initials/g),
        mp4: count(vt, /\.mp4/g),
        hls: count(vt, /\.m3u8/g),
        sources: count(vt, /"sources"/g),
      }
    }
  } catch (e) {
    out.xhError = String(e).slice(0, 180)
  }

  try {
    const r = await fetch('https://www.pornhub.com/video/get_media?viewkey=6aea6caf2c588', {
      headers: { ...H, Accept: 'application/json', Referer: 'https://www.pornhub.com/' },
      cache: 'no-store',
    })
    const t = await r.text()
    out.phGetMedia = { status: r.status, len: t.length, type: r.headers.get('content-type'), head: t.slice(0, 200) }
  } catch (e) {
    out.phError = String(e).slice(0, 180)
  }

  return Response.json(out)
}