'use client'

import type { ReactNode } from 'react'
import { cx } from '../ui'

/** Janji dalam bentuk tiket: kode di atas garis sobek, rinciannya di bawah. */
export function Tiket({ kode, ket, aksi, children, className, judul: J = 'p', redup }: { kode: string; ket?: ReactNode; aksi?: ReactNode; children: ReactNode; className?: string; judul?: 'p' | 'h1'; redup?: boolean }) {
  return (
    <div className={cx('tiket rounded-2xl bg-white [--lubang:116px]', className)}>
      <div className={cx('flex h-[116px] items-center justify-between gap-3 px-6 sm:px-8', redup ? 'bg-off' : 'bg-mint-2')}>
        <div className="min-w-0">
          <span className="text-sm font-medium text-pinus">Kode janji</span>
          <J translate="no" className={cx('whitespace-nowrap text-[clamp(1.45rem,5.6vw,2.1rem)] font-extrabold leading-tight tracking-tight text-pinus', redup && 'line-through decoration-2')}>{kode}</J>
        </div>
        {aksi ?? (ket ? <span className="shrink-0 rounded-full bg-pinus px-3 py-1 text-[13px] font-semibold text-white max-sm:hidden">{ket}</span> : null)}
      </div>
      <div className="mx-5 border-t-2 border-dashed border-edge/50" />
      <div className="px-6 pb-5 pt-3 sm:px-8 sm:pb-7">{children}</div>
    </div>
  )
}
