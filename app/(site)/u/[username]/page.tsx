import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getManyAnime } from '@/lib/anilist'
import { getCommentCount } from '@/lib/community'
import { pickTitle } from '@/lib/format'
import { getLists, libraryStats } from '@/lib/library'
import { activeTier } from '@/lib/membership'
import { computeBadges, getCurrentUser, getUserByUsername, toPublic } from '@/lib/users'
import { ProfileView } from '@/components/profile/profile-view'

type Props = { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await getUserByUsername(normalize((await params).username))
  if (!user || user.banned) return { title: 'Profil bulunamadı' }
  return {
    title: `${user.displayName} (@${user.username})`,
    description: user.bio || `${user.displayName} Sytheris profili`,
    openGraph: { title: `${user.displayName} — SYTHERIS`, description: user.bio, images: user.avatar ? [user.avatar] : undefined, type: 'profile' },
    twitter: { card: 'summary', title: `${user.displayName} — SYTHERIS`, description: user.bio },
  }
}

/** Accepts "/u/Name", "/u/@name" and percent-encoded forms; usernames are stored lowercase. */
function normalize(raw: string) {
  let value = raw
  try {
    value = decodeURIComponent(raw)
  } catch {}
  return value.replace(/^@/, '').trim().toLowerCase().slice(0, 30)
}

export default async function PublicProfile({ params }: Props) {
  const username = normalize((await params).username)
  if (!username) notFound()
  const [user, viewer] = await Promise.all([getUserByUsername(username), getCurrentUser()])
  if (!user || user.banned) notFound()
  const [favs, lists, comments] = await Promise.all([getManyAnime(user.favorites.slice(0, 8)), getLists(user.id).catch(() => []), getCommentCount(user.id).catch(() => 0)])
  const stats = libraryStats(lists)
  return (
    <ProfileView
      user={toPublic(user)}
      isOwner={viewer?.id === user.id}
      loggedIn={Boolean(viewer)}
      badges={computeBadges(user, { libraryCount: stats.total, customLists: stats.custom, comments })}
      tier={activeTier(user.premium)}
      stats={{ library: stats.total, completed: stats.completed, favorites: user.favorites.length, comments }}
      favorites={favs.map((m) => ({ id: m.id, title: pickTitle(m.title), cover: m.coverImage.extraLarge || m.coverImage.large || null }))}
    />
  )
}
