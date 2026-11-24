'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Download, Mic, MicOff, RotateCcw } from 'lucide-react'

const semi = (v: number) => Math.pow(2, v / 12)

const PRESETS = [
  { id: 'kadin', label: 'Kadin', pitch: 6, formant: 1.2, breath: 0.3 },
  { id: 'kiz', label: 'Genc kiz', pitch: 8, formant: 1.3, breath: 0.45 },
  { id: 'derin', label: 'Derin kadin', pitch: 4, formant: 1.12, breath: 0.18 },
]

export function VoiceChanger() {
  const [running, setRunning] = useState(false)
  const [err, setErr] = useState('')
  const [pitch, setPitch] = useState(6)
  const [formant, setFormant] = useState(1.2)
  const [breath, setBreath] = useState(0.3)
  const [gain, setGain] = useState(0.9)
  const [bypass, setBypass] = useState(false)
  const [level, setLevel] = useState(0)
  const [rec, setRec] = useState(false)
  const [clip, setClip] = useState('')
  const [devices, setDevices] = useState<{ id: string; label: string }[]>([])
  const [device, setDevice] = useState('')

  const ctxRef = useRef<AudioContext | null>(null)
  const nodeRef = useRef<AudioWorkletNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recRef = useRef<MediaRecorder | null>(null)
  const destRef = useRef<MediaStreamAudioDestinationNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const rafRef = useRef(0)

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    if (recRef.current && recRef.current.state === 'recording') recRef.current.stop()
    streamRef.current?.getTracks().forEach((t) => t.stop())
    nodeRef.current?.disconnect()
    ctxRef.current?.close()
    ctxRef.current = null
    nodeRef.current = null
    streamRef.current = null
    destRef.current = null
    gainRef.current = null
    setRunning(false)
    setLevel(0)
    setRec(false)
  }, [])

  const start = useCallback(async () => {
    setErr('')
    try {
      const ctx = new AudioContext({ sampleRate: 48000 })
      await ctx.audioWorklet.addModule('/ses/voice-worklet.js')
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: device ? { exact: device } : undefined,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })

      const src = ctx.createMediaStreamSource(stream)
      const node = new AudioWorkletNode(ctx, 'voice-changer', { outputChannelCount: [1] })
      node.port.postMessage({ pitch: semi(pitch), formant, breath: breath * 0.3, bypass })

      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 85
      const warm = ctx.createBiquadFilter()
      warm.type = 'lowshelf'
      warm.frequency.value = 220
      warm.gain.value = -1.5
      const pres = ctx.createBiquadFilter()
      pres.type = 'peaking'
      pres.frequency.value = 3000
      pres.Q.value = 1.1
      pres.gain.value = 3.5
      const comp = ctx.createDynamicsCompressor()
      comp.threshold.value = -24
      comp.ratio.value = 3
      comp.attack.value = 0.005
      comp.release.value = 0.15
      const out = ctx.createGain()
      out.gain.value = gain
      const dest = ctx.createMediaStreamDestination()
      const an = ctx.createAnalyser()
      an.fftSize = 1024

      src.connect(node)
      node.connect(hp)
      hp.connect(warm)
      warm.connect(pres)
      pres.connect(comp)
      comp.connect(out)
      out.connect(ctx.destination)
      out.connect(dest)
      out.connect(an)

      const buf = new Uint8Array(an.frequencyBinCount)
      const tick = () => {
        an.getByteFrequencyData(buf)
        let s = 0
        for (let i = 0; i < buf.length; i++) s += buf[i]
        setLevel(Math.min(1, s / buf.length / 80))
        rafRef.current = requestAnimationFrame(tick)
      }
      tick()

      ctxRef.current = ctx
      nodeRef.current = node
      streamRef.current = stream
      destRef.current = dest
      gainRef.current = out
      setRunning(true)

      const list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput' && d.deviceId)
      setDevices(list.map((d) => ({ id: d.deviceId, label: d.label || 'Mikrofon' })))
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Mikrofon acilmadi')
      stop()
    }
  }, [device, pitch, formant, breath, gain, bypass, stop])

  useEffect(() => {
    nodeRef.current?.port.postMessage({ pitch: semi(pitch), formant, breath: breath * 0.3, bypass })
  }, [pitch, formant, breath, bypass])

  useEffect(() => {
    if (gainRef.current) gainRef.current.gain.value = gain
  }, [gain])

  useEffect(() => () => stop(), [stop])

  const toggleRec = () => {
    if (rec) {
      recRef.current?.stop()
      return
    }
    if (!destRef.current) return
    const mr = new MediaRecorder(destRef.current.stream, { mimeType: 'audio/webm' })
    const parts: Blob[] = []
    mr.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data)
    }
    mr.onstop = () => {
      const blob = new Blob(parts, { type: 'audio/webm' })
      setClip((old) => {
        if (old) URL.revokeObjectURL(old)
        return URL.createObjectURL(blob)
      })
      setRec(false)
    }
    recRef.current = mr
    mr.start()
    setRec(true)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={running ? stop : start}
          className={
            'flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition ' +
            (running ? 'border border-border text-foreground hover:border-primary' : 'bg-primary text-primary-foreground')
          }
        >
          {running ? <MicOff className="size-4" /> : <Mic className="size-4" />}
          {running ? 'Durdur' : 'Mikrofonu ac'}
        </button>

        <button
          type="button"
          onClick={toggleRec}
          disabled={!running}
          className="flex h-11 items-center gap-2 rounded-full border border-border px-4 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground disabled:opacity-40"
        >
          <span className={'size-2.5 rounded-full ' + (rec ? 'animate-pulse bg-primary' : 'bg-muted-foreground')} />
          {rec ? 'Kaydi bitir' : 'Kaydet'}
        </button>

        <button
          type="button"
          onClick={() => setBypass((b) => !b)}
          aria-pressed={bypass}
          className={
            'h-11 rounded-full border px-4 font-mono text-[10px] uppercase tracking-[0.18em] transition ' +
            (bypass ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:border-primary')
          }
        >
          Ham ses
        </button>

        {clip && (
          <a href={clip} download="sytheris-ses.webm" className="flex h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground">
            <Download className="size-4" /> Indir
          </a>
        )}
      </div>

      {err && <p className="rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">{err}</p>}

      <div className="h-1.5 overflow-hidden rounded-full bg-border">
        <div className="h-full bg-primary transition-[width] duration-75" style={{ width: Math.round(level * 100) + '%' }} />
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setPitch(p.pitch)
              setFormant(p.formant)
              setBreath(p.breath)
            }}
            className="rounded-full border border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:border-primary hover:text-foreground"
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setPitch(0)
            setFormant(1)
            setBreath(0)
          }}
          className="flex items-center gap-1 rounded-full border border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:border-primary hover:text-foreground"
        >
          <RotateCcw className="size-3" /> Sifir
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Incelik
            <span className="tabular-nums text-foreground">
              {pitch > 0 ? '+' : ''}
              {pitch} pt
            </span>
          </span>
          <input type="range" min={-12} max={12} step={1} value={pitch} onChange={(e) => setPitch(Number(e.target.value))} className="accent-primary" />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Formant
            <span className="tabular-nums text-foreground">{formant.toFixed(2)}</span>
          </span>
          <input type="range" min={0.85} max={1.45} step={0.01} value={formant} onChange={(e) => setFormant(Number(e.target.value))} className="accent-primary" />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Nefes
            <span className="tabular-nums text-foreground">{Math.round(breath * 100)}</span>
          </span>
          <input type="range" min={0} max={1} step={0.01} value={breath} onChange={(e) => setBreath(Number(e.target.value))} className="accent-primary" />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Cikis
            <span className="tabular-nums text-foreground">{Math.round(gain * 100)}</span>
          </span>
          <input type="range" min={0} max={1.2} step={0.01} value={gain} onChange={(e) => setGain(Number(e.target.value))} className="accent-primary" />
        </label>
      </div>

      {devices.length > 1 && (
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Mikrofon</span>
          <select
            value={device}
            onChange={(e) => {
              setDevice(e.target.value)
              if (running) stop()
            }}
            className="h-10 rounded-full border border-border bg-card px-3 text-sm"
          >
            <option value="">Varsayilan</option>
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </label>
      )}

      {clip && <audio src={clip} controls className="w-full" />}
    </div>
  )
}