import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, Clock } from 'lucide-react'
import { pageUrl, type Src } from '@/lib/porn'

export const metadata: Metadata = { title: 'Izle', robots: { index: false, follow: false } }

const clock = (s: number) => {
  if (!s) return ''
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h ? h + ':' + pad(m) + ':' + pad(sec) : m + ':' + pad(sec)
}

export default async function PornoWatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ t?: string; p?: string; src?: string; th?: string; d?: string }>
}) {
  const { id } = await params
  const { t, p, src, th, d } = await searchParams
  const title = (t || '').trim() || 'Video'
  const path = (p || '').trim()
  const source = ((src || 'ph') as Src)
  const poster = th ? '/api/porn/thumb?u=' + Buffer.from(th, 'utf8').toString('base64url') : null
  const dur = Number(d) || 0

  const { PornPlayer } = await import('@/components/porn/porn-player')

  return (
    <div className="ht-theme dark min-h-screen bg-background pb-24 text-foreground">
      <section className="relative isolate overflow-hidden border-b border-border">
        {poster && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 -z-20 size-full scale-110 object-cover opacity-25 blur-sm" />
        )}
        <div className="ht-hero-veil absolute inset-0 -z-10" aria-hidden="true" />

        <div className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 pb-8 pt-24 sm:px-6 lg:px-10">
          <Link href="/porno" className="label-mono flex w-fit items-center gap-2 text-muted-foreground transition hover:text-foreground">
            <ArrowLeft className="size-3.5" /> Pornolar
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-foreground">
              {source === 'ph' ? 'pornhub' : 'xvideos'}
            </span>
            {dur ? (
              <span className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-mono text-[10px] tabular-nums text-muted-foreground">
                <Clock className="size-3" aria-hidden="true" />
                {clock(dur)}
              </span>
            ) : null}
          </div>

          <h1 className="max-w-3xl text-balance text-3xl font-bold leading-[1.05] tracking-[-0.035em] sm:text-4xl">{title}</h1>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 lg:px-10">
        <PornPlayer id={id} path={path} src={source} title={title} poster={poster} />

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-6">
          <a
            href={pageUrl(source, path)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs text-muted-foreground transition hover:border-primary hover:text-foreground"
          >
            {source === 'ph' ? 'pornhub.com' : 'xvideos.com'}
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Yayin kendi oynaticimizda acilir. Cozulemezse gomulu oynaticiya gecebilirsin; gomulu oynaticida oynatma/durdurma seni kaynak siteye atabilir.
          </p>
        </div>
      </div>
    </div>
  )
}