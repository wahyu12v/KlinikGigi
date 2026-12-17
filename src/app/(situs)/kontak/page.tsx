import type { Metadata } from 'next'
import { Kontak } from '@/components/situs/kontak'

export const metadata: Metadata = { title: 'Kontak' }

export default function Page() {
  return <Kontak />
}
