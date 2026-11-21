'use client'

import { useEffect, useState } from 'react'
import { Loader2, MonitorPlay, TriangleAlert } from 'lucide-react'
import { VideoPlayer } from '@/components/player/video-player'
import { cn } from '@/lib/utils'

type S = { label: string; url: string }

const REFERER: Record<string, string> = {
  ph: 'https://www.pornhub.com/',
  xv: 'https://www.xvideos.com/',
}

const relay = (url: string, referer: string) =>
  '/api/proxy?url=' + encodeURIComponent(url) + '&referer=' + encodeURIComponent(referer)

export function PornPlayer({
  id,
  path,
  src,
  title,
  poster,
}: {
  id: string
  path: string
  src: string
  title: string
  poster?: string | null
}) {
  const key = id.replace(/^(ph|xv)-/, '')
  const embed = (src === 'xv' ? 'https://www.xvideos.com/embedframe/' : 'https://www.pornhub.com/embed/') + key + '?autoplay=1'

  const [mode, setMode] = useState<'direct' | 'embed'>('direct')
  const [list, setList] = useState<S[] | null>(null)
  const [pick, setPick] = useState(0)
  const [error, setError] = useState('')
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    if (mode !== 'direct') return
    let live = true
    setList(null)
    setError('')
    setPick(0)
    fetch('/api/porn/sources?src=' + encodeURIComponent(src) + '&p=' + encodeURIComponent(path))
      .then((r) => (r.ok ? r.json() : r.text().then((t) => Promise.reject(new Error(t.slice(0, 80))))))
      .then((j: { sources?: S[] }) => {
        if (!live) return
        if (!j.sources || !j.sources.length) setError('Kaynak cozulemedi.')
        else setList(j.sources)
      })
      .catch((e) => {
        if (live) setError(e instanceof Error ? e.message : 'hata')
      })
    return () => {
      live = false
    }
  }, [mode, src, path, nonce])

  const active = list && list.length ? list[Math.min(pick, list.length - 1)] : null

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-3xl border border-border bg-black">
        {mode === 'embed' ? (
          <iframe
            src={embed}
            title={title}
            className="absolute inset-0 size-full"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 px-6 text-center">
            <TriangleAlert className="size-6 text-primary" aria-hidden="true" />
            <p className="text-sm text-foreground/70">{error}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setNonce((n) => n + 1)} className="rounded-full border border-border px-4 py-2 text-sm">
                Tekrar dene
              </button>
              <button type="button" onClick={() => setMode('embed')} className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                Gomulu oynat
              </button>
            </div>
          </div>
        ) : active ? (
          <VideoPlayer
            key={active.url}
            src={relay(active.url, REFERER[src] || REFERER.ph)}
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

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-full border border-border p-1">
          {(['direct', 'embed'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={cn(
                'flex h-7 items-center gap-1.5 rounded-full px-3 font-mono text-[10px] uppercase tracking-[0.14em] transition',
                mode === m ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {m === 'direct' ? 'Sytheris oynatici' : 'Gomulu'}
            </button>
          ))}
        </div>

        {mode === 'direct' && list && list.length > 1
          ? list.map((s, i) => (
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
            ))
          : null}

        <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          <MonitorPlay className="size-3" aria-hidden="true" />
          {src === 'ph' ? 'pornhub' : 'xvideos'}
        </span>
      </div>
    </div>
  )
}