import { Eye } from 'lucide-react'
import type { HanimeVideo } from '@/lib/hanime/catalog'
import { compactNumber, shortDuration } from '@/lib/hanime/format'
import { PosterCard } from '@/components/ui/poster-card'

export function HanimeCard({
  video,
  badge,
  rank,
  className,
}: {
  video: HanimeVideo
  badge?: string
  rank?: number
  className?: string
}) {
  return (
    <PosterCard
      href={'/hentai/' + video.slug}
      title={video.name}
      image={video.cover ?? video.poster}
      className={className}
      meta={video.brand ?? '\u2014'}
      topLeft={
        rank ? (
          <span className="font-mono text-2xl font-bold leading-none text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]">
            {rank}
          </span>
        ) : (
          <span className={video.censored ? 'pc-badge' : 'pc-badge pc-badge-solid'}>
            {video.censored ? 'Cens' : 'Uncens'}
          </span>
        )
      }
      topRight={badge ? <span className="pc-badge pc-badge-clear">{badge}</span> : null}
      bottomLeft={
        <span className="pc-badge">
          <Eye className="size-2.5" aria-hidden="true" /> {compactNumber(video.views)}
        </span>
      }
      bottomRight={<span className="pc-badge tabular-nums">{shortDuration(video.durationMs)}</span>}
    />
  )
}