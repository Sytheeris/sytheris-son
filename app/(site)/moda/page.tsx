import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Shirt } from 'lucide-react'
import { BRANDS, byId, COLLECTIONS } from '@/lib/moda'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Moda', robots: { index: false, follow: false } }

type SP = Promise<Record<string, string | undefined>>

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const active = sp.koleksiyon ? byId(sp.koleksiyon) : null

  return (
    <div className="mode-fashion min-h-screen bg-background pb-24 text-foreground">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 pt-16 sm:px-6 lg:px-10">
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

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {(active ? [active] : COLLECTIONS).map((c) => (
            <li key={c.id}>
              <Link
                href={'/moda?koleksiyon=' + c.id}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-lg border border-border bg-card p-4 transition hover:-translate-y-1 hover:border-foreground/40"
              >
                <span className={'absolute inset-0 bg-gradient-to-br opacity-80 transition duration-700 group-hover:scale-105 ' + c.tone} aria-hidden="true" />
                <span className="relative flex items-end justify-between gap-2">
                  <span className="font-serif text-2xl leading-none">
                    {c.title} <span className="italic">{c.accent}</span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 opacity-0 transition group-hover:opacity-100" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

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

        <p className="flex items-center gap-2 rounded-lg border border-dashed border-border p-4 text-xs text-muted-foreground">
          <Shirt className="size-4" /> Gorsel kaynaklari baglanana kadar koleksiyonlar renk alaniyla temsil edilir.
        </p>
      </div>
    </div>
  )
}