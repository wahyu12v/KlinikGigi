import type { Metadata } from 'next'
import { DetailPasien } from '@/components/admin/pasien'

export const metadata: Metadata = { title: 'Detail Pasien' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <DetailPasien id={id} />
}
