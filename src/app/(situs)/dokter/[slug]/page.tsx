import type { Metadata } from 'next'
import { ProfilDokter } from '@/components/situs/dokter'

export const metadata: Metadata = { title: 'Profil Dokter' }

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <ProfilDokter id={slug} />
}
