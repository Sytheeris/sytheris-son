import Link from 'next/link'
import { ArrowUpRight, Radar, ScanSearch, ShieldCheck, Terminal } from 'lucide-react'

const TOOLS: { name: string; use: string; cmd: string }[] = [
  { name: 'nuclei', use: 'Sablon tabanli zafiyet taramasi', cmd: 'nuclei -u https://hedef' },
  { name: 'ffuf', use: 'Yol ve parametre kesfi', cmd: 'ffuf -w liste.txt -u https://hedef/FUZZ' },
  { name: 'k6', use: 'Yuk testi', cmd: 'k6 run yuk.js' },
  { name: 'testssl.sh', use: 'TLS yapilandirma denetimi', cmd: './testssl.sh hedef' },
  { name: 'gitleaks', use: 'Depoda sir taramasi', cmd: 'gitleaks detect --no-git' },
  { name: 'trivy', use: 'Bagimlilik ve imaj taramasi', cmd: 'trivy fs .' },
]

export function AssaultHome() {
  return (
    <div className="mode-assault dark min-h-screen bg-background pb-20 text-foreground">
      <section className="mode-band relative overflow-hidden border-b border-border">
        <div className="ht-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-40 left-1/2 size-[46rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
        <div className="relative mx-auto flex max-w-[1200px] flex-col gap-6 px-4 pb-12 pt-20 sm:px-6 lg:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">saldiri &middot; mod</p>
          <h1 className="max-w-3xl text-balance text-4xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-6xl">
            Tek ipucundan <span className="accent-serif italic text-primary">tam dosya</span>
          </h1>
          <p className="max-w-xl leading-relaxed text-muted-foreground">
            Kullanici adi, e-posta, telefon ya da fotograf. Bulgular kanit baglantili, guven puanli, disa aktarilabilir.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/saldiri/iz" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
              <Radar className="size-4" /> Iz surmeye basla
            </Link>
            <Link href="/saldiri/test" className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm transition hover:border-primary">
              <ShieldCheck className="size-4" /> Baslik testi
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 pt-12 sm:px-6 lg:px-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-[-0.03em]">
            Arac <span className="accent-serif italic text-muted-foreground">dizini</span>
          </h2>
          <Link href="/saldiri/arac" className="rounded-full border border-border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:border-primary hover:text-foreground">
            Tumu <ArrowUpRight className="ml-1 inline size-3" />
          </Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <li key={t.name} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition hover:border-primary">
              <span className="flex items-center gap-2 font-mono text-sm font-semibold text-primary">
                <Terminal className="size-3.5" /> {t.name}
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground">{t.use}</span>
              <code className="overflow-x-auto rounded-lg bg-muted px-2.5 py-2 font-mono text-[11px] text-foreground/80">{t.cmd}</code>
            </li>
          ))}
        </ul>
        <Link href="/saldiri/arac" className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-4 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
          <ScanSearch className="size-4" /> Dizinin tamami ve kullanim notlari
        </Link>
      </section>
    </div>
  )
}