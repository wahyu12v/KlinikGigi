import type { Metadata } from 'next'
import { DetailJanji } from '@/components/booking/detail'

export const metadata: Metadata = { title: 'Detail Janji' }

export default async function Page({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params
  return <DetailJanji kode={kode} />
}
