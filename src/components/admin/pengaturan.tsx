'use client'

import { ChevronRight, Monitor, RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { updateSettings } from '@/lib/api'
import { toast } from '@/lib/store'
import type { Settings } from '@/lib/types'
import { useAksi, useData, type Data } from '../data'
import { Button, Card, Input, Select, SkeletonList } from '../ui'
import { Judul } from './bagian'
import { AturUlang, MENU } from './kerangka'

type Angka = { [K in keyof Settings]: Settings[K] extends number ? K : never }[keyof Settings]
const ATURAN: [Angka, string, number[], (n: number) => string][] = [
  ['sessionMinutes', 'Lama satu sesi', [30, 45, 60, 75, 90], n => `${n} menit`],
  ['gapMinutes', 'Jeda antar sesi', [0, 10, 15, 30], n => (n ? `${n} menit` : 'Tanpa jeda')],
  ['minHours', 'Paling cepat dipesan', [1, 2, 3, 6, 12, 24], n => `${n} jam sebelumnya`],
  ['maxDays', 'Paling jauh dipesan', [7, 14, 30, 60], n => `${n} hari ke depan`],
  ['changeHours', 'Batas ubah atau batal', [1, 3, 6, 12, 24], n => `${n} jam sebelumnya`],
  ['reminderDays', 'Pengingat dikirim', [1, 2, 3], n => `${n} hari sebelumnya`],
]

function Isi({ data: { d, today } }: { data: Data }) {
  const [f, setF] = useState(d.settings)
  const [ulang, setUlang] = useState(false)
  const { busy, jalankan } = useAksi()
  const set = (u: Partial<Settings>) => setF({ ...f, ...u })
  const galat = { clinicName: f.clinicName.trim() ? '' : 'Isi nama klinik', address: f.address.trim() ? '' : 'Isi alamat klinik', phone: f.phone.replace(/\D/g, '').length >= 8 ? '' : 'Nomor telepon kurang lengkap', codePrefix: /^[A-Z]{2,5}$/.test(f.codePrefix) ? '' : 'Pakai 2 sampai 5 huruf' }
  const berubah = JSON.stringify(f) !== JSON.stringify(d.settings)
  return (
    <>
      <Judul sub="Berlaku untuk situs dan panel" aksi={<Button size="kecil" disabled={!berubah || Object.values(galat).some(Boolean)} busy={busy && 'Menyimpan…'} onClick={() => jalankan(async () => { await updateSettings(f); toast({ kind: 'ok', title: 'Pengaturan disimpan', body: 'Slot di situs sudah mengikuti aturan baru' }) })}>Simpan Pengaturan</Button>}>Pengaturan</Judul>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card className="p-5"><h2 className="judul-kartu">Klinik</h2><div className="mt-4 space-y-4">
          <Input label="Nama klinik" value={f.clinicName} error={galat.clinicName} onChange={e => set({ clinicName: e.target.value })} maxLength={60} />
          <Input label="Alamat" value={f.address} error={galat.address} onChange={e => set({ address: e.target.value })} maxLength={120} />
          <Input label="Telepon" value={f.phone} error={galat.phone} onChange={e => set({ phone: e.target.value })} inputMode="tel" maxLength={24} />
          <Input label="Awalan kode janji" value={f.codePrefix} error={galat.codePrefix} onChange={e => set({ codePrefix: e.target.value.toUpperCase() })} maxLength={5} hint={`Contoh hasil: ${f.codePrefix}-${today.slice(0, 4)}-8812. Kode lama tidak berubah.`} />
        </div></Card>
        <Card className="p-5"><h2 className="judul-kartu">Aturan booking</h2><div className="mt-2 divide-y divide-line text-[15px]">
          {ATURAN.map(([k, l, opsi, t]) => <div key={k} className="flex items-center justify-between gap-3 py-2"><span>{l}</span><Select label={l} hideLabel wrap="w-[190px] shrink-0" value={f[k]} onChange={e => set({ [k]: Number(e.target.value) })}>{opsi.map(n => <option key={n} value={n}>{t(n)}</option>)}</Select></div>)}
        </div><p className="mt-2 text-[13.5px] text-mute">Janji yang sudah ada tetap di jamnya. Slot baru menyesuaikan supaya tidak bertabrakan.</p></Card>
      </div>
      <Card className="mt-5 flex flex-wrap items-center gap-4 p-5"><RotateCcw size={24} className="text-bad" aria-hidden /><div className="min-w-[220px] flex-1"><b className="font-semibold">Atur ulang demo</b><p className="text-[14.5px] text-mute">Menghapus semua janji buatan Anda dan mengisi ulang data contoh dari tanggal hari ini.</p></div><Button look="hapus" onClick={() => setUlang(true)}>Atur Ulang Demo</Button></Card>
      <AturUlang open={ulang} onClose={() => setUlang(false)} />
    </>
  )
}

export function Pengaturan() {
  const data = useData()
  // Form dibuat ulang bila pengaturan berubah dari tab lain atau setelah demo diatur ulang.
  return data ? <Isi key={JSON.stringify(data.d.settings)} data={data} /> : <SkeletonList n={3} h="h-40" />
}

export function Lainnya() {
  const [ulang, setUlang] = useState(false)
  return (
    <div className="mx-auto max-w-[520px]">
      <h1 className="sr-only">Menu lainnya</h1>
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-pinus p-5 text-white"><span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-white/20 font-semibold">RS</span><div><b className="font-semibold">Rani Safitri</b><p className="text-sm text-white/80">Staf pendaftaran</p></div></div>
      <Card className="divide-y divide-line overflow-hidden">{[...MENU.slice(3), ['/', 'Lihat situs', Monitor] as (typeof MENU)[number]].map(([h, l, I]) => <Link key={h} href={h} className="flex min-h-[52px] items-center gap-3.5 px-4 text-[15.5px] hover:bg-mist"><I size={21} className="text-teal" aria-hidden />{l}<ChevronRight size={18} className="ml-auto text-mute" aria-hidden /></Link>)}</Card>
      <Button look="hapus" icon={RotateCcw} className="mt-4 w-full" onClick={() => setUlang(true)}>Atur Ulang Demo</Button>
      <AturUlang open={ulang} onClose={() => setUlang(false)} />
    </div>
  )
}
