export type ContentMode = 'anime' | 'hentai'

export const CONTENT_COOKIE = 'sy-content'

export const CONTENT_MODES: ContentMode[] = ['anime', 'hentai']

export const MODE_LABELS: Record<ContentMode, string> = {
  anime: 'Anime',
  hentai: 'Hentai',
}
