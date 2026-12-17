import type { Metadata } from 'next'
import { Laporan } from '@/components/admin/laporan'

export const metadata: Metadata = { title: 'Laporan' }

export default function Page() {
  return <Laporan />
}
