import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Search } from 'lucide-react'
import { searchR34 } from '@/lib/rule34'
import { GaleriGrid } from '@/components/hentai/galeri-grid'
import { SectionHeading } from '@/components/anime/section-heading'

export const metadata: Metadata = { title: 'Galeri', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

type SP = Promise<Record<string, string | undefined>>

const wrap = (u: string) => '/api/r34/file?u=' + Buffer.from(u).toString('base64url')

const ONERILER = ['genshin impact', 'hololive', 'blue archive', 'honkai', 'arknights', 'league of legends', 'zelda', 'pokemon']

export default async function GaleriPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const tags = (sp.etiket || '').trim()
  const page = Math.max(1, Number(sp.sayfa) || 1)

  let items: Awaited<ReturnType<typeof searchR34>>['items'] = []
  let hasNext = false
  let error = ''
  try {
    const r = await searchR34(tags, page)
    items = r.items
    hasNext = r.hasNext
  } catch (err) {
    error = err instanceof Error ? err.message : 'hata'
  }

  const href = (next: Record<string, string | null>) => {
    const p = new URLSearchParams()
    const merged = { etiket: tags || null, sayfa: null, ...next }
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v)
    const q = p.toString()
    return q ? '/galeri?' + q : '/galeri'
  }

  return (
    <div className="ht-theme dark min-h-screen bg-background pb-28 text-foreground">
      <div className="ht-band relative overflow-hidden border-b border-border">
        <div className="ht-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-[1600px] flex-col gap-6 px-4 pb-10 pt-16 sm:px-6 lg:px-10">
          <SectionHeading
            as="h1"
            eyebrow="Rule34 duvari"
            title="Karakter"
            accent="galerisi"
            description="Etiketleri boslukla yaz; bosluk VE anlamina gelir. Gorselde buyutmek icin dokun, ok tuslariyla gez."
          />

          <div className="flex flex-wrap gap-2">
            <Link href="/galeri" className="rounded-full border border-primary bg-primary px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-primary-foreground">Rule34</Link>
            <Link href="/cosplay" className="rounded-full border border-border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition hover:border-primary hover:text-foreground">Cosplay</Link>
          </div>
          <form action="/galeri" className="flex w-full max-w-xl items-center gap-2 rounded-full border border-border bg-card/70 p-1.5 pl-5 backdrop-blur transition focus-within:border-primary/60">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input name="etiket" defaultValue={tags} placeholder="etiketler (bosluk = VE)" className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60" />
            <button className="h-10 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground">Getir</button>
          </form>

          <nav className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Onerilen etiketler">
            {ONERILER.map((k) => (
              <Link
                key={k}
                href={'/galeri?etiket=' + encodeURIComponent(k)}
                className="ht-chip shrink-0 rounded-full px-3.5 py-1.5 text-xs text-muted-foreground"
              >
                {k}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1600px] flex-col gap-8 px-4 pt-8 sm:px-6 lg:px-10">
        {error && <p className="rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm text-primary">{error}</p>}

        {tags ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="label-mono text-primary">etiket</span>
            <span className="text-foreground">{tags}</span>
            <Link href="/galeri" className="ml-1 rounded-full border border-border px-2.5 py-0.5 transition hover:border-primary hover:text-foreground">temizle</Link>
          </div>
        ) : null}

        {items.length > 0 ? (
          <GaleriGrid
            items={items.map((i) => ({ id: i.id, src: wrap(i.file), preview: wrap(i.preview), kind: i.kind, tags: i.tags, score: i.score }))}
          />
        ) : (
          !error && <p className="rounded-3xl border border-dashed border-border p-16 text-center text-muted-foreground">Sonuc yok.</p>
        )}

        <nav className="flex items-center justify-center gap-3" aria-label="Sayfalama">
          {page > 1 && (
            <Link href={href({ sayfa: String(page - 1) })} className="flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm transition hover:border-primary">
              <ArrowLeft className="size-4" /> Onceki
            </Link>
          )}
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Sayfa {page}</span>
          {hasNext && (
            <Link href={href({ sayfa: String(page + 1) })} className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
              Sonraki <ArrowRight className="size-4" />
            </Link>
          )}
        </nav>
      </div>
    </div>
  )
}