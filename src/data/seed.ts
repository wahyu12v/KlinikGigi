import { getSlots, isTutup, jamSelesai, slotTimes } from '@/lib/booking/slots'
import { makeCode } from '@/lib/booking/rules'
import type { Appointment, Clinic, Closure, Notification } from '@/lib/types'
import { HARI, hariKe, JAM, keMs, MENIT, selisihHari, senin, tambahHari, tanggalDari, tglPendek } from '@/lib/waktu'
import { DOCTORS, REMINDER_TEMPLATE, SERVICES, SETTINGS } from './klinik'

const MUNDUR = 14

/** Acak yang selalu sama untuk teks yang sama, jadi isi demo tidak berubah saat dimuat ulang. */
export const acak = (key: string) => {
  let h = 2166136261
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  h = Math.imul(h ^ (h >>> 13), 3266489909)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
const pilih = <T,>(a: T[], key: string) => a[Math.floor(acak(key) * a.length)]

const DEPAN = ['Raditya', 'Dewi', 'Yoga', 'Maya', 'Hendra', 'Sinta', 'Rizky', 'Putri', 'Bimo', 'Lestari', 'Andi', 'Sari', 'Fitri', 'Galih', 'Dinda', 'Reza', 'Tania', 'Arif', 'Nadia', 'Bayu', 'Laras', 'Wahyudi', 'Intan', 'Agus', 'Mega', 'Yusuf', 'Ratna', 'Fajar', 'Siska', 'Doni', 'Anisa', 'Eko', 'Vina', 'Irfan', 'Wulan', 'Taufik', 'Rina', 'Gilang', 'Melati', 'Surya']
const ANAK = ['Kenzo', 'Aira', 'Nayla', 'Rafa', 'Alya', 'Zidan', 'Kirana', 'Arka', 'Naura', 'Dafa', 'Keisha', 'Azka', 'Shanum', 'Raka', 'Elora']
const BELAKANG = ['Pratama', 'Anggraini', 'Permana', 'Kusuma', 'Gunawan', 'Larasati', 'Hidayat', 'Ayunda', 'Santoso', 'Wulandari', 'Kurniawan', 'Puspita', 'Handayani', 'Ramadhan', 'Maharani', 'Firmansyah', 'Nugraha', 'Safira', 'Setiawan', 'Alfarizi']

const pasien = (i: number, anak: boolean) => {
  const depan = anak ? ANAK : DEPAN
  const name = `${depan[i % depan.length]} ${BELAKANG[(i * 7 + Math.floor(i / depan.length) * 3) % BELAKANG.length]}`
  // Blok 0000 di tengah supaya tidak menyerupai nomor sungguhan.
  return { name, phone: `628${pilih(['12', '13', '21', '57', '78'], `p${i}${anak}`)}0000${String(1000 + ((i * 373 + (anak ? 4001 : 0)) % 9000))}` }
}

const KELUHAN: Record<string, [string, number[]][]> = {
  pemeriksaan: [['Cek rutin, tidak ada keluhan.', []], ['Gusi kadang berdarah saat sikat gigi.', [31, 41]], ['', []]],
  scaling: [['Karang gigi di bagian dalam.', [31, 32, 41, 42]], ['Terasa kasar, terakhir dibersihkan setahun lalu.', [33, 43]], ['', []]],
  tambal: [['Ngilu saat minum dingin.', [36]], ['Tambalan lama lepas.', [26]], ['Lubang di geraham kanan bawah.', [46]]],
  cabut: [['Gigi bungsu tumbuh miring, gusi bengkak.', [48]], ['Gigi patah sampai ke akar.', [25]], ['Geraham goyang.', [38]]],
  behel: [['Gigi depan berjejal.', [11, 12, 21, 22]], ['Ingin tanya pilihan aligner.', []], ['Kontrol behel.', []]],
  anak: [['Gigi depan goyang belum lepas.', [11]], ['Pemeriksaan pertama.', []], ['Susah makan, gigi belakang berlubang.', [36]]],
}

/** Isi satu hari dengan janji pasien fiktif. */
function isiHari(date: string, rate: number, now: number, closures: Closure[], used: Set<string>): Appointment[] {
  const out: Appointment[] = []
  const hadir = new Set<string>()
  for (const doc of DOCTORS) {
    if (isTutup({ appointments: [], closures, settings: SETTINGS }, doc.id, date)) continue
    const jam = slotTimes(doc.schedule[hariKe(date)], SETTINGS)
    let sisa = jam.length
    for (const time of jam) {
      const key = `${date}${doc.id}${time}`
      const r = acak(key)
      const batal = r >= rate && r < rate + 0.05
      if (r >= rate && !batal) continue
      // drg. Amanda selalu punya minimal dua jam kosong ke depan karena dipakai di skenario demo.
      if (!batal && doc.id === 'amanda' && keMs(date, time) > now && sisa <= 2) continue
      if (!batal) sisa--
      const anak = doc.id === 'citra'
      let i = Math.floor(acak(`${key}n`) * (anak ? 45 : 170))
      while (hadir.has(`${anak}${i}`)) i++
      hadir.add(`${anak}${i}`)
      const p = pasien(i, anak)
      const serviceId = pilih(doc.services, `${key}s`)
      const [complaint, teeth] = pilih(KELUHAN[serviceId], `${key}k`)
      const mulai = keMs(date, time)
      const createdAt = Math.min(mulai - (1 + acak(`${key}c`) * 8) * HARI, now - (0.5 + acak(`${key}d`) * 40) * JAM)
      const code = makeCode(SETTINGS.codePrefix, date.slice(0, 4), used, (n => () => acak(`${key}${n++}`))(0))
      used.add(code)
      out.push({
        code, doctorId: doc.id, serviceId, date, time, patientName: p.name, phone: p.phone, complaint, teeth,
        status: batal ? 'dibatalkan' : 'terkonfirmasi', source: 'contoh', createdAt,
        history: [
          { at: createdAt, action: 'Janji dibuat pasien' },
          ...(batal ? [{ at: Math.min(createdAt + 5 * JAM, now - 20 * MENIT), action: 'Janji dibatalkan pasien', note: 'Waktunya tidak cocok' }] : []),
        ],
      })
    }
  }
  return out
}

const rateUntuk = (date: string, today: string) => {
  const n = selisihHari(today, date)
  if (date < tambahHari(senin(today), 7)) return 0.7
  return n <= 14 ? 0.45 : 0.2
}

/** Janji contoh yang jamnya sudah lewat dianggap selesai, sebagian kecil tidak hadir. */
export function tuntaskan(list: Appointment[], now: number): Appointment[] {
  let berubah = false
  const out = list.map(a => {
    // Status yang dikembalikan staf lewat Urungkan tidak diubah lagi.
    if (a.source !== 'contoh' || a.status !== 'terkonfirmasi' || a.history.at(-1)?.action === 'Status dikembalikan') return a
    const akhir = keMs(a.date, jamSelesai(a.time, SETTINGS))
    if (akhir > now) return a
    berubah = true
    const absen = acak(`${a.code}absen`) < 0.06
    return { ...a, status: absen ? 'tidak_hadir' as const : 'selesai' as const, history: [...a.history, { at: akhir, action: absen ? 'Ditandai tidak hadir' : 'Ditandai selesai' }] }
  })
  return berubah ? out : list
}

/** Hari kerja pertama mulai sekitar seminggu lagi, dipakai sebagai contoh cuti. */
const contohCuti = (today: string) => {
  let d = tambahHari(today, 7)
  while (hariKe(d) === 0 || hariKe(d) === 6 || isTutup({ appointments: [], closures: [], settings: SETTINGS }, '', d)) d = tambahHari(d, 1)
  return d
}

export function buatDemo(now: number): Clinic {
  const today = tanggalDari(now)
  const cuti = contohCuti(today)
  const closures: Closure[] = ['elsa', 'farhan'].map(doctorId => ({ doctorId, date: cuti, reason: 'Cuti' }))
  const used = new Set<string>()
  const seededUntil = tambahHari(today, SETTINGS.maxDays)
  const semua: Appointment[] = []
  for (let d = tambahHari(today, -MUNDUR); d <= seededUntil; d = tambahHari(d, 1)) semua.push(...isiHari(d, rateUntuk(d, today), now, closures, used))
  const appointments = tuntaskan(semua, now)
  const depan = appointments.filter(a => keMs(a.date, a.time) > now)
  const info = (a: Appointment | undefined, kind: Notification['kind'], title: string, menit: number, read: boolean): Notification[] =>
    a ? [{ id: `contoh-${kind}`, kind, code: a.code, title, body: `${a.patientName}, ${tglPendek(a.date)}, ${a.time}`, at: now - menit * MENIT, read }] : []
  return {
    appointments, closures, seededUntil,
    doctors: structuredClone(DOCTORS), services: structuredClone(SERVICES), settings: { ...SETTINGS }, reminderTemplate: REMINDER_TEMPLATE, mine: [],
    notifications: [
      ...info(depan.findLast(a => a.status === 'terkonfirmasi'), 'baru', 'Janji baru dari situs', 33, false),
      ...info(depan.find(a => a.status === 'dibatalkan'), 'batal', 'Janji dibatalkan pasien', 58, true),
    ],
  }
}

/** Dipanggil saat demo dibuka lagi: menambah hari baru tanpa menyentuh janji yang sudah ada. */
export function perbaruiDemo(d: Clinic, now: number): Clinic {
  const today = tanggalDari(now)
  const akhir = tambahHari(today, SETTINGS.maxDays)
  let appointments = tuntaskan(d.appointments, now)
  if (d.seededUntil < akhir) {
    const used = new Set(appointments.map(a => a.code))
    const baru: Appointment[] = []
    for (let t = tambahHari(d.seededUntil, 1); t <= akhir; t = tambahHari(t, 1)) {
      // Demo yang lama tidak dibuka tetap mendapat kepadatan sesuai jaraknya dari hari ini.
      for (const a of isiHari(t, rateUntuk(t, today), now, d.closures, used)) {
        const doc = d.doctors.find(x => x.id === a.doctorId)!
        const muat = getSlots(d, doc, t, keMs(t) - HARI).some(s => s.time === a.time && s.status === 'kosong')
        if (muat) baru.push(a)
      }
    }
    appointments = tuntaskan([...appointments, ...baru], now)
  } else if (appointments === d.appointments) return d
  return { ...d, appointments, seededUntil: d.seededUntil < akhir ? akhir : d.seededUntil }
}
