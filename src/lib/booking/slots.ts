import { LIBUR } from '@/data/klinik'
import { dariMenit, hariKe, JAM, keMenit, keMs, tambahHari, tanggalDari } from '../waktu'
import type { Appointment, Clinic, Doctor, Schedule, Settings, Slot } from '../types'

type Data = Pick<Clinic, 'appointments' | 'closures' | 'settings'>

export const langkah = (s: Settings) => s.sessionMinutes + s.gapMinutes

/** Jam mulai sesi pada satu hari praktik. Sesi terakhir harus selesai sebelum jam tutup. */
export function slotTimes(range: Schedule[number], s: Settings): string[] {
  if (!range) return []
  const out: string[] = []
  for (let m = keMenit(range[0]); m + s.sessionMinutes <= keMenit(range[1]); m += langkah(s)) out.push(dariMenit(m))
  return out
}

export const jamSelesai = (time: string, s: Settings) => dariMenit(keMenit(time) + s.sessionMinutes)

export const isLibur = (date: string) => hariKe(date) === 0 || LIBUR.includes(date.slice(5))

export const isTutup = (d: Data, doctorId: string, date: string) =>
  isLibur(date) || d.closures.some(c => c.doctorId === doctorId && c.date === date)

export const praktik = (d: Data, doctor: Doctor, date: string) => !!doctor.schedule[hariKe(date)] && !isTutup(d, doctor.id, date)

/** Janji selain yang dibatalkan menutup jamnya. */
const memakai = (a: Appointment) => a.status !== 'dibatalkan'

type Opsi = { minHours?: number; ignore?: string }

export function getSlots(d: Data, doctor: Doctor, date: string, now: number, o: Opsi = {}): Slot[] {
  const s = d.settings
  if (isTutup(d, doctor.id, date)) return []
  const min = now + (o.minHours ?? s.minHours) * JAM
  const jauh = date > tambahHari(tanggalDari(now), s.maxDays)
  const isi = d.appointments.filter(a => a.doctorId === doctor.id && a.date === date && memakai(a) && a.code !== o.ignore).map(a => keMenit(a.time))
  return slotTimes(doctor.schedule[hariKe(date)], s).map(time => {
    const m = keMenit(time)
    // Dibandingkan dengan jarak, bukan jam yang sama persis, karena lama sesi bisa diubah di Pengaturan.
    if (isi.some(t => Math.abs(t - m) < langkah(s))) return { time, status: 'terisi' }
    if (jauh) return { time, status: 'tutup' }
    return { time, status: keMs(date, time) < min ? 'lewat' : 'kosong' }
  })
}

export const kosong = (slots: Slot[]) => slots.filter(s => s.status === 'kosong')

export type NextSlot = { doctorId: string; date: string; time: string; free: string[] }

/** Jam kosong paling awal dari dokter-dokter yang diberikan. */
export function getNextSlot(d: Data, doctors: Doctor[], now: number, from = tanggalDari(now)): NextSlot | null {
  const akhir = tambahHari(tanggalDari(now), d.settings.maxDays)
  for (let date = from; date <= akhir; date = tambahHari(date, 1)) {
    const calon = doctors
      .map(doc => ({ doctorId: doc.id, date, free: kosong(getSlots(d, doc, date, now)).map(s => s.time) }))
      .filter(x => x.free.length)
      .sort((a, b) => a.free[0].localeCompare(b.free[0]))[0]
    if (calon) return { ...calon, time: calon.free[0] }
  }
  return null
}

export const batasUbah = (a: Pick<Appointment, 'date' | 'time'>, s: Settings) => keMs(a.date, a.time) - s.changeHours * JAM

export const bisaDiubah = (a: Appointment, s: Settings, now: number) => a.status === 'terkonfirmasi' && now <= batasUbah(a, s)

/** Janji mendatang yang tidak lagi muat di jadwal baru. */
export const terdampak = (d: Data, doctorId: string, baru: Schedule, now: number) =>
  d.appointments.filter(a =>
    a.doctorId === doctorId && a.status === 'terkonfirmasi' && keMs(a.date, a.time) > now &&
    !slotTimes(baru[hariKe(a.date)], d.settings).includes(a.time))
