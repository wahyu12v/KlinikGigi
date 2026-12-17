'use client'

import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { buatDemo, perbaruiDemo } from '@/data/seed'
import type { Clinic } from './types'

const KUNCI = 'dentacare-demo'

export type Toast = {
  id: number
  kind: 'ok' | 'info' | 'warn' | 'bad'
  title: string
  body?: string
  action?: { label: string; run: () => void }
}

type Ui = {
  ready: boolean
  now: number
  blocked: boolean
  toasts: Toast[]
}

/** Keadaan layar yang tidak disimpan. */
export const useUi = create<Ui>(() => ({ ready: false, now: 0, blocked: false, toasts: [] }))

let nomor = 0
export const toast = (t: Omit<Toast, 'id'>) =>
  // Tiga pesan terakhir saja supaya tidak menutupi tabel.
  useUi.setState(s => ({ toasts: [...s.toasts, { ...t, id: ++nomor }].slice(-3) }))
export const tutupToast = (id: number) => useUi.setState(s => ({ toasts: s.toasts.filter(t => t.id !== id) }))

const penyimpanan: StateStorage = {
  getItem: k => {
    try { return localStorage.getItem(k) } catch { return null }
  },
  setItem: (k, v) => {
    try {
      localStorage.setItem(k, v)
    } catch {
      if (!useUi.getState().blocked) toast({ kind: 'bad', title: 'Perubahan gagal disimpan', body: 'Penyimpanan browser penuh atau diblokir' })
    }
  },
  removeItem: k => {
    try { localStorage.removeItem(k) } catch { /* tidak ada yang perlu dihapus */ }
  },
}

const KOSONG: Clinic = {
  appointments: [], doctors: [], services: [], closures: [], notifications: [], reminderTemplate: '', mine: [], seededUntil: '',
  settings: { clinicName: '', address: '', phone: '', codePrefix: '', sessionMinutes: 45, gapMinutes: 15, minHours: 2, maxDays: 30, changeHours: 3, reminderDays: 1 },
}

/**
 * Data klinik di localStorage. Halaman membacanya lewat hook ini,
 * tetapi semua perubahan lewat lib/api.
 */
export const useClinic = create<Clinic>()(
  persist(() => KOSONG, { name: KUNCI, version: 1, storage: createJSONStorage(() => penyimpanan), skipHydration: true }),
)

/** Ambil data terbaru, termasuk yang baru saja ditulis tab lain. */
export const muatUlang = () => { useClinic.persist.rehydrate() }

const bisaSimpan = () => {
  try {
    localStorage.setItem('dentacare-cek', '1')
    localStorage.removeItem('dentacare-cek')
    return true
  } catch {
    return false
  }
}

const segarkan = () => {
  const now = Date.now()
  const d = useClinic.getState()
  const baru = d.appointments.length ? perbaruiDemo(d, now) : buatDemo(now)
  if (baru !== d) useClinic.setState(baru)
  useUi.setState({ now })
}

export const aturUlang = () => useClinic.setState(buatDemo(Date.now()), true)

/** Menyalakan data demo dan menjaga semua tab tetap sama. Mengembalikan fungsi pembersih. */
export function nyalakan(onNotif: (id: string) => void) {
  useUi.setState({ blocked: !bisaSimpan() })
  muatUlang()
  segarkan()
  useUi.setState({ ready: true })

  const onStorage = (e: StorageEvent) => {
    if (e.key === null) { segarkan(); return }
    if (e.key !== KUNCI || !e.newValue) return
    const lama = new Set(useClinic.getState().notifications.map(n => n.id))
    muatUlang()
    useUi.setState({ now: Date.now() })
    const baru = useClinic.getState().notifications.filter(n => !lama.has(n.id) && !n.read)
    if (baru.length <= 3) baru.forEach(n => onNotif(n.id))
  }
  const onFokus = () => { if (!document.hidden) segarkan() }
  const t = setInterval(segarkan, 30_000)
  addEventListener('storage', onStorage)
  document.addEventListener('visibilitychange', onFokus)
  return () => {
    clearInterval(t)
    removeEventListener('storage', onStorage)
    document.removeEventListener('visibilitychange', onFokus)
  }
}
