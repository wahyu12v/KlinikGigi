import type { Doctor, Schedule, Service, Settings } from '@/lib/types'

// Nama, jadwal, harga, alamat, dan nomor adalah data contoh.

export const SETTINGS: Settings = {
  clinicName: 'Klinik Gigi Dentacare',
  address: 'Jl. Melati Raya No. 12, Jakarta Selatan',
  phone: '(021) 555-0100',
  codePrefix: 'DNT',
  sessionMinutes: 45,
  gapMinutes: 15,
  minHours: 2,
  maxDays: 30,
  changeHours: 3,
  reminderDays: 1,
}

export const JAM_BUKA = ['Senin - Jumat 08:00 - 20:00', 'Sabtu 09:00 - 15:00', 'Minggu dan hari libur nasional tutup']

/**
 * Libur nasional yang tanggalnya tetap setiap tahun ("MM-DD").
 * Libur yang berpindah, seperti Lebaran, ditutup staf lewat Tutup Tanggal.
 */
export const LIBUR = ['01-01', '05-01', '06-01', '08-17', '12-25']

export const REMINDER_TEMPLATE = 'Halo [nama], besok pukul [jam] WIB ada janji dengan [dokter]. Perlu ganti jadwal? Buka Janji Saya dengan kode [kode].'

const jadwal = (isi: Partial<Record<number, [string, string]>>): Schedule => [0, 1, 2, 3, 4, 5, 6].map(h => isi[h] ?? null)
const kerja = (jam: [string, string], sabtu?: [string, string]) => jadwal({ 1: jam, 2: jam, 3: jam, 4: jam, 5: jam, ...(sabtu && { 6: sabtu }) })

export const DOCTORS: Doctor[] = [
  {
    id: 'amanda', name: 'drg. Amanda Syafira, Sp.KG', short: 'drg. Amanda Syafira', field: 'Konservasi Gigi', rating: '4,9', patients: '240+',
    bio: 'Menangani gigi berlubang, gigi sensitif, dan perawatan rutin. Terbiasa menjelaskan pilihan perawatan beserta biayanya sebelum tindakan dimulai.',
    services: ['pemeriksaan', 'scaling', 'tambal'],
    schedule: jadwal({ 1: ['14:00', '18:00'], 3: ['09:00', '13:00'], 6: ['09:00', '15:00'] }),
  },
  {
    id: 'bagas', name: 'drg. Bagas Wicaksono, Sp.Ort', short: 'drg. Bagas Wicaksono', field: 'Ortodonti', rating: '4,8', patients: '180+',
    bio: 'Merapikan gigi dengan behel maupun aligner, untuk remaja dan dewasa. Rencana perawatan dijelaskan lengkap dengan perkiraan lamanya.',
    services: ['behel'],
    schedule: jadwal({ 2: ['10:00', '16:00'], 4: ['10:00', '16:00'] }),
  },
  {
    id: 'citra', name: 'drg. Citra Maheswari, Sp.KGA', short: 'drg. Citra Maheswari', field: 'Kedokteran Gigi Anak', rating: '4,9', patients: '210+',
    bio: 'Memeriksa anak sejak gigi pertama tumbuh. Kunjungan pertama biasanya dipakai untuk berkenalan dengan kursi dan alatnya dulu.',
    services: ['anak'],
    schedule: jadwal({ 1: ['09:00', '13:00'], 4: ['13:00', '17:00'], 6: ['09:00', '13:00'] }),
  },
  {
    id: 'dimas', name: 'drg. Dimas Prakoso, Sp.BMM', short: 'drg. Dimas Prakoso', field: 'Bedah Mulut', rating: '4,7', patients: '120+',
    bio: 'Menangani pencabutan sulit dan gigi bungsu yang tumbuh miring. Setiap pasien mendapat panduan perawatan luka untuk di rumah.',
    services: ['cabut'],
    schedule: jadwal({ 3: ['13:00', '17:00'], 5: ['09:00', '12:00'] }),
  },
  {
    id: 'elsa', name: 'drg. Elsa Paramitha', short: 'drg. Elsa Paramitha', field: 'Dokter Gigi Umum', rating: '4,8', patients: '310+',
    bio: 'Praktik pagi setiap hari kerja untuk pemeriksaan, pembersihan karang, tambal, dan cabut gigi.',
    services: ['pemeriksaan', 'scaling', 'tambal', 'cabut'],
    schedule: kerja(['08:00', '14:00']),
  },
  {
    id: 'farhan', name: 'drg. Farhan Nugroho', short: 'drg. Farhan Nugroho', field: 'Dokter Gigi Umum', rating: '4,7', patients: '290+',
    bio: 'Praktik sore sampai malam, cocok untuk pasien yang bekerja. Melayani pemeriksaan, pembersihan karang, tambal, dan cabut gigi.',
    services: ['pemeriksaan', 'scaling', 'tambal', 'cabut'],
    schedule: kerja(['14:00', '20:00'], ['09:00', '15:00']),
  },
]

