import 'server-only'
import { cookies } from 'next/headers'
import { CONTENT_COOKIE, CONTENT_MODES, type ContentMode } from './content-mode-shared'

/** Which catalogue the visitor browses. Stored in a plain cookie. */
export async function getContentMode(): Promise<ContentMode> {
  const store = await cookies()
  const value = store.get(CONTENT_COOKIE)?.value as ContentMode | undefined
  return value && CONTENT_MODES.includes(value) ? value : 'anime'
}