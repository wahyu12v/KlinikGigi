import type { Metadata } from 'next'
import { Konfirmasi } from '@/components/booking/konfirmasi'

export const metadata: Metadata = { title: 'Janji Terkonfirmasi' }

export default async function Page({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params
  return <Konfirmasi kode={kode} />
}
