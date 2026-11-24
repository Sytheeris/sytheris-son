import Link from 'next/link'
import { ArrowUpRight, Dices, Sparkles } from 'lucide-react'
import { getStats, getTagGroups, getTopBrands, getTopTags, searchHanime } from '@/lib/hanime/catalog'
import { SectionHeading } from '@/components/anime/section-heading'
import { ScrollRow } from '@/components/anime/scroll-row'
import { HanimeCard } from './hanime-card'
import { HentaiRow } from './hentai-row'
import { TagExplorer } from './tag-explorer'

export async function HentaiHome() {
  const [trending, fresh, top, uncensored, tags, groups, brands, stats] = await Promise.all([
    searchHanime({ sort: 'trending' }),
    searchHanime({ sort: 'new' }),
    searchHanime({ sort: 'top' }),
    searchHanime({ sort: 'trending', censored: false }),
    getTopTags(61),
    getTagGroups(),
    getTopBrands(18),
    getStats(),
  ])

  return (
    <div className="mode-hentai dark flex flex-col gap-16 bg-background pb-4 pt-10 text-foreground">
      <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mode-band relative isolate overflow-hidden rounded-[2rem] border border-border p-8 sm:p-12">
          <div className="ht-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-24 -top-24 size-[30rem] rounded-full bg-primary/25 blur-[110px]" aria-hidden="true" />
          <div className="relative flex flex-col gap-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">18+ mod</p>
            <h1 className="max-w-2xl text-balance text-4xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-6xl">
              Gece <span className="accent-serif italic text-primary">seansi</span> basladi
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Yetiskin katalog onunde. Anime ve sinemaya donmek icin yukaridaki anahtari kullan.
            </p>
            <dl className="flex flex-wrap items-end gap-x-8 gap-y-3 border-t border-border pt-5">
              {[
                ['kayit', stats.total],
                ['etiket', tags.length],
                ['studyo', brands.length],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex flex-col gap-0.5">
                  <dd className="font-mono text-2xl font-semibold tabular-nums text-foreground">{Number(v).toLocaleString('tr-TR')}</dd>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">{k}</dt>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-2">
              <Link href="/hentai?sira=trending" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
                <Sparkles className="size-4" /> Tumunu gor
              </Link>
              <Link href="/rastgele" className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm transition hover:border-primary">
                <Dices className="size-4" /> Rastgele
              </Link>
              <Link href="/galeri" className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm transition hover:border-primary">
                Galeri <ArrowUpRight className="size-3.5" />
              </Link>
              <Link href="/porno" className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm transition hover:border-primary">
                Porno <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <HentaiRow eyebrow="Simdi" title="Trend" accent="olanlar" href="/hentai?sira=trending" items={trending.items.slice(0, 14)} />
      <HentaiRow eyebrow="Taze" title="Yeni" accent="eklenenler" href="/hentai?sira=new" items={fresh.items.slice(0, 14)} />
      <HentaiRow eyebrow="Sansursuz" title="Kesintisiz" accent="izle" href="/hentai?sansur=yok" items={uncensored.items.slice(0, 14)} />

      <BrandRail brands={brands} />

      <HentaiRow eyebrow="Begeni" title="En cok" accent="begenilenler" href="/hentai?sira=top" items={top.items.slice(0, 14)} />

      <TagExplorer tags={tags} groups={groups} />
    </div>
  )
}

function BrandRail({ brands }: { brands: { name: string; count: number }[] }) {
  if (!brands.length) return null
  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 sm:px-6 lg:px-10">
      <SectionHeading eyebrow="Studyolar" title="Yapimciya" accent="gore" href="/hentai" hrefLabel="Katalog" />
      <ScrollRow label="Studyolar">
        {brands.map((b) => (
          <Link
            key={b.name}
            href={'/hentai?studyo=' + encodeURIComponent(b.name)}
            className="group flex w-[42vw] shrink-0 snap-start flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-4 transition duration-300 hover:-translate-y-0.5 hover:border-primary sm:w-[190px] lg:w-[208px]"
          >
            <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground">studyo</span>
            <span className="flex items-end justify-between gap-2">
              <span className="line-clamp-2 text-[13px] font-semibold leading-tight">{b.name}</span>
              <span className="shrink-0 font-mono text-[10px] text-muted-foreground">{b.count}</span>
            </span>
          </Link>
        ))}
      </ScrollRow>
    </section>
  )
}