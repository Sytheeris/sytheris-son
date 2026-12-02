'use client'

import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { ArrowDownToLine, Check, ExternalLink, EyeOff, Loader2, RotateCcw, Trash2, TriangleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/brand/logo'

type Phase = 'idle' | 'building' | 'receiving' | 'done' | 'error'

const OUT = [0.16, 1, 0.3, 1] as const

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

/** Keeps preview-host query params (share tokens) on same-origin requests, so the download is never rejected. */
function withHostParams(path: string) {
  if (typeof window === 'undefined') return path
  return `${path}${window.location.search}`
}

function filenameFrom(res: Response) {
  const header = res.headers.get('content-disposition') ?? ''
  return /filename="([^"]+)"/.exec(header)?.[1] ?? 'sytheris.zip'
}

export function IndirPanel({ files, bytes, breakdown, removed, admin }: { files: number; bytes: number; breakdown: [string, number][]; removed: boolean; admin: boolean }) {
  const router = useRouter()
  const [phase, setPhase] = useState<Phase>('idle')
  const [received, setReceived] = useState(0)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [working, setWorking] = useState(false)

  async function download() {
    if (phase === 'building' || phase === 'receiving') return
    setPhase('building')
    setReceived(0)
    setError('')
    try {
      const res = await fetch(withHostParams('/api/indir'), { credentials: 'same-origin', cache: 'no-store' })
      if (!res.ok || !res.body) {
        const json = await res.json().catch(() => null)
        throw new Error(json?.error || `Sunucu ${res.status} döndürdü.`)
      }
      setPhase('receiving')
      const reader = res.body.getReader()
      const chunks: Uint8Array[] = []
      let total = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
        total += value.byteLength
        setReceived(total)
      }
      const blob = new Blob(chunks as BlobPart[], { type: 'application/zip' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filenameFrom(res)
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
      setPhase('done')
      toast.success('Arşiv hazır', { description: `${a.download} · ${formatBytes(total)}` })
    } catch (e) {
      setPhase('error')
      setError((e as Error).message || 'İndirme başarısız oldu.')
    }
  }

  async function mutate(action: 'remove' | 'restore') {
    setWorking(true)
    try {
      const res = await fetch(withHostParams('/api/indir'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, confirm: confirmText }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || 'İşlem tamamlanamadı.')
      if (action === 'remove') {
        toast.success('Sayfa kaldırıldı', { description: 'Artık /indir adresi 404 döndürür.' })
        router.replace('/')
      } else {
        toast.success('Sayfa geri yüklendi')
        router.refresh()
      }
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setWorking(false)
    }
  }

  const busy = phase === 'building' || phase === 'receiving'
  const label = { idle: 'Projeyi ZIP olarak indir', building: 'Arşiv hazırlanıyor…', receiving: `İndiriliyor · ${formatBytes(received)}`, done: 'Tekrar indir', error: 'Tekrar dene' }[phase]

  return (
    <motion.main
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: OUT }}
      className="sy-frost flex w-full max-w-lg flex-col gap-8 rounded-[2rem] p-6 sm:p-9"
    >
      <header className="flex items-center justify-between gap-4">
        <Logo />
        <span className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          <EyeOff className="size-3" aria-hidden="true" /> Gizli sayfa
        </span>
      </header>

      {removed && admin && (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <div className="flex flex-1 flex-col gap-3">
            <p className="leading-relaxed">Bu sayfa kaldırılmış; ziyaretçiler 404 görüyor. Yönetici olduğun için görebiliyorsun.</p>
            <button type="button" onClick={() => mutate('restore')} disabled={working} className="flex h-9 w-fit items-center gap-2 rounded-full bg-foreground px-4 text-xs font-semibold text-background transition hover:bg-primary hover:text-primary-foreground disabled:opacity-60">
              {working ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <RotateCcw className="size-3.5" aria-hidden="true" />}
              Sayfayı geri yükle
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <p className="label-mono text-ink">/indir · proje arşivi</p>
        <h1 className="text-balance text-4xl font-bold leading-[1.05] tracking-[-0.035em] sm:text-5xl">
          Projenin tamamı, <span className="accent-serif">tek dosyada.</span>
        </h1>
        <p className="text-pretty leading-relaxed text-muted-foreground">
          Arşiv her indirmede o anki kaynaktan baştan oluşturulur. <code className="rounded bg-muted px-1 font-mono text-[0.85em]">.env</code>, <code className="rounded bg-muted px-1 font-mono text-[0.85em]">node_modules</code> ve derleme çıktıları dışarıda kalır.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border">
        <div className="flex flex-col gap-0.5 bg-background/70 px-4 py-3.5">
          <dt className="text-xs text-muted-foreground">Dosya</dt>
          <dd className="text-2xl font-bold tabular-nums tracking-tight">{files.toLocaleString('tr-TR')}</dd>
        </div>
        <div className="flex flex-col gap-0.5 bg-background/70 px-4 py-3.5">
          <dt className="text-xs text-muted-foreground">Ham boyut</dt>
          <dd className="text-2xl font-bold tabular-nums tracking-tight">{formatBytes(bytes)}</dd>
        </div>
      </dl>

      {breakdown.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Klasör dağılımı">
          {breakdown.map(([name, count]) => (
            <li key={name} className="rounded-full border border-border bg-background/50 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
              {name}/ <span className="text-foreground">{count}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={download}
          disabled={busy}
          aria-live="polite"
          className={cn(
            'group relative flex h-16 items-center justify-center gap-3 overflow-hidden rounded-2xl bg-primary text-base font-semibold text-primary-foreground shadow-[0_18px_40px_-16px_var(--primary)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-progress',
          )}
        >
          {busy && <span className="absolute inset-0 animate-shimmer bg-[linear-gradient(90deg,transparent,color-mix(in_oklch,var(--primary-foreground)_18%,transparent),transparent)] bg-[length:200%_100%]" aria-hidden="true" />}
          <span className="relative flex items-center gap-3">
            {busy ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : phase === 'done' ? <Check className="size-5" aria-hidden="true" /> : <ArrowDownToLine className="size-5 transition group-hover:translate-y-0.5" aria-hidden="true" />}
            {label}
          </span>
        </button>

        <AnimatePresence>
          {phase === 'error' && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
              {error} Aşağıdaki doğrudan bağlantıyı da deneyebilirsin.
            </motion.p>
          )}
        </AnimatePresence>

        <a href="/api/indir" download target="_blank" rel="noopener" onClick={(e) => (e.currentTarget.href = withHostParams('/api/indir'))} className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground">
          <ExternalLink className="size-3.5" aria-hidden="true" /> İndirme başlamazsa doğrudan bağlantıyı aç
        </a>
      </div>

      {!removed && (
        <section className="flex flex-col gap-3 border-t border-border pt-6" aria-labelledby="danger-title">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 id="danger-title" className="text-sm font-semibold">
                Bu sayfayı sil
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground">Sayfa ve indirme bağlantısı kapanır; yalnızca yönetici geri getirebilir.</p>
            </div>
            {!confirmOpen && (
              <button type="button" onClick={() => setConfirmOpen(true)} className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-destructive/50 px-3.5 text-xs font-semibold text-destructive transition hover:bg-destructive hover:text-on-scrim">
                <Trash2 className="size-3.5" aria-hidden="true" /> Sil
              </button>
            )}
          </div>
          <AnimatePresence>
            {confirmOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={(e) => {
                  e.preventDefault()
                  mutate('remove')
                }}
                className="flex flex-col gap-2 overflow-hidden"
              >
                <label htmlFor="indir-confirm" className="text-xs text-muted-foreground">
                  Onaylamak için <strong className="font-mono text-foreground">SİL</strong> yaz
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    id="indir-confirm"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    autoComplete="off"
                    autoFocus
                    className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background/60 px-3 font-mono text-sm uppercase outline-none transition focus:border-destructive"
                  />
                  <button type="submit" disabled={working || confirmText.trim().toLocaleUpperCase('tr') !== 'SİL'} className="flex h-10 items-center gap-1.5 rounded-xl bg-destructive px-4 text-sm font-semibold text-on-scrim transition disabled:opacity-40">
                    {working && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />} Kalıcı olarak sil
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmOpen(false)
                      setConfirmText('')
                    }}
                    className="h-10 rounded-xl px-3 text-sm text-muted-foreground transition hover:text-foreground"
                  >
                    Vazgeç
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </section>
      )}
    </motion.main>
  )
}
