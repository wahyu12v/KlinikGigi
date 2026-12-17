'use client'

import { ChevronRight, Download, Plus, Search } from 'lucide-react'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { showPhone } from '@/lib/booking/rules'
import { cocok } from '@/lib/pasien'
import { unduhCsv } from '@/lib/unduh'
import type { Appointment, Clinic, Status } from '@/lib/types'
import { senin, tambahHari, tglAngka, tglPendek } from '@/lib/waktu'
import { dokter, layanan, useData, type Data } from '../data'
import { Gulir } from '../efek'
import { Button, ButtonLink, Card, cx, Input, Kosong, labelStatus, Segmen, Select, SkeletonList, StatusChip } from '../ui'
import { AksiJanji, Baris, BarisPonsel, baruMasuk, Dok, Judul, Nama, Tabel, urutWaktu } from './bagian'

const PER = 10
const STATUS: Status[] = ['terkonfirmasi', 'selesai', 'tidak_hadir', 'dibatalkan']

export const barisCsv = (d: Clinic, list: Appointment[]) => [
  ['Kode', 'Tanggal', 'Jam', 'Pasien', 'WhatsApp', 'Dokter', 'Layanan', 'Status', 'Keluhan'],
  ...list.map(a => [a.code, a.date, a.time, a.patientName, showPhone(a.phone), dokter(d, a.doctorId).name, layanan(d, a.serviceId).name, labelStatus(a.status), a.complaint ?? '']),
]

function Isi({ data }: { data: Data }) {
  const { d, now, today } = data
  const [masa, setMasa] = useState('minggu')
  const [status, setStatus] = useState<Status | 'semua'>('semua')
  const [dok, setDok] = useState('')
  const [q, setQ] = useState('')
  const [hal, setHal] = useState(1)
  const w = senin(today)
  const batas: Record<string, [string, string]> = { hari: [today, today], minggu: [w, tambahHari(w, 6)], depan: [today, '9999'], semua: ['', '9999'] }
  const [dari, sampai] = batas[masa]
  // Mencari nama atau kode berlaku untuk semua tanggal supaya janji lama juga ketemu.
  const dasar = d.appointments.filter(a => (q.trim() ? cocok(a, q) : a.date >= dari && a.date <= sampai) && (!dok || a.doctorId === dok))
  const hitung = (s: Status) => dasar.filter(a => a.status === s).length
  const list = dasar.filter(a => status === 'semua' || a.status === status).sort(masa === 'semua' || q.trim() ? (a, b) => urutWaktu(b, a) : urutWaktu)
  const akhir = Math.max(1, Math.ceil(list.length / PER))
  const h = Math.min(hal, akhir)
  const tampil = list.slice((h - 1) * PER, h * PER)
  const nomor = [...new Set([1, h - 1, h, h + 1, akhir])].filter(n => n >= 1 && n <= akhir)
  const saring = <T,>(f: (v: T) => void) => (v: T) => { f(v); setHal(1) }
  return (
    <>
      <Judul sub={q.trim() ? 'Hasil pencarian di semua tanggal' : masa === 'minggu' ? `${tglPendek(w)} sampai ${tglPendek(tambahHari(w, 5))}` : masa === 'hari' ? tglPendek(today) : masa === 'depan' ? 'Mulai hari ini' : 'Semua tanggal'} aksi={<><Button size="kecil" look="garis" icon={Download} disabled={!list.length} onClick={() => unduhCsv(`janji-dentacare-${today}.csv`, barisCsv(d, list))}>Unduh CSV</Button><ButtonLink href="/admin/janji/baru" size="kecil" icon={Plus}>Buat Janji</ButtonLink></>}>Semua Janji</Judul>
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-[1fr_180px_200px]">
        <Input label="Cari" hideLabel wrap="max-sm:col-span-2" type="search" placeholder="Nama, kode, atau nomor…" value={q} onChange={e => saring(setQ)(e.target.value)} />
        <Select label="Rentang waktu" hideLabel value={masa} disabled={!!q.trim()} onChange={e => saring(setMasa)(e.target.value)}><option value="hari">Hari ini</option><option value="minggu">Minggu ini</option><option value="depan">Mendatang</option><option value="semua">Semua tanggal</option></Select>
        <Select label="Dokter" hideLabel value={dok} onChange={e => saring(setDok)(e.target.value)}><option value="">Semua dokter</option>{d.doctors.map(x => <option key={x.id} value={x.id}>{x.short}</option>)}</Select>
      </div>
      <div className="mb-4"><Segmen label="Status" value={status} onChange={saring(setStatus)} options={[['semua', <>Semua <Gulir>{dasar.length}</Gulir></>], ...STATUS.map(s => [s, <>{labelStatus(s)} <Gulir>{hitung(s)}</Gulir></>] as [Status, ReactNode])]} /></div>
      {list.length ? <>
        <div className="max-lg:hidden"><Tabel head={['Kode', 'Pasien', 'Waktu', 'Dokter', 'Layanan', 'Status', '']}>
          {tampil.map(a => <Baris key={a.code} className={cx('hover:bg-mist', baruMasuk(a, now) && 'animate-baru')}><td translate="no" className="whitespace-nowrap text-mute">{a.code}</td><td><Nama a={a} /></td><td className="whitespace-nowrap">{a.date.slice(0, 4) === today.slice(0, 4) ? tglPendek(a.date) : tglAngka(a.date)}, {a.time}</td><td><Dok data={data} id={a.doctorId} /></td><td>{layanan(d, a.serviceId).short}</td><td><StatusChip status={a.status} /></td><td><Link href={`/admin/janji/${a.code}`} aria-label={`Buka ${a.code}`} className="flex size-9 items-center justify-center text-mute"><ChevronRight size={17} /></Link></td></Baris>)}
        </Tabel></div>
        <Card className="overflow-hidden lg:hidden">{tampil.map(a => <BarisPonsel key={a.code} data={data} a={a} tanggal />)}</Card>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-mute">
          <span aria-live="polite">{(h - 1) * PER + 1} sampai {Math.min(h * PER, list.length)} dari {list.length} janji</span>
          {akhir > 1 && <nav aria-label="Halaman" className="flex items-center gap-1.5">{nomor.map((n, i) => <span key={n} className="flex items-center gap-1.5">{i > 0 && n - nomor[i - 1] > 1 && <span aria-hidden>...</span>}<button type="button" aria-label={`Halaman ${n}`} aria-current={n === h ? 'page' : undefined} onClick={() => setHal(n)} className={cx('flex size-10 items-center justify-center rounded-full', n === h ? 'bg-pinus font-semibold text-white' : 'bg-white ring-1 ring-inset ring-line hover:ring-pinus')}>{n}</button></span>)}</nav>}
        </div>
      </> : <Card className=""><Kosong icon={Search} title="Tidak ada janji yang cocok" action={<Button look="garis" onClick={() => { setQ(''); setStatus('semua'); setDok(''); setMasa('minggu') }}>Hapus Saringan</Button>}>Ubah kata kunci, status, atau rentang waktunya.</Kosong></Card>}
    </>
  )
}

export function SemuaJanji() {
  const data = useData()
  return data ? <AksiJanji><Isi data={data} /></AksiJanji> : <SkeletonList n={8} h="h-12" />
}
