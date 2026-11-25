'use client'

import { useState } from 'react'
import { Check, Loader2, ShieldAlert, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type Result = {
  url: string
  status: number
  score: number
  grade: string
  checks: { id: string; label: string; ok: boolean; weight: number; hint: string }[]
  present: string[]
  cookieCount: number
}

export function HeaderTest() {
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [r, setR] = useState<Result | null>(null)

  const run = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setErr('')
    setR(null)
    try {
      const res = await fetch('/api/saldiri/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const j = (await res.json()) as Result & { error?: string }
      if (!res.ok) setErr(j.error ?? 'Test calismadi.')
      else setR(j)
    } catch {
      setErr('Istek gonderilemedi.')
    } finally {
      setBusy(false)
    }
  }

  const tone = r ? (r.score >= 75 ? 'text-emerald-400' : r.score >= 50 ? 'text-amber-400' : 'text-primary') : ''

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={run} className="flex flex-col gap-2 sm:flex-row">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="hedef.com ya da https://hedef.com/yol"
          className="h-12 flex-1 rounded-xl border border-border bg-card px-4 text-sm outline-none transition focus:border-primary"
        />
        <button disabled={busy} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <ShieldAlert className="size-4" />}
          Denetle
        </button>
      </form>

      {err && <p className="rounded-xl border border-primary/40 bg-primary/10 p-4 text-sm text-primary">{err}</p>}

      {r && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-col gap-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">puan</p>
              <p className={cn('font-mono text-4xl font-bold tabular-nums', tone)}>{r.score}</p>
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">not</p>
              <p className={cn('font-mono text-4xl font-bold', tone)}>{r.grade}</p>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">hedef</p>
              <p className="truncate font-mono text-xs">{r.url}</p>
              <p className="font-mono text-[10px] text-muted-foreground">HTTP {r.status} &middot; {r.cookieCount} cerez</p>
            </div>
          </div>

          <ul className="grid gap-2 sm:grid-cols-2">
            {r.checks.map((c) => (
              <li key={c.id} className={cn('flex items-start gap-3 rounded-xl border p-3', c.ok ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-primary/40 bg-primary/5')}>
                <span className={cn('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full', c.ok ? 'bg-emerald-500/15 text-emerald-400' : 'bg-primary/15 text-primary')}>
                  {c.ok ? <Check className="size-3" /> : <X className="size-3" />}
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-sm font-medium">{c.label}</span>
                  {!c.ok && <span className="text-[11px] leading-relaxed text-muted-foreground">{c.hint}</span>}
                </span>
              </li>
            ))}
          </ul>

          <details className="rounded-xl border border-border bg-card p-4">
            <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Gorulen basliklar</summary>
            <p className="mt-3 break-words font-mono text-[11px] leading-relaxed text-muted-foreground">{r.present.join(' | ')}</p>
          </details>
        </div>
      )}
    </div>
  )
}