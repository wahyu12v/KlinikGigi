'use client'

import { Bell, CalendarPlus, Copy, Printer } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { daftarPesan, waktuPengingat } from '@/lib/pesan'
import { unduhIcs } from '@/lib/unduh'
import { saat, tglPanjang } from '@/lib/waktu'
import { dokter, layanan, useData } from '../data'
import { Berbagi } from '../efek'
import { Alert, Button, ButtonLink, cx, KV } from '../ui'
import { Gelembung, Muat, PerluCocok, rentang, tempat } from './bagian'
import { Tiket } from './tiket'

export function Konfirmasi({ kode }: { kode: string }) {
  const data = useData()
  const baru = useSearchParams().has('baru')
  const [salin, setSalin] = useState('')
  const judul = useRef<HTMLHeadingElement>(null)
  const siap = !!data
  useEffect(() => { if (siap && baru) judul.current?.focus({ preventScroll: true }) }, [siap, baru])
  if (!data) return <Muat />
  const { d, now } = data
  const a = d.mine.includes(kode) ? d.appointments.find(x => x.code === kode) : undefined
  if (!a) return <PerluCocok kode={kode} />

  const aktif = a.status === 'terkonfirmasi'
  const ingat = waktuPengingat(d, a)
  const salinKode = async () => {
    try { await navigator.clipboard.writeText(a.code); setSalin('Tersalin') } catch { setSalin('Salin manual') }
    setTimeout(() => setSalin(''), 2000)
  }
  return (
    <div className="mx-auto grid max-w-[1264px] items-start gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_390px] lg:gap-16 lg:py-12">
      <div>
        {aktif ? (
          <Berbagi nama="tanda-jadi"><svg viewBox="0 0 56 56" width="64" height="64" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="28" cy="28" r="26" className={cx('fill-mint', baru && 'animate-isi')} />
            <circle cx="28" cy="28" r="26" strokeWidth="2.5" pathLength="1" strokeDasharray="1" transform="rotate(-90 28 28)" className={cx('stroke-teal', baru && 'animate-garis')} />
            <path d="M18 28.5L25 35.5L38.5 21.5" strokeWidth="3.8" pathLength="1" strokeDasharray="1" className={cx('stroke-teal', baru && 'animate-centang')} />
          </svg></Berbagi>
        ) : null}
        <div className={cx(baru && 'animate-judul')}>
          <h1 ref={judul} tabIndex={-1} className="judul-halaman mt-4 outline-none">{aktif ? 'Janji temu Anda terkonfirmasi' : 'Janji ini sudah tidak aktif'}</h1>
          <p className="mt-2 text-[17px] text-mute">Simpan kode ini untuk mengecek atau mengubah jadwal.</p>
        </div>
        <Berbagi nama={`tiket-${a.code}`}><div className={cx('mt-7', baru && 'animate-kode')}><Tiket kode={a.code} redup={!aktif} aksi={<Button look="putih" size="kecil" icon={Copy} onClick={salinKode} className="tanpa-cetak shrink-0"><span aria-live="polite">{salin || 'Salin Kode'}</span></Button>}>
          <KV rows={[['Pasien', a.patientName], ['Dokter', dokter(d, a.doctorId).name], ['Waktu', `${tglPanjang(a.date)}, ${rentang(a, d)}`], ['Layanan', layanan(d, a.serviceId).name], ['Tempat', tempat(d)]]} />
        </Tiket></div></Berbagi>
        <div className="tanpa-cetak mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {aktif ? <Button icon={CalendarPlus} onClick={() => unduhIcs(d, a)}>Simpan ke Kalender</Button> : null}
          <ButtonLink href={`/janji-saya/${a.code}`} look="garis">Ubah atau Batalkan</ButtonLink>
          <Button look="garis" icon={Printer} onClick={() => print()}>Cetak</Button>
        </div>
      </div>
      <section className="tanpa-cetak">
        <h2 className="judul-kartu">Pesan WhatsApp</h2>
        <p className="mb-3 text-[14.5px] text-mute">Simulasi. Pesan tidak benar-benar dikirim.</p>
        <div className="rounded-2xl bg-wa p-4"><Gelembung {...daftarPesan(d, a, now)[0]} /></div>
        {aktif && ingat > now && <p className="mt-4 flex gap-2 text-[15px]"><Bell size={19} className="mt-0.5 shrink-0 text-teal" aria-hidden />Pengingat dijadwalkan {saat(ingat)} WIB</p>}
        <Alert tone="tenang" className="mt-5" title="Persiapan kunjungan">Bawa kartu identitas. Sikat gigi sebelum datang, dan sampaikan alergi obat ke dokter.</Alert>
      </section>
    </div>
  )
}
