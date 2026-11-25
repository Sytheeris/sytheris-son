import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, ImageOff } from 'lucide-react'
import { BRANDS, byId, COLLECTIONS } from '@/lib/moda'
import { searchLooks, type Look } from '@/lib/moda-source'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Moda', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

type SP = Promise<Record<string, string | undefined>>

const wrap = (u: string) => '/api/moda/file?u=' + encodeURIComponent(u)

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const active = sp.koleksiyon ? byId(sp.koleksiyon) : null

  let looks: Look[] = []
  let error = ''
  try {
    looks = await searchLooks(active?.id ?? 'hepsi')
  } catch (e) {
    error = e instanceof Error ? e.message : 'hata'
  }

  return (
    <div className="mode-fashion min-h-screen bg-background pb-24 text-foreground">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-4 pt-16 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-4 border-b border-border pb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            moda &middot; {active ? active.id : 'arsiv'}
          </p>
          <h1 className="max-w-3xl text-balance font-serif text-4xl font-normal leading-[1.02] tracking-[-0.02em] sm:text-6xl">
            {active ? (
              <>
                {active.title} <span className="italic">{active.accent}</span>
              </>
            ) : (
              <>
                Tum <span className="italic">koleksiyonlar</span>
              </>
            )}
          </h1>
          <p className="max-w-xl leading-relaxed text-muted-foreground">
            {active ? active.note : 'Editoryal lookbook arsivi. Bir koleksiyon sec, ya da markalara goz at.'}
          </p>
        </div>

        <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link
            href="/moda"
            className={cn(
              'shrink-0 rounded-full border px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition',
              !active ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground',
            )}
          >
            Hepsi
          </Link>
          {COLLECTIONS.map((c) => (
            <Link
              key={c.id}
              href={'/moda?koleksiyon=' + c.id}
              className={cn(
                'shrink-0 rounded-full border px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition',
                active?.id === c.id ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground',
              )}
            >
              {c.title}
            </Link>
          ))}
        </div>

        {error && <p className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">Kaynak yanit vermedi: {error}</p>}

        {looks.length > 0 ? (
          <ul className="columns-2 gap-3 sm:columns-3 lg:columns-4">
            {looks.map((l, i) => (
              <li key={l.id} className="mb-3 break-inside-avoid">
                <a
                  href={l.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block overflow-hidden rounded-lg border border-border bg-card"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={wrap(l.thumb)}
                    alt={l.alt}
                    loading={i < 6 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                  <span className="absolute inset-x-2 bottom-2 flex items-end justify-between gap-2 opacity-0 transition group-hover:opacity-100">
                    <span className="line-clamp-2 text-[11px] font-medium capitalize leading-tight text-white">{l.alt}</span>
                    <ArrowUpRight className="size-3.5 shrink-0 text-white" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          !error && (
            <p className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
              <ImageOff className="size-5" /> Gorsel gelmedi.
            </p>
          )
        )}

        <section className="flex flex-col gap-4 border-t border-border pt-8">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-serif text-2xl font-normal">Markalar</h2>
            <Link href="/moda/marka" className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:text-foreground">
              Tumu <ArrowUpRight className="size-3" />
            </Link>
          </div>
          <ul className="flex flex-wrap gap-2">
            {BRANDS.slice(0, 6).map((b) => (
              <li key={b.id}>
                <Link href={'/moda/marka#' + b.id} className="rounded-full border border-border px-3.5 py-1.5 text-xs text-muted-foreground transition hover:border-foreground/40 hover:text-foreground">
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}