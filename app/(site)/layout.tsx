import { cn } from '@/lib/utils'
import { AiAssistant } from '@/components/ai/ai-assistant'
import { MusicMiniPlayer } from '@/components/music/music-mini-player'
import { MusicPanel } from '@/components/music/music-panel'
import { AnnouncementBar } from '@/components/shell/announcement-bar'
import { Intro } from '@/components/shell/intro'
import { MobileNav } from '@/components/shell/mobile-nav'
import { SecretGate } from '@/components/shell/secret-gate'
import { SiteBackdrop } from '@/components/shell/site-backdrop'
import { SiteFooter } from '@/components/shell/site-footer'
import { SiteHeader } from '@/components/shell/site-header'
import { getIntroCovers } from '@/lib/anilist'
import { getSettings } from '@/lib/site'
import { getViewer } from '@/lib/viewer'
import { getContentMode } from '@/lib/content-mode'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const mode = await getContentMode()
  const modeClass = mode === 'hentai' ? 'mode-hentai' : ''
  const [settings, viewer, covers] = await Promise.all([getSettings(), getViewer().catch(() => null), getIntroCovers()])

  return (
    <div className={cn('sy-glass-shell relative isolate min-h-screen pb-28 text-foreground md:pb-0', modeClass)}>
      <SiteBackdrop covers={covers} />
      <Intro covers={covers} keyart="/intro/keyart.webp" enabled={settings.introEnabled} />
      <AnnouncementBar text={settings.announcement} tone={settings.announcementTone} />
      <SiteHeader user={viewer?.header ?? null} mode={mode} />
      <main id="main" className="min-h-[70dvh]">
        {children}
      </main>
      <SiteFooter mode={mode} />
      <MobileNav mode={mode} />
      {settings.aiEnabled && <AiAssistant />}
      <MusicMiniPlayer className="bottom-40 left-3 md:bottom-6 md:left-6" />
      <MusicPanel />
      <SecretGate />
    </div>
  )
}
