'use client'

import { CalendarDays, ChevronRight, Plus, UserRound } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { maskPhone, showPhone } from '@/lib/booking/rules'
import { cocok, daftarPasien, inisial, type Pasien } from '@/lib/pasien'
import { tglAngka, tglPendek, tglSedang } from '@/lib/waktu'
import { Kembali } from '../booking/bagian'
import { dokter, layanan, useData, type Data } from '../data'
import { PetaGigi } from '../peta-gigi'
import { Button, ButtonLink, Card, Chip, Input, Kosong, KV, SkeletonList, StatusChip } from '../ui'
import { Baris, Dok, Judul, Tabel } from './bagian'

const Inisial = ({ n }: { n: string }) => <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mint text-[13px] font-bold text-pinus">{inisial(n)}</span>
const berikut = (p: Pasien) => p.berikut && `${tglPendek(p.berikut.date)}, ${p.berikut.time}`
const PER = 12

export function DaftarPasien() {
  const data = useData()
  const [q, setQ] = useState('')
  const [banyak, setBanyak] = useState(PER)
  if (!data) return <SkeletonList n={8} h="h-14" />
  const list = daftarPasien(data.d, data.now).filter(p => cocok({ patientName: p.name, phone: p.phone }, q))
  const tampil = list.slice(0, banyak)
  return (
    <>
      <Judul sub={`${list.length} pasien, diurutkan menurut aktivitas terbaru`} aksi={<Input label="Cari pasien" hideLabel type="search" wrap="w-full sm:w-[280px]" placeholder="Nama atau nomor WhatsApp…" value={q} onChange={e => { setQ(e.target.value); setBanyak(PER) }} />}>Pasien</Judul>
      {list.length ? <>
        <div className="max-lg:hidden"><Tabel head={['Nama', 'WhatsApp', 'Kunjungan', 'Janji berikutnya', 'Tidak hadir', '']}>
          {tampil.map(p => <Baris key={p.id} className="hover:bg-mist"><td><span className="flex items-center gap-3"><Inisial n={p.name} /><Link href={`/admin/pasien/${p.id}`} className="font-semibold hover:text-teal hover:underline">{p.name}</Link></span></td><td className="whitespace-nowrap">{maskPhone(p.phone)}</td><td>{p.kunjungan ? `${p.kunjungan} kali` : <span className="text-mute">Belum pernah</span>}</td><td>{berikut(p) ?? <span className="text-mute">Belum ada</span>}</td><td>{p.absen ? <Chip tone="warn">{p.absen} kali</Chip> : <span className="text-mute">Tidak pernah</span>}</td><td><Link href={`/admin/pasien/${p.id}`} aria-label={`Buka ${p.name}`} className="flex size-9 items-center justify-center text-mute"><ChevronRight size={17} /></Link></td></Baris>)}
        </Tabel></div>
        <Card className="divide-y divide-line overflow-hidden lg:hidden">{tampil.map(p => <Link key={p.id} href={`/admin/pasien/${p.id}`} className="flex items-center gap-3 px-3.5 py-3 hover:bg-mist"><Inisial n={p.name} /><span className="min-w-0 flex-1 text-[13px] text-mute"><b className="block truncate text-[15px] font-semibold text-ink">{p.name}</b>{berikut(p) ? `Berikutnya ${berikut(p)}` : `${p.kunjungan} kunjungan`}</span>{!!p.absen && <Chip tone="warn">{p.absen} absen</Chip>}<ChevronRight size={18} className="text-mute" aria-hidden /></Link>)}</Card>
        {list.length > banyak && <div className="mt-4 text-center"><Button look="garis" onClick={() => setBanyak(banyak + PER * 2)}>Tampilkan Lebih Banyak</Button></div>}
      </> : <Card className=""><Kosong icon={UserRound} title="Pasien tidak ditemukan" action={<ButtonLink look="garis" href={`/admin/janji/baru?nama=${encodeURIComponent(q)}`}>Buat Janji untuk Pasien Baru</ButtonLink>}>Pasien masuk ke daftar ini setelah punya janji pertama.</Kosong></Card>}
    </>
  )
}

