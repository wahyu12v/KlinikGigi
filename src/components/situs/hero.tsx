'use client'

import { CalendarCheck } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useState } from 'react'
import { getNextSlot } from '@/lib/booking/slots'
import { tglSedang } from '@/lib/waktu'
import { dokter, useData } from '../data'
import { Gulir, PEGAS } from '../efek'
import { Avatar } from '../gambar'
import { namaGigi, PetaGigi } from '../peta-gigi'
import { ButtonLink, cx, Skeleton } from '../ui'
import { useLayanan } from './bagian'

// Keluhan, layanan yang disarankan, dan apakah nomor giginya perlu ikut ke form.
const KELUHAN: [string, string, boolean][] = [
  ['Berlubang', 'tambal', true], ['Ngilu', 'pemeriksaan', true], ['Berkarang', 'scaling', false],
  ['Perlu dicabut', 'cabut', true], ['Kurang rapi', 'behel', false], ['Gigi anak', 'anak', false],
]

export function Hero() {
  const data = useData()
  const daftar = useLayanan()
  const [gigi, setGigi] = useState([46])
  const [pilih, setPilih] = useState(KELUHAN[0][0])
  const ada = KELUHAN.filter(k => daftar.some(s => s.id === k[1]))
  const [, srvId, ikut] = ada.find(k => k[0] === pilih) ?? ada[0] ?? KELUHAN[1]
  const srv = daftar.find(s => s.id === srvId)
  const n = data && getNextSlot(data.d, data.d.doctors.filter(x => x.services.includes(srvId)), data.now)
  const doc = n && dokter(data.d, n.doctorId)

  return (
    <section className="mx-auto max-w-[1360px] px-3 pt-2 sm:px-6">
      <div className="grid gap-x-10 rounded-3xl bg-mint px-5 pb-6 pt-9 sm:px-10 sm:py-12 lg:grid-cols-[1.12fr_.88fr] lg:px-16 lg:py-14">
        <div className="self-end">
          <h1 className="judul-utama max-w-[15ch]">Tunjuk gigi yang terasa, dapat dokter dan jamnya</h1>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-ink">Klinik gigi keluarga di Jakarta Selatan. Janji langsung terkonfirmasi, tanpa menunggu balasan admin.</p>
        </div>

        <div className="flex flex-col items-center justify-center max-lg:mt-7 lg:row-span-2">
          <PetaGigi satu mulai value={gigi} onChange={setGigi} width={372} className="w-[min(64vw,250px)] lg:w-[372px]" />
          <p aria-live="polite" className="mt-3 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-pinus">{namaGigi(gigi[0])}</p>
        </div>

        <div className="mt-7 self-start">
          <fieldset>
            <legend className="mb-2.5 font-semibold text-pinus">Keluhannya apa?</legend>
            <div className="flex flex-wrap gap-2">
              {ada.map(([l, id]) => (
                <label key={l} className={cx('relative flex min-h-11 items-center rounded-full px-4 text-[15px] font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-aqua', id === srvId ? 'text-white' : 'bg-white/60 text-pinus hover:bg-white')}>
                  <input type="radio" name="keluhan" value={l} checked={id === srvId} onChange={() => setPilih(l)} className="sr-only" />
                  {id === srvId && <m.span aria-hidden layoutId="keluhan" transition={PEGAS} className="absolute inset-0 rounded-full bg-pinus" />}
                  <span className="relative">{l}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div aria-live="polite" className="mt-4 max-w-[600px] rounded-2xl bg-white p-4 sm:p-5">
            {!data ? <div role="status"><span className="sr-only">Mencari jadwal terdekat…</span><Skeleton className="h-[124px] w-full sm:h-[72px]" /></div>
              : doc ? (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-4">
                  <div className="flex min-w-[230px] flex-1 items-center gap-4">
                    <div className="relative size-[72px] shrink-0">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <m.div key={doc.id} initial={{ opacity: 0, scale: .7, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: .7, rotate: 8, transition: { duration: .16 } }} transition={PEGAS}><Avatar id={doc.id} size={72} className="rounded-xl" /></m.div>
                      </AnimatePresence>
                    </div>
                    <div className="min-w-0">
                      <b className="text-lg font-bold leading-tight tracking-tight text-pinus">{tglSedang(n.date)}, <Gulir>{n.time}</Gulir></b>
                      <p key={srvId} className="animate-muncul text-[15px] leading-snug">{srv?.short}<span className="block text-mute">{doc.short}</span></p>
                    </div>
                  </div>
                  <ButtonLink look="ajak" size="besar" icon={CalendarCheck} className="max-sm:w-full" href={`/janji-temu?layanan=${srvId}&dokter=${doc.id}&tanggal=${n.date}&jam=${n.time}${ikut ? `&gigi=${gigi[0]}` : ''}`}>Ambil Jadwal Ini</ButtonLink>
                </div>
              ) : <p className="py-3 text-[15px]">Belum ada jam kosong untuk {srv?.short} dalam 30 hari ke depan. Pilih keluhan lain atau telepon pendaftaran.</p>}
          </div>
          <p className="mt-3 max-w-[60ch] text-sm text-mute">Ini saran awal dengan jadwal paling cepat. Dokter memastikan perawatannya saat pemeriksaan.</p>
        </div>
      </div>
    </section>
  )
}
