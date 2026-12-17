import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BuatJanji } from '@/components/admin/baru'

export const metadata: Metadata = { title: 'Buat Janji' }

export default function Page() {
  return <Suspense><BuatJanji /></Suspense>
}
