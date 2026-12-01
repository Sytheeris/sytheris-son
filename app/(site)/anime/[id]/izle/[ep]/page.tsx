import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Captions, Play, Repeat } from 'lucide-react'
import { DUB_PROVIDERS, SUB_PROVIDERS, aniEpisodes } from '@/lib/anime-source'
import { AnimeEmbed } from '@/components/anime/anime-embed'
import { AnimePlayer } from '@/components/tranimeizle/AnimePlayer'
import { resolveEpisode } from '@/lib/tranimeizle/resolve'
import { turkishTitles } from '@/lib/episode-titles'
import { getAnimeMeta } from '@/lib/anilist'
import { pickTitle } from '@/lib/format'
import { listEpisodes } from '@/lib/site'
import { cn } from '@/lib/utils'
import { VideoPlayer } from '@/components/player/video-player'
import { TorrentPlayer } from '@/components/player/torrent-player'

type Props = { params: Promise<{ id: string; ep: string }>; searchParams: Promise<{ k?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, ep } = await params
  const media = await getAnimeMeta(Number(id))
  return { title: media ? `${pickTitle(media.title)} ${ep}. Bolum izle` : 'Bolum izle' }
}

export default async function WatchPage({ params, searchParams }: Props) {
  const { id, ep } = await params
  const { k } = await searchParams
  const forceFallback = k === 'yedek'
  const animeId = Number(id)
  const number = Number(ep)

  const [media, stored] = await Promise.all([getAnimeMeta(animeId), listEpisodes(animeId).catch(() => [])])
  const total = (media as { episodes?: number | null } | null)?.episodes ?? 0
  const episodes = (stored.length
    ? stored
    : (await aniEpisodes(animeId, total)).map((e) => ({
        id: e.id,
        number: e.number,
        title: e.title,
        thumbnail: e.thumbnail,
        videoUrl: null,
        magnetUrl: null,
        subtitleUrl: null,
        subtitleText: null,
        subtitleLang: 'tr',
      }))) as unknown as typeof stored
  const title = media ? pickTitle(media.title) : 'Anime'

  const titles = media
    ? [media.title?.english, media.title?.romaji, media.title?.native, media.title?.userPreferred].filter(
        (v): v is string => Boolean(v),
      )
    : []
  const resolved =
    titles.length ? await resolveEpisode('a' + animeId, titles, number, total).catch(() => null) : null

  const useResolved = !forceFallback && Boolean(resolved)
  const trTitles = resolved ? await turkishTitles(animeId, Math.max(total, resolved.episodes.length)).catch(() => ({} as Record<number, string>)) : {}
  const byNumber = new Map(episodes.map((e) => [e.number, e]))
  const list = resolved
    ? resolved.episodes.map((e) => ({
        number: e.number,
        title: trTitles[e.number] || e.label,
        thumb: byNumber.get(e.number)?.thumbnail ?? null,
      }))
    : episodes.map((e) => ({ number: e.number, title: trTitles[e.number] || e.title, thumb: e.thumbnail }))

  const index = list.findIndex((e) => e.number === number)
  const current = list[index]

  if (!current) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-32 text-center">
        <p className="label-mono text-ink">Bolum yok</p>
        <h1 className="text-4xl font-semibold tracking-tight">
          Bu bolum henuz <span className="accent-serif">eklenmedi</span>
        </h1>
        <p className="leading-relaxed text-muted-foreground">Yoneticiler bolumu eklediginde burada izleyebileceksin.</p>
        <Link href={`/anime/${animeId}`} className="mt-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground">
          Anime sayfasina don
        </Link>
      </div>
    )
  }

  const prev = list[index - 1]
  const next = list[index + 1]
  const suffix = forceFallback ? '?k=yedek' : ''
  const hrefFor = (n: number) => `/anime/${animeId}/izle/${n}${suffix}`

  const source = byNumber.get(number)
  const tSlug = useResolved && resolved ? resolved.episodes.find((e) => e.number === number)?.slug ?? null : null
  const numberBySlug = Object.fromEntries((resolved?.episodes ?? []).map((e) => [e.slug, e.number]))
  const subtitleSrc = source?.subtitleText || source?.subtitleUrl ? `/api/subtitle/${source!.id}` : null
  const hasMagnet = Boolean(source?.magnetUrl && source.magnetUrl.startsWith('magnet:'))
  const hasVideo = Boolean(source?.videoUrl && source.videoUrl.trim().length > 5)

  return (
    <div className="mx-auto grid max-w-[1440px] gap-8 px-4 pb-10 pt-6 sm:px-6 lg:grid-cols-[1fr_340px] lg:px-10">
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/anime/${animeId}`} className="flex w-fit items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground">
            <ArrowLeft className="size-4" /> {title}
          </Link>
          {resolved ? (
            <Link
              href={forceFallback ? hrefFor(number) : `${hrefFor(number)}${suffix ? '&' : '?'}k=yedek`}
              className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-[11px] text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
            >
              <Repeat className="size-3" />
              {forceFallback ? 'Anizm kaynagina don' : 'Yedek oynaticiya gec'}
            </Link>
          ) : null}
        </div>

        {useResolved && resolved ? (
          <AnimePlayer
            slug={resolved.episodes.find((e) => e.number === number)!.slug}
            compact
            episodeBase={`/anime/${animeId}/izle${suffix}`}
            numberBySlug={numberBySlug}
          />
        ) : hasMagnet ? (
          <TorrentPlayer magnetURI={source!.magnetUrl!} subtitleSrc={subtitleSrc} subtitleLang={source!.subtitleLang} />
        ) : hasVideo ? (
          <VideoPlayer
            key={source!.id}
            src={source!.videoUrl}
            subtitleSrc={subtitleSrc}
            subtitleLang={source!.subtitleLang}
            poster={source!.thumbnail || media?.bannerImage}
            title={source!.title || `${source!.number}. bolum`}
            episodeLabel={`${title} - Bolum ${source!.number}`}
            storageKey={source!.id}
            prevHref={prev ? hrefFor(prev.number) : null}
            nextHref={next ? hrefFor(next.number) : null}
          />
        ) : (
          <AnimeEmbed
            title={title}
            sub={SUB_PROVIDERS.map((p) => ({ id: p.id, label: p.label, url: p.build(animeId, current.number) }))}
            dub={DUB_PROVIDERS.map((p) => ({ id: p.id, label: p.label, url: p.build(animeId, current.number) }))}
          />
        )}

        <div className="flex flex-col gap-2">
          <p className="label-mono text-ink">Bolum {current.number}</p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {title} <span className="accent-serif">{current.title || `${current.number}. bolum`}</span>
          </h1>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Captions className="size-4" />
            {subtitleSrc ? `${source!.subtitleLang.toUpperCase()} altyazi mevcut` : tSlug ? 'Turkce altyazili kaynak' : 'Bu bolumde altyazi yok'}
          </p>
        </div>
      </div>

      <aside className="flex flex-col gap-3 lg:pt-10">
        <p className="label-mono text-muted-foreground">Bolumler ({list.length})</p>
        <ul className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto pr-1">
          {list.map((e) => {
            const active = e.number === number
            return (
              <li key={e.number}>
                <Link
                  href={hrefFor(e.number)}
                  aria-current={active ? 'page' : undefined}
                  className={cn('flex items-center gap-3 rounded-2xl border p-2 transition', active ? 'border-primary bg-accent' : 'border-border bg-card hover:border-primary/50')}
                >
                  <span className="relative grid aspect-video w-28 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={e.thumb || media?.bannerImage || media?.coverImage.large || '/placeholder.svg'} alt="" className="absolute inset-0 size-full object-cover" />
                    {active && (
                      <span className="relative grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
                        <Play className="ml-0.5 size-3.5 fill-current" />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="label-mono text-[9px] text-ink">Bolum {e.number}</span>
                    <span className="block truncate text-sm font-medium">{e.title || `${e.number}. bolum`}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </aside>
    </div>
  )
}