import type { Metadata } from 'next'
import { LayananHarga } from '@/components/admin/layanan'

export const metadata: Metadata = { title: 'Layanan & Harga' }

export default function Page() {
  return <LayananHarga />
}
