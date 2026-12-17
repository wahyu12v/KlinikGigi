import type { Metadata } from 'next'
import { DetailStaf } from '@/components/admin/detail'

export const metadata: Metadata = { title: 'Detail Janji' }

export default async function Page({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params
  return <DetailStaf kode={kode} />
}
