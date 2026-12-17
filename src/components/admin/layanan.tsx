'use client'

import { Eye, EyeOff, Pencil } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { updateService } from '@/lib/api'
import { toast } from '@/lib/store'
import type { Service } from '@/lib/types'
import { senin, tambahHari } from '@/lib/waktu'
import { rupiah, useAksi, useData, type Data } from '../data'
import { Gulir } from '../efek'
import { Avatar, IkonLayanan } from '../gambar'
import { Button, Card, Chip, Input, SkeletonList } from '../ui'
import { Judul } from './bagian'

function Baris({ data: { d, today }, s }: { data: Data; s: Service }) {
  const [edit, setEdit] = useState(false)
  const [harga, setHarga] = useState('')
  const [galat, setGalat] = useState('')
  const { busy, jalankan } = useAksi()
  const w = senin(today)
  const n = d.appointments.filter(a => a.serviceId === s.id && a.status !== 'dibatalkan' && a.date >= w && a.date <= tambahHari(w, 6)).length
  const simpan = (e: FormEvent) => {
    e.preventDefault()
    const price = Number(harga.replace(/\D/g, ''))
    if (price < 10_000 || price > 100_000_000) { setGalat('Isi antara Rp10.000 dan Rp100.000.000'); return }
    jalankan(async () => { await updateService(s.id, { price }); setEdit(false); toast({ kind: 'ok', title: 'Harga disimpan', body: `${s.short}, mulai ${rupiah(price)}` }) })
  }
  const tampil = () => jalankan(async () => {
    await updateService(s.id, { visible: !s.visible })
    toast({ kind: 'ok', title: s.visible ? 'Disembunyikan dari situs' : 'Tampil lagi di situs', body: s.short, action: { label: 'Urungkan', run: () => { updateService(s.id, { visible: s.visible }) } } })
  })
  return (
    <div className="grid items-center gap-x-5 gap-y-3 p-4 lg:grid-cols-[1fr_235px_80px_auto_auto] min-[1360px]:grid-cols-[1fr_250px_90px_150px_250px] lg:px-5">
      <span className="flex items-center gap-3"><IkonLayanan id={s.id} size={22} className="shrink-0 text-teal" /><b className="font-semibold">{s.short}</b></span>
      {edit ? <form onSubmit={simpan} className="flex items-start gap-2"><Input label={`Harga mulai ${s.short}`} hideLabel autoFocus inputMode="numeric" value={harga} error={galat} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 9); setHarga(v ? Number(v).toLocaleString('id-ID') : ''); setGalat('') }} wrap="w-[140px]" onKeyDown={e => e.key === 'Escape' && setEdit(false)} /><Button type="submit" className="px-3" busy={busy && 'Simpan…'}>Simpan</Button></form>
        : <span className="text-[15px]"><span className="text-mute">Mulai </span><Gulir>{rupiah(s.price)}</Gulir></span>}
      <span className="flex -space-x-2">{d.doctors.filter(x => x.services.includes(s.id)).map(x => <span key={x.id} title={x.name} className="rounded-full border-2 border-white"><Avatar id={x.id} size={30} className="rounded-full" /></span>)}</span>
      <span className="text-sm text-mute">{n} janji minggu ini</span>
      <span className="flex flex-wrap items-center gap-2 lg:justify-end"><Chip tone={s.visible ? 'ok' : 'netral'}>{s.visible ? 'Tampil' : 'Tersembunyi'}</Chip>
        <Button size="kecil" look="garis" aria-label={`${s.visible ? 'Sembunyikan' : 'Tampilkan'} ${s.short} di situs`} icon={s.visible ? EyeOff : Eye} disabled={busy} onClick={tampil} />
        {!edit && <Button size="kecil" look="garis" icon={Pencil} aria-label={`Ubah harga ${s.short}`} onClick={() => { setHarga(s.price.toLocaleString('id-ID')); setEdit(true) }}>Ubah</Button>}</span>
    </div>
  )
}

export function LayananHarga() {
  const data = useData()
  if (!data) return <SkeletonList n={6} h="h-16" />
  return (
    <>
      <Judul sub="Perubahan langsung tampil di situs">Layanan & Harga</Judul>
      <Card className="divide-y divide-line">{data.d.services.map(s => <Baris key={s.id} data={data} s={s} />)}</Card>
      <p className="mt-4 text-[14.5px] text-mute">Harga masih data contoh. Ganti dengan harga klinik sebelum demo ditunjukkan ke pengguna sebenarnya.</p>
    </>
  )
}
