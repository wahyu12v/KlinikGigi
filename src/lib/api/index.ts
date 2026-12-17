import { cekPasien, BookingError, makeCode, normalPhone } from '../booking/rules'
import { batasUbah, getSlots } from '../booking/slots'
import { muatUlang, useClinic } from '../store'
import type { Actor, Appointment, Clinic, Notification, Schedule, Service, Settings, Source, Status } from '../types'
import { keMs, tglPendek } from '../waktu'

// Fungsi di file ini adalah pengganti server. Saat backend dibuat, isi fungsinya
// diganti panggilan API, sedangkan halaman yang memanggilnya tidak berubah.

const jeda = () => new Promise(r => setTimeout(r, 300 + Math.random() * 300))

/**
 * Baca data terbaru dari tab lain, lalu ubah. Antar-tab bergiliran, jadi slot tidak bisa diambil dua kali.
 * Giliran ditahan sebentar setelah menulis karena localStorage baru terbaca di tab lain beberapa milidetik kemudian.
 */
async function tulis<T>(fn: (d: Clinic) => [Partial<Clinic>, T]): Promise<T> {
  await jeda()
  const kerja = async () => {
    muatUlang()
    const [ubah, hasil] = fn(useClinic.getState())
    useClinic.setState(ubah)
    await new Promise(r => setTimeout(r, 60))
    return hasil
  }
  // navigator.locks hanya ada di https dan localhost.
  return navigator.locks ? await navigator.locks.request('dentacare-tulis', kerja) : kerja()
}

const cari = (d: Clinic, code: string) => {
  const a = d.appointments.find(x => x.code === code)
  if (!a) throw new BookingError('TIDAK_ADA')
  return a
}
const ganti = (d: Clinic, a: Appointment) => d.appointments.map(x => (x.code === a.code ? a : x))
const kabari = (d: Clinic, kind: Notification['kind'], title: string, a: Appointment): Notification[] =>
  [{ id: crypto.randomUUID(), kind, code: a.code, title, body: `${a.patientName}, ${tglPendek(a.date)}, ${a.time}`, at: Date.now(), read: false }, ...d.notifications].slice(0, 40)

function pastikanKosong(d: Clinic, doctorId: string, date: string, time: string, by: Actor, ignore?: string) {
  const doc = d.doctors.find(x => x.id === doctorId)
  if (!doc) throw new BookingError('DATA_SALAH')
  // Staf boleh mencatat pasien yang datang langsung, jadi batas 2 jam tidak berlaku.
  const s = getSlots(d, doc, date, Date.now(), { ignore, minHours: by === 'staf' ? 0 : undefined }).find(x => x.time === time)
  if (s?.status !== 'kosong') throw new BookingError('SLOT_TERISI')
}

export type NewAppointment = Pick<Appointment, 'doctorId' | 'serviceId' | 'date' | 'time' | 'patientName' | 'phone' | 'teeth'> & {
  complaint: string
  source: Exclude<Source, 'contoh'>
}

export const createAppointment = (input: NewAppointment) =>
  tulis<Appointment>(d => {
    const by: Actor = input.source === 'situs' ? 'pasien' : 'staf'
    const doc = d.doctors.find(x => x.id === input.doctorId)
    if (Object.keys(cekPasien(input)).length || !doc?.services.includes(input.serviceId)) throw new BookingError('DATA_SALAH')
    const phone = normalPhone(input.phone)
    const patientName = input.patientName.trim().replace(/\s+/g, ' ')
    const ganda = d.appointments.some(a =>
      a.status === 'terkonfirmasi' && a.date === input.date && a.time === input.time && a.phone === phone && a.patientName.toLowerCase() === patientName.toLowerCase())
    if (ganda) throw new BookingError('JANJI_GANDA')
    pastikanKosong(d, input.doctorId, input.date, input.time, by)
    const at = Date.now()
    const a: Appointment = {
      ...input, phone, patientName, complaint: input.complaint.trim() || undefined, teeth: [...input.teeth].sort((x, y) => x - y),
      code: makeCode(d.settings.codePrefix, input.date.slice(0, 4), new Set(d.appointments.map(x => x.code))),
      status: 'terkonfirmasi', createdAt: at,
      history: [{ at, action: by === 'pasien' ? 'Janji dibuat pasien' : 'Janji dibuat staf' }, { at, action: 'Pesan konfirmasi dibuat', note: 'Simulasi' }],
    }
    return [{
      appointments: [...d.appointments, a],
      ...(by === 'pasien' && { mine: [a.code, ...d.mine], notifications: kabari(d, 'baru', 'Janji baru dari situs', a) }),
    }, a]
  })

export async function findAppointment(code: string, phone: string) {
  await jeda()
  muatUlang()
  const d = useClinic.getState()
  const a = d.appointments.find(x => x.code === code.trim().toUpperCase() && x.phone === normalPhone(phone))
  if (!a) throw new BookingError('TIDAK_ADA')
  if (!d.mine.includes(a.code)) useClinic.setState({ mine: [a.code, ...d.mine] })
  return a
}

