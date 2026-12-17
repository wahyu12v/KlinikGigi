import type { Metadata } from 'next'
import { DaftarLayanan } from '@/components/situs/layanan'

export const metadata: Metadata = { title: 'Layanan' }

export default function Page() {
  return <DaftarLayanan />
}
