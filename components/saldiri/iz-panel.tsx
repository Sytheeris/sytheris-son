'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Check, Download, Loader2, Radar, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type Finding = { platform: string; url: string; name: string; avatar: string; bio: string; confidence: number; tier: string }

type Result = { handle: string; variants: string[]; findings: Finding[]; blocked: string[]; probed: number }

const TIER: Record<string, string> = {
  kesin: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
  guclu: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
  zayif: 'border-border bg-muted text-muted-foreground',
}

export function IzPanel({ initial = '' }: { initial?: string }) {
  const [q, setQ] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [r, setR] = useState<Result | null>(null)
  const [saved, setSaved] = useState(false)
  const started = useRef(false)

  const submit = useCallback(async (value: string) => {
    if (!value.trim()) return
    setBusy(true)
    setErr('')
    setR(null)
    setSaved(false)
    try {
      const res = await fetch('/api/saldiri/iz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: value }),
      })
      const j = (await res.json()) as Result & { error?: string }
      if (!res.ok) setErr(j.error ?? 'Tarama calismadi.')
      else setR(j)
    } catch {
      setErr('Istek gonderilemedi.')
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    if (started.current || !initial) return
    started.current = true
    void submit(initial)
  }, [initial, submit])

  const save = () => {
    if (!r) return
    try {
      const all = JSON.parse(window.localStorage.getItem('sy-iz') ?? '[]') as unknown[]
      all.unshift({ at: Date.now(), ...r })
      window.localStorage.setItem('sy-iz', JSON.stringify(all.slice(0, 40)))
      setSaved(true)
    } catch {
      /* depolama kapali */
    }
  }

  const exportJson = () => {
    if (!r) return
    const blob = new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'iz-' + r.handle + '.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submit(q)
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="kullanici adi, @ad ya da profil baglantisi"
          className="h-12 flex-1 rounded-xl border border-border bg-card px-4 text-sm outline-none transition focus:border-primary"
        />
        <button disabled={busy} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Radar className="size-4" />}
          Tara
        </button>
      </form>

      {err && <p className="rounded-xl border border-primary/40 bg-primary/10 p-4 text-sm text-primary">{err}</p>}

      {r && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <div className="flex flex-col gap-0.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">tarama</p>
              <p className="font-mono text-sm">@{r.handle}</p>
              <p className="font-mono text-[10px] text-muted-foreground">{r.probed} istek &middot; {r.findings.length} bulgu</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={save} className="flex h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-xs transition hover:border-primary">
                {saved ? <Check className="size-3.5" /> : <Radar className="size-3.5" />} {saved ? 'Kaydedildi' : 'Kaydet'}
              </button>
              <button type="button" onClick={exportJson} className="flex h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-xs transition hover:border-primary">
                <Download className="size-3.5" /> JSON
              </button>
              <Link href="/saldiri/kayit" className="flex h-9 items-center rounded-full border border-border px-3.5 text-xs transition hover:border-primary">
                Kayitlar
              </Link>
            </div>
          </div>

          {r.findings.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">Eslesme yok. Adi degistirip dene.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {r.findings.map((f) => (
                <li key={f.url} className="flex items-start gap-3 rounded-xl border border-border bg-card p-3">
                  {f.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.avatar} alt="" className="size-11 shrink-0 rounded-lg object-cover" loading="lazy" />
                  ) : (
                    <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-muted font-mono text-xs text-muted-foreground">?</span>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{f.platform}</span>
                      <span className={cn('rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider', TIER[f.tier] ?? TIER.zayif)}>{f.tier}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{f.confidence}</span>
                    </div>
                    <span className="truncate text-sm font-medium">{f.name}</span>
                    {f.bio && <span className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">{f.bio}</span>}
                    <a href={f.url} target="_blank" rel="noopener noreferrer" className="truncate font-mono text-[10px] text-primary hover:underline">
                      {f.url}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {r.blocked.length > 0 && (
            <p className="flex items-start gap-2 rounded-xl border border-dashed border-border p-3 text-[11px] leading-relaxed text-muted-foreground">
              <X className="mt-0.5 size-3 shrink-0" /> Engelleyen platformlar: {r.blocked.join(', ')}. Bunlar manuel kontrol edilmeli.
            </p>
          )}
        </div>
      )}
    </div>
  )
}