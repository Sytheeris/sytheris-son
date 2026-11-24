import type { Metadata } from 'next'
import Link from 'next/link'
import { Clock, Search } from 'lucide-react'
import { listIfsa, thumbUrl, SOURCES, CATS } from '@/lib/ifsa'
import { SectionHeading } from '@/components/anime/section-heading'
import { PosterCard } from '@/components/ui/poster-card'

export const metadata: Metadata = { title: 'Ifsa', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

type SP = Promise<Record<string, string | undefined>>

const clock = (s: number) => {
  if (!s) return ''
  const m = Math.floor(s / 60)
  const sec = s % 60
  return m + ':' + String(sec).padStart(2, '0')
}

export default async function IfsaPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const src = sp.kaynak === 'xv' ? 'xv' : 'ifa'
  const q = (sp.q || '').trim()
  const cat = (sp.kategori || '').trim()
  const page = Math.max(1, Number(sp.sayfa) || 1)

  let items: Awaited<ReturnType<typeof listIfsa>>['items'] = []
  let hasNext = false
  let error = ''
  try {
    const r = await listIfsa({ src, page, q, cat })
    items = r.items
    hasNext = r.hasNext
  } catch (e) {
    error = e instanceof Error ? e.message : 'hata'
  }

  const href = (next: Record<string, string | null>) => {
    const p = new URLSearchParams()
    const merged = { kaynak: src === 'ifa' ? null : src, q: q || null, kategori: cat || null, sayfa: null, ...next }
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v)
    const s = p.toString()
    return s ? '/ifsa?' + s : '/ifsa'
  }

  const detail = (id: string, path: string, title: string, thumb: string, dur: number) => {
    const p = new URLSearchParams({ s: id.split('.')[0], p: path, t: title, th: thumb, d: String(dur) })
    return '/ifsa/' + id + '?' + p.toString()
  }

  return (
    <div className="mode-ifsa dark min-h-screen bg-background pb-24 text-foreground">
      <div className="mode-band relative overflow-hidden border-b border-border">
        <div className="ht-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-40 left-1/2 size-[46rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
        <div className="relative mx-auto flex max-w-[1500px] flex-col gap-6 px-4 pb-8 pt-16 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">yerli &middot; arsiv</p>
              <h1 className="text-4xl font-bold tracking-[-0.045em] sm:text-6xl">
                Turk <span className="accent-serif italic text-primary">ifsa</span>
              </h1>
            </div>
            <form action="/ifsa" className="flex w-full max-w-sm items-center gap-2 rounded-2xl border border-border bg-card/60 p-1.5 pl-4">
              {src === 'xv' && <input type="hidden" name="kaynak" value="xv" />}
              <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input name="q" defaultValue={q} placeholder="Ara..." className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none" />
              <button className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">Ara</button>
            </form>
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[1500px] px-3 pt-6 sm:px-5">

      <div className="mb-3 flex flex-wrap gap-2">
        {SOURCES.map((s) => (
          <Link
            key={s.id}
            href={href({ kaynak: s.id, sayfa: null })}
            className={
              'rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition ' +
              (src === s.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:border-primary hover:text-foreground')
            }
          >
            {s.label}
          </Link>
        ))}
        {src === 'ifa' &&
          CATS.map((c) => (
            <Link
              key={c.id || 'hepsi'}
              href={href({ kategori: c.id || null, sayfa: null })}
              className={
                'rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition ' +
                (cat === c.id ? 'border-primary text-primary' : 'border-border/70 text-muted-foreground hover:border-primary hover:text-foreground')
              }
            >
              {c.label}
            </Link>
          ))}
      </div>

      <SectionHeading title={q ? '"' + q + '"' : 'Kayitlar'} />

      {error && <p className="mb-6 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">Kaynak yanit vermedi: {error}</p>}

      {items.length ? (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((v) => (
            <li key={v.id}>
              <PosterCard
                wide
                href={detail(v.id, v.path, v.title, v.thumb, v.duration)}
                title={v.title}
                image={thumbUrl(v.thumb)}
                meta={v.star ?? (v.src === 'xv' ? 'xvideos' : 'ifsa')}
                topLeft={<span className="pc-badge">{v.src === 'xv' ? 'xv' : 'ifsa'}</span>}
                bottomRight={
                  v.duration ? (
                    <span className="pc-badge tabular-nums">
                      <Clock className="size-2.5" aria-hidden="true" /> {clock(v.duration)}
                    </span>
                  ) : null
                }
              />
            </li>
          ))}
        </ul>
      ) : (
        !error && <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">Kayit bulunamadi.</p>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        {page > 1 ? (
          <Link href={href({ sayfa: String(page - 1) })} className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
            Onceki
          </Link>
        ) : <span />}
        {hasNext && (
          <Link href={href({ sayfa: String(page + 1) })} className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
            Sonraki
          </Link>
        )}
      </div>
      </div>
    </div>
  )
}