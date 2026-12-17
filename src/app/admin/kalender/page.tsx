import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Kalender } from '@/components/admin/kalender'

export const metadata: Metadata = { title: 'Kalender' }

export default function Page() {
  return <Suspense><Kalender /></Suspense>
}
