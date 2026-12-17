'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { createAppointment, type NewAppointment } from '@/lib/api'
import { BookingError, cekPasien, maskPhone, showPhone, type PasienErrors } from '@/lib/booking/rules'
import { getSlots, kosong } from '@/lib/booking/slots'
import { daftarPasien } from '@/lib/pasien'
import { toast } from '@/lib/store'
import { tglPendek } from '@/lib/waktu'
import { Kembali } from '../booking/bagian'
import { dokter, kabarGalat, layanan, useAksi, useData, useLayarLebar, type Data } from '../data'
import { PilihJam, PilihTanggal, tanggalDokter } from '../pilih'
import { Alert, Button, Card, Input, KV, Segmen, Select, SisaChip, SkeletonList, Textarea } from '../ui'
import { Judul } from './bagian'

const OPSI = { minHours: 0 }

function Isi({ data: { d, now, today } }: { data: Data }) {
  const q = useSearchParams()
  const router = useRouter()
  const lebar = useLayarLebar()
  const { busy, jalankan } = useAksi()
  const [f, setF] = useState(() => {
    const dari = d.appointments.find(a => a.code === q.get('dari'))
    const doc = d.doctors.find(x => x.id === (q.get('dokter') ?? dari?.doctorId))
    const date = doc ? tanggalDokter(d, doc, today, now, OPSI).find(t => !t.off && t.date === q.get('tanggal'))?.date ?? '' : ''
    return { source: 'telepon' as NewAppointment['source'], patientName: dari?.patientName ?? q.get('nama') ?? '', phone: dari ? showPhone(dari.phone) : '', serviceId: dari?.serviceId ?? (doc?.services.length === 1 ? doc.services[0] : ''), doctorId: doc?.id ?? '', date, time: date ? q.get('jam') ?? '' : '', complaint: '', teeth: [] as number[] }
  })
  const [errors, setErrors] = useState<PasienErrors>({})
  const [saran, setSaran] = useState(false)
  const [gone, setGone] = useState('')
  const set = (u: Partial<typeof f>) => {
    const n = { ...f, ...u }
    if (u.serviceId && n.doctorId && !dokter(d, n.doctorId).services.includes(u.serviceId)) Object.assign(n, { doctorId: '', date: '', time: '' })
    if (u.doctorId !== undefined && u.doctorId !== f.doctorId) Object.assign(n, { date: '', time: '' })
    if (u.date && u.date !== f.date) n.time = ''
    if (u.time || u.date) setGone('')
    for (const k of ['patientName', 'phone'] as const) if (u[k] !== undefined) setErrors(e => ({ ...e, [k]: undefined }))
    setF(n)
  }
  const doc = f.doctorId ? dokter(d, f.doctorId) : null
  const slots = doc && f.date ? getSlots(d, doc, f.date, now, OPSI) : []
  const time = slots.find(s => s.time === f.time)?.status === 'kosong' ? f.time : ''
  const kenal = saran && f.patientName.trim().length >= 2 ? daftarPasien(d, now).filter(p => p.name.toLowerCase().includes(f.patientName.trim().toLowerCase())).slice(0, 4) : []

  const simpan = () => {
    const e = cekPasien(f)
    setErrors(e)
    if (Object.keys(e).length) { document.getElementById(Object.keys(e)[0])?.focus(); return }
    jalankan(async () => {
      const a = await createAppointment({ ...f, time })
      toast({ kind: 'ok', title: 'Janji disimpan', body: `${a.patientName}, ${tglPendek(a.date)}, ${a.time}` })
      router.push(`/admin/janji/${a.code}`)
    }, x => { if (x instanceof BookingError && x.code === 'SLOT_TERISI') { setGone(time); setF({ ...f, time: '' }) } else kabarGalat(x) })
  }
  const tanggal = doc ? tanggalDokter(d, doc, today, now, OPSI) : []
  return (
    <>
      <Kembali href="/admin/janji">Semua Janji</Kembali>
      <Judul sub="Dicatat atas nama staf: Rani Safitri">Buat janji</Judul>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_300px]">
        <Card className="space-y-5 p-5">
          <div><p className="mb-2 text-sm font-semibold">Asal pasien</p><Segmen label="Asal pasien" value={f.source} onChange={source => set({ source })} options={[['telepon', 'Telepon'], ['langsung', 'Datang langsung'], ['whatsapp', 'WhatsApp']]} /></div>
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <div className="relative" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setSaran(false) }} onKeyDown={e => { if (e.key === 'Escape') setSaran(false) }}>
              <Input id="patientName" label="Nama pasien" autoComplete="off" value={f.patientName} error={errors.patientName} onChange={e => { set({ patientName: e.target.value }); setSaran(true) }} placeholder="Nama lengkap" maxLength={60} />
              {!!kenal.length && <div aria-label="Pasien yang pernah datang" role="group" className="absolute inset-x-0 top-[72px] z-10 overflow-hidden rounded-lg border border-edge bg-white text-sm">{kenal.map(p => <button key={p.id} type="button" onClick={() => { set({ patientName: p.name, phone: showPhone(p.phone) }); setSaran(false) }} className="block min-h-11 w-full px-3 py-2 text-left hover:bg-mist focus:bg-mist"><b className="font-semibold">{p.name}</b>, {p.kunjungan} kunjungan <span className="text-mute">{maskPhone(p.phone)}</span></button>)}</div>}
            </div>
            <Input id="phone" label="Nomor WhatsApp" inputMode="tel" autoComplete="off" value={f.phone} error={errors.phone} onChange={e => set({ phone: e.target.value })} placeholder="0812 3456 7890" maxLength={20} />
            <Select label="Layanan" value={f.serviceId} onChange={e => set({ serviceId: e.target.value })}><option value="" disabled>Pilih layanan</option>{d.services.filter(s => !doc || f.serviceId || doc.services.includes(s.id)).map(s => <option key={s.id} value={s.id}>{s.short}</option>)}</Select>
            <Select label="Dokter" value={f.doctorId} onChange={e => set({ doctorId: e.target.value })}><option value="" disabled>Pilih dokter</option>{d.doctors.filter(x => !f.serviceId || x.services.includes(f.serviceId)).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
          </div>
          {doc && <fieldset className="animate-muncul"><legend className="mb-2 text-sm font-semibold">Tanggal</legend><PilihTanggal key={doc.id} name="tanggal" dates={lebar ? tanggal : tanggal.filter(t => !t.off)} value={f.date} onChange={date => set({ date })} {...(!lebar && { per: 8, cols: 'grid-cols-4' })} /></fieldset>}
          {doc && f.date && <fieldset className="animate-muncul"><legend className="mb-2 flex items-center gap-3 text-sm font-semibold">Waktu (WIB) <SisaChip n={kosong(slots).length} /></legend>{gone && <Alert live className="mb-3" title={`Jam ${gone} baru saja terisi`}>Pilih jam lain.</Alert>}<PilihJam name="jam" slots={slots} value={time} gone={gone} onChange={t => set({ time: t })} /></fieldset>}
          <Textarea id="complaint" label="Keluhan" optional value={f.complaint} error={errors.complaint} onChange={e => set({ complaint: e.target.value })} maxLength={300} />
        </Card>
        <Card className="p-5 xl:sticky xl:top-20"><h2 className="judul-kartu">Ringkasan</h2>
          <KV className="mt-2" rows={[['Pasien', f.patientName.trim() || '-'], ['Layanan', f.serviceId ? layanan(d, f.serviceId).short : '-'], ['Dokter', doc?.short ?? '-'], ['Waktu', time ? `${tglPendek(f.date)}, ${time}` : '-']]} />
          <Button className="mt-5 w-full" disabled={!time || !f.serviceId} busy={busy && 'Memeriksa slot…'} onClick={simpan}>Simpan Janji</Button>
          <p className="mt-3 text-[13.5px] text-mute">Pesan konfirmasi dibuat setelah disimpan (simulasi).</p>
        </Card>
      </div>
    </>
  )
}

export function BuatJanji() {
  const data = useData()
  return data ? <Isi data={data} /> : <SkeletonList n={3} h="h-40" />
}