const pastikanBoleh = (d: Clinic, a: Appointment, by: Actor) => {
  if (a.status !== 'terkonfirmasi' || (by === 'pasien' && Date.now() > batasUbah(a, d.settings))) throw new BookingError('LEWAT_BATAS')
}

export const rescheduleAppointment = (code: string, to: { doctorId: string; date: string; time: string; reason?: string }, by: Actor) =>
  tulis<Appointment>(d => {
    const a = cari(d, code)
    pastikanBoleh(d, a, by)
    pastikanKosong(d, to.doctorId, to.date, to.time, by, a.code)
    const note = `${tglPendek(a.date)}, ${a.time} menjadi ${tglPendek(to.date)}, ${to.time}${to.reason ? `. ${to.reason}` : ''}`
    const b: Appointment = {
      ...a, doctorId: to.doctorId, date: to.date, time: to.time, reminderSent: false,
      history: [...a.history, { at: Date.now(), action: by === 'pasien' ? 'Jadwal diubah pasien' : 'Jadwal diubah staf', note }],
    }
    return [{ appointments: ganti(d, b), ...(by === 'pasien' && { notifications: kabari(d, 'ubah', 'Jadwal diubah pasien', b) }) }, b]
  })

export const cancelAppointment = (code: string, reason: string, by: Actor) =>
  tulis<Appointment>(d => {
    const a = cari(d, code)
    pastikanBoleh(d, a, by)
    const b: Appointment = { ...a, status: 'dibatalkan', history: [...a.history, { at: Date.now(), action: by === 'pasien' ? 'Janji dibatalkan pasien' : 'Janji dibatalkan staf', note: reason || undefined }] }
    return [{ appointments: ganti(d, b), ...(by === 'pasien' && { notifications: kabari(d, 'batal', 'Janji dibatalkan pasien', b) }) }, b]
  })

const AKSI: Record<Status, string> = { terkonfirmasi: 'Status dikembalikan', selesai: 'Ditandai selesai', tidak_hadir: 'Ditandai tidak hadir', dibatalkan: 'Janji dibatalkan staf' }

export const updateStatus = (code: string, status: Exclude<Status, 'dibatalkan'>) =>
  tulis<Appointment>(d => {
    const a = cari(d, code)
    if (a.status === 'dibatalkan') throw new BookingError('LEWAT_BATAS')
    const b: Appointment = { ...a, status, history: [...a.history, { at: Date.now(), action: AKSI[status] }] }
    return [{ appointments: ganti(d, b) }, b]
  })

export const updateNote = (code: string, staffNote: string) =>
  tulis<void>(d => [{ appointments: ganti(d, { ...cari(d, code), staffNote: staffNote.trim() || undefined }) }, undefined])

export const markReminder = (code: string) =>
  tulis<void>(d => {
    const a = cari(d, code)
    return [{ appointments: ganti(d, { ...a, reminderSent: true, history: [...a.history, { at: Date.now(), action: 'Pengingat tercatat', note: 'Simulasi' }] }) }, undefined]
  })

export const janjiPada = (d: Pick<Clinic, 'appointments'>, doctorId: string, date: string, now: number) =>
  d.appointments.filter(a => a.doctorId === doctorId && a.date === date && a.status === 'terkonfirmasi' && keMs(a.date, a.time) > now)

export const closeDate = (doctorId: string, date: string, reason: string) =>
  tulis<void>(d => {
    if (janjiPada(d, doctorId, date, Date.now()).length) throw new BookingError('ADA_JANJI')
    return [{ closures: [...d.closures.filter(c => c.doctorId !== doctorId || c.date !== date), { doctorId, date, reason }].sort((a, b) => a.date.localeCompare(b.date)) }, undefined]
  })

export const openDate = (doctorId: string, date: string) =>
  tulis<void>(d => [{ closures: d.closures.filter(c => c.doctorId !== doctorId || c.date !== date) }, undefined])

export const updateSchedule = (doctorId: string, schedule: Schedule, services: string[]) =>
  tulis<void>(d => [{ doctors: d.doctors.map(x => (x.id === doctorId ? { ...x, schedule, services } : x)) }, undefined])

export const updateService = (id: string, ubah: Partial<Pick<Service, 'price' | 'visible'>>) =>
  tulis<void>(d => [{ services: d.services.map(s => (s.id === id ? { ...s, ...ubah } : s)) }, undefined])

export const updateSettings = (settings: Settings) => tulis<void>(() => [{ settings }, undefined])
export const updateTemplate = (reminderTemplate: string) => tulis<void>(() => [{ reminderTemplate }, undefined])

export const readNotifications = (id?: string) => {
  muatUlang()
  useClinic.setState(d => ({ notifications: d.notifications.map(n => (!id || n.id === id ? { ...n, read: true } : n)) }))
}

export { aturUlang as resetDemo } from '../store'
