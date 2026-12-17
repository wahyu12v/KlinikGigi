'use client'

import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { useState } from 'react'
import { unduhCsv } from '@/lib/unduh'
import { hariPendek, keMs, senin, tambahHari, tglAngka, tglPendek, tglSedang } from '@/lib/waktu'
import { useData, type Data } from '../data'
import { Gulir } from '../efek'
import { Button, Card, Segmen, SkeletonList } from '../ui'
import { Judul } from './bagian'
import { Angka } from './hari-ini'
import { barisCsv } from './janji'
import { isiHari } from './kalender'

const persen = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '-')

type Nilai = { l: string; lengkap: string; nilai: string; p: number }

const Keterangan = ({ children, sisi = 'left-1/2 -translate-x-1/2' }: { children: string; sisi?: string }) => <span role="presentation" className={`pointer-events-none absolute -top-9 z-10 ${sisi} whitespace-nowrap rounded-md bg-pinus px-2.5 py-1 text-[13px] font-medium text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100`}>{children}</span>

const Mendatar = ({ rows }: { rows: Nilai[] }) => (
  <ul className="mt-4 space-y-1.5">{rows.map(r => (
    <li key={r.l} className="group relative py-1 text-sm"><Keterangan>{r.lengkap}</Keterangan><div className="flex justify-between gap-3"><span>{r.l}</span><b className="font-bold text-pinus"><Gulir mulai>{r.nilai}</Gulir></b></div><div aria-hidden className="mt-1.5 h-3 rounded-r bg-off"><div className="h-3 rounded-r bg-teal transition-[width,background-color] duration-500 ease-lembar group-hover:bg-teal-2 starting:w-0!" style={{ width: `${r.p * 100}%` }} /></div></li>
  ))}</ul>
)
const Tegak = ({ rows }: { rows: Nilai[] }) => (
  <ul className="mt-4 flex h-[270px] gap-2 border-b border-edge">{rows.map((r, i) => (
    <li key={i} className="group relative flex flex-1 flex-col items-center justify-end"><Keterangan sisi={i < 2 ? 'left-0' : i > 3 ? 'right-0' : undefined}>{r.lengkap}</Keterangan><b className="text-sm font-bold text-pinus"><Gulir mulai>{r.nilai}</Gulir></b><div aria-hidden className="mt-1 w-full max-w-9 rounded-t bg-teal transition-[height,background-color] duration-500 ease-lembar group-hover:bg-teal-2 starting:h-0!" style={{ height: `${r.p * 82}%` }} /><span className="absolute -bottom-7 text-[13px] text-mute">{r.l}</span></li>
  ))}</ul>
)
const Angkanya = ({ rows }: { rows: Nilai[] }) => <table className="mt-4 w-full text-left text-[15px]"><tbody>{rows.map(r => <tr key={r.l} className="border-b border-line last:border-0"><th scope="row" className="py-2.5 font-normal">{r.l}</th><td className="py-2.5 text-right font-bold text-pinus">{r.nilai}</td></tr>)}</tbody></table>

