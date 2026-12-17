'use client'

import { ChevronLeft, ChevronRight, DoorOpen, Plus } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { getSlots, praktik, slotTimes } from '@/lib/booking/slots'
import type { Appointment, Doctor } from '@/lib/types'
import { hariKe, hariPendek, senin, tambahHari, tglAngka, tglPanjang, tglPendek } from '@/lib/waktu'
import { layanan, useData, type Data } from '../data'
import { Avatar } from '../gambar'
import { Button, Card, cx, Kosong, Segmen, SkeletonList } from '../ui'
import { AksiJanji, Judul, useJanji } from './bagian'

const WARNA = { terkonfirmasi: 'bg-okb hover:bg-okb-2', selesai: 'bg-infob hover:bg-infob-2', tidak_hadir: 'bg-warnb hover:bg-warnb-2', dibatalkan: '' }
const KET = { terkonfirmasi: '', selesai: 'Selesai', tidak_hadir: 'Tidak hadir', dibatalkan: '' }

/** Keterisian satu dokter pada satu tanggal, dipakai kalender mingguan dan laporan. */
export const isiHari = ({ d }: Pick<Data, 'd'>, x: Doctor, date: string) => {
  const isi = d.appointments.filter(a => a.doctorId === x.id && a.date === date && a.status !== 'dibatalkan').length
  return { isi, total: Math.max(isi, praktik(d, x, date) ? slotTimes(x.schedule[hariKe(date)], d.settings).length : 0) }
}

function Kotak({ data: { d, now }, x, date, time, a }: { data: Data; x: Doctor; date: string; time: string; a?: Appointment }) {
  const { buka } = useJanji()
  if (a) return (
    <button type="button" onClick={() => buka('cepat', a)} className={cx('h-full min-h-[70px] w-full rounded-lg px-3.5 py-2 text-left text-[13.5px] transition-colors', WARNA[a.status])}>
      <span className="flex justify-between gap-2"><b className="font-semibold">{a.patientName}</b><span className="text-[12.5px]">{KET[a.status]}</span></span>{layanan(d, a.serviceId).short}
    </button>
  )
  const s = getSlots(d, x, date, now, { minHours: 0 }).find(y => y.time === time)
  if (s?.status === 'kosong') return <Link href={`/admin/janji/baru?dokter=${x.id}&tanggal=${date}&jam=${time}`} aria-label={`Buat janji ${time}, ${x.short}`} className="flex h-full min-h-[70px] items-center justify-center gap-1.5 rounded-lg border border-dashed border-edge bg-white text-[13.5px] font-semibold text-teal hover:border-teal hover:bg-mist"><Plus size={15} aria-hidden />Kosong</Link>
  if (!s) return <span className="sr-only">Tidak praktik</span>
  return <div className="flex h-full min-h-[70px] items-center justify-center rounded-lg bg-mist text-[13px] text-offtext">{s.status === 'terisi' ? 'Bentrok dengan sesi lain' : s.status === 'tutup' ? 'Belum dibuka' : 'Lewat'}</div>
}

function Harian({ data, date }: { data: Data; date: string }) {
  const { d } = data
  const ada = d.appointments.filter(a => a.date === date && a.status !== 'dibatalkan')
  const hadir = d.doctors.filter(x => praktik(d, x, date) || ada.some(a => a.doctorId === x.id))
  const [dok, setDok] = useState('')
  const satu = hadir.find(x => x.id === dok) ?? hadir[0]
  const jam = [...new Set([...hadir.flatMap(x => (praktik(d, x, date) ? slotTimes(x.schedule[hariKe(date)], d.settings) : [])), ...ada.map(a => a.time)])].sort()
  const punya = (x: Doctor, t: string) => ada.find(a => a.doctorId === x.id && a.time === t)
  if (!hadir.length) return <Card className=""><Kosong icon={DoorOpen} title="Klinik tutup">Tidak ada dokter yang praktik di tanggal ini.</Kosong></Card>
  const kolom = { gridTemplateColumns: `72px repeat(${hadir.length}, minmax(168px, 1fr))` }
  return (
    <>
      <div className="relative overflow-x-auto rounded-2xl bg-white ring-1 ring-line/70 max-lg:hidden"><div className="min-w-fit">
        <div className="grid border-b border-line" style={kolom}><span />{hadir.map(x => { const n = isiHari(data, x, date); return <div key={x.id} className="flex items-center gap-3 border-l border-line px-3 py-2.5"><Avatar id={x.id} size={44} className="rounded-lg" /><div className="text-sm leading-tight"><b className="font-semibold">{x.short}</b><p className="text-[13px] text-mute">{n.isi} dari {n.total} slot</p></div></div> })}</div>
        {jam.map(t => <div key={t} className="grid min-h-[82px] border-b border-line last:border-0" style={kolom}><span className="pt-2 text-center text-[13.5px] text-mute">{t}</span>{hadir.map(x => <div key={x.id} className="border-l border-line p-1.5"><Kotak data={data} x={x} date={date} time={t} a={punya(x, t)} /></div>)}</div>)}
      </div></div>
      <div className="lg:hidden">
        <div role="group" aria-label="Dokter" className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">{hadir.map(x => <button key={x.id} type="button" aria-pressed={x === satu} onClick={() => setDok(x.id)} className={cx('flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-2 pr-3.5 text-sm', x === satu ? 'bg-pinus font-semibold text-white' : 'bg-white ring-1 ring-inset ring-edge')}><Avatar id={x.id} size={26} className="rounded-full" />{x.short.split(' ')[1]}</button>)}</div>
        <div className="space-y-2">{jam.filter(t => punya(satu, t) || slotTimes(satu.schedule[hariKe(date)], d.settings).includes(t)).map(t => <div key={t} className="flex gap-3"><span className="w-11 pt-3 text-sm text-mute">{t}</span><div className="flex-1"><Kotak data={data} x={satu} date={date} time={t} a={punya(satu, t)} /></div></div>)}</div>
      </div>
    </>
  )
}

