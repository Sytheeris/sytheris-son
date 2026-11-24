import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SectionHeading } from '@/components/anime/section-heading'

type Group = { id: string; label: string; count: number }

export function TagExplorer({
  tags,
  groups = [],
  limit = 24,
}: {
  tags: { text: string; count: number }[]
  groups?: Group[]
  limit?: number
}) {
  if (!tags.length && !groups.length) return null
  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 sm:px-6 lg:px-10">
      <SectionHeading
        eyebrow="Etiketler"
        title="Etikete gore"
        accent="kesfet"
        description="Sevdigini dokun, o etiketteki basliklar listelensin."
        href="/hentai?etiket="
        hrefLabel="Katalog"
      />
      {groups.length > 0 && (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {groups.slice(0, 12).map((g) => (
            <li key={g.id}>
              <Link
                href={'/hentai?etiket=' + encodeURIComponent(g.id)}
                className="group relative flex h-24 flex-col justify-between overflow-hidden rounded-2xl border border-primary/30 bg-primary/10 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.24em] opacity-60">aile</span>
                <span className="flex items-end justify-between gap-2">
                  <span className="line-clamp-2 text-[15px] font-semibold leading-tight tracking-tight">{g.label}</span>
                  <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] opacity-70">
                    {g.count}
                    <ArrowUpRight className="size-3.5 opacity-0 transition group-hover:opacity-100" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {tags.slice(0, limit).map((t) => (
          <li key={t.text}>
            <Link
              href={'/hentai?etiket=' + encodeURIComponent(t.text)}
              className="group relative flex h-20 items-end justify-between overflow-hidden rounded-2xl border border-border bg-card p-4 transition duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground"
            >
              <span className="line-clamp-2 text-[15px] font-medium leading-tight tracking-tight transition-all duration-300 group-hover:font-serif group-hover:italic">
                {t.text}
              </span>
              <span className="flex shrink-0 items-center gap-1.5 pl-2 font-mono text-[10px] text-muted-foreground group-hover:text-primary-foreground/70">
                {t.count}
                <ArrowUpRight className="size-3.5 opacity-0 transition group-hover:opacity-100" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}