export const SERVICES: Service[] = [
  { id: 'pemeriksaan', name: 'Pemeriksaan Rutin', short: 'Pemeriksaan Rutin', desc: 'Cek kondisi gigi dan gusi, disarankan setiap 6 bulan.', detail: 'Pemeriksaan seluruh gigi dan gusi, catatan gigi yang perlu perhatian, dan saran perawatan.', price: 150_000, visible: true },
  { id: 'scaling', name: 'Perawatan Scaling & Cek Rutin', short: 'Scaling & Cek Rutin', desc: 'Membersihkan karang gigi sekaligus pemeriksaan singkat.', detail: 'Pembersihan karang di atas dan bawah garis gusi, pemolesan, lalu pemeriksaan singkat.', price: 350_000, visible: true },
  { id: 'tambal', name: 'Tambal Gigi', short: 'Tambal Gigi', desc: 'Menutup gigi berlubang dengan bahan sewarna gigi.', detail: 'Pembersihan lubang dan penambalan satu gigi. Lubang yang dalam bisa memerlukan kunjungan lanjutan.', price: 300_000, visible: true },
  { id: 'cabut', name: 'Cabut Gigi', short: 'Cabut Gigi', desc: 'Pencabutan dengan bius lokal, termasuk gigi bungsu.', detail: 'Bius lokal, pencabutan satu gigi, dan panduan perawatan luka. Gigi bungsu yang miring dinilai terpisah.', price: 400_000, visible: true },
  { id: 'behel', name: 'Behel & Estetika', short: 'Behel & Estetika', desc: 'Konsultasi merapikan gigi dan memilih jenis behel.', detail: 'Konsultasi, pengecekan susunan gigi, dan rencana perawatan. Pemasangan behel dihitung terpisah.', price: 250_000, visible: true },
  { id: 'anak', name: 'Gigi Anak', short: 'Gigi Anak', desc: 'Pemeriksaan ramah anak, mulai dari gigi pertama.', detail: 'Perkenalan, pemeriksaan gigi susu, dan cara menyikat gigi yang benar untuk anak.', price: 200_000, visible: true },
]

export const FAQ: [string, string][] = [
  ['Bisakah saya mengubah jadwal?', 'Bisa, sampai 3 jam sebelum janji. Buka Janji Saya, lalu pilih jam baru. Kodenya tetap sama.'],
  ['Apakah harga di situs sudah final?', 'Belum. Yang tertulis adalah harga mulai. Biaya akhir disampaikan dokter setelah pemeriksaan, sebelum tindakan dilakukan.'],
  ['Bolehkah mendaftarkan anak dengan nomor saya?', 'Boleh. Isi nama anak sebagai pasien dan nomor WhatsApp Anda. Satu nomor bisa dipakai untuk beberapa anak.'],
  ['Apa yang terjadi kalau saya terlambat?', 'Telepon pendaftaran secepatnya. Satu sesi 45 menit, jadi dokter mungkin perlu menyesuaikan tindakannya atau menawarkan jam lain.'],
  ['Apakah perlu membayar di muka?', 'Tidak. Pembayaran dilakukan di klinik setelah perawatan.'],
]
