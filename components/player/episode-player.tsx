'use client'

import Hls from 'hls.js'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

export function EpisodePlayer() {
  const params = useParams<{ id: string; ep: string }>()
  const router = useRouter()
  const animeId = Number(params?.id ?? 0)
  const episode = Number(params?.ep ?? 1)

  const video = useRef<HTMLVideoElement>(null)
  const [src, setSrc] = useState('')
  const [sub, setSub] = useState('')
  const [source, setSource] = useState('')
  const [err, setErr] = useState('')
  const [ready, setReady] = useState(false)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!animeId) return
    const ctrl = new AbortController()
    setSrc('')
    setErr('')
    setReady(false)

    const t = setTimeout(() => {
      if (!ctrl.signal.aborted) {
        ctrl.abort()
        setErr('Kaynak yanıt vermedi')
      }
    }, 20000)

    fetch('/api/play/' + animeId + '/' + episode, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => {
        clearTimeout(t)
        if (d.error) return setErr(d.error)
        setSrc(d.hls)
        setSub(d.sub ?? '')
        setSource(d.source ?? '')
      })
      .catch(() => {
        clearTimeout(t)
        if (!ctrl.signal.aborted) setErr('Kaynak alınamadı')
      })

    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [animeId, episode, tick])

  useEffect(() => {
    const el = video.current
    if (!el || !src) return
    let hls: Hls | null = null
    let bumped = false

    if (Hls.isSupported()) {
      hls = new Hls({ capLevelToPlayerSize: false, testBandwidth: false, maxBufferLength: 60, abrEwmaDefaultEstimate: 5_000_000 })
      hls.loadSource(src)
      hls.attachMedia(el)
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        const ja = hls?.audioTracks.findIndex((t) => /ja|japanese|jpn/i.test(t.lang + t.name)) ?? -1
        if (hls && ja >= 0) hls.audioTrack = ja
        el.play().catch(() => {})
      })
      hls.on(Hls.Events.FRAG_BUFFERED, () => {
        setReady(true)
        if (bumped) return
        bumped = true
        const top = hls?.levels.map((l, i) => ({ i, h: l.height })).filter((l) => l.h <= 1080).sort((a, b) => b.h - a.h)[0]
        if (hls && top) hls.currentLevel = top.i
      })
      hls.on(Hls.Events.ERROR, (_, d) => {
        if (d.fatal) setErr('Yayın başlatılamadı')
      })
    } else {
      el.src = src
      el.play().catch(() => {})
    }

    return () => {
      hls?.destroy()
    }
  }, [src])

  useEffect(() => {
    if (!sub) return
    const track = video.current?.querySelector('track')
    if (track) track.src = sub
  }, [sub])

  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-black">
        {src && !err ? (
          <video
            ref={video}
            className="h-full w-full"
            controls
            playsInline
            crossOrigin="anonymous"
            onEnded={() => router.refresh()}
          >
            <track kind="subtitles" srcLang="tr" label="Türkçe" default />
          </video>
        ) : (
          <div className="grid h-full place-items-center gap-3 text-sm text-muted-foreground">
            {err ? (
              <>
                <span>{err}</span>
                <button onClick={() => setTick((v) => v + 1)} className="rounded-full border border-border px-4 py-1.5 text-xs">
                  tekrar dene
                </button>
              </>
            ) : (
              <span className="animate-pulse">Yükleniyor…</span>
            )}
          </div>
        )}
        {!ready && src && !err && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          </div>
        )}
      </div>
      {source && <span className="text-xs opacity-60">{source}</span>}
    </div>
  )
}