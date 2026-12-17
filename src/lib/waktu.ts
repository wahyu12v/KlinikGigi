// Semua tanggal di aplikasi adalah teks "YYYY-MM-DD" dalam WIB, apa pun zona waktu perangkatnya.
const WIB = 7 * 3600_000
export const MENIT = 60_000
export const JAM = 60 * MENIT
export const HARI = 24 * JAM

export const HARI_PANJANG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

export const tanggalDari = (ms: number) => new Date(ms + WIB).toISOString().slice(0, 10)
export const jamDari = (ms: number) => new Date(ms + WIB).toISOString().slice(11, 16)
export const keMs = (date: string, time = '00:00') => Date.parse(`${date}T${time}:00+07:00`)
export const hariKe = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay()
export const tambahHari = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * HARI).toISOString().slice(0, 10)
export const selisihHari = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / HARI)

export const keMenit = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
export const dariMenit = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

const pecah = (date: string) => ({ y: date.slice(0, 4), m: BULAN[Number(date.slice(5, 7)) - 1], d: Number(date.slice(8)), h: HARI_PANJANG[hariKe(date)] })

/** Sabtu, 19 Desember 2026 */
export const tglPanjang = (date: string) => { const t = pecah(date); return `${t.h}, ${t.d} ${t.m} ${t.y}` }
/** Sabtu, 19 Des */
export const tglSedang = (date: string) => { const t = pecah(date); return `${t.h}, ${t.d} ${t.m.slice(0, 3)}` }
/** Sab, 19 Des */
export const tglPendek = (date: string) => { const t = pecah(date); return `${t.h.slice(0, 3)}, ${t.d} ${t.m.slice(0, 3)}` }
/** 19 Des 2026 */
export const tglAngka = (date: string) => { const t = pecah(date); return `${t.d} ${t.m.slice(0, 3)} ${t.y}` }
export const hariPendek = (date: string) => HARI_PANJANG[hariKe(date)].slice(0, 3)
export const bulanPendek = (date: string) => BULAN[Number(date.slice(5, 7)) - 1].slice(0, 3)

export const saat = (ms: number) => `${tglPendek(tanggalDari(ms))}, ${jamDari(ms)}`

/** Senin pada minggu yang memuat tanggal ini */
export const senin = (date: string) => tambahHari(date, -((hariKe(date) + 6) % 7))

export const lalu = (ms: number, now: number) => {
  const m = Math.max(0, Math.round((now - ms) / MENIT))
  if (m < 1) return 'Baru saja'
  if (m < 60) return `${m} menit lalu`
  if (m < 1440) return `${Math.floor(m / 60)} jam lalu`
  return `${Math.floor(m / 1440)} hari lalu`
}
