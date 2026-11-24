import Link from 'next/link'
import type { ReactNode } from 'react'
import { Play } from 'lucide-react'
import { cn } from '@/lib/utils'

export type PosterCardProps = {
  href: string
  title: string
  image?: string | null
  meta?: ReactNode
  topLeft?: ReactNode
  topRight?: ReactNode
  bottomLeft?: ReactNode
  bottomRight?: ReactNode
  wide?: boolean
  showPlay?: boolean
  eager?: boolean
  className?: string
  label?: string
}

export function PosterCard({
  href,
  title,
  image,
  meta,
  topLeft,
  topRight,
  bottomLeft,
  bottomRight,
  wide,
  showPlay = true,
  eager,
  className,
  label,
}: PosterCardProps) {
  return (
    <Link href={href} className={cn('pc group', className)} aria-label={label ?? title}>
      <span className={cn('pc-frame', wide ? 'aspect-video' : 'aspect-[2/3]')}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" className="pc-img" />
        ) : (
          <span className="skeleton absolute inset-0" aria-hidden="true" />
        )}
        <span className="pc-scrim" aria-hidden="true" />
        {(topLeft || topRight) && (
          <span className="pc-badges">
            <span className="flex flex-wrap items-start gap-1">{topLeft}</span>
            <span className="flex flex-wrap justify-end gap-1">{topRight}</span>
          </span>
        )}
        {showPlay && (
          <span className="pc-play" aria-hidden="true">
            <span>
              <Play className="ml-0.5 size-5 fill-current" />
            </span>
          </span>
        )}
        {(bottomLeft || bottomRight) && (
          <span className="pc-foot">
            {bottomLeft}
            <span className="ml-auto">{bottomRight}</span>
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="pc-title text-foreground/90 transition group-hover:text-foreground">{title}</span>
        {meta ? <span className="pc-meta">{meta}</span> : null}
      </span>
    </Link>
  )
}