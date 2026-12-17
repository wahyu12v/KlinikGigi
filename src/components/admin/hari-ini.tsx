'use client'

import { Check, DoorOpen, Plus, Printer } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import Link from 'next/link'
import { useState } from 'react'
import { getSlots, praktik } from '@/lib/booking/slots'
import type { Appointment } from '@/lib/types'
import { hariKe, jamDari, keMs, keMenit, tambahHari, tglPanjang, tglSedang } from '@/lib/waktu'
import { dokter, layanan, useData, type Data } from '../data'
import { Gulir, PEGAS_LEMBUT } from '../efek'
import { Avatar } from '../gambar'
import { PetaGigi } from '../peta-gigi'
import { Button, ButtonLink, Card, cx, Kosong, Skeleton, SkeletonList, StatusChip } from '../ui'
import { AksiJanji, BarisPonsel, baruMasuk, bisaTandai, Dok, Judul, Nama, Tabel, urutWaktu, useJanji } from './bagian'

export const Angka = ({ items }: { items: [string | number, string, string][] }) => (
  <dl className="urut mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
    {items.map(([n, l, s]) => (
      <Card key={l} className="flex flex-col p-4 sm:p-5"><dt className="text-[14.5px] font-semibold text-pinus">{l}</dt><dd className="mt-2"><span className="text-[34px] font-extrabold leading-none tracking-tight text-pinus lg:text-[40px]"><Gulir mulai>{n}</Gulir></span><span className="mt-1.5 block text-[13.5px] text-mute">{s}</span></dd></Card>
    ))}
  </dl>
)

/** Pasien berikutnya. Ini yang paling sering dicari staf, jadi tindakannya langsung di sini. */
function Berikutnya({ data: { d, now }, a, bareng }: { data: Data; a?: Appointment; bareng: Appointment[] }) {
  const { buka, selesai, busy } = useJanji()
  if (!a) return <div className="flex h-full flex-col justify-center rounded-2xl bg-mint p-6 lg:p-8"><h2 className="text-2xl font-bold tracking-tight text-pinus">Tidak ada pasien lagi hari ini</h2><p className="mt-2 max-w-[44ch]">Semua janji hari ini sudah lewat. Pastikan statusnya sudah ditandai di daftar bawah.</p></div>
  const menit = keMenit(a.time) - keMenit(jamDari(now))
  const lama = menit < 60 ? `${menit} menit lagi` : `${Math.floor(menit / 60)} jam ${menit % 60 ? `${menit % 60} menit ` : ''}lagi`
  return (
    <section aria-labelledby="berikutnya" className="flex h-full justify-between gap-4 rounded-2xl bg-mint p-5 sm:p-7">
      <div className="flex min-w-0 flex-1 flex-col">
        <p id="berikutnya" className="font-semibold text-pinus">Pasien berikutnya, {lama}</p>
        <p className="mt-1 text-[60px] font-extrabold leading-none tracking-[-.04em] text-pinus lg:text-[76px]"><Gulir mulai>{a.time}</Gulir></p>
        <Link href={`/admin/janji/${a.code}`} className="mt-4 w-fit text-2xl font-bold leading-tight tracking-tight text-pinus underline-offset-4 hover:underline">{a.patientName}</Link>
        <p className="mt-1 flex items-center gap-2"><Avatar id={a.doctorId} size={28} className="rounded-full" />{layanan(d, a.serviceId).short}, {dokter(d, a.doctorId).short}</p>
        {a.complaint ? <p className="mt-2 max-w-[48ch] text-[15px]">“{a.complaint}”</p> : null}
        {bareng.length ? <p className="mt-3 max-w-[52ch] text-[15px]">Di jam yang sama: {bareng.map((x, i) => <span key={x.code}>{i ? ', ' : ''}<Link href={`/admin/janji/${x.code}`} className="font-semibold underline underline-offset-2">{x.patientName}</Link> ({dokter(d, x.doctorId).short})</span>)}</p> : null}
        <div className="tanpa-cetak mt-auto flex flex-wrap gap-2 pt-5">
          <Button size="kecil" look="ajak" icon={Check} busy={busy && 'Menyimpan…'} aria-label={`Tandai ${a.patientName} selesai`} onClick={() => selesai(a)}>Tandai Selesai</Button>
          <Button size="kecil" look="putih" aria-label={`Tandai ${a.patientName} tidak hadir`} onClick={() => buka('absen', a)}>Tidak Hadir</Button>
          <Button size="kecil" look="putih" onClick={() => buka('ubah', a)}>Ubah Jadwal</Button>
        </div>
      </div>
      {a.teeth.length ? <div className="shrink-0 self-center text-center max-sm:hidden"><PetaGigi polos value={a.teeth} width={128} /><p className="mt-1 text-sm font-semibold text-pinus">Gigi {a.teeth.join(', ')}</p></div> : null}
    </section>
  )
}

