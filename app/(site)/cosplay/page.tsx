import type { Metadata } from 'next'
import Link from 'next/link'
import { listCosplay, fileUrl, CATS } from '@/lib/cosplay'
import { CosplayGrid, type CosplayCard } from '@/components/hentai/cosplay-grid'
import { SectionHeading } from '@/components/anime/section-heading'

export const metadata: Metadata = { title: 'Cosplay', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

type SP = Promise<Record<string, string | undefined>>

export default async function CosplayPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const kat = (sp.kategori || 'cosplay-ero').trim()
  const sayfa = Math.max(1, Number(sp.sayfa) || 1)

  let sets: CosplayCard[] = []
  let hasNext = false
  let error = ''
  try {
    const r = await listCosplay(kat, sayfa)
    sets = r.sets.map((s) => ({ id: s.id, title: s.title, author: s.author, cover: fileUrl(s.cover), path: s.path }))
    hasNext = r.hasNext
  } catch (e) {
    error = e instanceof Error ? e.message : 'hata'
  }

  const href = (next: Record<string, string | null>) => {
    const p = new URLSearchParams()
    const merged = { kategori: kat === 'cosplay-ero' ? null : kat, sayfa: null, ...next }
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v)
    const q = p.toString()
    return q ? '/cosplay?' + q : '/cosplay'
  }

  return (
    <div className="mode-cosplay dark min-h-screen bg-background pb-24 text-foreground">
      <div className="mode-band relative overflow-hidden border-b border-border">
        <div className="ht-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-40 left-1/2 size-[46rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
        <div className="relative mx-auto flex max-w-[1600px] flex-col gap-6 px-4 pb-8 pt-16 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">vitrin &middot; gercek</p>
              <h1 className="text-4xl font-bold tracking-[-0.045em] sm:text-6xl">
                Cosplay <span className="accent-serif italic text-primary">setleri</span>
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">Set acilir, ok tuslariyla gezilir.</p>
            </div>
            <Link href="/galeri" className="rounded-full border border-border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition hover:border-primary hover:text-foreground">
              Rule34
            </Link>
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[1600px] px-3 pt-6 sm:px-5">

      <div className="mb-6 flex flex-wrap gap-2">
        {CATS.map((c) => (
          <Link
            key={c.id}
            href={href({ kategori: c.id, sayfa: null })}
            className={
              'rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition ' +
              (kat === c.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:border-primary hover:text-foreground')
            }
          >
            {c.label}
          </Link>
        ))}
      </div>

      <SectionHeading title={CATS.find((c) => c.id === kat)?.label || 'Setler'} />

      {error && <p className="mb-6 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">Kaynak yanit vermedi: {error}</p>}

      {sets.length ? (
        <CosplayGrid sets={sets} />
      ) : (
        !error && <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">Set bulunamadi.</p>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        {sayfa > 1 ? (
          <Link href={href({ sayfa: String(sayfa - 1) })} className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
            Onceki
          </Link>
        ) : <span />}
        {hasNext && (
          <Link href={href({ sayfa: String(sayfa + 1) })} className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
            Sonraki
          </Link>
        )}
      </div>
      </div>
    </div>
  )
}