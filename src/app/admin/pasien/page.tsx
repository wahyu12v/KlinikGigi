import type { Metadata } from 'next'
import { DaftarPasien } from '@/components/admin/pasien'

export const metadata: Metadata = { title: 'Pasien' }

export default function Page() {
  return <DaftarPasien />
}
