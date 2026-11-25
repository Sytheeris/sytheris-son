import type { Metadata } from 'next'
import { AssaultHome } from '@/components/assault/assault-home'

export const metadata: Metadata = { title: 'Saldiri', robots: { index: false, follow: false } }

export default function Page() {
  return <AssaultHome />
}