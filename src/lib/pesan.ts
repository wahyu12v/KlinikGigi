import type { Appointment, Clinic } from './types'
import { HARI, keMs, saat, tglSedang } from './waktu'

const dok = (d: Clinic, a: Appointment) => d.doctors.find(x => x.id === a.doctorId)!
const sapa = (a: Appointment) => a.patientName.split(' ')[0]

export const pesanKonfirmasi = (d: Clinic, a: Appointment) =>
  `Halo ${sapa(a)}, janji Anda di Dentacare sudah terkonfirmasi.\n\n*${dok(d, a).name}*\n${tglSedang(a.date)} ${a.date.slice(0, 4)}, ${a.time} WIB\nKode: ${a.code}\n\nMohon datang 10 menit lebih awal.`

export const isiTemplate = (t: string, d: Clinic, a: Appointment) =>
  t.replaceAll('[nama]', sapa(a)).replaceAll('[jam]', a.time).replaceAll('[dokter]', dok(d, a).short).replaceAll('[kode]', a.code)

export const pesanUbah = (d: Clinic, a: Appointment, lama: string) =>
  `Jadwal Anda sudah diubah.\n\nSebelumnya: ${lama}\n*Sekarang: ${tglSedang(a.date)}, ${a.time} WIB*\n${dok(d, a).name}\nKode tetap: ${a.code}`

export const pesanBatal = (a: Appointment) =>
  `Janji ${a.code} sudah dibatalkan.\n\nIngin membuat janji baru? Buka halaman Buat Janji Temu kapan saja.`

export const waktuPengingat = (d: Clinic, a: Pick<Appointment, 'date' | 'time'>) => keMs(a.date, a.time) - d.settings.reminderDays * HARI

/** Semua pesan yang sudah atau akan diterima pasien, menurut urutan waktu. */
export function daftarPesan(d: Clinic, a: Appointment, now: number) {
  const out = [{ judul: 'Setelah booking', isi: pesanKonfirmasi(d, a), at: saat(a.createdAt), nanti: false }]
  const ubah = a.history.filter(h => h.action.startsWith('Jadwal diubah')).at(-1)
  if (ubah) {
    out[0].isi = `Halo ${sapa(a)}, janji Anda di Dentacare sudah terkonfirmasi.\nKode: ${a.code}`
    out.push({ judul: 'Jadwal diubah', isi: pesanUbah(d, a, (ubah.note ?? '').split(' menjadi ')[0]), at: saat(ubah.at), nanti: false })
  }
  const batal = a.history.find(h => h.action.startsWith('Janji dibatalkan'))
  if (batal) out.push({ judul: 'Janji dibatalkan', isi: pesanBatal(a), at: saat(batal.at), nanti: false })
  else {
    const t = waktuPengingat(d, a)
    out.push({ judul: 'Pengingat', isi: isiTemplate(d.reminderTemplate, d, a), at: saat(t), nanti: t > now && !a.reminderSent })
  }
  return out
}
