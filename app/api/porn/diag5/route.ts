import { safeFetch } from '@/lib/safe-url'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const T = 'https://hls-cdn77.xvideos-cdn.com/KD2KRrwubwNwUtO0rjdKDA==,1795294370/bfb30496-cac1-48a2-8a08-9164d7e8fdf2/6/hls.m3u8'

async function one(label: string, init: RequestInit) {
  try {
    const r = await fetch(T, init)
    return { label, status: r.status, type: r.headers.get('content-type') }
  } catch (e) {
    return { label, error: String(e).slice(0, 220) }
  }
}

export async function GET() {
  const out: unknown[] = []
  out.push(await one('plain', { headers: { 'User-Agent': UA, Referer: 'https://www.xvideos.com/' } }))
  out.push(await one('origin', { headers: { 'User-Agent': UA, Referer: 'https://www.xvideos.com/', Origin: 'https://www.xvideos.com' } }))
  out.push(await one('no-ua', { headers: { Referer: 'https://www.xvideos.com/' } }))
  try {
    const r = await safeFetch(T, { headers: { 'User-Agent': UA, Referer: 'https://www.xvideos.com/' } }, 4, true)
    out.push({ label: 'safeFetch', status: r ? r.status : null, type: r ? r.headers.get('content-type') : null })
  } catch (e) {
    out.push({ label: 'safeFetch', error: String(e).slice(0, 220) })
  }
  return Response.json(out)
}