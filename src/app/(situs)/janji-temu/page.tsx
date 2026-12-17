import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BookingForm } from '@/components/booking/form'

export const metadata: Metadata = { title: 'Buat Janji Temu' }

export default function Page() {
  return <Suspense><BookingForm /></Suspense>
}
