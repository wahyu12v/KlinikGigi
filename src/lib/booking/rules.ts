import { z } from 'zod'

/** Menerima 0812..., 62812..., atau +62 812... dan mengembalikan 62812... */
export const normalPhone = (v: string) => {
  const d = v.replace(/\D/g, '')
  return d.startsWith('0') ? `62${d.slice(1)}` : d
}

/** 0812 3456 7890 */
export const showPhone = (p: string) => `0${p.slice(2)}`.replace(/(\d{4})(\d{4})(\d+)/, '$1 $2 $3')
export const maskPhone = (p: string) => `0${p.slice(2)}`.replace(/^(\d{4})(\d+)(\d{4})$/, '$1 •••• $3')

export const pasienSchema = z.object({
  patientName: z.string().trim().min(3, 'Isi nama lengkap pasien, minimal 3 huruf').max(60, 'Nama maksimal 60 karakter'),
  phone: z.string().refine(v => /^628\d{8,11}$/.test(normalPhone(v)), 'Nomor kurang lengkap, contoh 0812 3456 7890'),
  complaint: z.string().max(300, 'Keluhan maksimal 300 karakter'),
})

export type PasienErrors = Partial<Record<'patientName' | 'phone' | 'complaint', string>>

export const cekPasien = (v: { patientName: string; phone: string; complaint: string }): PasienErrors => {
  const r = pasienSchema.safeParse(v)
  if (r.success) return {}
  const e: PasienErrors = {}
  for (const i of r.error.issues) e[i.path[0] as keyof PasienErrors] ??= i.message
  return e
}

export const KODE_GALAT = {
  SLOT_TERISI: 'Jam itu baru saja terisi.',
  JANJI_GANDA: 'Nama dan nomor ini sudah punya janji di jam yang sama.',
  LEWAT_BATAS: 'Janji ini sudah melewati batas waktu perubahan.',
  TIDAK_ADA: 'Janji tidak ditemukan.',
  DATA_SALAH: 'Ada isian yang belum benar.',
  ADA_JANJI: 'Masih ada pasien yang punya janji di tanggal itu.',
} as const

export class BookingError extends Error {
  constructor(public code: keyof typeof KODE_GALAT) {
    super(KODE_GALAT[code])
  }
}

/** DNT-2026-8812, diacak dan tidak kembar dengan kode yang sudah ada. */
export function makeCode(prefix: string, year: string, used: Set<string>, rnd: () => number = Math.random) {
  for (;;) {
    const code = `${prefix}-${year}-${1000 + Math.floor(rnd() * 9000)}`
    if (!used.has(code)) return code
  }
}
