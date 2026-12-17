import type { Metadata } from 'next'
import { Suspense } from 'react'
import { JanjiSaya } from '@/components/booking/janji-saya'

export const metadata: Metadata = { title: 'Janji Saya' }

export default function Page() {
  return <Suspense><JanjiSaya /></Suspense>
}
