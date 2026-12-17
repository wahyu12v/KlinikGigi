import type { Metadata } from 'next'
import { JadwalDokter } from '@/components/situs/jadwal'

export const metadata: Metadata = { title: 'Jadwal Dokter' }

export default function Page() {
  return <JadwalDokter />
}
