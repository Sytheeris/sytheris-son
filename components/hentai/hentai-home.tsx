import { getTopTags, searchHanime } from '@/lib/hanime/catalog'
import { HentaiHero } from './hentai-hero'
import { HentaiTopTen } from './hentai-top-ten'
import { HentaiRow } from './hentai-row'
import { TagExplorer } from './tag-explorer'
import { DoujinTeaser } from './doujin-teaser'

export async function HentaiHome() {
  const [trending, fresh, top, tags] = await Promise.all([
    searchHanime({ sort: 'trending' }),
    searchHanime({ sort: 'new' }),
    searchHanime({ sort: 'top' }),
    getTopTags(30),
  ])

  return (
    <div className="ht-theme dark flex flex-col gap-20 bg-background pb-16 text-foreground sm:gap-24">
      <HentaiHero items={trending.items} />
      <HentaiTopTen items={top.items} />
      <HentaiRow
        eyebrow="Trend"
        title="Su an"
        accent="trend olanlar"
        description="Son gunlerde en cok acilan basliklar."
        href="/hentai?sira=trending"
        items={trending.items}
      />
      <TagExplorer tags={tags} />
      <HentaiRow
        eyebrow="Yeni"
        title="Yeni"
        accent="eklenenler"
        description="Arsive bugunlerde giren basliklar."
        href="/hentai?sira=new"
        items={fresh.items}
      />
      <DoujinTeaser />
      <HentaiRow
        eyebrow="Begeni"
        title="En cok"
        accent="begenilenler"
        description="Toplulugun en cok begendigi basliklar."
        href="/hentai?sira=top"
        items={top.items}
      />
    </div>
  )
}