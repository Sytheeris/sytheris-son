import type { HanimeVideo } from '@/lib/hanime/catalog'
import { SectionHeading } from '@/components/anime/section-heading'
import { ScrollRow } from '@/components/anime/scroll-row'
import { HanimeCard } from './hanime-card'

export function HentaiRow({
  eyebrow,
  title,
  accent,
  description,
  href,
  items,
}: {
  eyebrow?: string
  title: string
  accent?: string
  description?: string
  href?: string
  items: HanimeVideo[]
}) {
  if (!items.length) return null
  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 sm:px-6 lg:px-10">
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} description={description} href={href} />
      <ScrollRow label={`${title} ${accent ?? ''}`}>
        {items.map((v) => (
          <HanimeCard key={v.slug} video={v} className="w-[42vw] shrink-0 snap-start sm:w-[190px] lg:w-[208px]" />
        ))}
      </ScrollRow>
    </section>
  )
}