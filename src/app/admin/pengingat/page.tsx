import type { Metadata } from 'next'
import { Pengingat } from '@/components/admin/pengingat'

export const metadata: Metadata = { title: 'Pengingat' }

export default function Page() {
  return <Pengingat />
}
