'use client'

import { Stethoscope } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { notFound, useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { DOCTORS } from '@/data/klinik'
import { getNextSlot, getSlots, jamSelesai, kosong } from '@/lib/booking/slots'
import { HARI_PANJANG, tglSedang } from '@/lib/waktu'
import { dokter, layanan, useData, useLayarLebar, type Data } from '../data'
import { Berbagi, Gulir, PEGAS_LEMBUT } from '../efek'
import { Avatar, warnaDokter } from '../gambar'
import { Kembali } from '../booking/bagian'
import { PilihJam, PilihTanggal, tanggalDokter } from '../pilih'
import { Button, Card, Chip, Kosong, KV, Select, SisaChip, Skeleton } from '../ui'
import { KartuDokter, Rating, useLayanan } from './bagian'

export function DaftarDokter() {
  const data = useData()
  const daftar = useLayanan()
  const q = useSearchParams().get('layanan') ?? ''
  const [srv, setSrv] = useState(q)
  const [hari, setHari] = useState('')
  const list = (data?.d.doctors ?? DOCTORS).filter(x => (!srv || x.services.includes(srv)) && (!hari || x.schedule[Number(hari)]))
  return (
    <div className="mx-auto max-w-[1264px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="judul-halaman">Dokter Gigi</h1><p aria-live="polite" className="text-[15px] text-mute"><Gulir>{list.length}</Gulir> dokter{srv || hari ? ' sesuai saringan' : ''}</p></div>
        <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
          <Select label="Layanan" hideLabel wrap="sm:w-[220px]" value={srv} onChange={e => setSrv(e.target.value)}><option value="">Semua layanan</option>{daftar.map(s => <option key={s.id} value={s.id}>{s.short}</option>)}</Select>
          <Select label="Hari praktik" hideLabel wrap="sm:w-[180px]" value={hari} onChange={e => setHari(e.target.value)}><option value="">Semua hari</option>{HARI_PANJANG.slice(1).map((h, i) => <option key={h} value={i + 1}>{h}</option>)}</Select>
        </div>
      </div>
      {list.length
        ? <div className="urut relative mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3"><AnimatePresence mode="popLayout" initial={false}>{list.map(x => <m.div key={x.id} layout="position" transition={PEGAS_LEMBUT} exit={{ opacity: 0, scale: .9, transition: { duration: .18 } }} className="grid"><KartuDokter doc={x} data={data} /></m.div>)}</AnimatePresence></div>
        : <Card className="mt-6"><Kosong icon={Stethoscope} title="Tidak ada dokter yang cocok" action={<Button look="garis" onClick={() => { setSrv(''); setHari('') }}>Hapus Saringan</Button>}>Coba hari lain untuk layanan ini.</Kosong></Card>}
    </div>
  )
}

function Jadwal({ data: { d, now, today }, id }: { data: Data; id: string }) {
  const router = useRouter()
  const lebar = useLayarLebar()
  const doc = dokter(d, id)
  const [date, setDate] = useState(() => getNextSlot(d, [doc], now)?.date ?? '')
  const [time, setTime] = useState('')
  const slots = date ? getSlots(d, doc, date, now) : []
  const jam = slots.find(s => s.time === time)?.status === 'kosong' ? time : ''
  const tgl = tanggalDokter(d, doc, today, now)
  const pilih = (x: string) => { setDate(x); setTime('') }
  return (
    <Card className="rounded-2xl p-5 sm:p-7 lg:sticky lg:top-24">
      <h2 className="mb-4 judul-kartu">Pilih jadwal</h2>
      {lebar ? <PilihTanggal name="tanggal" dates={tgl} value={date} onChange={pilih} /> : <PilihTanggal name="tanggal" dates={tgl.filter(t => !t.off)} value={date} onChange={pilih} per={8} cols="grid-cols-4" />}
      {date ? <>
        <p className="mb-2 mt-4 flex items-center justify-between text-[15px] font-bold text-pinus">{tglSedang(date)} <SisaChip n={kosong(slots).length} /></p>
        <PilihJam key={date} name="jam" slots={slots} value={jam} onChange={setTime} cols="grid-cols-3" />
      </> : <p className="mt-4 text-[15px] text-mute">Belum ada jam kosong dalam 30 hari ke depan.</p>}
      <p className="mt-3 text-[13.5px] text-mute">Satu sesi {d.settings.sessionMinutes} menit. Semua jam dalam WIB.</p>
      <div aria-live="polite">{jam && <div className="mt-4 animate-muncul rounded-xl bg-mint p-4 text-[15px]"><b className="font-semibold">{tglSedang(date)}, {jam} - {jamSelesai(jam, d.settings)}</b><p>{d.settings.clinicName}, Cabang Utama</p></div>}</div>
      <Button size="besar" className="mt-4 w-full" disabled={!jam} onClick={() => router.push(`/janji-temu?dokter=${id}&tanggal=${date}&jam=${jam}`)}>{jam ? 'Lanjut Isi Data' : 'Pilih jam dulu'}</Button>
    </Card>
  )
}

export function ProfilDokter({ id }: { id: string }) {
  const data = useData()
  const doc = (data?.d.doctors ?? DOCTORS).find(x => x.id === id)
  const semua = useLayanan()
  if (!doc) notFound()
  return (
    <div className="mx-auto max-w-[1264px] px-4 py-5 sm:px-6 lg:py-8">
      <Kembali href="/dokter">Semua dokter</Kembali>
      <div className="mt-3 grid items-start gap-8 lg:grid-cols-[1fr_500px]">
        <div>
          <Berbagi nama={`dokter-${id}`}><div className="relative flex h-[210px] items-end overflow-hidden rounded-2xl sm:h-[300px]" style={{ backgroundColor: warnaDokter(id) }}>
            <Avatar id={id} size={310} polos className="mx-auto -mb-3 h-auto w-[215px] rounded-none sm:w-[310px]" />
            <span className="absolute left-5 top-5 rounded-full bg-white px-3.5 py-1 text-sm font-semibold text-pinus">{doc.field}</span>
          </div></Berbagi>
          <h1 className="judul-halaman mt-6">{doc.name}</h1><div className="mt-2"><Rating doc={doc} /></div>
          <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed">{doc.bio}</p>
          <h2 className="mb-2 mt-6 judul-kartu">Layanan</h2>
          <div className="flex flex-wrap gap-2">{semua.filter(s => doc.services.includes(s.id)).map(s => <Chip key={s.id} tone="tenang">{data ? layanan(data.d, s.id).short : s.short}</Chip>)}</div>
          <h2 className="mb-1 mt-6 judul-kartu">Jadwal praktik</h2>
          <KV rows={doc.schedule.flatMap((r, i) => (r ? [[HARI_PANJANG[i], r.join(' - ')] as [string, string]] : []))} />
        </div>
        {data ? <Jadwal data={data} id={id} /> : <Skeleton className="h-[440px] rounded-2xl" />}
      </div>
    </div>
  )
}
