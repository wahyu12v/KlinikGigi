import type { Metadata } from 'next'
import { DokterJadwal } from '@/components/admin/dokter'

export const metadata: Metadata = { title: 'Dokter & Jadwal' }

export default function Page() {
  return <DokterJadwal />
}
