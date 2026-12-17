import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DOCTORS, SETTINGS } from '@/data/klinik'
import { buatDemo, perbaruiDemo } from '@/data/seed'
import type { Appointment, Clinic } from '../types'
import { keMs, tambahHari, tanggalDari, senin, tglPanjang } from '../waktu'
import { cekPasien, makeCode, maskPhone, normalPhone, showPhone } from './rules'
import { bisaDiubah, getNextSlot, getSlots, kosong, slotTimes, terdampak } from './slots'

const KAMIS = keMs('2026-12-17', '09:00')
const amanda = DOCTORS[0]
const bersih = (): Clinic => ({ ...buatDemo(KAMIS), appointments: [], closures: [] })
const janji = (o: Partial<Appointment> = {}): Appointment => ({
  code: 'DNT-2026-1111', doctorId: 'amanda', serviceId: 'scaling', date: '2026-12-19', time: '10:00', patientName: 'Raditya Pratama',
  phone: '6281200000000', teeth: [], status: 'terkonfirmasi', source: 'situs', createdAt: 0, history: [], ...o,
})

describe('waktu', () => {
  it('memakai WIB walau perangkat di zona lain', () => {
    expect(tanggalDari(Date.parse('2026-12-17T17:30:00Z'))).toBe('2026-12-18')
    expect(tglPanjang('2026-12-19')).toBe('Sabtu, 19 Desember 2026')
    expect(senin('2026-12-20')).toBe('2026-12-14')
  })
})

describe('slot', () => {
  it('membagi jam praktik menjadi sesi 45 menit dengan jeda 15 menit', () => {
    expect(slotTimes(['09:00', '15:00'], SETTINGS)).toEqual(['09:00', '10:00', '11:00', '12:00', '13:00', '14:00'])
    expect(slotTimes(null, SETTINGS)).toEqual([])
  })
  it('jumlah slot seminggu 111', () => {
    expect(DOCTORS.flatMap(d => d.schedule.flatMap(r => slotTimes(r, SETTINGS))).length).toBe(111)
  })
  it('menutup jam yang dipakai dan membukanya lagi setelah dibatalkan', () => {
    const d = { ...bersih(), appointments: [janji()] }
    const st = (x: Clinic) => getSlots(x, amanda, '2026-12-19', KAMIS).find(s => s.time === '10:00')?.status
    expect(st(d)).toBe('terisi')
    expect(st({ ...d, appointments: [janji({ status: 'dibatalkan' })] })).toBe('kosong')
  })
  it('menolak kurang dari 2 jam dan lebih dari 30 hari', () => {
    const d = bersih()
    const pagi = keMs('2026-12-19', '08:30')
    expect(kosong(getSlots(d, amanda, '2026-12-19', pagi)).map(s => s.time)).toEqual(['11:00', '12:00', '13:00', '14:00'])
    expect(kosong(getSlots(d, amanda, '2026-12-19', keMs('2026-12-19', '08:00')))[0].time).toBe('10:00')
    expect(kosong(getSlots(d, amanda, '2027-01-18', KAMIS))).toEqual([])
    expect(kosong(getSlots(d, amanda, '2027-01-16', KAMIS)).length).toBe(6)
  })
  it('kosong pada hari Minggu, libur nasional, dan tanggal yang ditutup', () => {
    const d = bersih()
    const farhan = DOCTORS[5]
    expect(getSlots(d, farhan, '2026-12-20', KAMIS)).toEqual([])
    expect(getSlots(d, farhan, '2026-12-25', KAMIS)).toEqual([])
    expect(getSlots({ ...d, closures: [{ doctorId: 'farhan', date: '2026-12-21', reason: 'Cuti' }] }, farhan, '2026-12-21', KAMIS)).toEqual([])
  })
  it('mencegah tumpang tindih saat lama sesi diubah', () => {
    const d = { ...bersih(), appointments: [janji()] }
    d.settings = { ...SETTINGS, sessionMinutes: 30, gapMinutes: 0 }
    const isi = getSlots(d, amanda, '2026-12-19', KAMIS).filter(s => s.status === 'terisi').map(s => s.time)
    expect(isi).toEqual(['10:00'])
    d.settings = { ...SETTINGS, sessionMinutes: 75 }
    expect(getSlots(d, amanda, '2026-12-19', KAMIS).filter(s => s.status === 'terisi').map(s => s.time)).toEqual(['09:00', '10:30'])
  })
  it('mencari slot terdekat dari beberapa dokter', () => {
    expect(getNextSlot(bersih(), [amanda], KAMIS)).toMatchObject({ date: '2026-12-19', time: '09:00' })
    expect(getNextSlot(bersih(), DOCTORS.slice(4), KAMIS)).toMatchObject({ doctorId: 'elsa', date: '2026-12-17', time: '11:00' })
  })
  it('batas ubah tepat 3 jam', () => {
    expect(bisaDiubah(janji(), SETTINGS, keMs('2026-12-19', '07:00'))).toBe(true)
    expect(bisaDiubah(janji(), SETTINGS, keMs('2026-12-19', '07:01'))).toBe(false)
    expect(bisaDiubah(janji({ status: 'selesai' }), SETTINGS, KAMIS)).toBe(false)
  })
  it('menyebut janji yang terdampak jadwal baru', () => {
    const d = { ...bersih(), appointments: [janji({ time: '14:00' }), janji()] }
    const baru = amanda.schedule.with(6, ['09:00', '14:00'])
    expect(terdampak(d, 'amanda', baru, KAMIS).map(a => a.time)).toEqual(['14:00'])
  })
})

