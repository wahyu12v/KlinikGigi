'use client'

import { CalendarPlus, Navigation } from 'lucide-react'
import { useState } from 'react'
import { showPhone } from '@/lib/booking/rules'
import { batasUbah, bisaDiubah } from '@/lib/booking/slots'
import { waktuPengingat } from '@/lib/pesan'
import { unduhIcs } from '@/lib/unduh'
import type { Appointment, Clinic } from '@/lib/types'
import { jamDari, keMs, saat, tanggalDari, tglPanjang, tglSedang } from '@/lib/waktu'
import { dokter, layanan, useData } from '../data'
import { Berbagi } from '../efek'
import { Avatar } from '../gambar'
import { ringkasGigi } from '../peta-gigi'
import { Alert, Button, ButtonLink, KV, StatusChip } from '../ui'
import { BatalPasien, Kembali, Muat, PerluCocok, petaUrl, rentang, tempat } from './bagian'
import { Tiket } from './tiket'

export function Riwayat({ d, a, now }: { d: Clinic; a: Appointment; now: number }) {
  const ingat = waktuPengingat(d, a)
  const tercatat = a.history.some(h => h.action === 'Pengingat tercatat')
  const depan = a.status === 'terkonfirmasi' && !tercatat && ingat > now
  const items = [...a.history, ...(!depan && !tercatat && ingat <= now && ingat > a.createdAt && a.status !== 'dibatalkan' ? [{ at: ingat, action: 'Pengingat tercatat', note: 'Simulasi' }] : [])].sort((x, y) => y.at - x.at)
  return (
    <ol className="space-y-4 border-l-2 border-mint-2 pl-5 text-[14.5px]">
      {depan && <li className="relative"><i aria-hidden className="absolute -left-[27px] top-1.5 size-3 rounded-full border-2 border-teal bg-white" /><b className="font-semibold">Pengingat dijadwalkan</b><p className="text-mute">{saat(ingat)}</p></li>}
      {items.map((h, i) => <li key={i} className="relative"><i aria-hidden className="absolute -left-[27px] top-1.5 size-3 rounded-full bg-teal" /><b className="font-semibold">{h.action}</b><p className="text-mute">{saat(h.at)}{h.note && <span className="block">{h.note}</span>}</p></li>)}
    </ol>
  )
}

export function DetailJanji({ kode }: { kode: string }) {
  const data = useData()
  const [batal, setBatal] = useState(false)
  if (!data) return <Muat />
  const { d, now } = data
  const a = d.mine.includes(kode) ? d.appointments.find(x => x.code === kode) : undefined
  if (!a) return <PerluCocok kode={kode} />
  const boleh = bisaDiubah(a, d.settings, now)
  const batas = batasUbah(a, d.settings)
  const akhir = a.history.at(-1)
  const depan = a.status === 'terkonfirmasi' && keMs(a.date, a.time) > now
  return (
    <div className="mx-auto max-w-[1264px] px-4 py-5 sm:px-6 lg:py-8">
      <Kembali href="/janji-saya">Janji Saya</Kembali>
      <div className="mt-2 grid items-start gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
        <div>
          <Berbagi nama={`tiket-${a.code}`}><div><Tiket judul="h1" kode={a.code} redup={a.status === 'dibatalkan'} aksi={<StatusChip status={a.status} />}>
            {a.status === 'dibatalkan' && akhir ? <Alert tone="bad" className="mt-3" title="Janji dibatalkan">{saat(akhir.at)}.{akhir.note && ` Alasan: ${akhir.note}.`}</Alert> : null}
            <div className="my-4 flex items-center gap-4"><Avatar id={a.doctorId} size={72} className="rounded-xl" /><div><b className="text-lg font-bold leading-tight tracking-tight text-pinus">{dokter(d, a.doctorId).name}</b><p className="text-[15px] text-mute">{layanan(d, a.serviceId).name}</p></div></div>
            <KV rows={[['Waktu', <span key="w" className={a.status === 'dibatalkan' ? 'line-through' : ''}>{tglPanjang(a.date)}, {rentang(a, d)}</span>], ['Pasien', a.patientName], ['WhatsApp', showPhone(a.phone)], ['Keluhan', [a.complaint, ringkasGigi(a.teeth)].filter(Boolean).join(' ') || 'Tidak diisi'], ['Tempat', tempat(d)]]} />
          </Tiket></div></Berbagi>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {depan && <>
              {boleh && <ButtonLink href={`/janji-saya/${a.code}/ubah`}>Ubah Jadwal</ButtonLink>}
              <Button look="garis" icon={CalendarPlus} onClick={() => unduhIcs(d, a)}>Simpan ke Kalender</Button>
              <a href={petaUrl(d)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-pinus ring-1 ring-inset ring-edge hover:bg-embun lg:hidden"><Navigation size={18} aria-hidden />Petunjuk Arah</a>
              {boleh && <Button look="hapus" className="sm:ml-auto" onClick={() => setBatal(true)}>Batalkan Janji</Button>}
            </>}
            {a.status !== 'terkonfirmasi' && <ButtonLink href={`/janji-temu?layanan=${a.serviceId}&dokter=${a.doctorId}`} look="ajak">Buat Janji Lagi</ButtonLink>}
          </div>
        </div>
        <aside>
          {depan && (boleh
            ? <Alert tone="tenang" title={`Bisa diubah sampai ${tglSedang(tanggalDari(batas))}, ${jamDari(batas)} WIB`}>Setelah itu, hubungi pendaftaran di {d.settings.phone}.</Alert>
            : <Alert title="Batas perubahan online sudah lewat">Untuk mengubah atau membatalkan, hubungi pendaftaran di {d.settings.phone}.</Alert>)}
          <h2 className="mb-3 mt-7 judul-kartu first:mt-0">Riwayat</h2>
          <Riwayat d={d} a={a} now={now} />
        </aside>
      </div>
      <BatalPasien a={a} open={batal} onClose={() => setBatal(false)} />
    </div>
  )
}
