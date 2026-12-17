import type { Metadata } from 'next'
import { HariIni } from '@/components/admin/hari-ini'

export const metadata: Metadata = { title: 'Hari Ini' }

export default function Page() {
  return <HariIni />
}
