export type ContentMode = 'anime' | 'film' | 'hentai'

export const CONTENT_COOKIE = 'sy-content'

export const CONTENT_MODES: ContentMode[] = ['anime', 'film', 'hentai']

export const MODE_LABELS: Record<ContentMode, string> = {
  anime: 'Anime',
  film: 'Sinema',
  hentai: 'Hentai',
}