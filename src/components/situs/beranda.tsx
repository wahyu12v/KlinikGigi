import { CalendarDays, ClipboardList } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { JAM_BUKA, SETTINGS } from '@/data/klinik'
import { Tiket } from '../booking/tiket'
import { ButtonLink, KV } from '../ui'
import { DokterTerdekat, KartuLayanan, Pertanyaan } from './bagian'
import { Hero } from './hero'

const ISI = 'mx-auto max-w-[1264px] px-4 py-12 sm:px-6 lg:py-20'

const LANGKAH = [
  ['Pilih layanan dan dokter', 'Kami hanya menampilkan dokter yang menangani layanan itu.'],
  ['Pilih tanggal dan jam', 'Jam yang sudah terisi tidak bisa dipilih, jadi tidak ada jadwal ganda.'],
  ['Isi nama dan nomor WhatsApp', 'Kode janji langsung terbit. Pengingat dijadwalkan sehari sebelum kunjungan.'],
]
const PINTU = [
  [CalendarDays, 'Punya tanggal tertentu?', 'Lihat semua dokter yang praktik di hari itu.', '/jadwal'],
  [ClipboardList, 'Sudah punya janji?', 'Cek, ubah jadwal, atau batalkan dengan kode.', '/janji-saya'],
] as const

export function Beranda() {
  return (
    <>
      <Hero />

      <section className={ISI}>
        <h2 className="judul-bagian max-w-[20ch]">Perawatan yang bisa Anda pesan</h2>
        <KartuLayanan />
      </section>

      <section className={`${ISI} pt-0! lg:pt-4!`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="judul-bagian">Dokter dengan slot terdekat</h2><p className="mt-2 text-mute">Sisa slot dihitung dari janji yang sudah masuk.</p></div>
          <ButtonLink href="/dokter" look="garis">Lihat Semua Dokter</ButtonLink>
        </div>
        <DokterTerdekat />
      </section>

      <section className="mx-auto max-w-[1360px] px-3 sm:px-6">
        <div className="bidang-gelap grid items-center gap-12 rounded-3xl bg-pinus px-5 py-10 text-white sm:px-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-20 lg:px-16 lg:py-16">
          <div>
            <h2 className="judul-bagian text-white!">Tiga langkah sampai terkonfirmasi</h2>
            <ol className="mt-9">
              {LANGKAH.map(([a, b], i) => (
                <li key={a} className="relative flex gap-5 pb-8 last:pb-0">
                  {i < 2 ? <i aria-hidden className="absolute bottom-1 left-[21px] top-12 w-0.5 rounded-full bg-pinus-3" /> : null}
                  <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mint-2 text-lg font-bold text-pinus">{i + 1}</span>
                  <div className="pt-1.5"><h3 className="text-xl font-bold tracking-tight">{a}</h3><p className="mt-1 max-w-[46ch] text-mint">{b}</p></div>
                </li>
              ))}
            </ol>
            <ButtonLink href="/janji-temu" look="putih" size="besar" className="mt-10 max-sm:w-full">Buat Janji Temu</ButtonLink>
          </div>
          <div className="text-ink">
            <p className="mb-3 text-[15px] text-mint">Contoh yang Anda terima</p>
            <Tiket kode="DNT-2026-8812" ket="Terkonfirmasi"><KV rows={[['Dokter', 'drg. Amanda Syafira, Sp.KG'], ['Waktu', 'Sabtu, 10:00 WIB'], ['Layanan', 'Scaling & Cek Rutin']]} /></Tiket>
            <div className="ml-auto mt-4 max-w-[92%] rounded-2xl rounded-br-md bg-wa-2 p-4 text-[15px] leading-relaxed">Halo Raditya, besok pukul 10:00 WIB ada janji dengan drg. Amanda Syafira. Perlu ganti jadwal? Buka Janji Saya dengan kode DNT-2026-8812.</div>
          </div>
        </div>
      </section>

      <section className={`${ISI} grid gap-4 lg:grid-cols-[1.35fr_1fr]`}>
        <div className="overflow-hidden rounded-2xl bg-white sm:grid sm:grid-cols-[44%_1fr] lg:row-span-2">
          <div className="relative h-[230px] sm:h-full"><Image src="/hero.png" alt="Dokter gigi berdiri di ruang praktik Dentacare" fill sizes="(max-width: 640px) 100vw, 460px" className="object-cover object-[78%_0]" /></div>
          <div className="p-6 sm:py-9 lg:p-9">
            <h2 className="text-2xl font-bold tracking-tight text-pinus">Datang ke klinik</h2>
            <p className="mt-2">{SETTINGS.address}</p>
            <ul className="mt-3 text-[15px] text-mute">{JAM_BUKA.map(x => <li key={x} className="py-0.5">{x}</li>)}</ul>
            <ButtonLink href="/kontak" look="lembut" className="mt-5">Lihat Lokasi</ButtonLink>
          </div>
        </div>
        {PINTU.map(([I, a, b, h]) => (
          <Link key={h} href={h} className="group flex flex-col justify-between gap-8 rounded-2xl bg-mint p-6 transition-colors hover:bg-mint-2">
            <I size={40} strokeWidth={1.7} className="text-pinus" aria-hidden />
            <span><b className="block text-2xl font-bold leading-tight tracking-tight text-pinus">{a}</b><span className="mt-2 block text-ink">{b}</span></span>
          </Link>
        ))}
      </section>

      <section id="pertanyaan" className={`${ISI} grid gap-8 pt-0! lg:grid-cols-[1fr_1.5fr] lg:gap-16 lg:pt-4!`}>
        <Pertanyaan />
      </section>
    </>
  )
}
