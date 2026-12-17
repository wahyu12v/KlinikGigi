import type { Metadata } from 'next'
import { SemuaJanji } from '@/components/admin/janji'

export const metadata: Metadata = { title: 'Semua Janji' }

export default function Page() {
  return <SemuaJanji />
}
