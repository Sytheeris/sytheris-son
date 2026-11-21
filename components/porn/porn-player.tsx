'use client'

import { useEffect, useState } from 'react'
import { ExternalLink, Loader2, TriangleAlert } from 'lucide-react'
import { VideoPlayer } from '@/components/player/video-player'
import { cn } from '@/lib/utils'

type S = { label: string; url: string }

const REFERER = 'https://www.xvideos.com/'

const relay = (url: string) => '/api/proxy?url=' + encodeURIComponent(url) + '&referer=' + encodeURIComponent(REFERER)

export function PornPlayer({
  id,
  path,
  title,
  poster,
  pageHref,
}: {
  id: string
  path: string
  title: string
  poster?: string | null
  pageHref: string
}) {
  const [list, setList] = useState<S[] | null>(null)
  const [pick, setPick] = useState(0)
  const [error, setError] = useState('')
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let live = true
    setList(null)
    setError('')
    setPick(0)
    fetch('/api/porn/sources?src=xv&p=' + encodeURIComponent(path))
      .then((r) => (r.ok ? r.json() : r.text().then((t) => Promise.reject(new Error(t.slice(0, 80))))))
      .then((j: { sources?: S[]; error?: string }) => {
        if (!live) return
        if (!j.sources || !j.sources.length) setError(j.error || 'Kaynak cozulemedi.')
        else setList(j.sources)
      })
      .catch((e) => {
        if (live) setError(e instanceof Error ? e.message : 'hata')
      })
    return () => {
      live = false
    }
  }, [path, nonce])

  const active = list && list.length ? list[Math.min(pick, list.length - 1)] : null

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-3xl border border-border bg-black shadow-[0_40px_100px_-40px_oklch(0.68_0.22_352_/_0.45)]">
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 px-6 text-center">
            <TriangleAlert className="size-6 text-primary" aria-hidden="true" />
            <p className="text-sm text-foreground/70">{error}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => setNonce((n) => n + 1)} className="rounded-full border border-border px-4 py-2 text-sm transition hover:border-primary">
                Tekrar dene
              </button>
              <a href={pageHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                Kaynaga git <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : active ? (
          <VideoPlayer
            key={active.url}
            src={relay(active.url)}
            subtitleLang="tr"
            title={title}
            episodeLabel=""
            storageKey={'porn-' + id}
            poster={poster ?? null}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-muted-foreground">
            <Loader2 className="size-6 animate-spin" aria-hidden="true" />
          </div>
        )}
      </div>

      {list && list.length > 1 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">kalite</span>
          {list.map((s, i) => (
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