import type { Metadata } from 'next'
import { FashionHome } from '@/components/fashion/fashion-home'

export const metadata: Metadata = { title: 'Moda', robots: { index: false, follow: false } }

export default function Page() {
  return <FashionHome />
}