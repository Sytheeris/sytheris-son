export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get('k') || '6aea6caf2c588'
  const r = await fetch('https://www.pornhub.com/view_video.php?viewkey=' + key, {
    headers: { 'User-Agent': UA, Accept: 'text/html', 'Accept-Language': 'en-US,en;q=0.9', Referer: 'https://www.pornhub.com/' },
    cache: 'no-store',
  })
  const t = await r.text()
  const count = (re: RegExp) => (t.match(re) || []).length
  const around = (needle: string) => {
    const i = t.indexOf(needle)
    return i < 0 ? null : t.slice(Math.max(0, i - 220), i + 320).replace(/\s+/g, ' ')
  }
  return Response.json({
    status: r.status,
    len: t.length,
    m3u8: count(/m3u8/g),
    hls: count(/hls/gi),
    playerConfig: count(/playerConfig/gi),
    flashvars: count(/flashvars/gi),
    sources: count(/"sources"/g),
    quality: count(/"quality"/g),
    mp4: count(/\.mp4/g),
    videoUrl: count(/videoUrl/g),
    snippetM3u8: around('m3u8'),
    snippetMp4: around('.mp4'),
    snippetFlash: around('flashvars'),
  })
}