function Isi({ data, p }: { data: Data; p: Pasien }) {
  const { d } = data
  const riwayat = p.list.filter(a => a !== p.berikut)
  const gigi = new Map<number, string>()
  for (const a of p.list) if (a.status === 'selesai') for (const g of a.teeth) if (!gigi.has(g)) gigi.set(g, `${layanan(d, a.serviceId).short}, ${tglPendek(a.date).slice(5)}`)
  const daftar = [...gigi].sort((a, b) => a[0] - b[0])
  return (
    <>
      <Kembali href="/admin/pasien">Pasien</Kembali>
      <Judul sub={`${showPhone(p.phone)}, ${p.kunjungan} kunjungan selesai`} aksi={<ButtonLink size="kecil" icon={Plus} href={`/admin/janji/baru?dari=${p.list[0].code}`}>Buat Janji</ButtonLink>}>{p.name}</Judul>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_300px]">
        <div>
          <Card className="flex flex-wrap items-center gap-4 p-5"><CalendarDays size={26} className="text-teal" aria-hidden /><div className="min-w-[200px] flex-1"><p className="text-sm text-mute">Janji berikutnya</p>{p.berikut ? <><Link href={`/admin/janji/${p.berikut.code}`} className="font-semibold hover:text-teal hover:underline">{tglSedang(p.berikut.date)}, {p.berikut.time}, {layanan(d, p.berikut.serviceId).short}</Link><p className="text-sm text-mute">{dokter(d, p.berikut.doctorId).name}</p></> : <b className="font-semibold">Belum ada</b>}</div>{p.berikut && <StatusChip status={p.berikut.status} />}</Card>
          <h2 className="mb-3 mt-6 judul-kartu">Riwayat kunjungan</h2>
          {riwayat.length ? <Tabel head={['Tanggal', 'Layanan', 'Dokter', 'Gigi', 'Status']}>{riwayat.map(a => <tr key={a.code}><td className="whitespace-nowrap"><Link href={`/admin/janji/${a.code}`} className="font-medium text-teal hover:underline">{tglAngka(a.date)}</Link></td><td className="whitespace-nowrap">{layanan(d, a.serviceId).short}</td><td><Dok data={data} id={a.doctorId} /></td><td>{a.teeth.join(', ')}</td><td><StatusChip status={a.status} /></td></tr>)}</Tabel> : <Card className="p-5 text-[15px] text-mute">Ini kunjungan pertamanya.</Card>}
        </div>
        <Card className="p-5"><h2 className="judul-kartu">Gigi yang pernah ditangani</h2><div className="mt-3 flex justify-center"><PetaGigi value={daftar.map(g => g[0])} width={200} /></div>{daftar.length ? <KV className="mt-3" rows={daftar.map(([g, t]) => [`Gigi ${g}`, t])} /> : <p className="mt-3 text-sm text-mute">Belum ada gigi yang tercatat.</p>}<p className="mt-3 text-[13px] text-mute">Diambil dari catatan janji, bukan rekam medis.</p></Card>
      </div>
    </>
  )
}

export function DetailPasien({ id }: { id: string }) {
  const data = useData()
  if (!data) return <SkeletonList n={3} h="h-32" />
  const p = daftarPasien(data.d, data.now).find(x => x.list.some(a => a.code === id))
  return p ? <Isi data={data} p={p} /> : <Card className=""><Kosong icon={UserRound} title="Pasien tidak ditemukan" action={<ButtonLink href="/admin/pasien" look="garis">Buka Daftar Pasien</ButtonLink>}>Datanya mungkin terhapus saat demo diatur ulang.</Kosong></Card>
}
