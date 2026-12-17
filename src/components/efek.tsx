'use client'

import { ViewTransition, type CSSProperties, type ReactNode } from 'react'

// Satu watak pegas untuk semua komponen. Padanannya di CSS adalah --ease-pegas.
export const PEGAS = { type: 'spring', stiffness: 480, damping: 36 } as const
export const PEGAS_LEMBUT = { type: 'spring', stiffness: 320, damping: 34 } as const

/** Elemen yang sama di dua halaman. Browser menggerakkannya dari tempat lama ke tempat baru. */
export const Berbagi = ({ nama, teks, children }: { nama: string; teks?: boolean; children: ReactNode }) => (
  <ViewTransition name={nama} share={teks ? 'berbagi-teks' : 'berbagi'} default="none">{children}</ViewTransition>
)

/**
 * Angka yang bergulir saat nilainya berubah. Teks aslinya tetap satu potong di DOM untuk pembaca layar
 * dan salin-tempel; gulungannya hanya gambar dari CSS. mulai: bergulir dari nol saat pertama muncul.
 */
export function Gulir({ children, mulai }: { children: string | number; mulai?: boolean }) {
  const teks = String(children), n = teks.length
  return (
    <span className="gulir" data-mulai={mulai || undefined}>
      <span>{teks}</span>
      <span aria-hidden>
        {/* Kunci dihitung dari kanan supaya satuan tetap satuan ketika jumlah digitnya berubah. */}
        {[...teks].map((c, i) => /\d/.test(c)
          ? <i key={n - i} style={{ '--d': c, '--i': n - i - 1 } as CSSProperties} />
          : <u key={n - i} data-c={c} />)}
      </span>
    </span>
  )
}
