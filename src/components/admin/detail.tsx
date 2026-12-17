'use client'

import { Check, FileQuestionMark } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { updateNote } from '@/lib/api'
import { showPhone } from '@/lib/booking/rules'
import { daftarPasien } from '@/lib/pasien'
import { daftarPesan } from '@/lib/pesan'
import { toast } from '@/lib/store'
import type { Appointment, Source } from '@/lib/types'
import { tglPanjang } from '@/lib/waktu'
import { Gelembung, Kembali, rentang } from '../booking/bagian'
import { Riwayat } from '../booking/detail'
import { dokter, layanan, useAksi, useData, type Data } from '../data'
import { Berbagi } from '../efek'
import { PetaGigi } from '../peta-gigi'
import { Button, ButtonLink, Card, Kosong, KV, SkeletonList, StatusChip, Textarea } from '../ui'
import { AksiJanji, bisaTandai, Judul, useJanji } from './bagian'

const ASAL: Record<Source, string> = { situs: 'dibuat pasien dari situs', telepon: 'dicatat staf lewat telepon', langsung: 'dicatat staf, pasien datang langsung', whatsapp: 'dicatat staf dari WhatsApp', contoh: 'data contoh' }

function Catatan({ a }: { a: Appointment }) {
  const [edit, setEdit] = useState(false)
  const [isi, setIsi] = useState(a.staffNote ?? '')
  const { busy, jalankan } = useAksi()
  return (
    <Card className="p-5"><h2 className="judul-kartu">Catatan staf</h2>
      {edit ? <div className="mt-2 space-y-3"><Textarea label="Catatan staf" hideLabel autoFocus value={isi} onChange={e => setIsi(e.target.value)} maxLength={300} hint="Hanya terlihat di panel." /><div className="flex gap-2"><Button size="kecil" busy={busy && 'Menyimpan…'} onClick={() => jalankan(async () => { await updateNote(a.code, isi); setEdit(false); toast({ kind: 'ok', title: 'Catatan disimpan' }) })}>Simpan Catatan</Button><Button size="kecil" look="garis" onClick={() => { setIsi(a.staffNote ?? ''); setEdit(false) }}>Batal</Button></div></div>
        : <>{a.staffNote && <p className="mt-2 whitespace-pre-line break-words rounded-lg bg-mist p-3 text-sm">{a.staffNote}</p>}<button type="button" onClick={() => setEdit(true)} className="mt-1 min-h-10 text-sm font-semibold text-teal hover:underline">{a.staffNote ? 'Ubah catatan' : 'Tambah catatan'}</button></>}
    </Card>
  )
}

function Isi({ data, a }: { data: Data; a: Appointment }) {
  const { d, now, today } = data
  const { buka, selesai, busy } = useJanji()
  const pasien = daftarPasien(d, now).find(p => p.list.some(x => x.code === a.code))!
  return (
    <>
      <Kembali href="/admin/janji">Semua Janji</Kembali>
      <Judul sub={`${a.code}, ${ASAL[a.source]}`} aksi={<>
        {a.status === 'terkonfirmasi' && <><Button look="hapus" size="kecil" onClick={() => buka('batal', a)}>Batalkan</Button><Button look="garis" size="kecil" onClick={() => buka('ubah', a)}>Ubah Jadwal</Button></>}
        {bisaTandai(a, today) && <><Button look="garis" size="kecil" onClick={() => buka('absen', a)}>Tidak Hadir</Button><Button size="kecil" icon={Check} busy={busy && 'Menyimpan…'} onClick={() => selesai(a)}>Tandai Selesai</Button></>}
        {a.status !== 'terkonfirmasi' && <ButtonLink size="kecil" look="garis" href={`/admin/janji/baru?dari=${a.code}`}>Buat Janji Lagi</ButtonLink>}
      </>}><Berbagi nama={`pasien-${a.code}`} teks><span className="inline-block">{a.patientName}</span></Berbagi></Judul>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card><div className="flex items-center justify-between"><h2 className="judul-kartu">Kunjungan</h2><StatusChip status={a.status} /></div>
            <KV className="mt-2" rows={[['Waktu', `${tglPanjang(a.date)}, ${rentang(a, d)}`], ['Dokter', dokter(d, a.doctorId).name], ['Layanan', layanan(d, a.serviceId).name], ['WhatsApp', showPhone(a.phone)], ['Pasien', <Link key="p" href={`/admin/pasien/${pasien.id}`} className="font-semibold text-teal hover:underline">{pasien.kunjungan ? `${pasien.kunjungan} kunjungan sebelumnya` : 'Kunjungan pertama'}</Link>]]} />
          </Card>
          <Card><h2 className="judul-kartu">Keluhan</h2><div className="mt-3 flex flex-wrap gap-6"><div className="min-w-[200px] flex-1 text-[15px]"><p className="break-words">{a.complaint ?? <span className="text-mute">Pasien tidak menulis keluhan.</span>}</p>{!!a.teeth.length && <><p className="mt-4 text-sm text-mute">Posisi yang ditunjuk pasien</p><b className="font-semibold">Gigi {a.teeth.join(', ')}</b></>}</div>{!!a.teeth.length && <PetaGigi value={a.teeth} width={150} />}</div></Card>
          <Card><h2 className="judul-kartu">Pesan untuk pasien</h2><p className="text-sm text-mute">Simulasi. Tidak ada pesan yang benar-benar dikirim.</p>
            <div className="mt-3 grid gap-3 lg:grid-cols-2">{daftarPesan(d, a, now).map(p => <div key={p.judul} className="rounded-lg bg-wa p-3"><p className="mb-2 text-[13px] font-semibold">{p.judul}{p.nanti && <span className="font-normal">, terjadwal</span>}</p><Gelembung {...p} /></div>)}</div>
          </Card>
        </div>
        <div className="space-y-5"><Card className="p-5"><h2 className="mb-4 judul-kartu">Riwayat</h2><Riwayat d={d} a={a} now={now} /></Card><Catatan key={a.code} a={a} /></div>
      </div>
    </>
  )
}

export function DetailStaf({ kode }: { kode: string }) {
  const data = useData()
  if (!data) return <SkeletonList n={3} h="h-40" />
  const a = data.d.appointments.find(x => x.code === kode)
  if (!a) return <Card className=""><Kosong icon={FileQuestionMark} title="Janji tidak ditemukan" action={<ButtonLink href="/admin/janji" look="garis">Buka Semua Janji</ButtonLink>}>Kode {kode} tidak ada, mungkin terhapus saat demo diatur ulang.</Kosong></Card>
  return <AksiJanji><Isi data={data} a={a} /></AksiJanji>
}
