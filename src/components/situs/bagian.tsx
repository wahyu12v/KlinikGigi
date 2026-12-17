'use client'

import { ArrowUpRight, Plus, Star } from 'lucide-react'
import Link from 'next/link'
import { FAQ, SERVICES, SETTINGS } from '@/data/klinik'
import { getNextSlot } from '@/lib/booking/slots'
import type { Doctor } from '@/lib/types'
import { tglSedang } from '@/lib/waktu'
import { rupiah, useData, type Data } from '../data'
import { Avatar, IkonLayanan, warnaDokter } from '../gambar'
import { Berbagi } from '../efek'
import { PetaGigi } from '../peta-gigi'
import { ButtonLink, cx, SisaChip, Skeleton } from '../ui'

/** Layanan dari pengaturan klinik bila sudah dimuat. Sebelum itu data awal, supaya teksnya ikut terkirim dari server. */
export const useLayanan = () => (useData()?.d.services ?? SERVICES).filter(s => s.visible)

// Petak besar menampilkan bagian mulut yang ditangani. Petak lain cukup ikonnya.
const PETAK: Record<string, { kelas: string; gigi?: number[] }> = {
  pemeriksaan: { kelas: 'bg-white hover:bg-embun' },
  scaling: { kelas: 'bg-mint-2 hover:bg-mint sm:col-span-2', gigi: [43, 42, 41, 31, 32, 33] },
  tambal: { kelas: 'bg-white hover:bg-embun' },
  cabut: { kelas: 'bg-white hover:bg-embun' },
  anak: { kelas: 'bg-white hover:bg-embun' },
  behel: { kelas: 'bg-mint hover:bg-mint-2 sm:col-span-2', gigi: [13, 12, 11, 21, 22, 23] },
}
const URUT = ['pemeriksaan', 'scaling', 'tambal', 'behel', 'cabut', 'anak']

export function KartuLayanan() {
  const daftar = useLayanan().toSorted((a, b) => URUT.indexOf(a.id) - URUT.indexOf(b.id))
  return (
    <div className="mt-8 grid grid-flow-dense gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {daftar.map(s => {
        const { kelas, gigi } = PETAK[s.id] ?? { kelas: 'bg-white hover:bg-embun' }
        return (
          <Link key={s.id} href={`/janji-temu?layanan=${s.id}`} className={cx('group relative flex overflow-hidden rounded-2xl p-5 transition-colors max-sm:items-center max-sm:gap-4 sm:min-h-[248px] sm:flex-col sm:p-6', kelas)}>
            {gigi && <PetaGigi polos value={gigi} width={300} className={cx('absolute -right-10 max-sm:hidden', s.id === 'behel' ? '-bottom-56' : '-top-52')} />}
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-pinus text-mint-2"><IkonLayanan id={s.id} size={23} /></span>
            <span className={cx('min-w-0 flex-1 sm:flex sm:flex-col sm:justify-end', gigi && 'relative sm:max-w-[58%]')}>
              <b className="block text-lg font-bold leading-tight tracking-tight text-pinus sm:text-[21px]">{s.short}</b>
              <span className="mt-1.5 block text-[15px] leading-snug text-ink max-sm:hidden">{s.desc}</span>
              <span className="mt-1 block text-[15px] text-ink sm:mt-3">Mulai <b className="font-bold">{rupiah(s.price)}</b></span>
            </span>
            <ArrowUpRight size={22} aria-hidden className={cx('shrink-0 text-pinus transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:absolute sm:right-5 sm:top-6', gigi && 'sm:hidden')} />
          </Link>
        )
      })}
    </div>
  )
}

export const Rating = ({ doc }: { doc: Doctor }) => <p className="flex items-center gap-1 text-sm"><Star size={14} className="fill-bintang text-bintang" aria-hidden /><b className="font-semibold">{doc.rating}</b> <span className="text-mute">dari {doc.patients} pasien</span></p>

