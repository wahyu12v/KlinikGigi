import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Konfirmasi } from '@/components/booking/konfirmasi'

export const metadata: Metadata = { title: 'Janji Terkonfirmasi' }

export default async function Page({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params
  return <Suspense><Konfirmasi kode={kode} /></Suspense>
}