function Mingguan({ data, awal, pilih }: { data: Data; awal: string; pilih: (d: string) => void }) {
  const hari = Array.from({ length: 6 }, (_, i) => tambahHari(awal, i))
  const isi = data.d.doctors.map(x => ({ x, n: hari.map(h => isiHari(data, x, h)) }))
  const semua = isi.flatMap(y => y.n)
  const terisi = semua.reduce((n, y) => n + y.isi, 0), total = semua.reduce((n, y) => n + y.total, 0)
  return (
    <>
      <div className="relative overflow-x-auto rounded-2xl bg-white ring-1 ring-line/70"><table className="w-full min-w-[860px] table-fixed text-left text-sm">
        <thead className="text-pinus"><tr><th scope="col" className="w-[210px] p-3 font-semibold">Dokter</th>{hari.map(h => <th key={h} scope="col" className={cx('border-l border-line p-0 font-semibold', h === data.today && 'bg-mint')}><button type="button" onClick={() => pilih(h)} className="min-h-11 w-full px-3 text-left hover:underline">{hariPendek(h)} {Number(h.slice(8))}</button></th>)}</tr></thead>
        <tbody>{isi.map(({ x, n }) => (
          <tr key={x.id} className="h-[74px] border-t border-line"><th scope="row" className="px-3"><span className="flex items-center gap-2.5"><Avatar id={x.id} size={38} className="rounded-full" /><span className="text-[13.5px] font-semibold leading-tight">{x.short}</span></span></th>
            {n.map(({ isi: v, total: t }, i) => <td key={i} className="border-l border-line px-3">{t ? <><p className="mb-1.5"><b className="font-semibold">{v}</b> <span className="text-mute">dari {t}</span></p><div aria-hidden className="h-2 rounded-full bg-off"><div className="h-2 rounded-full bg-teal" style={{ width: `${(v / t) * 100}%` }} /></div></> : <span className="text-[13px] text-offtext">{x.schedule[hariKe(hari[i])] ? 'Ditutup' : 'Tidak praktik'}</span>}</td>)}
          </tr>
        ))}</tbody>
      </table></div>
      <p className="mt-4 text-[14.5px] text-mute">{terisi} dari {total} slot terisi{total ? ` (${Math.round((terisi / total) * 100)}%)` : ''}. Klik nama hari untuk membuka jadwalnya.</p>
    </>
  )
}

function Isi({ data }: { data: Data }) {
  const q = useSearchParams().get('tanggal')
  const [mode, setMode] = useState<'hari' | 'minggu'>('hari')
  const [date, setDate] = useState(q && /^\d{4}-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(q) ? q : data.today)
  const awal = senin(date)
  // Hari Minggu selalu tutup, jadi dilewati saat berpindah hari.
  const geser = (n: number) => { let t = tambahHari(date, n * (mode === 'hari' ? 1 : 7)); if (mode === 'hari' && hariKe(t) === 0) t = tambahHari(t, n); setDate(t) }
  return (
    <>
      <Judul sub={<span aria-live="polite">{mode === 'hari' ? tglPanjang(date) : `${tglPendek(awal).slice(5)} sampai ${tglAngka(tambahHari(awal, 5))}`}</span>} aksi={<>
        <Segmen label="Tampilan" value={mode} onChange={setMode} options={[['hari', 'Hari'], ['minggu', 'Minggu']]} />
        <Button size="kecil" look="garis" aria-label="Sebelumnya" className="w-11 px-0! sm:min-h-11" onClick={() => geser(-1)}><ChevronLeft size={18} /></Button>
        <Button size="kecil" look="garis" className="sm:min-h-11" onClick={() => setDate(data.today)}>{mode === 'hari' ? 'Hari ini' : 'Minggu ini'}</Button>
        <Button size="kecil" look="garis" aria-label="Berikutnya" className="w-11 px-0! sm:min-h-11" onClick={() => geser(1)}><ChevronRight size={18} /></Button>
      </>}>Kalender</Judul>
      {mode === 'hari' ? <Harian data={data} date={date} /> : <Mingguan data={data} awal={awal} pilih={h => { setDate(h); setMode('hari') }} />}
    </>
  )
}

export function Kalender() {
  const data = useData()
  return data ? <AksiJanji><Isi data={data} /></AksiJanji> : <SkeletonList n={6} />
}
