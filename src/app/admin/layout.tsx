import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Panel } from '@/components/admin/kerangka'

export const metadata: Metadata = { title: { default: 'Panel Klinik', template: '%s | Panel Dentacare' } }

export default function Layout({ children }: { children: ReactNode }) {
  return <Panel>{children}</Panel>
}
