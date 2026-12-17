'use client'

import { CalendarX, Pencil, Stethoscope } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { closeDate, janjiPada, openDate, updateSchedule } from '@/lib/api'
import { isLibur, slotTimes, terdampak } from '@/lib/booking/slots'
import { toast } from '@/lib/store'
import type { Schedule } from '@/lib/types'
import { dariMenit, HARI_PANJANG, hariKe, tambahHari, tglAngka, tglPanjang, tglPendek, tglSedang } from '@/lib/waktu'
import { Kembali } from '../booking/bagian'
import { dokter, layanan, useAksi, useData, type Data } from '../data'
import { Avatar } from '../gambar'
import { Alert, Button, ButtonLink, Card, cx, Input, Kosong, Modal, Select, SkeletonList } from '../ui'
import { AksiJanji, Judul, Tabel, useJanji } from './bagian'

const HARI_KERJA = [1, 2, 3, 4, 5, 6]

function TutupTanggal({ data: { d, now, today }, open, onClose }: { data: Data; open: boolean; onClose: () => void }) {
  const { buka } = useJanji()
  const { busy, jalankan } = useAksi()
  const [dok, setDok] = useState(d.doctors[0].id)
  const [date, setDate] = useState('')
  const [alasan, setAlasan] = useState('')
  const doc = dokter(d, dok)
  const pilihan = Array.from({ length: 91 }, (_, i) => tambahHari(today, i)).filter(t => doc.schedule[hariKe(t)] && !isLibur(t) && !d.closures.some(c => c.doctorId === dok && c.date === t))
  const ada = date ? janjiPada(d, dok, date, now).sort((a, b) => a.time.localeCompare(b.time)) : []
  const simpan = () => jalankan(async () => {
    await closeDate(dok, date, alasan.trim() || 'Tidak praktik')
    onClose()
    setDate('')
    setAlasan('')
    toast({ kind: 'ok', title: 'Tanggal ditutup', body: `${doc.short}, ${tglSedang(date)}` })
  })
  return (
    <Modal open={open} onClose={onClose} width="sm:max-w-[580px]" title="Tutup tanggal praktik" footer={<><Button look="garis" onClick={onClose}>Batal</Button><Button disabled={!date || !!ada.length} busy={busy && 'Menutup…'} onClick={simpan}>Tutup Tanggal</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Dokter" value={dok} onChange={e => { setDok(e.target.value); setDate('') }}>{d.doctors.map(x => <option key={x.id} value={x.id}>{x.short}</option>)}</Select>
        <Select label="Tanggal" value={date} onChange={e => setDate(e.target.value)}><option value="" disabled>Pilih tanggal</option>{pilihan.map(t => <option key={t} value={t}>{tglPendek(t)} {t.slice(0, 4)}</option>)}</Select>
      </div>
      <Input wrap="mt-4" label="Alasan" optional value={alasan} onChange={e => setAlasan(e.target.value)} placeholder="Contoh: seminar" maxLength={60} />
      {!!ada.length && <>
        <Alert live className="mt-5" title={`${ada.length} pasien sudah punya janji hari itu`}>Pindahkan atau batalkan dulu sebelum tanggal bisa ditutup.</Alert>
        <div className="mt-3 divide-y divide-line rounded-lg border border-line text-[15px]">{ada.map(a => <div key={a.code} className="flex items-center gap-3 px-4 py-2"><b className="font-semibold">{a.time}</b><span className="min-w-0 flex-1">{a.patientName}, <span className="text-mute">{layanan(d, a.serviceId).short}</span></span><Button size="kecil" look="garis" aria-label={`Pindahkan ${a.patientName}`} onClick={() => buka('ubah', a)}>Pindahkan</Button></div>)}</div>
      </>}
      {date && !ada.length && <p className="mt-4 text-[15px] text-mute">Tidak ada janji pada {tglPanjang(date)}. Aman untuk ditutup.</p>}
    </Modal>
  )
}

function Daftar({ data }: { data: Data }) {
  const { d, today } = data
  const { jalankan } = useAksi()
  const [tutup, setTutup] = useState(false)
  const total = d.doctors.reduce((n, x) => n + x.schedule.reduce((m, r) => m + slotTimes(r, d.settings).length, 0), 0)
  const daftar = d.closures.filter(c => c.date >= today)
  return (
    <>
      <Judul sub={`${d.doctors.length} dokter, ${total} slot per minggu`} aksi={<Button size="kecil" look="garis" icon={CalendarX} onClick={() => setTutup(true)}>Tutup Tanggal</Button>}>Dokter & Jadwal</Judul>
      <Tabel head={['Dokter', ...HARI_KERJA.map(h => HARI_PANJANG[h]), '']}>
        {d.doctors.map(x => <tr key={x.id}><td><span className="flex min-w-[190px] items-center gap-3"><Avatar id={x.id} size={42} /><span><b className="font-semibold">{x.short}</b><br /><span className="text-[13px] text-mute">{x.field}</span></span></span></td>{HARI_KERJA.map(h => { const r = x.schedule[h]; return <td key={h}>{r ? <span className="whitespace-nowrap rounded-md bg-okb px-2 py-1 text-[13px] font-medium text-ok">{r.map(t => (t.endsWith(':00') ? t.slice(0, 2) : t)).join(' - ')}</span> : <span className="text-[13px] text-offtext">Libur</span>}</td> })}<td className="text-right"><ButtonLink size="kecil" look="garis" icon={Pencil} href={`/admin/dokter/${x.id}`} aria-label={`Ubah jadwal ${x.short}`}>Ubah</ButtonLink></td></tr>)}
      </Tabel>
      <h2 className="mb-3 mt-6 judul-kartu">Tanggal yang ditutup</h2>
      {daftar.length ? <div className="grid gap-4 md:grid-cols-2">{daftar.map(c => <Card key={c.doctorId + c.date} className="flex items-center gap-3 p-3.5 text-[14.5px]"><Avatar id={c.doctorId} size={38} /><div className="flex-1"><b className="font-semibold">{tglSedang(c.date)}</b><p className="text-mute">{dokter(d, c.doctorId).short}, {c.reason.toLowerCase()}</p></div><Button size="kecil" look="garis" onClick={() => jalankan(async () => { await openDate(c.doctorId, c.date); toast({ kind: 'ok', title: 'Tanggal dibuka lagi', body: `${dokter(d, c.doctorId).short}, ${tglSedang(c.date)}`, action: { label: 'Urungkan', run: () => { closeDate(c.doctorId, c.date, c.reason).catch(() => toast({ kind: 'bad', title: 'Sudah ada janji di tanggal itu' })) } } }) })}>Buka Lagi</Button></Card>)}</div> : <p className="text-[15px] text-mute">Tidak ada. Hari Minggu dan libur nasional bertanggal tetap sudah tertutup otomatis.</p>}
      <TutupTanggal data={data} open={tutup} onClose={() => setTutup(false)} />
    </>
  )
}

export function DokterJadwal() {
  const data = useData()
  return data ? <AksiJanji><Daftar data={data} /></AksiJanji> : <SkeletonList n={6} />
}

const JAM_PILIH = Array.from({ length: 29 }, (_, i) => dariMenit(420 + i * 30))

function Ubah({ data: { d, now, today }, id }: { data: Data; id: string }) {
  const doc = dokter(d, id)
  const router = useRouter()
  const { buka } = useJanji()
  const { busy, jalankan } = useAksi()
  const [jadwal, setJadwal] = useState<Schedule>(doc.schedule)
  const [srv, setSrv] = useState(doc.services)
  const set = (h: number, r: Schedule[number]) => setJadwal(jadwal.with(h, r))
  const n = (r: Schedule[number]) => slotTimes(r, d.settings).length
  const salah = jadwal.some(r => r && !n(r))
  const kena = terdampak(d, id, jadwal, now)
  const beda = HARI_KERJA.filter(h => n(jadwal[h]) !== n(doc.schedule[h]) || slotTimes(jadwal[h], d.settings)[0] !== slotTimes(doc.schedule[h], d.settings)[0])
  const berubah = JSON.stringify([jadwal, [...srv].sort()]) !== JSON.stringify([doc.schedule, [...doc.services].sort()])
  const mulai = (h: number) => { let t = today; while (hariKe(t) !== h) t = tambahHari(t, 1); return t }
  return (
    <>
      <Kembali href="/admin/dokter">Dokter & Jadwal</Kembali>
      <Judul sub={doc.field} aksi={<><ButtonLink size="kecil" look="garis" href="/admin/dokter">Batal</ButtonLink><Button size="kecil" disabled={!berubah || salah || !srv.length} busy={busy && 'Menyimpan…'} onClick={() => jalankan(async () => { await updateSchedule(id, jadwal, srv); toast({ kind: 'ok', title: 'Jadwal disimpan', body: `Slot ${doc.short} di situs sudah mengikuti` }); router.push('/admin/dokter') })}>Simpan Jadwal</Button></>}>{doc.name}</Judul>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_340px]">
        <Card className="p-5"><h2 className="judul-kartu">Jam praktik mingguan</h2>
          <div className="mt-2 divide-y divide-line">{HARI_KERJA.map(h => { const r = jadwal[h]; return (
            <div key={h} className="flex min-h-[64px] flex-wrap items-center gap-x-4 gap-y-2 py-2.5 text-[15px]">
              <button type="button" role="switch" aria-checked={!!r} aria-label={`Praktik hari ${HARI_PANJANG[h]}`} onClick={() => set(h, r ? null : doc.schedule[h] ?? ['09:00', '13:00'])} className={cx('flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors', r ? 'bg-teal' : 'bg-edge')}><i className={cx('size-6 rounded-full bg-white transition-transform duration-200 ease-masuk', r && 'translate-x-5')} /></button>
              <b className="w-16 font-semibold">{HARI_PANJANG[h]}</b>
              {r ? <><span className="flex items-center gap-2">{([0, 1] as const).map(i => <span key={i} className="flex items-center gap-2">{i === 1 && 'sampai'}<Select label={`${HARI_PANJANG[h]} ${i ? 'selesai' : 'mulai'}`} hideLabel wrap="w-[104px]" value={r[i]} onChange={e => set(h, i ? [r[0], e.target.value] : [e.target.value, r[1]])}>{JAM_PILIH.map(t => <option key={t}>{t}</option>)}</Select></span>)}</span><span className={cx('ml-auto text-sm', n(r) ? 'text-mute' : 'font-medium text-bad')}>{n(r) ? `${n(r)} slot` : 'Jam belum cukup untuk satu sesi'}</span></> : <span className="text-mute">Tidak praktik</span>}
            </div>
          ) })}</div>
        </Card>
        <div className="space-y-4">
          {kena.length > 0 && <Alert live title={`${kena.length} janji tidak lagi cocok dengan jadwal ini`}>Janjinya tidak terhapus. Pindahkan supaya pasien tidak datang di luar jam praktik.<ul className="mt-2 space-y-1">{kena.slice(0, 6).map(a => <li key={a.code}><button type="button" onClick={() => buka('ubah', a)} className="min-h-8 text-left font-semibold underline">{tglPendek(a.date)}, {a.time}, {a.patientName}</button></li>)}{kena.length > 6 && <li>dan {kena.length - 6} lainnya</li>}</ul></Alert>}
          {!salah && beda.length > 0 && !kena.length && <Alert tone="info" title={beda.map(h => `${HARI_PANJANG[h]} menjadi ${n(jadwal[h])} slot`).join(', ')}>Berlaku di situs mulai {tglAngka(beda.map(mulai).sort()[0])}. Tidak ada janji yang terdampak.</Alert>}
          <Card className="p-5"><fieldset><legend className="judul-kartu">Layanan yang ditangani</legend><div className="mt-2">{d.services.map(s => <label key={s.id} className="flex min-h-10 items-center gap-2.5 text-[14.5px]"><input type="checkbox" checked={srv.includes(s.id)} onChange={e => setSrv(e.target.checked ? [...srv, s.id] : srv.filter(x => x !== s.id))} className="size-5 accent-pinus" />{s.short}</label>)}</div>{!srv.length && <p className="mt-1 text-[13px] text-bad">Pilih minimal satu layanan.</p>}</fieldset></Card>
        </div>
      </div>
    </>
  )
}

export function UbahPraktik({ id }: { id: string }) {
  const data = useData()
  if (!data) return <SkeletonList n={4} h="h-24" />
  if (!data.d.doctors.some(x => x.id === id)) return <Card className=""><Kosong icon={Stethoscope} title="Dokter tidak ditemukan" action={<ButtonLink href="/admin/dokter" look="garis">Buka Dokter & Jadwal</ButtonLink>} /></Card>
  return <AksiJanji><Ubah data={data} id={id} /></AksiJanji>
}
