import type { Metadata } from 'next'
import Link from 'next/link'
import { AutoRefresh } from '@/components/auto-refresh'
import { getEpisodeCatalog } from '@/lib/site'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Katalog', robots: { index: false } }

export default async function CatalogPage() {
  const list = await getEpisodeCatalog()
  const total = list.reduce((n, c) => n + c.count, 0)
  const last = list[0]

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6">
      <AutoRefresh />
      <p className="label-mono text-ink">katalog</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">
        {list.length} seri <span className="accent-serif">/ {total} bölüm</span>
      </h1>
      {last && <p className="mt-1 text-xs text-muted-foreground">son eklenen: {last.title}</p>}

      {list.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">Henüz kayıt yok. Ekleme sürüyorsa birkaç saniye içinde dolar.</p>
      ) : (
        <ul className="mt-6 flex flex-col divide-y divide-border">
          {list.map((c) => (
            <li key={c.animeId} className="flex items-center gap-3 py-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.cover || '/placeholder.svg'} alt="" className="h-16 w-11 shrink-0 rounded object-cover" />
              <Link href={'/anime/' + c.animeId} className="min-w-0 flex-1 truncate text-sm hover:underline">
                {c.title}
              </Link>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{c.count}</span>
              <Link href={'/anime/' + c.animeId + '/izle/1'} className="shrink-0 rounded-full border border-border px-2.5 py-0.5 text-[11px]">
                izle
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}