/** Semua jam praktik hari ini. Jam kosong bisa langsung diisi. */
function PapanSlot({ data: { d, now, today }, semua }: { data: Data; semua: Appointment[] }) {
  const { buka } = useJanji()
  const baris = d.doctors.filter(x => praktik(d, x, today)).map(x => ({ x, slots: getSlots(d, x, today, now, { minHours: 0 }).map(s => ({ ...s, a: semua.find(a => a.doctorId === x.id && a.time === s.time) })) }))
  const total = baris.reduce((n, b) => n + b.slots.length, 0)
  const isi = baris.reduce((n, b) => n + b.slots.filter(s => s.a).length, 0)
  const kotak = 'flex h-9 items-center justify-center rounded-md text-[13px] font-semibold'
  return (
    <Card className="rounded-2xl p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3"><h2 className="judul-kartu">Slot hari ini</h2><p className="text-sm text-mute"><b className="font-bold text-pinus"><Gulir>{isi}</Gulir></b> dari {total} terisi</p></div>
      <div className="mt-4 space-y-4">
        {baris.map(({ x, slots }) => (
          <div key={x.id}>
            <p className="mb-1.5 flex items-center gap-2 text-sm font-semibold"><Avatar id={x.id} size={24} className="rounded-full" />{x.short}</p>
            <div className="urut grid grid-cols-6 gap-1">
              {slots.map(s => s.a
                ? <button key={s.time} type="button" onClick={() => buka('cepat', s.a!)} aria-label={`${s.time}, ${s.a.patientName}`} title={s.a.patientName} className={cx(kotak, 'transition-colors', s.a.status === 'terkonfirmasi' ? 'bg-teal text-white hover:bg-teal-2' : 'bg-mint text-pinus hover:bg-mint-2')}>{s.time}</button>
                : s.status === 'kosong'
                  ? <Link key={s.time} href={`/admin/janji/baru?dokter=${x.id}&tanggal=${today}&jam=${s.time}`} aria-label={`Buat janji ${s.time} ${x.short}`} className={cx(kotak, 'border border-dashed border-teal text-teal transition-colors hover:bg-embun')}>{s.time}</Link>
                  : <span key={s.time} className={cx(kotak, 'bg-off font-medium text-offtext')}>{s.time}</span>)}
            </div>
          </div>
        ))}
      </div>
      <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-mute">{[['bg-teal', 'Akan datang'], ['bg-mint', 'Sudah ditangani'], ['border border-dashed border-teal', 'Kosong, klik untuk mengisi'], ['bg-off', 'Lewat']].map(([k, l]) => <li key={l} className="flex items-center gap-1.5"><i aria-hidden className={cx('size-3 rounded', k)} />{l}</li>)}</ul>
    </Card>
  )
}

