'use client'

import { useState, useSyncExternalStore } from 'react'
import { BookingError } from '@/lib/booking/rules'
import { toast, useClinic, useUi } from '@/lib/store'
import type { Clinic } from '@/lib/types'
import { tanggalDari } from '@/lib/waktu'

export type Data = { d: Clinic; now: number; today: string }

/** null selama data demo belum dimuat dari browser. */
export function useData(): Data | null {
  const d = useClinic()
  const ready = useUi(s => s.ready)
  const now = useUi(s => s.now)
  return ready ? { d, now, today: tanggalDari(now) } : null
}

export const dokter = (d: Clinic, id: string) => d.doctors.find(x => x.id === id)!
export const layanan = (d: Clinic, id: string) => d.services.find(x => x.id === id)!
export const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`

export const kabarGalat = (e: unknown) =>
  toast({ kind: 'bad', title: 'Belum berhasil', body: e instanceof BookingError ? e.message : 'Terjadi kesalahan. Coba lagi.' })

/** Menjalankan satu aksi ke lib/api dan menandai sedang berjalan. */
export function useAksi() {
  const [busy, setBusy] = useState(false)
  const jalankan = async (fn: () => Promise<void>, gagal: (e: unknown) => void = kabarGalat) => {
    if (busy) return
    setBusy(true)
    try { await fn() } catch (e) { gagal(e) } finally { setBusy(false) }
  }
  return { busy, jalankan }
}

export const useLayarLebar = (q = '(min-width: 768px)') =>
  useSyncExternalStore(
    cb => { const m = matchMedia(q); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
    () => matchMedia(q).matches,
    () => true,
  )
