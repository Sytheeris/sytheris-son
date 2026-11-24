import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  href,
  hrefLabel = 'Tumunu gor',
  count,
  as: Tag = 'h2',
}: {
  eyebrow?: string
  title: string
  accent?: string
  description?: string
  href?: string
  hrefLabel?: string
  count?: number
  as?: 'h1' | 'h2'
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-3">
        {eyebrow && (
          <p className="label-mono flex items-center gap-2.5 text-ink">
            <span className="h-px w-7 bg-primary" />
            <span className="h-1 w-1 rounded-full bg-primary" />
            {eyebrow}
          </p>
        )}
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <Tag className="text-balance text-3xl font-semibold tracking-[-0.03em] sm:text-4xl lg:text-[44px] lg:leading-[1.05]">
            {title} {accent && <span className="accent-serif">{accent}</span>}
          </Tag>
          {typeof count === 'number' && (
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              {count.toLocaleString('tr-TR')}
            </span>
          )}
        </div>
        {description && <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group flex shrink-0 items-center gap-2 rounded-full border border-border px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground transition hover:border-primary hover:text-ink"
        >
          {hrefLabel}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  )
}