function Isi({ data }: { data: Data }) {
  const { d, now, today } = data
  const { buka, selesai, busy } = useJanji()
  const [kode, setKode] = useState('')
  const hadir = d.doctors.filter(x => praktik(d, x, today))
  const semua = d.appointments.filter(a => a.date === today && a.status !== 'dibatalkan').sort(urutWaktu)

  if (!hadir.length && !semua.length) {
    let n = tambahHari(today, 1)
    while (!d.doctors.some(x => praktik(d, x, n)) && n < tambahHari(today, 60)) n = tambahHari(n, 1)
    const awal = d.doctors.filter(x => praktik(d, x, n)).sort((a, b) => a.schedule[hariKe(n)]![0].localeCompare(b.schedule[hariKe(n)]![0]))[0]
    return (
      <>
        <Judul sub={hariKe(today) ? 'Klinik tutup hari ini' : 'Klinik tutup setiap hari Minggu'} aksi={<ButtonLink href="/admin/janji/baru" size="kecil" icon={Plus}>Buat Janji</ButtonLink>}>{tglPanjang(today)}</Judul>
        <Card className="rounded-2xl py-10"><Kosong icon={DoorOpen} title="Tidak ada kunjungan hari ini" action={<ButtonLink look="garis" href={`/admin/kalender?tanggal=${n}`}>Lihat {tglSedang(n)}</ButtonLink>}>{awal && `Praktik berikutnya ${tglSedang(n)}, mulai pukul ${awal.schedule[hariKe(n)]![0]} dengan ${awal.short}.`}</Kosong></Card>
      </>
    )
  }

  const hitung = (s: string) => semua.filter(a => a.status === s).length
  const depan = semua.filter(a => a.status === 'terkonfirmasi')
  const berikut = depan.find(a => keMs(a.date, a.time) > now)
  const absen = semua.filter(a => a.status === 'tidak_hadir')
  const lewat = semua.filter(a => a !== berikut && !(a.status === 'terkonfirmasi' && berikut && a.time >= berikut.time))
  const barisan = [...(berikut ? [[`Juga pukul ${berikut.time}`, depan.filter(a => a.time === berikut.time && a !== berikut)], ['Setelah itu', depan.filter(a => a.time > berikut.time)]] : []), ['Sudah lewat', lewat]] as [string, typeof semua][]

  return (
    <>
      <Judul sub={`Pukul ${jamDari(now)} WIB. ${hadir.length} dokter praktik hari ini.`} aksi={<><Button look="garis" size="kecil" icon={Printer} onClick={() => print()} className="max-lg:hidden">Cetak Daftar</Button><ButtonLink href="/admin/janji/baru" size="kecil" icon={Plus}>Buat Janji</ButtonLink></>}>{tglPanjang(today)}</Judul>
      <div className="tanpa-cetak mb-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="relative"><AnimatePresence mode="popLayout" initial={false}>
          <m.div key={berikut?.code ?? ''} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60, transition: { duration: .2 } }} transition={PEGAS_LEMBUT} className="h-full w-full">
            <Berikutnya data={data} a={berikut} bareng={berikut ? depan.filter(a => a.time === berikut.time && a !== berikut) : []} />
          </m.div>
        </AnimatePresence></div>
        {hadir.length ? <PapanSlot data={data} semua={semua} /> : null}
      </div>
      <Angka items={[[semua.length, 'Janji hari ini', semua.length ? `janji pertama ${semua[0].time}` : 'belum ada'], [hitung('selesai'), 'Selesai', `dari ${semua.length} janji`], [depan.length, 'Belum selesai', berikut ? `berikutnya ${berikut.time}` : 'tidak ada yang akan datang'], [absen.length, 'Tidak hadir', absen.length ? 'perlu dihubungi' : 'semua datang']]} />
      <AnimatePresence initial={false}>{absen.length ? (
        <m.section key="absen" initial={{ opacity: 0, height: 0, marginBottom: 0 }} animate={{ opacity: 1, height: 'auto', marginBottom: 20 }} exit={{ opacity: 0, height: 0, marginBottom: 0 }} transition={PEGAS_LEMBUT} className="tanpa-cetak overflow-hidden rounded-xl bg-warnb"><div className="p-4 sm:px-5">
          <h2 className="judul-kartu">Perlu tindakan</h2>
          {absen.map(a => <p key={a.code} className="mt-1 flex flex-wrap items-center gap-x-3 text-[15px]"><span><b className="font-semibold">{a.patientName}</b> tidak hadir pukul {a.time}.</span><Link href={`/admin/janji/baru?dari=${a.code}`} className="inline-flex min-h-9 items-center font-semibold text-teal underline underline-offset-2">Buat jadwal baru</Link></p>)}
        </div></m.section>
      ) : null}</AnimatePresence>
      <div className="max-lg:hidden print:block">
        <Tabel head={['Jam', 'Pasien', 'Dokter', 'Layanan', 'Status', '']}>
          {semua.map(a => (
            <tr key={a.code} className={cx(baruMasuk(a, now) && 'animate-baru')}>
              <td className="text-[15px] font-bold text-pinus">{a.time}</td><td><Nama a={a} /></td><td><Dok data={data} id={a.doctorId} /></td><td>{layanan(d, a.serviceId).short}</td><td><StatusChip status={a.status} /></td>
              <td className="tanpa-cetak text-right">{bisaTandai(a, today)
                ? <span className="inline-flex gap-1.5"><Button size="kecil" look="lembut" className="px-3!" icon={Check} aria-label={`Tandai ${a.patientName} selesai`} disabled={busy && kode !== a.code} busy={busy && kode === a.code && 'Selesai…'} onClick={() => { setKode(a.code); selesai(a) }}>Selesai</Button><Button size="kecil" look="garis" className="px-3!" aria-label={`Tandai ${a.patientName} tidak hadir`} onClick={() => buka('absen', a)}>Tidak hadir</Button></span>
                : <Link href={`/admin/janji/${a.code}`} className="whitespace-nowrap py-2 font-semibold text-teal hover:underline">Lihat detail</Link>}</td>
            </tr>
          ))}
          {!semua.length && <tr><td colSpan={6} className="py-10! text-center text-mute">Belum ada janji hari ini.</td></tr>}
        </Tabel>
      </div>
      <div className="space-y-5 lg:hidden print:hidden">
        {barisan.filter(b => b[1].length).map(([t, l]) => <section key={t}><h2 className="judul-kartu mb-2">{t}</h2><Card className="overflow-hidden">{l.map(a => <BarisPonsel key={a.code} data={data} a={a} />)}</Card></section>)}
        {!semua.length && <Card className="p-6 text-center text-mute">Belum ada janji hari ini.</Card>}
      </div>
    </>
  )
}

export function HariIni() {
  const data = useData()
  if (!data) return <><Skeleton className="mb-2 h-9 w-80" /><Skeleton className="mb-6 h-4 w-56" /><div className="mb-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]"><Skeleton className="h-[330px] rounded-2xl" /><Skeleton className="h-[330px] rounded-2xl" /></div><SkeletonList n={5} h="h-14" /></>
  return <AksiJanji><Isi data={data} /></AksiJanji>
}