describe('isian', () => {
  it('menerima 08, 62, dan +62', () => {
    for (const p of ['0812 0000 0000', '+62 812-0000-0000', '6281200000000']) expect(normalPhone(p)).toBe('6281200000000')
    expect(showPhone('6281200000000')).toBe('0812 0000 0000')
    expect(maskPhone('6281200001234')).toBe('0812 •••• 1234')
  })
  it('menolak nama pendek, nomor kurang, dan keluhan terlalu panjang', () => {
    expect(Object.keys(cekPasien({ patientName: 'Al', phone: '081200', complaint: 'x'.repeat(301) }))).toEqual(['patientName', 'phone', 'complaint'])
    expect(cekPasien({ patientName: 'Ali', phone: '0812000000', complaint: '' })).toEqual({})
    expect(cekPasien({ patientName: 'Ali', phone: '0812000000000', complaint: '' })).toEqual({})
    expect(cekPasien({ patientName: 'Ali', phone: '08120000000000', complaint: '' }).phone).toBeTruthy()
  })
  it('kode tidak kembar', () => {
    const acak = [0, 0, 0.5]
    expect(makeCode('DNT', '2026', new Set(['DNT-2026-1000']), () => acak.shift()!)).toBe('DNT-2026-5500')
  })
})

describe('data demo', () => {
  const d = buatDemo(KAMIS)
  it('tidak punya slot ganda, kode ganda, atau janji di hari tutup', () => {
    const aktif = d.appointments.filter(a => a.status !== 'dibatalkan').map(a => `${a.doctorId}${a.date}${a.time}`)
    expect(new Set(aktif).size).toBe(aktif.length)
    expect(new Set(d.appointments.map(a => a.code)).size).toBe(d.appointments.length)
    for (const c of d.closures) expect(d.appointments.some(a => a.doctorId === c.doctorId && a.date === c.date)).toBe(false)
  })
  it('janji lewat tidak lagi terkonfirmasi dan Amanda punya jam kosong', () => {
    expect(d.appointments.filter(a => keMs(a.date, a.time) < KAMIS - 3_600_000 && a.status === 'terkonfirmasi')).toEqual([])
    expect(kosong(getSlots(d, amanda, '2026-12-19', KAMIS)).length).toBeGreaterThanOrEqual(2)
  })
  it('menambah hari baru tanpa menyentuh janji pengguna', () => {
    const milik = janji({ code: 'DNT-2026-0001' })
    const lanjut = perbaruiDemo({ ...d, appointments: [...d.appointments, milik] }, KAMIS + 10 * 86_400_000)
    expect(lanjut.seededUntil).toBe(tambahHari(d.seededUntil, 10))
    expect(lanjut.appointments.find(a => a.code === milik.code)).toBe(milik)
    expect(lanjut.appointments.some(a => a.date > d.seededUntil)).toBe(true)
  })
})

describe('api', () => {
  beforeEach(() => { vi.useFakeTimers({ now: KAMIS }) })
  const input = { doctorId: 'amanda', serviceId: 'scaling', date: '2026-12-19', time: '10:00', patientName: 'Raditya Pratama', phone: '0812 0000 0000', complaint: '', teeth: [42, 31], source: 'situs' as const }
  it('booking, tolak ganda, ubah, batalkan', async () => {
    const isi = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => isi.get(k) ?? null, setItem: (k: string, v: string) => isi.set(k, v), removeItem: (k: string) => isi.delete(k) })
    const { useClinic } = await import('../store')
    const api = await import('../api')
    useClinic.setState(bersih())
    const jalan = async <T,>(p: Promise<T>) => { p.catch(() => {}); await vi.advanceTimersByTimeAsync(700); return p }

    const a = await jalan(api.createAppointment(input))
    expect(a.teeth).toEqual([31, 42])
    expect(useClinic.getState().mine).toEqual([a.code])
    await expect(jalan(api.createAppointment({ ...input, patientName: 'Orang Lain' }))).rejects.toMatchObject({ code: 'SLOT_TERISI' })
    await expect(jalan(api.createAppointment(input))).rejects.toMatchObject({ code: 'JANJI_GANDA' })
    await expect(jalan(api.createAppointment({ ...input, time: '12:00', serviceId: 'behel' }))).rejects.toMatchObject({ code: 'DATA_SALAH' })
    await expect(jalan(api.findAppointment(a.code, '0812 1111 1111'))).rejects.toMatchObject({ code: 'TIDAK_ADA' })
    await expect(jalan(api.closeDate('amanda', '2026-12-19', 'Seminar'))).rejects.toMatchObject({ code: 'ADA_JANJI' })

    const b = await jalan(api.rescheduleAppointment(a.code, { doctorId: 'amanda', date: '2026-12-23', time: '11:00' }, 'pasien'))
    expect(b.code).toBe(a.code)
    expect(kosong(getSlots(useClinic.getState(), amanda, '2026-12-19', KAMIS)).length).toBe(6)

    vi.setSystemTime(keMs('2026-12-23', '09:00'))
    await expect(jalan(api.cancelAppointment(a.code, '', 'pasien'))).rejects.toMatchObject({ code: 'LEWAT_BATAS' })
    expect((await jalan(api.cancelAppointment(a.code, 'Sakit', 'staf'))).status).toBe('dibatalkan')
  })
  it('dua pemesanan bersamaan, hanya satu yang berhasil', async () => {
    const { useClinic } = await import('../store')
    const api = await import('../api')
    useClinic.setState(bersih())
    const dua = Promise.allSettled([api.createAppointment(input), api.createAppointment({ ...input, patientName: 'Dewi Astuti' })])
    await vi.advanceTimersByTimeAsync(700)
    expect((await dua).map(r => r.status).sort()).toEqual(['fulfilled', 'rejected'])
  })
})
