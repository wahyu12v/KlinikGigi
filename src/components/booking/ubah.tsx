'use client'

import { ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { rescheduleAppointment } from '@/lib/api'
import { BookingError } from '@/lib/booking/rules'
import { bisaDiubah, getSlots, kosong } from '@/lib/booking/slots'
import { toast } from '@/lib/store'
import type { Appointment } from '@/lib/types'
import { tglPanjang, tglPendek, tglSedang } from '@/lib/waktu'
import { dokter, kabarGalat, layanan, useAksi, useData, useLayarLebar, type Data } from '../data'
import { Avatar } from '../gambar'
import { PilihJam, PilihTanggal, tanggalDokter } from '../pilih'
import { Alert, Button, Card, Input, Select, SisaChip } from '../ui'
import { Kembali, Muat, PerluCocok } from './bagian'

function Form({ data: { d, now, today }, a }: { data: Data; a: Appointment }) {
  const router = useRouter()
  const { busy, jalankan } = useAksi()
  const lebar = useLayarLebar()
  const [doctorId, setDoctorId] = useState(a.doctorId)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [reason, setReason] = useState('')
  const [gone, setGone] = useState('')
  const doc = dokter(d, doctorId)
  const slots = date ? getSlots(d, doc, date, now, { ignore: a.code }).map(s => (date === a.date && doctorId === a.doctorId && s.time === a.time ? { ...s, status: 'terisi' as const } : s)) : []
  const tanggal = tanggalDokter(d, doc, today, now)
  const pilihTanggal = (x: string) => { setDate(x); setTime(''); setGone('') }

  const simpan = () => jalankan(async () => {
    await rescheduleAppointment(a.code, { doctorId, date, time, reason: reason.trim() }, 'pasien')
    toast({ kind: 'ok', title: 'Jadwal diubah', body: `${tglSedang(date)}, ${time} WIB` })
    router.push(`/janji-saya/${a.code}`)
  }, e => {
    if (e instanceof BookingError && e.code === 'SLOT_TERISI') { setGone(time); setTime('') } else kabarGalat(e)
  })

  return (
    <div className="mt-5 grid items-start gap-7 lg:grid-cols-[1fr_360px]">
      <Card className="space-y-7 rounded-2xl p-5 sm:p-8">
        <div className="flex items-center gap-4"><Avatar id={doctorId} size={56} /><div className="min-w-0 flex-1">
          <Select label="Dokter" value={doctorId} onChange={e => { setDoctorId(e.target.value); pilihTanggal('') }}>{d.doctors.filter(x => x.services.includes(a.serviceId)).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
        </div></div>
        <fieldset><legend className="judul-kartu mb-3">Tanggal baru</legend>
          {lebar ? <PilihTanggal key={doctorId} name="tanggal" dates={tanggal} value={date} onChange={pilihTanggal} /> : <PilihTanggal key={doctorId} name="tanggal" dates={tanggal.filter(t => !t.off)} value={date} onChange={pilihTanggal} per={8} cols="grid-cols-4" />}
        </fieldset>
        {date && <fieldset className="animate-muncul"><legend className="judul-kartu mb-3 flex items-center gap-3">Waktu sesi (WIB) <SisaChip n={kosong(slots).length} /></legend>
          {gone && <Alert live title={`Jam ${gone} baru saja terisi`} className="mb-3">Pilih jam lain. Jadwal lama Anda masih aman.</Alert>}
          <PilihJam key={date} name="jam" slots={slots} value={time} gone={gone} onChange={t => { setTime(t); setGone('') }} />
        </fieldset>}
        <Input label="Alasan perubahan" optional value={reason} onChange={e => setReason(e.target.value)} maxLength={120} />
      </Card>
      <div className="rounded-2xl bg-mint p-6 lg:sticky lg:top-24 lg:p-7">
        <h2 className="judul-kartu">Perubahan</h2>
        <div className="mt-4 rounded-xl bg-white/60 p-4 text-[15px] text-mute"><p>Jadwal lama</p><b className="font-semibold line-through">{tglSedang(a.date)}, {a.time}</b></div>
        <ChevronDown size={22} className="mx-auto my-2 text-mute" aria-hidden />
        <div aria-live="polite" className={time ? 'rounded-xl bg-white p-4 text-[15px]' : 'rounded-xl border-2 border-dashed border-teal/50 p-4 text-[15px] text-pinus'}>
          <p className={time ? 'text-ok' : ''}>Jadwal baru</p>{time ? <b key={date + time} className="block animate-muncul text-[17px] font-semibold">{tglSedang(date)}, {time}</b> : date ? `${tglSedang(date)}, pilih jam` : 'Pilih tanggal dan jam'}
        </div>
        <p className="mt-4 text-[14.5px] text-ink">Kode janji tidak berubah.</p>
        <Button size="besar" className="mt-5 w-full" disabled={!time} busy={busy && 'Memeriksa slot…'} onClick={simpan}>{time ? `Simpan ${tglPendek(date)}, ${time}` : 'Simpan Jadwal Baru'}</Button>
      </div>
    </div>
  )
}

export function UbahJadwal({ kode }: { kode: string }) {
  const data = useData()
  if (!data) return <Muat />
  const a = data.d.mine.includes(kode) ? data.d.appointments.find(x => x.code === kode) : undefined
  if (!a) return <PerluCocok kode={kode} />
  return (
    <div className="mx-auto max-w-[1264px] px-4 py-5 sm:px-6 lg:py-8">
      <Kembali href={`/janji-saya/${a.code}`}>{a.code}</Kembali>
      <h1 className="mt-1 judul-halaman">Ubah jadwal</h1>
      <p className="text-[15px] text-mute">{layanan(data.d, a.serviceId).name}, sekarang {tglPanjang(a.date)} pukul {a.time} WIB.</p>
      {bisaDiubah(a, data.d.settings, data.now) ? <Form data={data} a={a} /> : <Alert className="mt-5 max-w-xl" title="Janji ini tidak bisa diubah lagi">Hubungi pendaftaran di {data.d.settings.phone} bila perlu bantuan.</Alert>}
    </div>
  )
}
