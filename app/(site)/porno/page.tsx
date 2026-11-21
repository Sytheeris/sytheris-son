import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Clock, Play, Search } from 'lucide-react'
import { searchPorn } from '@/lib/porn'
import { SectionHeading } from '@/components/anime/section-heading'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Pornolar', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

type SP = Promise<Record<string, string | undefined>>

const KATEGORILER = [
  'turke ozel',
  'amatör',
  'milf',
  'anal',
  'buyuk dildo',
  'olgun',
  'lezbiyen',
  'asyali',
  'grup',
  'cuckold',
  'cosplay',
  'furry',
  'hd',
  'gerdanlik',
]

const clock = (s: number) => {
  if (!s) return ''
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h ? h + ':' + pad(m) + ':' + pad(sec) : m + ':' + pad(sec)
}

const thumbUrl = (u: string) => (u ? '/api/porn/thumb?u=' + Buffer.from(u).toString('base64url') : '')

const watchHref = (v: { id: string; title: string; path: string; thumb: string; duration: number }) =>
  '/porno/' + v.id + '?t=' + encodeURIComponent(v.title) + '&p=' + encodeURIComponent(v.path) + '&th=' + encodeURIComponent(v.thumb) + '&d=' + v.duration

export default async function PornoPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const q = (sp.q || '').trim()
  const page = Math.max(1, Number(sp.sayfa) || 1)

  let items: Awaited<ReturnType<typeof searchPorn>>['items'] = []
  let hasNext = false
  let error = ''
  try {
    const r = await searchPorn(q, page)
    items = r.items
    hasNext = r.hasNext
  } catch (err) {
    error = err instanceof Error ? err.message : 'hata'
  }

  const featured = !q && page === 1 ? items[0] : null
  const grid = featured ? items.slice(1) : items

  const href = (next: Record<string, string | null>) => {
    const p = new URLSearchParams()
    const merged = { q: q || null, sayfa: null, ...next }
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v)
    const s = p.toString()
    return s ? '/porno?' + s : '/porno'
  }

  return (
    <div className="ht-theme dark min-h-screen bg-background pb-28 text-foreground">
      <section className="ht-band relative isolate overflow-hidden border-b border-border">
        {featured?.thumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumbUrl(featured.thumb)} alt="" aria-hidden="true" className="absolute inset-0 -z-20 size-full scale-110 object-cover opacity-20 blur-[2px]" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/80 to-background/40" aria-hidden="true" />
        <div className="ht-grid absolute inset-0 -z-10 opacity-70" aria-hidden="true" />

        <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 pb-10 pt-24 sm:px-6 lg:px-10">
          <SectionHeading
            as="h1"
            eyebrow="xvideos &middot; 18+"
            title="Pornolar"
            accent="arsivi"
            description="Kategori sec ya da ara. Her video kendi oynaticimizda, reklamsiz acilir."
          />

          <form action="/porno" className="group flex w-full max-w-xl items-center gap-2 rounded-full border border-border bg-card/70 p-1.5 pl-5 backdrop-blur transition focus-within:border-primary/60">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input name="q" defaultValue={q} placeholder="kategori ya da video ara" className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60" />
            <button className="h-10 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90">Ara</button>
          </form>

          <nav aria-label="Kategoriler" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <Link href="/porno" className={cn('ht-chip shrink-0 rounded-full px-4 py-1.5 text-xs font-medium capitalize', !q && 'border-primary bg-primary text-primary-foreground')}>
              Hepsi
            </Link>
            {KATEGORILER.map((k) => (
              <Link
                key={k}
                href={'/porno?q=' + encodeURIComponent(k)}
                className={cn('ht-chip shrink-0 rounded-full px-4 py-1.5 text-xs font-medium capitalize', q.toLowerCase() === k && 'border-primary bg-primary text-primary-foreground')}
              >
                {k}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto flex max-w-[1600px] flex-col gap-10 px-4 pt-8 sm:px-6 lg:px-10">
        {error && <p className="rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm text-primary">{error}</p>}

        {q ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="label-mono text-primary">kategori</span>
            <span className="text-foreground">{q}</span>
            <Link href="/porno" className="ml-1 rounded-full border border-border px-2.5 py-0.5 transition hover:border-primary hover:text-foreground">temizle</Link>
          </div>
        ) : null}

        {featured && (
          <Link href={watchHref(featured)} className="ht-glow-sm group relative isolate block overflow-hidden rounded-[1.6rem] border border-border">
            <span className="block aspect-[16/9] sm:aspect-[21/9]">
              {featured.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumbUrl(featured.thumb)} alt="" className="size-full object-cover transition duration-700 group-hover:scale-[1.03]" />
              ) : null}
            </span>
            <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" aria-hidden="true" />
            <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 sm:inset-x-6 sm:bottom-6">
              <span className="flex min-w-0 flex-col gap-2">
                <span className="label-mono flex items-center gap-2 text-primary">
                  <span className="h-px w-6 bg-primary" /> one cikan
                </span>
                <span className="line-clamp-2 max-w-2xl text-balance text-lg font-semibold leading-snug text-white sm:text-2xl">{featured.title}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                {featured.duration ? (
                  <span className="flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] tabular-nums text-white/85 backdrop-blur">
                    <Clock className="size-3" aria-hidden="true" /> {clock(featured.duration)}
                  </span>
                ) : null}
                <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground transition group-hover:scale-105">
                  <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />
                </span>
              </span>
            </span>
          </Link>
        )}

        {grid.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
            {grid.map((v) => (
              <Link key={v.id} href={watchHref(v)} className="ht-card group flex flex-col gap-2.5">
                <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-card transition duration-300 group-hover:border-primary group-hover:ht-glow-sm">
                  {v.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbUrl(v.thumb)} alt="" loading="lazy" className="size-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.05] group-hover:opacity-100" />
                  ) : null}
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-80 transition group-hover:opacity-95" />
                  <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
                    <span className="grid size-10 place-items-center rounded-full bg-primary/90 text-primary-foreground">
                      <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />
                    </span>
                  </span>
                  {v.duration ? (
                    <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/80 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-white/90 backdrop-blur">
                      <Clock className="size-3" aria-hidden="true" />
                      {clock(v.duration)}
                    </span>
                  ) : null}
                </div>
                <h2 className="line-clamp-2 text-[13px] font-medium leading-snug text-foreground/80 transition group-hover:text-foreground">{v.title}</h2>
              </Link>
            ))}
          </div>
        ) : (
          !error && !featured && <p className="rounded-3xl border border-dashed border-border p-16 text-center text-sm text-muted-foreground">Sonuc yok.</p>
        )}

        <nav className="flex items-center justify-center gap-3" aria-label="Sayfalama">
          {page > 1 && (
            <Link href={href({ sayfa: String(page - 1) })} className="flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm transition hover:border-primary">
              <ArrowLeft className="size-4" /> Onceki
            </Link>
          )}
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Sayfa {page}</span>
          {hasNext && (
            <Link href={href({ sayfa: String(page + 1) })} className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
              Sonraki <ArrowRight className="size-4" />
            </Link>
          )}
        </nav>
      </div>
    </div>
  )
}