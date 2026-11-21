export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const KEY = '6aea6caf2c588'

export async function GET() {
  const out: unknown[] = []
  for (const u of ['https://www.pornhub.com/embed/' + KEY, 'https://www.pornhub.com/view_video.php?viewkey=' + KEY]) {
    try {
      const r = await fetch(u, {
        headers: { 'User-Agent': UA, Accept: 'text/html', 'Accept-Language': 'en-US,en;q=0.9', Referer: 'https://www.pornhub.com/' },
        cache: 'no-store',
      })
      const t = await r.text()
      out.push({
        u,
        status: r.status,
        len: t.length,
        media: (t.match(/mediaDefinitions/g) || []).length,
        vurl: (t.match(/videoUrl/g) || []).length,
        getmedia: (t.match(/get_media/g) || []).length,
        phncdn: (t.match(/phncdn/g) || []).length,
        stub: /age verification|consent|enable javascript/i.test(t),
      })
    } catch (e) {
      out.push({ u, error: String(e).slice(0, 180) })
    }
  }
  return Response.json(out)
}