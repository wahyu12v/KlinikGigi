'use client'

import { CalendarX, ClipboardList } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { getNextSlot, getSlots, kosong, praktik } from '@/lib/booking/slots'
import { hariKe, tambahHari, tglPanjang, tglSedang } from '@/lib/waktu'
import { useData, useLayarLebar, type Data } from '../data'
import { Gulir } from '../efek'
import { Avatar } from '../gambar'
import { PilihJam, PilihTanggal, tanggalDokter } from '../pilih'
import { ButtonLink, Card, Kosong, Select, SisaChip, SkeletonList } from '../ui'

function Isi({ data: { d, now, today } }: { data: Data }) {
  const router = useRouter()
  const lebar = useLayarLebar()
  const [srv, setSrv] = useState('')
  const cocok = d.doctors.filter(x => !srv || x.services.includes(srv))
  const semua = cocok.map(x => tanggalDokter(d, x, today, now))
  const tanggal = Array.from({ length: d.settings.maxDays + 1 }, (_, i) => ({ date: tambahHari(today, i), off: semua.every(t => t[i].off) }))
  const [pilih, setPilih] = useState(() => getNextSlot(d, d.doctors, now)?.date ?? today)
  const date = pilih
  const hadir = cocok.filter(x => praktik(d, x, date))
  const berikut = hadir.length ? null : getNextSlot(d, cocok, now, date) ?? getNextSlot(d, cocok, now)
  return (
    <>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[1fr_230px] lg:gap-6">
        <div className="rounded-2xl bg-white p-3 max-lg:order-2 sm:p-4">{lebar ? <PilihTanggal name="tanggal" dates={tanggal} value={date} onChange={setPilih} per={10} cols="grid-cols-10" /> : <PilihTanggal name="tanggal" dates={tanggal} value={date} onChange={setPilih} per={5} cols="grid-cols-5" />}</div>
        <Select label="Layanan" hideLabel value={srv} onChange={e => setSrv(e.target.value)}><option value="">Semua layanan</option>{d.services.filter(s => s.visible).map(s => <option key={s.id} value={s.id}>{s.short}</option>)}</Select>
      </div>
      <p aria-live="polite" className="mb-3 mt-7"><b className="text-lg font-bold text-pinus">{tglPanjang(date)}</b>, {hadir.length ? <><Gulir>{hadir.length}</Gulir> dokter praktik</> : 'tidak ada dokter praktik'}</p>
      <div key={date} className="urut space-y-3">
        {hadir.map(x => {
          const slots = getSlots(d, x, date, now), sisa = kosong(slots).length
          const n = sisa ? null : getNextSlot(d, [x], now, tambahHari(date, 1))
          return (
            <Card key={x.id} className="grid items-center gap-5 rounded-2xl p-4 sm:p-5 lg:grid-cols-[390px_1fr] lg:gap-6">
              <div className="flex items-center gap-4"><Avatar id={x.id} size={84} className="rounded-xl" /><div><b className="text-[17px] font-bold leading-tight tracking-tight text-pinus">{x.name}</b><p className="text-sm text-mute">{x.field}, {x.schedule[hariKe(date)]!.join(' - ')}</p><div className="mt-1"><SisaChip n={sisa} /></div></div></div>
              <div>
                {(sisa > 0 || lebar) && <PilihJam name={`jam-${x.id}`} label={`Jam ${x.short}`} slots={slots} value="" onChange={t => router.push(`/janji-temu?dokter=${x.id}&tanggal=${date}&jam=${t}${srv && `&layanan=${srv}`}`)} cols="grid-cols-3 sm:grid-cols-6" />}
                {n && <p className="text-[14.5px] text-mute lg:mt-2">Kosong lagi: <button type="button" onClick={() => setPilih(n.date)} className="min-h-9 font-semibold text-teal hover:underline">{tglSedang(n.date)}, {n.time}</button></p>}
              </div>
            </Card>
          )
        })}
      </div>
      {!hadir.length && <Card className=""><Kosong icon={CalendarX} title="Tidak ada praktik di tanggal ini" action={berikut && <button type="button" onClick={() => setPilih(berikut.date)} className="min-h-11 rounded-full bg-white px-5 text-[15px] font-semibold text-pinus ring-1 ring-inset ring-edge hover:bg-embun">Lihat {tglSedang(berikut.date)}</button>}>Klinik tutup setiap hari Minggu dan hari libur nasional.</Kosong></Card>}
    </>
  )
}

export function JadwalDokter() {
  const data = useData()
  return (
    <div className="mx-auto max-w-[1264px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="judul-halaman">Jadwal & Ketersediaan Dokter</h1><p className="text-[15px] text-mute">Klik jam yang kosong untuk langsung mengisi data.</p></div><ButtonLink href="/janji-saya" look="garis" icon={ClipboardList} className="max-sm:hidden">Cek Janji Saya</ButtonLink></div>
      {data ? <Isi data={data} /> : <div className="mt-6"><SkeletonList n={4} h="h-24" /></div>}
    </div>
  )
}