function Isi({ data }: { data: Data }) {
  const { d, now, today } = data
  const [awal, setAwal] = useState(senin(today))
  const [rupa, setRupa] = useState<'grafik' | 'tabel'>('grafik')
  const hari = Array.from({ length: 6 }, (_, i) => tambahHari(awal, i))
  const minggu = d.appointments.filter(a => a.date >= awal && a.date <= tambahHari(awal, 6))
  const list = minggu.filter(a => a.status !== 'dibatalkan')
  const lewat = list.filter(a => a.status === 'selesai' || a.status === 'tidak_hadir')
  const absen = lewat.filter(a => a.status === 'tidak_hadir').length
  const perDok = d.doctors.map(x => hari.map(h => isiHari(data, x, h)).reduce((a, b) => ({ isi: a.isi + b.isi, total: a.total + b.total }), { isi: 0, total: 0 }))
  const total = perDok.reduce((n, y) => n + y.total, 0)
  const perHari = hari.map(h => ({ h, n: list.filter(a => a.date === h).length }))
  const tinggi = Math.max(1, ...perHari.map(x => x.n))
  const perSrv = d.services.map(s => ({ l: s.short, n: list.filter(a => a.serviceId === s.id).length })).sort((a, b) => b.n - a.n)
  const atas = Math.max(1, perSrv[0].n)
  const ini = awal === senin(today)
  const kartu: [string, typeof Tegak, Nilai[], string?][] = [
    ['Janji per hari', Tegak, perHari.map(({ h, n }) => ({ l: hariPendek(h), lengkap: `${tglSedang(h)}: ${n} janji`, nilai: String(n), p: n / tinggi }))],
    ['Janji per layanan', Mendatar, perSrv.map(x => ({ l: x.l, lengkap: `${persen(x.n, list.length)} dari semua janji`, nilai: String(x.n), p: x.n / atas }))],
    ['Slot terisi per dokter', Mendatar, d.doctors.map((x, i) => ({ l: x.short, lengkap: `${persen(perDok[i].isi, perDok[i].total)} slot terisi`, nilai: `${perDok[i].isi} / ${perDok[i].total}`, p: perDok[i].total ? perDok[i].isi / perDok[i].total : 0 })), 'Panjang batang menunjukkan persentase slot terisi.'],
  ]
  return (
    <>
      <Judul sub={<span aria-live="polite">{tglPendek(awal).slice(5)} sampai {tglAngka(hari[5])}{ini && ', minggu ini'}</span>} aksi={<>
        <Button size="kecil" look="garis" aria-label="Minggu sebelumnya" className="w-10 px-0!" onClick={() => setAwal(tambahHari(awal, -7))}><ChevronLeft size={18} /></Button>
        {!ini && <Button size="kecil" look="garis" onClick={() => setAwal(senin(today))}>Minggu ini</Button>}
        <Button size="kecil" look="garis" aria-label="Minggu berikutnya" className="w-10 px-0!" onClick={() => setAwal(tambahHari(awal, 7))}><ChevronRight size={18} /></Button>
        <Button size="kecil" look="garis" icon={Download} disabled={!minggu.length} onClick={() => unduhCsv(`laporan-${awal}.csv`, barisCsv(d, minggu.toSorted((a, b) => keMs(a.date, a.time) - keMs(b.date, b.time))))}>Unduh CSV</Button>
      </>}>Laporan</Judul>
      <Angka items={[[list.length, 'Janji', `di luar ${minggu.length - list.length} yang dibatalkan`], [persen(list.length, total), 'Slot terisi', `${list.length} dari ${total} slot`], [persen(lewat.length - absen, lewat.length), 'Hadir', lewat.length ? `${lewat.length - absen} dari ${lewat.length} yang sudah lewat` : 'belum ada yang lewat'], [absen, 'Tidak hadir', 'pada minggu ini']]} />
      <div className="mb-3 mt-7 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold tracking-tight text-pinus">Rincian</h2><Segmen label="Tampilan rincian" value={rupa} onChange={setRupa} options={[['grafik', 'Grafik'], ['tabel', 'Tabel']]} /></div>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {kartu.map(([judul, G, rows, catatan]) => <Card key={judul} className="rounded-2xl p-5 pb-9 sm:p-6 sm:pb-10"><h3 className="judul-kartu">{judul}</h3>{rupa === 'tabel' ? <Angkanya rows={rows} /> : <G rows={rows} />}{catatan && rupa === 'grafik' ? <p className="mt-3 text-[13px] text-mute">{catatan}</p> : null}</Card>)}
      </div>
    </>
  )
}

export function Laporan() {
  const data = useData()
  return data ? <Isi data={data} /> : <SkeletonList n={3} h="h-40" />
}
