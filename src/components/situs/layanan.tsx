'use client'

import Link from 'next/link'
import { DOCTORS } from '@/data/klinik'
import { rupiah, useData } from '../data'
import { Avatar, IkonLayanan } from '../gambar'
import { ButtonLink } from '../ui'
import { useLayanan } from './bagian'

export function DaftarLayanan() {
  const doctors = useData()?.d.doctors ?? DOCTORS
  return (
    <div className="mx-auto max-w-[1264px] px-4 py-8 sm:px-6 lg:py-12">
      <h1 className="judul-halaman">Layanan</h1>
      <p className="mt-2 max-w-[62ch] text-[17px] text-mute">Harga di bawah adalah harga mulai. Biaya akhir disampaikan dokter setelah pemeriksaan, sebelum tindakan.</p>
      <div className="mt-8 space-y-3">
        {useLayanan().map(s => {
          const list = doctors.filter(x => x.services.includes(s.id))
          return (
            <div key={s.id} className="grid grid-cols-[48px_1fr] items-center gap-x-4 gap-y-3 rounded-2xl bg-white p-5 transition-colors hover:bg-embun lg:grid-cols-[64px_1.6fr_170px_130px_auto] lg:gap-6 lg:p-6">
              <span className="flex size-12 items-center justify-center self-start rounded-full bg-pinus text-mint-2 lg:size-14"><IkonLayanan id={s.id} size={25} /></span>
              <div><h2 className="text-xl font-bold tracking-tight text-pinus">{s.name}</h2><p className="mt-1 text-[15px] text-ink">{s.desc} {s.detail}</p></div>
              <Link href={`/dokter?layanan=${s.id}`} aria-label={`${list.length} dokter untuk ${s.short}`} className="flex w-fit items-center -space-x-2 rounded-full max-lg:col-start-2">{list.map(x => <span key={x.id} title={x.name} className="rounded-full border-2 border-white"><Avatar id={x.id} size={38} className="rounded-full" /></span>)}</Link>
              <div className="text-sm text-mute max-lg:col-start-2">Mulai<b className="block text-xl font-bold tracking-tight text-pinus">{rupiah(s.price)}</b></div>
              <ButtonLink href={`/janji-temu?layanan=${s.id}`} look="ajak" aria-label={`Buat janji ${s.short}`} className="max-lg:col-start-2">Buat Janji</ButtonLink>
            </div>
          )
        })}
      </div>
    </div>
  )
}
