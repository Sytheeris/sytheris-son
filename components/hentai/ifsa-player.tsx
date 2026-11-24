'use client'

import { useState } from 'react'
import { ExternalLink, Loader2, TriangleAlert } from 'lucide-react'
import { VideoPlayer } from '@/components/player/video-player'
import { cn } from '@/lib/utils'

type S = { label: string; url: string }

const relay = (url: string) =>
  '/api/proxy?url=' + encodeURIComponent(url) + '&referer=' + encodeURIComponent('https://ifsaarsivi.com/')

export function IfsaPlayer({
  id,
  sources,
  title,
  poster,
  pageHref,
  referer,
}: {
  id: string
  sources: S[]
  title: string
  poster?: string | null
  pageHref: string
  referer: string
}) {
  const [pick, setPick] = useState(0)
  const [failed, setFailed] = useState('')
  const active = sources.length ? sources[Math.min(pick, sources.length - 1)] : null

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-3xl border border-border bg-black shadow-[0_40px_100px_-40px_oklch(0.68_0.22_352_/_0.45)]">
        {!sources.length ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 px-6 text-center">
            <TriangleAlert className="size-6 text-primary" aria-hidden="true" />
            <p className="text-sm text-foreground/70">{failed || 'Kaynak cozulemedi.'}</p>
            <a href={pageHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              Kaynaga git <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        ) : active ? (
          <VideoPlayer
            key={active.url}
            src={'/api/proxy?url=' + encodeURIComponent(active.url) + '&referer=' + encodeURIComponent(referer)}
            subtitleLang="tr"
            title={title}
            episodeLabel=""
            storageKey={'ifsa-' + id}
            poster={poster ?? null}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-muted-foreground">
            <Loader2 className="size-6 animate-spin" aria-hidden="true" />
          </div>
        )}
      </div>

      {sources.length > 1 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">kalite</span>
          {sources.map((s, i) => (
            <button
              key={s.url}
              type="button"
              onClick={() => setPick(i)}
              aria-pressed={i === pick}
              className={cn(
                'h-8 rounded-full border px-3 font-mono text-[10px] uppercase tracking-wider transition',
                i === pick ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:border-primary/50',
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}