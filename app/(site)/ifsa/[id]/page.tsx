import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Clock, ExternalLink } from 'lucide-react'
import { resolveIfsa, pageHref, refererOf, thumbUrl } from '@/lib/ifsa'
import { IfsaPlayer } from '@/components/hentai/ifsa-player'

export const metadata: Metadata = { title: 'Izle', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

const clock = (s: number) => {
  if (!s) return ''
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h ? h + ':' + pad(m) + ':' + pad(sec) : m + ':' + pad(sec)
}

export default async function IfsaWatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ s?: string; p?: string; t?: string; th?: string; d?: string }>
}) {
  const { id } = await params
  const { s, p, t, th, d } = await searchParams
  const src = s === 'xv' ? 'xv' : 'ifa'
  const path = (p || '').trim()
  const title = (t || '').trim() || 'Video'
  const dur = Number(d) || 0
  const poster = th ? thumbUrl(th) : null
  const href = pageHref(src, path)

  let sources: { label: string; url: string }[] = []
  let error = ''
  try {
    sources = await resolveIfsa(src, path)
  } catch (e) {
    error = e instanceof Error ? e.message : 'hata'
  }

  return (
    <div className="ht-theme dark min-h-screen bg-background pb-24 text-foreground">
      <section className="relative isolate overflow-hidden border-b border-border">
        {poster && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 -z-20 size-full scale-110 object-cover opacity-25 blur-sm" />
        )}
        <div className="ht-hero-veil absolute inset-0 -z-10" aria-hidden="true" />

        <div className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 pb-8 pt-24 sm:px-6 lg:px-10">
          <Link href="/ifsa" className="label-mono flex w-fit items-center gap-2 text-muted-foreground transition hover:text-foreground">
            <ArrowLeft className="size-3.5" /> Ifsa
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-foreground">
              {src === 'xv' ? 'xvideos' : 'ifsa arsivi'}
            </span>
            {dur ? (
              <span className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-mono text-[10px] tabular-nums text-muted-foreground">
                <Clock className="size-3" aria-hidden="true" />
                {clock(dur)}
              </span>
            ) : null}
            <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition hover:border-primary hover:text-foreground">
              Kaynak <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          </div>

          <h1 className="max-w-3xl text-balance text-3xl font-bold leading-[1.05] tracking-[-0.035em] sm:text-4xl">{title}</h1>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1200px] px-4 pt-6 sm:px-6 lg:px-10">
        <IfsaPlayer id={id} sources={sources} title={title} poster={poster} pageHref={href} referer={refererOf()} />
        {error && <p className="mt-3 text-sm text-muted-foreground">Kaynak hatasi: {error}</p>}
      </div>
    </div>
  )
}