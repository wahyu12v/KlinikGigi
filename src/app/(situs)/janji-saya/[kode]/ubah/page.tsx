import type { Metadata } from 'next'
import { UbahJadwal } from '@/components/booking/ubah'

export const metadata: Metadata = { title: 'Ubah Jadwal' }

export default async function Page({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params
  return <UbahJadwal kode={kode} />
}
