import type { Metadata } from 'next'
import { getViewer } from '@/lib/viewer'
import { getContentMode } from '@/lib/content-mode'
import { randomSlug } from '@/lib/hanime/catalog'
import { redirect } from 'next/navigation'
import { SectionHeading } from '@/components/anime/section-heading'
import { FateDeck } from '@/components/random/fate-deck'

export const metadata: Metadata = {
  title: 'Rastgele Öneri',
  description: 'Ruh haline göre bir kart çek; sıradaki animen seni bulsun.',
}

export default async function RandomPage() {
  const mode = await getContentMode()

  if (mode === 'hentai') {
    const slug = await randomSlug()
    if (slug) redirect('/hentai/' + slug)
  }

  const viewer = await getViewer().catch(() => null)
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-4 pb-10 pt-10 sm:px-6 lg:px-10 lg:pt-14">
      <SectionHeading
        as="h1"
        eyebrow="Rastgele öneri"
        title="Sıradaki animeni"
        accent="kader seçsin"
        description="Ruh halini ya da sevdiğin klişeleri seç — isekai, harem, iyashikei, ölüm oyunu… Desteden bir kart çek; nadirliği puanına göre belirlenir."
      />
      <FateDeck loggedIn={Boolean(viewer)} />
    </div>
  )
}
