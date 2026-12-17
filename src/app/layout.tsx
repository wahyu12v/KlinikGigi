import '@fontsource-variable/plus-jakarta-sans'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Penyedia } from '@/components/penyedia'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Dentacare, Klinik Gigi & Janji Temu Online', template: '%s | Dentacare' },
  description: 'Pilih dokter gigi dan jamnya, langsung terkonfirmasi. Situs demo dengan data contoh.',
  robots: { index: false },
}
export const viewport: Viewport = { themeColor: '#f1f6f4' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="id"><body><Penyedia>{children}</Penyedia></body></html>
}
