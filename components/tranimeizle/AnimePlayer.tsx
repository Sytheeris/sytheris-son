'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/utils'

type Info = {
  title: string
  series: string
  poster: string
  episodeId: number
  translators: { id: number; name: string }[]
  episodes: { slug: string; label: string }[]
}
type Video = { id: number; name: string }

type Props = {
  slug: string
  compact?: boolean
  className?: string
  episodeBase?: string
  numberBySlug?: Record<string, number>
}

export function AnimePlayer({ slug, className, compact = false, episodeBase = '', numberBySlug }: Props) {
  const [info, setInfo] = useState<Info | null>(null)
  const [videos, setVideos] = useState<Video[]>([])
  const [translator, setTranslator] = useState<number | null>(null)
  const [video, setVideo] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setInfo(null)
    setVideos([])
    setTranslator(null)
    setVideo(null)
    setError('')
    setBusy(true)
    fetch('/api/t/episode?slug=' + encodeURIComponent(slug))
      .then((r) => r.json())
      .then((d: Info & { error?: string }) => {
        if (d.error) throw new Error(d.error)
        setInfo(d)
        if (d.translators[0]) setTranslator(d.translators[0].id)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(false))
  }, [slug])

  useEffect(() => {
    if (!info || !translator) return
    setBusy(true)
    setError('')
    setVideos([])
    setVideo(null)
    fetch(`/api/t/sources?id=${info.episodeId}&t=${translator}`)
      .then((r) => r.json())
      .then((d: { videos?: Video[]; error?: string }) => {
        if (d.error) throw new Error(d.error)
        setVideos(d.videos ?? [])
        setVideo(d.videos?.[0]?.id ?? null)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(false))
  }, [info, translator])

  const src = info && video ? `/api/t/frame?id=${info.episodeId}&v=${video}` : ''

  const hrefFor = (s: string) => {
    const n = numberBySlug?.[s]
    return episodeBase && n ? `${episodeBase}/${n}` : '/' + s
  }

  const idx = useMemo(() => (info ? info.episodes.findIndex((e) => e.slug === slug) : -1), [info, slug])
  const prev = info && idx > 0 ? info.episodes[idx - 1] : null
  const next = info && idx >= 0 && idx < info.episodes.length - 1 ? info.episodes[idx + 1] : null

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {!compact && (
        <div className="flex items-start gap-3">
          {info?.poster ? (
            <img
              src={info.poster}
              alt={info.title}
              className="h-24 w-16 flex-none rounded-lg object-cover"
              loading="lazy"
            />
          ) : null}
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold">{info?.title ?? slug}</h2>
            {info?.series ? <p className="truncate text-xs opacity-60">{info.series}</p> : null}
          </div>
        </div>
      )}

      <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-border bg-black">
        {src ? (
          <iframe
            key={src}
            src={src}
            title={info?.title ?? 'Oynatici'}
            className="absolute inset-0 size-full border-0"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            referrerPolicy="origin"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm opacity-70">
            {error || (busy ? 'Kaynaklar yukleniyor...' : 'Bolum hazirlaniyor...')}
          </div>
        )}
      </div>

      {error && src ? <p className="text-xs text-red-400">{error}</p> : null}

      {info && (
        <>
          <div className="flex flex-wrap gap-2">
            {info.translators.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTranslator(t.id)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                  translator === t.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary/50',
                )}
              >
                {t.name}
              </button>
            ))}
          </div>

          {videos.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {videos.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVideo(v.id)}
                  className={cn(
                    'h-8 rounded-full border px-3 font-mono text-[10px] uppercase tracking-wider transition',
                    video === v.id ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:border-primary/50',
                  )}
                >
                  {v.name}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 text-xs">
            {prev ? (
              <Link href={hrefFor(prev.slug)} className="underline opacity-70 hover:opacity-100">
                Onceki bolum
              </Link>
            ) : null}
            {next ? (
              <Link href={hrefFor(next.slug)} className="underline opacity-70 hover:opacity-100">
                Sonraki bolum
              </Link>
            ) : null}
            {src ? (
              <a href={src} target="_blank" rel="noreferrer" className="ml-auto underline opacity-60 hover:opacity-100">
                Oynatici acilmiyorsa yeni sekmede ac
              </a>
            ) : null}
          </div>

          {!compact && info.episodes.length > 0 && (
            <details className="rounded-2xl border border-border p-3 text-xs">
              <summary className="cursor-pointer font-semibold opacity-80">Bolum listesi ({info.episodes.length})</summary>
              <div className="mt-2 grid max-h-64 grid-cols-2 gap-1 overflow-y-auto sm:grid-cols-3">
                {info.episodes.map((e) => (
                  <Link
                    key={e.slug}
                    href={hrefFor(e.slug)}
                    className={cn('truncate rounded px-2 py-1 hover:bg-accent', e.slug === slug && 'font-semibold underline')}
                  >
                    {e.label}
                  </Link>
                ))}
              </div>
            </details>
          )}
        </>
      )}
    </div>
  )
}