export function KartuDokter({ doc, data, from, jam }: { doc: Doctor; data: Data | null; from?: string; jam?: boolean }) {
  const H = jam ? 'h3' : 'h2'
  const n = data && getNextSlot(data.d, [doc], data.now, from)
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white">
      <Berbagi nama={`dokter-${doc.id}`}><div className="relative flex h-[188px] items-end justify-center overflow-hidden" style={{ backgroundColor: warnaDokter(doc.id) }}>
        <Avatar id={doc.id} size={196} polos className="-mb-2 rounded-none" />
        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-[13px] font-semibold text-pinus">{doc.field}</span>
      </div></Berbagi>
      <div className="flex flex-1 flex-col p-5">
        <H className="text-lg font-bold leading-snug tracking-tight text-pinus"><Link href={`/dokter/${doc.id}`} className="hover:text-teal hover:underline">{doc.name}</Link></H>
        <div className="mt-1"><Rating doc={doc} /></div>
        {data ? <div className="mt-4 flex min-h-7 items-center justify-between gap-2 text-[15px]">{n ? <><b className="font-semibold">{tglSedang(n.date)}</b><SisaChip n={n.free.length} /></> : <span className="text-mute">Penuh 30 hari ke depan</span>}</div> : <Skeleton className="mt-4 h-7 w-full" />}
        {jam && n ? <div className="mt-3 flex gap-2">{n.free.slice(0, 3).map(t => <Link key={t} href={`/janji-temu?dokter=${doc.id}&tanggal=${n.date}&jam=${t}`} className="flex min-h-11 flex-1 items-center justify-center rounded-full text-[15px] font-semibold text-pinus ring-1 ring-inset ring-edge transition-colors hover:bg-mint hover:ring-teal">{t}</Link>)}</div> : null}
        <div className="mt-auto pt-4"><ButtonLink href={`/dokter/${doc.id}`} look="lembut" className="w-full">Pilih Jadwal</ButtonLink></div>
      </div>
    </article>
  )
}

export function DokterTerdekat() {
  const data = useData()
  if (!data) return <div className="mt-8 grid gap-4 md:grid-cols-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-[460px] rounded-2xl" />)}</div>
  const urut = data.d.doctors
    .map(doc => ({ doc, n: getNextSlot(data.d, [doc], data.now) }))
    .sort((a, b) => `${a.n?.date ?? 9}${a.n?.time}`.localeCompare(`${b.n?.date ?? 9}${b.n?.time}`))
    .slice(0, 3)
  return <div className="urut mt-8 grid gap-4 md:grid-cols-3">{urut.map(({ doc }) => <KartuDokter key={doc.id} doc={doc} data={data} jam />)}</div>
}

export function Pertanyaan() {
  const s = useData()?.d.settings ?? SETTINGS
  // Angka di jawaban mengikuti Pengaturan supaya tidak berbeda dengan aturan yang berjalan.
  const sesuai = (t: string) => t.replace('3 jam', `${s.changeHours} jam`).replace('45 menit', `${s.sessionMinutes} menit`)
  return (
    <>
      <div className="lg:sticky lg:top-28 lg:self-start"><h2 className="judul-bagian">Pertanyaan yang sering masuk</h2><p className="mt-3 max-w-[38ch] text-mute">Belum terjawab? Telepon pendaftaran di <a href={`tel:${s.phone.replace(/\D/g, '')}`} className="whitespace-nowrap font-semibold text-teal underline underline-offset-2">{s.phone}</a> pada jam buka.</p></div>
      <div className="space-y-2.5">{FAQ.map(([q, a], i) => (
        <details key={q} open={!i} name="faq" className="group rounded-xl bg-white open:bg-embun"><summary className="flex min-h-16 items-center justify-between gap-4 rounded-xl px-5 py-4 text-[17px] font-bold leading-snug tracking-tight text-pinus sm:px-6">{q}<Plus size={22} className="shrink-0 transition-transform duration-200 group-open:rotate-45" aria-hidden /></summary><p className="max-w-[62ch] px-5 pb-5 leading-relaxed sm:px-6">{sesuai(a)}</p></details>
      ))}</div>
    </>
  )
}
