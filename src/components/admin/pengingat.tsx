'use client'

import { MessageCircle, Pencil, Send } from 'lucide-react'
import { useState } from 'react'
import { markReminder, updateTemplate } from '@/lib/api'
import { isiTemplate, waktuPengingat } from '@/lib/pesan'
import { toast } from '@/lib/store'
import { keMs, saat, tglSedang } from '@/lib/waktu'
import { Gelembung } from '../booking/bagian'
import { useAksi, useData, type Data } from '../data'
import { Alert, Button, Card, Chip, Kosong, Modal, Select, SkeletonList, Textarea } from '../ui'
import { Dok, Judul, Nama, Tabel, urutWaktu } from './bagian'

function Isi({ data }: { data: Data }) {
  const { d, now, today } = data
  const { busy, jalankan } = useAksi()
  const [kirim, setKirim] = useState('')
  const [edit, setEdit] = useState(false)
  const [isi, setIsi] = useState(d.reminderTemplate)
  const depan = d.appointments.filter(a => a.status === 'terkonfirmasi' && keMs(a.date, a.time) > now).sort(urutWaktu)
  const tanggal = [...new Set(depan.map(a => a.date))].slice(0, 12)
  const [pilih, setPilih] = useState(() => tanggal.find(t => t > today) ?? tanggal[0] ?? '')
  const date = tanggal.includes(pilih) ? pilih : tanggal[0]
  const list = depan.filter(a => a.date === date)
  const terkirim = (a: (typeof list)[number]) => a.reminderSent || waktuPengingat(d, a) <= now
  const kurang = ['[nama]', '[jam]', '[kode]'].filter(x => !isi.includes(x))
  return (
    <>
      <Judul sub={`Dibuat ${d.settings.reminderDays} hari sebelum janji, pada jam yang sama.`} aksi={date && <Select label="Tanggal janji" hideLabel wrap="w-[230px]" value={date} onChange={e => setPilih(e.target.value)}>{tanggal.map(t => <option key={t} value={t}>Janji {tglSedang(t)}</option>)}</Select>}>Pengingat WhatsApp</Judul>
      <Alert tone="info" className="mb-4" title="Pengiriman masih simulasi">Tidak ada pesan yang keluar dari demo ini. Koneksi WhatsApp ditambahkan bersama backend.</Alert>
      <div className="grid items-start gap-5 min-[1440px]:grid-cols-[1fr_300px]">
        {list.length ? (
          <Tabel head={['Pasien', 'Janji', 'Dokter', 'Jadwal kirim', 'Status', '']}>
            {list.map(a => <tr key={a.code}><td><Nama a={a} /></td><td>{a.time}</td><td><Dok data={data} id={a.doctorId} /></td><td className="whitespace-nowrap">{saat(waktuPengingat(d, a))}</td><td><Chip tone={terkirim(a) ? 'ok' : 'info'}>{terkirim(a) ? 'Terkirim (simulasi)' : 'Terjadwal'}</Chip></td><td className="text-right">{!terkirim(a) && <Button size="kecil" look="garis" icon={Send} aria-label={`Kirim sekarang ke ${a.patientName}`} disabled={busy && kirim !== a.code} busy={busy && kirim === a.code && 'Kirim…'} onClick={() => { setKirim(a.code); jalankan(async () => { await markReminder(a.code); toast({ kind: 'ok', title: 'Pengingat tercatat terkirim', body: `${a.patientName} (simulasi)` }) }) }}>Kirim</Button>}</td></tr>)}
          </Tabel>
        ) : <Card className=""><Kosong icon={MessageCircle} title="Belum ada pengingat">Pengingat muncul di sini setelah ada janji mendatang.</Kosong></Card>}
        <Card className="p-4"><h2 className="judul-kartu">Isi pesan</h2>
          <div className="mt-3 rounded-lg bg-wa p-3"><p className="rounded-lg bg-white p-3 text-[14.5px] leading-relaxed">{d.reminderTemplate.split(/(\[\w+\])/).map((x, i) => (i % 2 ? <b key={i} className="font-semibold text-teal">{x}</b> : x))}</p></div>
          <p className="mt-3 text-[13.5px] text-mute">Bagian berwarna diisi otomatis dari data janji.</p>
          <Button size="kecil" look="garis" icon={Pencil} className="mt-4 w-full" onClick={() => { setIsi(d.reminderTemplate); setEdit(true) }}>Ubah Isi Pesan</Button>
        </Card>
      </div>
      <Modal open={edit} onClose={() => setEdit(false)} width="sm:max-w-[560px]" title="Ubah isi pesan" desc="Bagian dalam kurung siku diganti otomatis: [nama], [jam], [dokter], [kode]." footer={<><Button look="garis" onClick={() => setEdit(false)}>Batal</Button><Button disabled={!!kurang.length} busy={busy && 'Menyimpan…'} onClick={() => jalankan(async () => { await updateTemplate(isi.trim()); setEdit(false); toast({ kind: 'ok', title: 'Isi pesan disimpan' }) })}>Simpan Isi Pesan</Button></>}>
        <Textarea label="Isi pesan" value={isi} onChange={e => setIsi(e.target.value)} maxLength={400} error={kurang.length ? `Tambahkan ${kurang.join(', ')} supaya pesannya lengkap` : undefined} />
        {list[0] && <div className="mt-4 rounded-lg bg-wa p-3"><p className="mb-2 text-[13px] font-semibold">Contoh untuk {list[0].patientName}</p><Gelembung isi={isiTemplate(isi, d, list[0])} /></div>}
      </Modal>
    </>
  )
}

export function Pengingat() {
  const data = useData()
  return data ? <Isi data={data} /> : <SkeletonList n={6} h="h-14" />
}
