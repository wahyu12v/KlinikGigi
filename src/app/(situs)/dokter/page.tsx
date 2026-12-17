import type { Metadata } from 'next'
import { Suspense } from 'react'
import { DaftarDokter } from '@/components/situs/dokter'

export const metadata: Metadata = { title: 'Dokter Gigi' }

export default function Page() {
  return <Suspense><DaftarDokter /></Suspense>
}
