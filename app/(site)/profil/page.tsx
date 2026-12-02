import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/users'

/** "/profil" is the viewer's own public page; signed-out visitors go to sign-in first. */
export default async function MyProfileRedirect() {
  const user = await getCurrentUser()
  redirect(user ? `/u/${encodeURIComponent(user.username)}` : '/giris')
}
