const N = 2048
const HOP = 512
const BINS = N / 2 + 1
const EPS = 1e-6
const SMOOTH = 14

function makeFFT(n) {
  const cosT = new Float64Array(n / 2)
  const sinT = new Float64Array(n / 2)
  for (let i = 0; i < n / 2; i++) {
    cosT[i] = Math.cos((2 * Math.PI * i) / n)
    sinT[i] = Math.sin((2 * Math.PI * i) / n)
  }
  const rev = new Uint32Array(n)
  const bits = Math.round(Math.log2(n))
  for (let i = 0; i < n; i++) {
    let x = i
    let r = 0
    for (let b = 0; b < bits; b++) {
      r = (r << 1) | (x & 1)
      x >>= 1
    }
    rev[i] = r
  }
  return { n, cosT, sinT, rev }
}

function fft(re, im, f) {
  const { n, rev, cosT, sinT } = f
  for (let i = 0; i < n; i++) {
    const j = rev[i]
    if (j > i) {
      let t = re[i]
      re[i] = re[j]
      re[j] = t
      t = im[i]
      im[i] = im[j]
      im[j] = t
    }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1
    const step = n / size
    for (let i = 0; i < n; i += size) {
      for (let j = 0; j < half; j++) {
        const a = j * step
        const c = cosT[a]
        const s = -sinT[a]
        const p = i + j
        const q = p + half
        const tr = re[q] * c - im[q] * s
        const ti = re[q] * s + im[q] * c
        re[q] = re[p] - tr
        im[q] = im[p] - ti
        re[p] += tr
        im[p] += ti
      }
    }
  }
}

function ifft(re, im, f) {
  const { n } = f
  for (let i = 0; i < n; i++) im[i] = -im[i]
  fft(re, im, f)
  for (let i = 0; i < n; i++) {
    re[i] /= n
    im[i] = -im[i] / n
  }
}

class VoiceChanger extends AudioWorkletProcessor {
  constructor() {
    super()
    this.ratio = 1
    this.formant = 1
    this.breath = 0.05
    this.bypass = false
    this.port.onmessage = (e) => {
      const d = e.data || {}
      if (typeof d.pitch === 'number') this.ratio = Math.min(2, Math.max(0.5, d.pitch))
      if (typeof d.formant === 'number') this.formant = Math.min(1.6, Math.max(0.6, d.formant))
      if (typeof d.breath === 'number') this.breath = Math.min(1, Math.max(0, d.breath))
      if (typeof d.bypass === 'boolean') this.bypass = d.bypass
    }
    this.f = makeFFT(N)
    this.win = new Float32Array(N)
    for (let i = 0; i < N; i++) this.win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)
    this.inBuf = new Float32Array(N)
    this.ola = new Float32Array(N + HOP)
    this.outBuf = new Float32Array(HOP)
    this.outPos = HOP
    this.inFill = 0
    this.re = new Float32Array(N)
    this.im = new Float32Array(N)
    this.reIn = new Float32Array(BINS)
    this.imIn = new Float32Array(BINS)
    this.mag = new Float32Array(BINS)
    this.res = new Float32Array(BINS)
    this.env = new Float32Array(BINS)
    this.prev = new Float32Array(BINS)
    this.acc = new Float32Array(BINS)
    this.primed = 0
  }

  frame() {
    for (let i = 0; i < N; i++) {
      this.re[i] = this.inBuf[i] * this.win[i]
      this.im[i] = 0
    }
    fft(this.re, this.im, this.f)
    for (let k = 0; k < BINS; k++) {
      this.reIn[k] = this.re[k]
      this.imIn[k] = this.im[k]
      this.mag[k] = Math.hypot(this.re[k], this.im[k])
    }

    for (let k = 0; k < BINS; k++) {
      let s = 0
      let n = 0
      const a = Math.max(0, k - SMOOTH)
      const b = Math.min(BINS - 1, k + SMOOTH)
      for (let j = a; j <= b; j++) {
        s += this.mag[j]
        n++
      }
      this.env[k] = s / n + EPS
      this.res[k] = this.mag[k] / this.env[k]
    }

    const r = this.ratio
    const fq = this.formant
    for (let k = 0; k < BINS; k++) {
      const ks = Math.min(BINS - 1, Math.round(k / r))
      const kf = Math.min(BINS - 1, Math.round(k / fq))
      const m = this.res[ks] * this.env[kf]
      const ph = Math.atan2(this.imIn[ks], this.reIn[ks])
      let d = ph - this.prev[ks] - (ks * 2 * Math.PI * HOP) / N
      d -= 2 * Math.PI * Math.round(d / (2 * Math.PI))
      this.prev[ks] = ph
      this.acc[k] += ((ks * 2 * Math.PI) / N + d / HOP) * r * HOP
      this.re[k] = m * Math.cos(this.acc[k])
      this.im[k] = m * Math.sin(this.acc[k])
    }

    ifft(this.re, this.im, this.f)

    for (let i = 0; i < N; i++) this.ola[i] += (this.re[i] * this.win[i]) / 1.5
    for (let i = 0; i < HOP; i++) {
      const br = this.breath > 0 ? (Math.random() * 2 - 1) * this.breath * 0.015 : 0
      this.outBuf[i] = this.ola[i] + br
    }
    this.ola.copyWithin(0, HOP)
    this.ola.fill(0, N, N + HOP)
    this.outPos = 0
    if (this.primed < 4) this.primed++
  }

  process(inputs, outputs) {
    const out = outputs[0] && outputs[0][0]
    if (!out) return true
    out.fill(0)
    const inp = inputs[0] && inputs[0][0]
    if (!inp) return true
    if (this.bypass) {
      out.set(inp)
      return true
    }

    this.inFill += inp.length
    this.inBuf.copyWithin(0, inp.length)
    this.inBuf.set(inp, N - inp.length)
    if (this.inFill >= HOP) {
      this.inFill -= HOP
      this.frame()
    }

    if (this.primed < 2) return true

    let need = out.length
    let o = 0
    while (need > 0 && this.outPos < HOP) {
      const take = Math.min(need, HOP - this.outPos)
      out.set(this.outBuf.subarray(this.outPos, this.outPos + take), o)
      this.outPos += take
      o += take
      need -= take
    }
    return true
  }
}

registerProcessor('voice-changer', VoiceChanger)