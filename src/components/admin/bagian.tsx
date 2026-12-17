'use client'

import { Check } from 'lucide-react'
import * as m from 'motion/react-m'
import Link from 'next/link'
import { createContext, use, useState, type ReactNode } from 'react'
import { cancelAppointment, rescheduleAppointment, updateStatus } from '@/lib/api'
import { BookingError } from '@/lib/booking/rules'
import { getNextSlot, getSlots, kosong, praktik } from '@/lib/booking/slots'
import { toast } from '@/lib/store'
import type { Appointment } from '@/lib/types'
import { keMs, tambahHari, tglAngka, tglPanjang, tglPendek, tglSedang } from '@/lib/waktu'
import { dokter, kabarGalat, layanan, useAksi, useData, useLayarLebar, type Data } from '../data'
import { Berbagi, PEGAS_LEMBUT } from '../efek'
import { Avatar } from '../gambar'
import { PetaGigi } from '../peta-gigi'
import { PilihJam, PilihTanggal, tanggalDokter } from '../pilih'
import { Alert, Button, ButtonLink, cx, Input, Modal, Opsi, StatusChip } from '../ui'

export const Judul = ({ children, sub, aksi }: { children: ReactNode; sub?: ReactNode; aksi?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div className="min-w-0"><h1 className="judul-halaman">{children}</h1>{sub && <p className="mt-1 text-[15px] text-mute">{sub}</p>}</div>
    {aksi && <div className="tanpa-cetak flex flex-wrap gap-2">{aksi}</div>}
  </div>
)

/** Tabel data. Pada layar sempit digeser di dalam bingkainya sendiri. */
export const Tabel = ({ head, children, className }: { head: string[]; children: ReactNode; className?: string }) => (
  <div className="relative overflow-x-auto rounded-xl bg-white ring-1 ring-line/70">
    <table className={cx('w-full text-left text-sm [&_td]:px-3 [&_td]:py-3 [&_tbody_tr]:border-t [&_tbody_tr]:border-line [&_tbody_tr]:transition-colors [&_th]:whitespace-nowrap [&_th]:px-3 [&_th]:py-3.5 [&_th]:font-semibold min-[1360px]:[&_td]:px-5 min-[1360px]:[&_th]:px-5', className)}>
      <thead className="text-[13px] text-mute"><tr>{head.map((h, i) => <th key={i} scope="col">{h || <span className="sr-only">Aksi</span>}</th>)}</tr></thead>
      <tbody className="urut-pudar">{children}</tbody>
    </table>
  </div>
)

/** Baris tabel yang bergeser ke tempat barunya saat daftar disaring. */
export const Baris = ({ children, className }: { children: ReactNode; className?: string }) => <m.tr layout="position" transition={PEGAS_LEMBUT} className={className}>{children}</m.tr>

export const Dok = ({ data, id }: { data: Data; id: string }) => <span className="flex items-center gap-2 whitespace-nowrap"><Avatar id={id} size={26} className="rounded-full" />{dokter(data.d, id).short}</span>
export const bisaTandai = (a: Appointment, today: string) => a.status === 'terkonfirmasi' && a.date <= today

// ---------- tindakan terhadap janji, dipakai di semua halaman panel ----------
type Jenis = 'batal' | 'absen' | 'ubah' | 'cepat'
type Aksi = { buka: (j: Jenis, a: Appointment) => void; selesai: (a: Appointment) => void; busy: boolean }
const Konteks = createContext<Aksi>(null!)
export const useJanji = () => use(Konteks)

const urungkan = (a: Appointment) => ({ label: 'Urungkan', run: () => { updateStatus(a.code, 'terkonfirmasi').catch(kabarGalat) } })

export function AksiJanji({ children }: { children: ReactNode }) {
  const data = useData()
  const { busy, jalankan } = useAksi()
  const [m, setM] = useState<{ j: Jenis; a: Appointment } | null>(null)
  const [tampil, setTampil] = useState(false)
  const tutup = () => setTampil(false)
  const buka = (j: Jenis, a: Appointment) => { setM({ j, a }); setTampil(true) }
  const selesai = (a: Appointment) => jalankan(async () => {
    await updateStatus(a.code, 'selesai')
    tutup()
    toast({ kind: 'ok', title: 'Ditandai selesai', body: `${a.patientName}, ${a.time}`, action: urungkan(a) })
  })
  const a = m && (data?.d.appointments.find(x => x.code === m.a.code) ?? m.a)
  const p = a && data && { data, a, open: tampil, onClose: tutup, key: `${m.j}${a.code}` }
  return (
    <Konteks value={{ buka, selesai, busy }}>
      {children}
      {p && m.j === 'batal' && <Batal {...p} key={p.key} />}
      {p && m.j === 'absen' && <Absen {...p} key={p.key} />}
      {p && m.j === 'ubah' && <Ubah {...p} key={p.key} />}
      {p && m.j === 'cepat' && (
        <Modal key={p.key} open={tampil} onClose={tutup} title={p.a.patientName} desc={`${p.a.time}, ${layanan(data.d, p.a.serviceId).short}. ${dokter(data.d, p.a.doctorId).short}`}>
          <div className="space-y-2.5 pb-5">
            <StatusChip status={p.a.status} />
            {(p.a.complaint || !!p.a.teeth.length) && <div className="flex items-center gap-4 rounded-xl bg-mist p-3.5 text-[14.5px]">{!!p.a.teeth.length && <PetaGigi value={p.a.teeth} width={64} className="shrink-0" />}<p>{p.a.complaint ?? `Gigi ${p.a.teeth.join(', ')}`}</p></div>}
            {bisaTandai(p.a, data.today) && <><Button size="besar" icon={Check} className="w-full" busy={busy && 'Menyimpan…'} onClick={() => selesai(p.a)}>Tandai Selesai</Button><Button size="besar" look="garis" className="w-full" onClick={() => buka('absen', p.a)}>Tidak Hadir</Button></>}
            {p.a.status === 'terkonfirmasi' && <Button size="besar" look="garis" className="w-full" onClick={() => buka('ubah', p.a)}>Ubah Jadwal</Button>}
            <ButtonLink size="besar" look="garis" className="w-full" href={`/admin/janji/${p.a.code}`}>Lihat Detail</ButtonLink>
          </div>
        </Modal>
      )}
    </Konteks>
  )
}

type P = { data: Data; a: Appointment; open: boolean; onClose: () => void }

function Batal({ data: { d }, a, open, onClose }: P) {
  const [alasan, setAlasan] = useState('')
  const { busy, jalankan } = useAksi()
  const simpan = () => jalankan(async () => {
    await cancelAppointment(a.code, alasan.trim(), 'staf')
    onClose()
    toast({ kind: 'ok', title: 'Janji dibatalkan', body: `${a.patientName}, jam ${a.time} terbuka lagi` })
  })
  return (
    <Modal open={open} onClose={onClose} title={`Batalkan janji ${a.patientName}?`} desc={`${tglPanjang(a.date)}, ${a.time} dengan ${dokter(d, a.doctorId).short}.`} footer={<><Button look="garis" onClick={onClose}>Tidak Jadi</Button><Button look="merah" busy={busy && 'Membatalkan…'} onClick={simpan}>Batalkan Janji</Button></>}>
      <ul className="mb-5 list-disc space-y-1.5 pl-5 text-[15px]"><li>Jam {a.time} kembali bisa dipesan.</li><li>Pesan pembatalan dibuat untuk pasien (simulasi).</li></ul>
      <Input label="Alasan" optional value={alasan} onChange={e => setAlasan(e.target.value)} hint="Tercatat di riwayat janji." maxLength={120} />
    </Modal>
  )
}

function Absen({ data: { d, now }, a, open, onClose }: P) {
  const { busy, jalankan } = useAksi()
  const doc = dokter(d, a.doctorId)
  const satu = getNextSlot(d, [doc], now)
  const dua = satu && getNextSlot(d, [doc], now, tambahHari(satu.date, 1))
  const pilihan = [satu, dua].filter(x => !!x)
  const [pilih, setPilih] = useState(0)
  const lama = d.appointments.filter(x => x.phone === a.phone && x.patientName === a.patientName && x.status === 'tidak_hadir' && x.code !== a.code).sort((x, y) => y.date.localeCompare(x.date))
  const simpan = () => jalankan(async () => {
    const n = pilihan[pilih]
    await updateStatus(a.code, 'tidak_hadir')
    onClose()
    toast({ kind: 'warn', title: 'Ditandai tidak hadir', body: n ? `Tawarkan ${tglPendek(n.date)}, ${n.time} ke ${a.patientName.split(' ')[0]}` : a.patientName, action: urungkan(a) })
  })
  return (
    <Modal open={open} onClose={onClose} title={`${a.patientName} tidak hadir?`} desc={`${tglPanjang(a.date)}, ${a.time} dengan ${doc.short}.`} footer={<><Button look="garis" onClick={onClose}>Tutup</Button><Button busy={busy && 'Menyimpan…'} onClick={simpan}>Tandai Tidak Hadir</Button></>}>
      {!!lama.length && <Alert className="mb-5" title={`Sudah ${lama.length} kali tidak hadir`}>Terakhir pada {tglAngka(lama[0].date)}.</Alert>}
      <fieldset><legend className="mb-2 text-[15px] font-medium">Tawarkan jadwal pengganti</legend><div className="space-y-2">
        {[...pilihan.map(n => `${tglSedang(n.date)}, ${n.time}`), 'Tidak perlu'].map((x, i) => <Opsi key={x} name="pengganti" checked={i === pilih} onSelect={() => setPilih(i)} className="rounded-lg py-3"><span className="flex-1 text-[15px]">{x}</span></Opsi>)}
      </div><p className="mt-2 text-[13px] text-mute">Jam ini belum dipesankan. Buat janjinya setelah pasien setuju.</p></fieldset>
    </Modal>
  )
}

function Ubah({ data: { d, now, today }, a, open, onClose }: P) {
  const { busy, jalankan } = useAksi()
  const lebar = useLayarLebar()
  const opsi = { minHours: 0, ignore: a.code }
  const asal = dokter(d, a.doctorId)
  const calon = [asal, ...d.doctors.filter(x => x.id !== a.doctorId && x.services.includes(a.serviceId))]
  const semua = calon.map(x => tanggalDokter(d, x, today, now, opsi))
  const tanggal = semua[0].map((t, i) => ({ date: t.date, off: semua.every(s => s[i].off) }))
  const [date, setDate] = useState(() => (tanggal.find(t => t.date === a.date && !t.off) ?? tanggal.find(t => !t.off))?.date ?? '')
  const [ke, setKe] = useState<{ doctorId: string; time: string } | null>(null)
  const hadir = calon.filter(x => date && praktik(d, x, date))
  const simpan = () => ke && jalankan(async () => {
    await rescheduleAppointment(a.code, { ...ke, date }, 'staf')
    onClose()
    toast({ kind: 'ok', title: 'Jadwal diubah', body: `${a.patientName}, ${tglPendek(date)}, ${ke.time}` })
  }, e => { if (e instanceof BookingError && e.code === 'SLOT_TERISI') setKe(null); kabarGalat(e) })
  return (
    <Modal
      open={open} onClose={onClose} width="sm:max-w-[620px]" title={`Ubah jadwal ${a.patientName}`} desc={`Sekarang: ${tglSedang(a.date)}, ${a.time} dengan ${asal.short}.`}
      footer={<><Button look="garis" onClick={onClose}>Batal</Button><Button disabled={!ke} busy={busy && 'Memeriksa slot…'} onClick={simpan}>{ke ? `Simpan ${tglPendek(date)}, ${ke.time}` : 'Pilih jam dulu'}</Button></>}
    >
      <PilihTanggal name="tanggal-ubah" dates={tanggal} value={date} onChange={x => { setDate(x); setKe(null) }} {...(!lebar && { per: 4, cols: 'grid-cols-4' })} />
      <div className="mt-4 space-y-4">
        {hadir.map(x => {
          const slots = getSlots(d, x, date, now, opsi).map(s => (x.id === a.doctorId && date === a.date && s.time === a.time ? { ...s, status: 'terisi' as const } : s))
          return (
            <div key={x.id}><p className="mb-2 text-[14.5px] font-medium">{x.short} <span className="font-normal text-mute">{x.id === a.doctorId ? `(${kosong(slots).length} kosong)` : `(juga melayani ${layanan(d, a.serviceId).short}, ${kosong(slots).length} kosong)`}</span></p>
              <PilihJam key={date} name="jam-ubah" label={`Jam ${x.short}`} slots={slots} value={ke?.doctorId === x.id ? ke.time : ''} onChange={time => setKe({ doctorId: x.id, time })} /></div>
          )
        })}
      </div>
    </Modal>
  )
}

/** Satu baris janji pada ponsel. */
export function BarisPonsel({ data, a, tanggal }: { data: Data; a: Appointment; tanggal?: boolean }) {
  const { buka } = useJanji()
  return (
    <button type="button" onClick={() => buka('cepat', a)} className="flex min-h-16 w-full items-center gap-3 border-t border-line px-3.5 py-2.5 text-left first:border-0 hover:bg-mist">
      <b className="w-12 shrink-0 text-base font-bold leading-tight text-pinus">{a.time}{tanggal && <span className="block text-xs font-medium text-mute">{tglPendek(a.date).slice(5)}</span>}</b>
      <span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-semibold">{a.patientName}</b><span className="block truncate text-[13px] text-mute">{layanan(data.d, a.serviceId).short}, {dokter(data.d, a.doctorId).short.split(' ')[1]}</span></span>
      <StatusChip status={a.status} />
    </button>
  )
}

/** Janji dari luar yang baru masuk, disorot sebentar di daftar. */
export const baruMasuk = (a: Appointment, now: number) => a.source === 'situs' && now - a.createdAt < 60_000
export const urutWaktu = (a: Appointment, b: Appointment) => keMs(a.date, a.time) - keMs(b.date, b.time)
export const Nama = ({ a }: { a: Appointment }) => <Berbagi nama={`pasien-${a.code}`} teks><Link href={`/admin/janji/${a.code}`} className="inline-block whitespace-nowrap font-semibold hover:text-teal hover:underline">{a.patientName}</Link></Berbagi>
