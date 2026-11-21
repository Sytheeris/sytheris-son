import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SectionHeading } from '@/components/anime/section-heading'

export function TagExplorer({ tags }: { tags: { text: string; count: number }[] }) {
  if (!tags.length) return null
  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 sm:px-6 lg:px-10">
      <SectionHeading eyebrow="Etiketler" title="Etikete gore" accent="kesfet" description="Sevdigini dokun, o etiketteki basliklar listelensin." href="/hentai" hrefLabel="Katalog" />
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {tags.slice(0, 24).map((t) => (
          <li key={t.text}>
            <Link
              href={'/hentai?etiket=' + encodeURIComponent(t.text)}
              className="group relative flex h-20 items-end justify-between overflow-hidden rounded-2xl border border-border bg-card p-4 transition duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground"
            >
              <span className="line-clamp-2 text-[15px] font-medium leading-tight tracking-tight transition-all duration-300 group-hover:font-serif group-hover:italic">{t.text}</span>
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