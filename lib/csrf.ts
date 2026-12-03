/** Capraz kaynakli yazma isteklerini reddeder (Origin + Sec-Fetch-Site). */
export function crossSite(req: Request) {
  const site = req.headers.get('sec-fetch-site')
  if (site && site !== 'same-origin' && site !== 'none') return true
  const origin = req.headers.get('origin')
  if (!origin) return false
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || ''
  try {
    return new URL(origin).host !== host
  } catch {
    return true
  }
}
