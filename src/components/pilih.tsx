'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import * as m from 'motion/react-m'
import { useId, useState } from 'react'
import { getSlots, praktik } from '@/lib/booking/slots'
import type { Clinic, Doctor, Slot } from '@/lib/types'
import { bulanPendek, hariPendek, tambahHari, tglPanjang } from '@/lib/waktu'
import { PEGAS } from './efek'
import { cx } from './ui'

export type Tgl = { date: string; off: boolean }
const FOKUS = 'relative has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-aqua'

/** Penanda pilihan. Berpindah dari pilihan lama ke yang baru. */
const Penanda = ({ id, bentuk }: { id: string; bentuk: string }) => <m.span aria-hidden layoutId={id} transition={PEGAS} className={cx('absolute inset-0 bg-teal', bentuk)} />

/** Deretan tanggal yang bisa digeser per halaman. */
export function PilihTanggal({ name, dates, value, onChange, per = 7, cols = 'grid-cols-7' }: { name: string; dates: Tgl[]; value: string; onChange: (d: string) => void; per?: number; cols?: string }) {
  const id = useId()
  const halDari = (v: string) => Math.max(0, Math.floor(dates.findIndex(d => d.date === v) / per))
  const [lihat, setLihat] = useState({ value, hal: halDari(value) })
  // Tanggal bisa dipilih dari luar, misalnya lewat saran slot terdekat.
  if (lihat.value !== value) setLihat({ value, hal: value ? halDari(value) : lihat.hal })
  const total = Math.ceil(dates.length / per)
  const hal = Math.min(lihat.hal, total - 1)
  const tampil = dates.slice(hal * per, hal * per + per)
  if (!tampil.length) return null
  const ke = (n: number) => setLihat({ value, hal: n })
  const ujung = (d: string) => `${Number(d.slice(8))} ${bulanPendek(d)}`
  const geser = 'relative flex min-h-11 min-w-11 justify-center items-center gap-1 rounded-full px-2 font-semibold text-teal hover:bg-embun disabled:invisible sm:min-h-9'
  return (
    <div>
      <div key={hal} role="radiogroup" aria-label="Tanggal" className={cx('urut grid gap-1.5 sm:gap-2', cols)}>
        {tampil.map(({ date, off }) => (
          <label key={date} className={cx('flex h-[70px] flex-col items-center justify-center rounded-lg transition-colors', FOKUS, date === value ? 'text-white' : off ? 'text-offtext' : 'bg-embun text-pinus hover:bg-mint')}>
            <input type="radio" name={name} value={date} checked={date === value} disabled={off} onChange={() => onChange(date)} aria-label={tglPanjang(date)} className="sr-only" />
            {date === value && <Penanda id={id} bentuk="rounded-lg" />}
            <span className="relative text-[12.5px]">{hariPendek(date)}</span>
            <b className="relative text-xl font-bold leading-tight">{Number(date.slice(8))}</b>
          </label>
        ))}
      </div>
      {total > 1 && (
        <div className="mt-1.5 flex items-center justify-between text-[13.5px] text-mute">
          <button type="button" onClick={() => ke(hal - 1)} disabled={!hal} className={geser}><ChevronLeft size={16} aria-hidden /><span className="max-sm:sr-only">Sebelumnya</span></button>
          <span>{ujung(tampil[0].date)} sampai {ujung(tampil[tampil.length - 1].date)}</span>
          <button type="button" onClick={() => ke(hal + 1)} disabled={hal >= total - 1} className={geser}><span className="max-sm:sr-only">Berikutnya</span><ChevronRight size={16} aria-hidden /></button>
        </div>
      )}
    </div>
  )
}

export function PilihJam({ name, slots, value, gone, onChange, cols = 'grid-cols-3 sm:grid-cols-6', label = 'Jam' }: { name: string; slots: Slot[]; value: string; gone?: string; onChange: (t: string) => void; cols?: string; label?: string }) {
  const id = useId()
  return (
    <div role="radiogroup" aria-label={label} className={cx('urut grid gap-2', cols)}>
      {slots.map(({ time, status }) => {
        const on = time === value, bisa = status === 'kosong'
        return (
          <label
            key={time}
            className={cx('flex h-12 items-center justify-center rounded-full text-[15px] font-semibold [transition:background-color_120ms,color_120ms,scale_420ms_var(--ease-pegas)]', FOKUS,
              time === gone ? 'animate-getar bg-badb ring-1 ring-inset ring-bad text-bad line-through'
                : on ? 'text-white'
                  : bisa ? 'bg-white text-pinus ring-1 ring-inset ring-edge hover:bg-mint hover:ring-teal active:scale-95'
                    : 'font-medium text-offtext line-through')}
          >
            <input type="radio" name={name} value={time} checked={on} disabled={!bisa} onChange={() => onChange(time)} aria-label={bisa ? time : `${time}, ${status === 'terisi' ? 'terisi' : 'tidak bisa dipesan'}`} className="sr-only" />
            {on && <Penanda id={id} bentuk="rounded-full" />}
            <span className="relative">{time}</span>
          </label>
        )
      })}
    </div>
  )
}

/** Tanggal yang bisa ditawarkan. Tanggal penuh tetap bisa dibuka supaya pasien melihat pilihan lain. */
export const tanggalDokter = (d: Clinic, doc: Doctor, today: string, now: number, opt: { minHours?: number; ignore?: string } = {}): Tgl[] =>
  Array.from({ length: d.settings.maxDays + 1 }, (_, i) => {
    const date = tambahHari(today, i)
    const habis = i === 0 && getSlots(d, doc, date, now, opt).every(s => s.status === 'lewat')
    return { date, off: !praktik(d, doc, date) || habis }
  })
