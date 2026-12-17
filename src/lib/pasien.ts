import { normalPhone } from './booking/rules'
import type { Appointment, Clinic } from './types'
import { keMs } from './waktu'

export type Pasien = {
  /** kode janji pertamanya, supaya nomor WhatsApp tidak muncul di alamat halaman */
  id: string
  name: string
  phone: string
  list: Appointment[]
  kunjungan: number
  absen: number
  berikut?: Appointment
}

const urut = (a: Appointment, b: Appointment) => keMs(b.date, b.time) - keMs(a.date, a.time)

/** Kunjungan terakhir atau saat terakhir membuat janji, mana yang lebih baru. */
const terakhir = (p: Pasien, now: number) =>
  Math.max(...p.list.map(a => { const t = keMs(a.date, a.time); return t <= now ? Math.max(t, a.createdAt) : a.createdAt }))

/** Pasien disusun dari data janji: satu orang adalah nama dan nomor yang sama. */
export function daftarPasien(d: Clinic, now: number): Pasien[] {
  const peta = Map.groupBy(d.appointments, a => `${a.phone}|${a.patientName.toLowerCase()}`)
  return [...peta.values()].map(isi => {
    const list = isi.toSorted(urut)
    const depan = list.filter(a => a.status === 'terkonfirmasi' && keMs(a.date, a.time) > now)
    const awal = list.reduce((x, y) => (y.createdAt < x.createdAt ? y : x))
    return {
      id: awal.code, name: list[0].patientName, phone: list[0].phone, list,
      kunjungan: list.filter(a => a.status === 'selesai').length,
      absen: list.filter(a => a.status === 'tidak_hadir').length,
      berikut: depan.at(-1),
    }
  }).sort((a, b) => terakhir(b, now) - terakhir(a, now))
}

/** Cocok dengan nama, kode, atau sebagian nomor WhatsApp. */
export const cocok = (a: Pick<Appointment, 'patientName' | 'phone'> & { code?: string }, q: string) => {
  const t = q.trim().toLowerCase()
  if (!t) return true
  const angka = /^[\d\s+-]{3,}$/.test(t) ? normalPhone(t) : ''
  return a.patientName.toLowerCase().includes(t) || !!a.code?.toLowerCase().includes(t) || (!!angka && a.phone.includes(angka))
}

export const inisial = (n: string) => n.split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase()
