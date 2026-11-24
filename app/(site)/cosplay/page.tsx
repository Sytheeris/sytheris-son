import type { Metadata } from 'next'
import Link from 'next/link'
import { searchCosplay, fileUrl, SUBS, TAGS, type CosplaySet } from '@/lib/cosplay'
import { CosplayGrid, type CosplayCard } from '@/components/hentai/cosplay-grid'
import { SectionHeading } from '@/components/anime/section-heading'

export const metadata: Metadata = { title: 'Cosplay', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

type SP = Promise<Record<string, string | undefined>>

export default async function CosplayPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const alt = (sp.alt || '').trim()
  const etiket = (sp.etiket || '').trim()
  const after = (sp.after || '').trim()
  const sayfa = Math.max(1, Number(sp.sayfa) || 1)

  let sets: CosplaySet[] = []
  let hasNext = false
  let error = ''
  try {
    const r = await searchCosplay({ sub: alt, tag: etiket, page: sayfa, after })
    sets = r.sets
    hasNext = r.hasNext
  } catch (e) {
    error = e instanceof Error ? e.message : 'hata'
  }

  const href = (next: Record<string, string | null>) => {
    const p = new URLSearchParams()
    const merged = { alt: alt || null, etiket: etiket || null, after: null, sayfa: null, ...next }
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v)
    const q = p.toString()
    return q ? '/cosplay?' + q : '/cosplay'
  }

  const cards: CosplayCard[] = sets.map((s) => ({
    id: s.id,
    author: s.author,
    sub: s.sub,
    title: s.title,
    permalink: s.permalink,
    images: s.images.map((i) => fileUrl(i.url)),
  }))

  return (
    <div className="mx-auto w-full max-w-[1600px] px-3 pb-24 pt-24 sm:px-5">
      <div className="ht-band mb-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border bg-card p-5">
        <div>
          <p className="label-mono text-muted-foreground">Vitrin</p>
          <h1 className="mt-1 text-3xl font-semibold text-foreground">Cosplay</h1>
          <p className="mt-1 text-sm text-muted-foreground">Gerçek cosplayer setleri. Set açılır, ok tuşlarıyla gezilir.</p>
        </div>
        <Link href="/galeri" className="rounded-full border border-border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition hover:border-primary hover:text-foreground">
          Rule34
        </Link>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {SUBS.map((s) => (
          <Link
            key={s.id}
            href={href({ alt: s.id, etiket: null })}
            className={
              'rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition ' +
              (!etiket && alt === s.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:border-primary hover:text-foreground')
            }
          >
            {s.label}
          </Link>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {TAGS.map((t) => (
          <Link
            key={t}
            href={href({ etiket: t, alt: null })}
            className={
              'rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition ' +
              (etiket === t ? 'border-primary bg-primary text-primary-foreground' : 'border-border/70 text-muted-foreground hover:border-primary hover:text-foreground')
            }
          >
            {t}
          </Link>
        ))}
      </div>

      <SectionHeading title={etiket ? 'Etiket: ' + etiket : 'Setler'} />

      {error && <p className="mb-6 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">Kaynak yanıt vermedi: {error}</p>}

      {cards.length ? (
        <CosplayGrid sets={cards} />
      ) : (
        !error && <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">Set bulunamadı.</p>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        {etiket ? (
          sayfa > 1 ? (
            <Link href={href({ sayfa: String(sayfa - 1) })} className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
              Onceki
            </Link>
          ) : <span />
        ) : after ? (
          <Link href={href({ after: after })} className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
            Onceki
          </Link>
        ) : <span />}

        {hasNext && (
          etiket ? (
            <Link href={href({ sayfa: String(sayfa + 1) })} className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
              Sonraki
            </Link>
          ) : (
            <Link href={href({ after: 'NEXT' })} className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
              Sonraki
            </Link>
          )
        )}
      </div>
    </div>
  )
}