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
    <div className="mx-auto w-full max-w-[1600px] px-3 pb-24 pt-24 sm:px-5">
      <div className="ht-band mb-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border bg-card p-5">
        <div>
          <p className="label-mono text-muted-foreground">Vitrin</p>
          <h1 className="mt-1 text-3xl font-semibold text-foreground">Cosplay</h1>
          <p className="mt-1 text-sm text-muted-foreground">Gercek cosplayer setleri. Set acilir, ok tuslariyla gezilir.</p>
        </div>
        <Link href="/galeri" className="rounded-full border border-border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition hover:border-primary hover:text-foreground">
          Rule34
        </Link>
      </div>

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
  )
}