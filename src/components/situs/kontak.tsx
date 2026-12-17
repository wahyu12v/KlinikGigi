'use client'

import { Clock, MapPin, Navigation, Phone } from 'lucide-react'
import { JAM_BUKA, SETTINGS } from '@/data/klinik'
import { petaUrl } from '../booking/bagian'
import { useData } from '../data'
import { Alert, ButtonLink } from '../ui'

export function Kontak() {
  const data = useData()
  const s = data?.d.settings ?? SETTINGS
  const telp = `tel:${s.phone.replace(/\D/g, '')}`
  return (
    <div className="mx-auto grid max-w-[1264px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[440px_1fr] lg:gap-10 lg:py-12">
      <div>
        <h1 className="judul-halaman">Kontak</h1>
        <div className="mt-6 space-y-6">
          <div className="flex gap-4"><span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-mint text-pinus"><MapPin size={22} aria-hidden /></span><div><h2 className="font-bold text-pinus">Alamat</h2><p className="mt-0.5">{s.address}<br />Lantai 1, parkir di sisi kiri gedung</p></div></div>
          <div className="flex gap-4"><span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-mint text-pinus"><Phone size={22} aria-hidden /></span><div><h2 className="font-bold text-pinus">Telepon pendaftaran</h2><a href={telp} className="mt-0.5 inline-block py-1 text-teal underline">{s.phone}</a></div></div>
          <div className="flex gap-4"><span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-mint text-pinus"><Clock size={22} aria-hidden /></span><div><h2 className="font-bold text-pinus">Jam buka</h2>{JAM_BUKA.map(x => <p key={x} className="mt-0.5">{x}</p>)}</div></div>
        </div>
        <Alert tone="bad" className="mt-8" title="Gigi patah atau bengkak berat?"><a href={telp} className="underline">Telepon langsung</a>. Jangan menunggu slot online.</Alert>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={data ? petaUrl(data.d) : '#'} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-pinus px-5 text-[15px] font-semibold text-white hover:bg-pinus-3"><Navigation size={18} aria-hidden />Petunjuk Arah</a>
          <ButtonLink href="/janji-temu" look="garis">Buat Janji Temu</ButtonLink>
        </div>
      </div>
      <svg viewBox="0 0 660 600" role="img" aria-label="Denah: klinik berada di Jl. Melati Raya, satu blok dari halte bus dan seberang Taman Melati" className="w-full rounded-3xl">
        <rect width="660" height="600" className="fill-mint" />
        <g className="fill-mint-2"><rect x="30" y="30" width="180" height="120" rx="18" /><rect x="460" y="380" width="170" height="190" rx="18" /></g>
        <g className="fill-mist"><rect x="270" y="30" width="130" height="140" rx="18" /><rect x="460" y="30" width="170" height="150" rx="18" /><rect x="30" y="250" width="180" height="120" rx="18" /><rect x="30" y="430" width="180" height="140" rx="18" /><rect x="270" y="390" width="130" height="180" rx="18" /><rect x="460" y="250" width="170" height="90" rx="18" /></g>
        <g stroke="#fff" strokeWidth="30" fill="none"><path d="M0 205H660M240 0V600M430 0V600" /><path d="M0 402H240" strokeWidth="18" /></g>
        <path d="M60 205H240V305H290" className="stroke-teal" strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray="2 13" />
        <rect x="270" y="250" width="130" height="110" rx="18" className="fill-pinus" />
        <path d="M335 225c-22 0-38 16-38 36 0 26 38 54 38 54s38-28 38-54c0-20-16-36-38-36z" className="fill-gusi" /><circle cx="335" cy="261" r="13" fill="#fff" />
        <text x="335" y="345" fill="#fff" fontSize="17" fontWeight="600" textAnchor="middle">Dentacare</text>
        <g fontSize="15" fontWeight="500" className="fill-pinus"><text x="480" y="210">Jl. Melati Raya</text><text x="70" y="95">Taman Melati</text><text x="510" y="475">Lapangan</text><text x="28" y="183">Halte bus</text></g>
      </svg>
    </div>
  )
}
