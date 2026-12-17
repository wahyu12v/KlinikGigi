import type { Metadata } from 'next'
import { UbahPraktik } from '@/components/admin/dokter'

export const metadata: Metadata = { title: 'Ubah Jadwal Praktik' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <UbahPraktik id={id} />
}
