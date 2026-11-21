import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Search } from 'lucide-react'
import { listDoujin } from '@/lib/nhentai'
import { SectionHeading } from '@/components/anime/section-heading'

export const metadata: Metadata = { title: 'Doujinshi', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

const img = (u: string) => (u ? '/api/manga/img?u=' + Buffer.from(u).toString('base64url') : '')

export default async function DoujinPage({ searchParams }: { searchParams: Promise<{ q?: string; sayfa?: string }> }) {
  const sp = await searchParams
  const q = (sp.q || '').trim() || 'language:english'
  const page = Math.max(1, parseInt(sp.sayfa || '1', 10) || 1)

  let items: Awaited<ReturnType<typeof listDoujin>>['items'] = []
  let hasNext = false
  let error = ''
  try {
    const r = await listDoujin(q, page)
    items = r.items
    hasNext = r.hasNext
  } catch (err) {
    error = err instanceof Error ? err.message : 'hata'
  }

  const href = (n: number) => {
    const p = new URLSearchParams()
    if (q) p.set('q', q)
    if (n > 1) p.set('sayfa', String(n))
    const s = p.toString()
    return s ? '/doujin?' + s : '/doujin'
  }

  return (
    <div className="ht-theme dark min-h-screen bg-background pb-28 text-foreground">
      <div className="ht-band relative overflow-hidden border-b border-border">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 pb-10 pt-16 sm:px-6 lg:px-10">
          <SectionHeading
            as="h1"
            eyebrow="Doujinshi raf"
            title="Cizgi roman"
            accent="arsivi"
            description="Hentai katalogundan ayri bir raf. Her seri kendi okuyucusunda, sayfa sayfa acilir."
          />
          <form action="/doujin" className="flex w-full max-w-xl items-center gap-2 rounded-full border border-border bg-card/70 p-1.5 pl-5 backdrop-blur transition focus-within:border-primary/60">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input name="q" defaultValue={q} placeholder="ara (bos = populer)" className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60" />
            <button className="h-10 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground">Ara</button>
          </form>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1600px] flex-col gap-8 px-4 pt-8 sm:px-6 lg:px-10">
        {error && <p className="rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm text-primary">{error}</p>}

        {items.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
            {items.map((m) => (
              <Link key={m.id} href={'/doujin/' + m.id} className="ht-card group flex flex-col gap-2">
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-border bg-card">
                  {m.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img(m.thumb)} alt={m.title} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-[1.05]" />
                  ) : null}
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                  {m.pages ? <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 font-mono text-[10px] text-white/85">{m.pages} sayfa</span> : null}
                </div>
                <h2 className="line-clamp-2 text-[13px] font-medium leading-snug text-foreground/85 group-hover:text-foreground">{m.title}</h2>
              </Link>
            ))}
          </div>
        ) : (
          !error && <p className="rounded-3xl border border-dashed border-border p-16 text-center text-muted-foreground">Sonuc yok.</p>
        )}

        <nav className="flex items-center justify-center gap-3">
          {page > 1 && (
            <Link href={href(page - 1)} className="flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm transition hover:border-primary">
              <ArrowLeft className="size-4" /> Onceki
            </Link>
          )}
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Sayfa {page}</span>
          {hasNext && (
            <Link href={href(page + 1)} className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
              Sonraki <ArrowRight className="size-4" />
            </Link>
          )}
        </nav>
      </div>
    </div>
  )
}