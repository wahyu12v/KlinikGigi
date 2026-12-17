'use client'

import { CalendarDays, Check, ChevronLeft, Clock, MapPin, Stethoscope } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from 'react'
import { createAppointment } from '@/lib/api'
import { BookingError, cekPasien, normalPhone, showPhone, type PasienErrors } from '@/lib/booking/rules'
import { getNextSlot, getSlots, jamSelesai, kosong, type NextSlot } from '@/lib/booking/slots'
import { useUi } from '@/lib/store'
import type { Clinic } from '@/lib/types'
import { tambahHari, tglAngka, tglPanjang, tglPendek, tglSedang } from '@/lib/waktu'
import { dokter, kabarGalat, layanan, rupiah, useData, useLayarLebar, type Data } from '../data'
import { Gulir, PEGAS_LEMBUT } from '../efek'
import { Avatar, IkonLayanan } from '../gambar'
import { adaGigi, PetaGigi, ringkasGigi } from '../peta-gigi'
import { PilihJam, PilihTanggal, tanggalDokter } from '../pilih'
import { Alert, Button, Card, Chip, cx, Input, Modal, Opsi, Select, SisaChip, Skeleton, Textarea, TombolKirim } from '../ui'

type Isi = { serviceId: string; doctorId: string; date: string; time: string; patientName: string; phone: string; complaint: string; teeth: number[] }

// ================= keadaan form, dipakai desktop dan ponsel =================
function useForm({ d, now, today }: Data) {
  const q = useSearchParams()
  const router = useRouter()
  const [f, setF] = useState<Isi>(() => {
    const doctorId = d.doctors.some(x => x.id === q.get('dokter')) ? q.get('dokter')! : ''
    const boleh = (id: string | null) => !!id && d.services.some(s => s.id === id && s.visible) && (!doctorId || dokter(d, doctorId).services.includes(id))
    const satu = doctorId ? dokter(d, doctorId).services.filter(boleh) : []
    const serviceId = boleh(q.get('layanan')) ? q.get('layanan')! : satu.length === 1 ? satu[0] : ''
    const date = doctorId ? tanggalDokter(d, dokter(d, doctorId), today, now).find(t => !t.off && t.date === q.get('tanggal'))?.date ?? '' : ''
    const time = date && getSlots(d, dokter(d, doctorId), date, now).some(s => s.time === q.get('jam') && s.status === 'kosong') ? q.get('jam')! : ''
    // Gigi yang sudah ditunjuk di beranda ikut terbawa.
    const teeth = (q.get('gigi') ?? '').split(',').map(Number).filter(adaGigi)
    return { serviceId, doctorId, date, time, patientName: '', phone: '', complaint: '', teeth }
  })
  const [errors, setErrors] = useState<PasienErrors>({})
  const [gone, setGone] = useState('')
  const [tahap, setTahap] = useState<'isi' | 'periksa' | 'jadi'>('isi')

  const doc = f.doctorId ? dokter(d, f.doctorId) : null
  const pilihan = d.doctors.filter(x => x.services.includes(f.serviceId))
  const slots = doc && f.date ? getSlots(d, doc, f.date, now) : []
  // Tab atau pasien lain bisa mengambil jam yang sedang dipilih sebelum tombol ditekan.
  const diambil = tahap === 'isi' && f.time && slots.find(s => s.time === f.time)?.status !== 'kosong' ? f.time : ''
  const hilang = diambil || gone
  const time = diambil ? '' : f.time

  const set = (u: Partial<Isi>) => {
    const n = { ...f, time, ...u }
    if (u.serviceId && n.doctorId && !dokter(d, n.doctorId).services.includes(u.serviceId)) Object.assign(n, { doctorId: '', date: '', time: '' })
    if (u.doctorId && u.doctorId !== f.doctorId && !u.date) Object.assign(n, { date: '', time: '' })
    if (u.date && u.date !== f.date && !u.time) n.time = ''
    if (u.time || u.date || u.doctorId) setGone('')
    else if (diambil) setGone(diambil)
    if (Object.keys(errors).length) {
      const e = cekPasien(n)
      setErrors(x => Object.fromEntries(Object.keys(x).filter(k => e[k as keyof PasienErrors]).map(k => [k, e[k as keyof PasienErrors]])))
    }
    setF(n)
  }

  const cek = () => {
    const e = cekPasien(f)
    setErrors(e)
    const salah = Object.keys(e)[0]
    if (salah) requestAnimationFrame(() => document.getElementById(salah)?.focus())
    return !salah
  }

  const kirim = async () => {
    if (!cek() || !time || tahap !== 'isi') return
    setTahap('periksa')
    try {
      const a = await createAppointment({ ...f, time, source: 'situs' })
      setTahap('jadi')
      setTimeout(() => router.push(`/janji-temu/${a.code}?baru=1`), 560)
    } catch (e) {
      setTahap('isi')
      if (e instanceof BookingError && e.code === 'SLOT_TERISI') {
        setGone(time)
        setF({ ...f, time: '' })
      } else kabarGalat(e)
    }
  }

  return { d, now, today, f: { ...f, time }, set, doc, pilihan, slots, errors, hilang, tahap, cek, kirim }
}
type Form = ReturnType<typeof useForm>

const terdekat = (d: Clinic, id: string, now: number, from?: string) => getNextSlot(d, [dokter(d, id)], now, from)

/** Pilihan saat tanggal penuh: dokter yang sama di hari lain, atau dokter lain di hari yang sama. */
function saran({ d, f, now, pilihan }: Form): [string, NextSlot][] {
  const sama = terdekat(d, f.doctorId, now, tambahHari(f.date, 1)) ?? terdekat(d, f.doctorId, now)
  const lain = pilihan
    .filter(x => x.id !== f.doctorId)
    .map(x => ({ x, free: kosong(getSlots(d, x, f.date, now)).map(s => s.time) }))
    .find(y => y.free.length)
  return [
    ...(sama ? [['Dokter yang sama', sama] as [string, NextSlot]] : []),
    ...(lain ? [[`Hari yang sama, ${lain.x.short}`, { doctorId: lain.x.id, date: f.date, time: lain.free[0], free: lain.free }] as [string, NextSlot]] : []),
  ]
}

function Penuh({ form }: { form: Form }) {
  const { f, doc, set } = form
  const s = saran(form)
  return (
    <div className="mt-4 animate-muncul rounded-xl bg-embun p-4 sm:p-5">
      <b className="judul-kartu">{doc!.short} penuh pada {tglSedang(f.date)}</b>
      {s.length ? (
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {s.map(([l, n]) => (
            <div key={l} className="flex items-center gap-3 rounded-xl bg-white p-3">
              <Avatar id={n.doctorId} size={44} />
              <div className="min-w-0 flex-1 text-sm"><span className="text-mute">{l}</span><b className="block text-[15px] font-semibold">{tglSedang(n.date)}, {n.time}</b></div>
              <Button size="kecil" aria-label={`Pilih ${tglSedang(n.date)} ${n.time}`} onClick={() => set({ doctorId: n.doctorId, date: n.date, time: n.time })}>Pilih</Button>
            </div>
          ))}
        </div>
      ) : <p className="mt-1 text-[15px]">Belum ada jam kosong lain dalam 30 hari ke depan. Hubungi pendaftaran untuk dibantu.</p>}
    </div>
  )
}

const Gigi = ({ form, width }: { form: Form; width: number }) => (
  <div className="flex flex-col items-center">
    <PetaGigi value={form.f.teeth} onChange={teeth => form.set({ teeth })} width={width} />
    <p aria-live="polite" className={cx('mt-1 text-[14.5px]', form.f.teeth.length ? 'font-semibold text-pinus' : 'text-mute')}>{ringkasGigi(form.f.teeth) || 'Belum ada yang dipilih'}</p>
  </div>
)

const DataPasien = ({ form, hint }: { form: Form; hint?: string }) => (
  <>
    <Input id="patientName" label="Nama pasien" value={form.f.patientName} onChange={e => form.set({ patientName: e.target.value })} error={form.errors.patientName} placeholder="Nama lengkap" autoComplete="name" maxLength={60} />
    <Input id="phone" label="Nomor WhatsApp" value={form.f.phone} onChange={e => form.set({ phone: e.target.value })} error={form.errors.phone} hint={hint} placeholder="0812 3456 7890" inputMode="tel" autoComplete="tel" maxLength={20} />
  </>
)

// ================= desktop =================
const Baris = ({ icon, a, b, off }: { icon: ReactNode; a: string; b: ReactNode; off?: boolean }) => (
  <div className={cx('mt-4 flex items-center gap-3 text-[15px] leading-snug', off && 'text-mute')}><span className={cx('flex size-10 shrink-0 items-center justify-center rounded-full', off ? 'bg-white/50' : 'bg-pinus text-mint-2')}>{icon}</span><div className="min-w-0"><b className="font-semibold">{a}</b><p className={off ? '' : 'text-ink'}>{b}</p></div></div>
)
const Nanti = ({ t, s }: { t: string; s: string }) => <div className="border-t border-line pt-5"><b className="text-[17px] font-bold text-offtext">{t}</b><p className="text-[14.5px] text-mute">{s}</p></div>

function Desktop({ form }: { form: Form }) {
  const { d, f, set, doc, pilihan, slots, errors, hilang, tahap, now, today, kirim } = form
  const [peta, setPeta] = useState(false)
  const srv = f.serviceId ? layanan(d, f.serviceId) : null
  const salah = Object.keys(errors)
  const free = kosong(slots).length
  return (
    <div className="mx-auto grid max-w-[1264px] items-start gap-6 px-6 py-8 lg:grid-cols-[1fr_370px]">
      <div>
        <h1 className="judul-halaman">Buat Janji Temu Dokter Gigi</h1>
        <div className="mt-6 space-y-7 rounded-2xl bg-white p-6 lg:p-8">
          {!srv ? (
            <fieldset><legend className="judul-kartu mb-3">Pilih layanan</legend>
              <div className="urut grid grid-cols-2 gap-3 lg:grid-cols-3">
                {d.services.filter(s => s.visible).map(s => (
                  <Opsi key={s.id} name="layanan" checked={false} onSelect={() => set({ serviceId: s.id })} bulat={false} className="items-start">
                    <span><span className="flex flex-col gap-3 text-teal"><IkonLayanan id={s.id} size={26} className="shrink-0" /><b className="text-base font-bold leading-tight text-pinus">{s.short}</b></span><span className="mt-1.5 block text-[13.5px] text-mute">Mulai {rupiah(s.price)}</span></span>
                  </Opsi>
                ))}
              </div>
            </fieldset>
          ) : (
            <Select label="Pilih layanan" value={f.serviceId} onChange={e => set({ serviceId: e.target.value })}>{d.services.filter(s => s.visible).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
          )}

          {srv ? (
            <fieldset className="animate-muncul"><legend className="judul-kartu mb-3">Pilih dokter</legend>
              <div key={f.serviceId} className="urut grid grid-cols-2 gap-3 lg:grid-cols-3">
                {pilihan.map(x => {
                  const n = terdekat(d, x.id, now)
                  return (
                    <Opsi key={x.id} name="dokter" checked={x.id === f.doctorId} onSelect={() => set({ doctorId: x.id })} bulat={false} className="p-3">
                      <Avatar id={x.id} size={56} className="rounded-xl" />
                      <span className="min-w-0 text-[13px]"><b className="block text-sm font-semibold leading-tight">{x.short}</b><span className="text-mute">{x.field}</span><span className={cx('block font-semibold', n ? 'text-ok' : 'text-bad')}>{n ? tglPendek(n.date) : 'Penuh'}</span></span>
                    </Opsi>
                  )
                })}
              </div>
            </fieldset>
          ) : <Nanti t="Dokter" s="Pilih layanan dulu, lalu dokter yang menanganinya muncul di sini." />}

          {doc ? (
            <fieldset className="animate-muncul"><legend className="judul-kartu mb-3">Tanggal</legend>
              <PilihTanggal key={doc.id} name="tanggal" dates={tanggalDokter(d, doc, today, now)} value={f.date} onChange={date => set({ date })} />
              {!f.date && <p className="mt-1 text-[13.5px] text-mute">Tanggal abu-abu: {doc.short} tidak praktik. Janji bisa dibuat sampai {tglAngka(tambahHari(today, d.settings.maxDays))}.</p>}
            </fieldset>
          ) : <Nanti t="Tanggal dan waktu" s="Mengikuti hari praktik dokter yang Anda pilih." />}

          {doc && f.date && (
            <fieldset className="animate-muncul">
              <legend className="judul-kartu mb-3 flex items-center gap-3">Waktu sesi (WIB){f.time ? <Chip icon={Check}>Slot tersedia</Chip> : <SisaChip n={free} />}</legend>
              {hilang && <Alert live title={`Jam ${hilang} baru saja terisi`} className="mb-3">Pilih jam lain. Data yang sudah Anda isi tetap tersimpan.</Alert>}
              <PilihJam key={f.date} name="jam" slots={slots} value={f.time} gone={hilang} onChange={time => set({ time })} />
              {!free && <Penuh form={form} />}
            </fieldset>
          )}

          {doc && f.date && (free > 0 || f.patientName || f.phone || f.complaint) ? (
            <div className="animate-muncul space-y-5">
              <div className="grid grid-cols-2 gap-4"><DataPasien form={form} /></div>
              <div className="grid grid-cols-[1fr_200px] gap-4">
                <Textarea id="complaint" label="Keluhan" optional value={f.complaint} onChange={e => set({ complaint: e.target.value })} error={errors.complaint} placeholder="Ceritakan singkat yang Anda rasakan…" maxLength={300} hint={f.complaint.length > 240 ? `${300 - f.complaint.length} karakter lagi` : undefined} />
                <div>
                  <p className="mb-1.5 text-sm font-medium">Bagian gigi <span className="font-normal text-mute">(boleh kosong)</span></p>
                  <button type="button" onClick={() => setPeta(true)} className="flex h-24 w-full items-center justify-center gap-3 rounded-lg bg-embun px-2 text-left text-[13.5px] font-semibold leading-snug text-teal transition-colors hover:bg-mint">
                    <PetaGigi polos value={f.teeth} width={60} className="shrink-0" />{ringkasGigi(f.teeth) || 'Tunjuk di peta gigi'}
                  </button>
                </div>
              </div>
            </div>
          ) : !(doc && f.date) && <Nanti t="Data pasien" s="Nama dan nomor WhatsApp untuk kode janji dan pengingat." />}
        </div>
      </div>

      <div className="rounded-2xl bg-mint p-6 lg:sticky lg:top-24 lg:mt-[62px] lg:p-7">
        <h2 className="text-xl font-bold tracking-tight text-pinus">Ringkasan</h2>
        <div aria-live="polite">
          <Baris off={!srv} icon={<IkonLayanan id={f.serviceId || 'scaling'} size={20} />} a={srv?.name ?? 'Layanan'} b={srv ? <>Mulai <Gulir>{rupiah(srv.price)}</Gulir></> : 'Belum dipilih'} />
          <Baris off={!doc} icon={<Stethoscope size={20} aria-hidden />} a={doc?.name ?? 'Dokter'} b={doc?.field ?? 'Belum dipilih'} />
          <Baris off={!f.time} icon={<CalendarDays size={20} aria-hidden />} a={f.date ? tglPanjang(f.date) : 'Waktu'} b={f.time ? <><Gulir>{`${f.time} - ${jamSelesai(f.time, d.settings)}`}</Gulir> WIB</> : f.date ? 'Pilih jam' : 'Belum dipilih'} />
          {f.time && <Baris icon={<MapPin size={20} aria-hidden />} a="Cabang Utama" b={d.settings.address} />}
        </div>
        {f.time && !salah.length && <p className="mt-5 border-t border-pinus/15 pt-4 text-sm text-ink">Biaya akhir mengikuti hasil pemeriksaan. Tidak ada pembayaran di muka.</p>}
        {!!salah.length && <Alert live tone="bad" className="mt-5" title={`${salah.length} isian perlu diperbaiki`}>{salah.map(k => ({ patientName: 'Nama pasien', phone: 'Nomor WhatsApp', complaint: 'Keluhan' })[k]).join(', ')}.</Alert>}
        <TombolKirim className="mt-5" geser={f.time} disabled={!f.time} busy={tahap === 'periksa' && 'Memeriksa slot…'} done={tahap === 'jadi' && 'Terkonfirmasi'} onClick={kirim}>Konfirmasi Janji Temu</TombolKirim>
      </div>

      <Modal open={peta} onClose={() => setPeta(false)} title="Bagian mana yang terasa?" desc="Klik gigi yang dimaksud, atau geser untuk memilih beberapa." footer={<>{!!f.teeth.length && <Button look="garis" onClick={() => set({ teeth: [] })}>Hapus Pilihan</Button>}<Button onClick={() => setPeta(false)}>Selesai</Button></>}>
        <Gigi form={form} width={270} />
      </Modal>
    </div>
  )
}

// ================= ponsel =================
const GESER = { masuk: (a: number) => ({ opacity: 0, x: `${a * 40}%` }), diam: { opacity: 1, x: '0%' }, keluar: (a: number) => ({ opacity: 0, x: `${a * -30}%`, transition: { duration: .18 } }) }
/** Satu langkah form. Langkah lama keluar ke arah berlawanan. */
function Langkah({ arah, children, ref }: { arah: number; children: ReactNode; ref?: Ref<HTMLDivElement> }) {
  return <m.div ref={ref} custom={arah} variants={GESER} initial="masuk" animate="diam" exit="keluar" transition={PEGAS_LEMBUT} className="w-full p-4">{children}</m.div>
}
const H = ({ children, s, judul }: { children: ReactNode; s?: string; judul: RefObject<HTMLHeadingElement | null> }) => <><h1 ref={judul} tabIndex={-1} className="text-[28px] font-bold leading-[1.12] tracking-tight text-pinus outline-none">{children}</h1>{s ? <p className="mt-1.5 text-[15px] text-mute">{s}</p> : null}</>
const JUDUL = ['', 'Perawatan apa yang Anda butuhkan?', 'Dengan dokter siapa?', '', 'Siapa yang akan diperiksa?', 'Bagian mana yang terasa?', 'Periksa Data']

function Ponsel({ form }: { form: Form }) {
  const { d, f, set, doc, pilihan, slots, hilang, tahap, now, today, cek, kirim } = form
  const router = useRouter()
  const [langkah, setLangkah] = useState(() => (f.time && f.serviceId ? 4 : f.serviceId ? (f.doctorId ? 3 : 2) : 1))
  const [arah, setArah] = useState<'maju' | 'mundur' | ''>('')
  const [cepat, setCepat] = useState(false)
  const [orang, setOrang] = useState<'sendiri' | 'lain'>('sendiri')
  const judul = useRef<HTMLHeadingElement>(null)
  const srv = f.serviceId ? layanan(d, f.serviceId) : null
  const tercepat = getNextSlot(d, pilihan, now)

  useEffect(() => { if (arah) { scrollTo(0, 0); judul.current?.focus({ preventScroll: true }) } }, [langkah, arah])
  const ke = (n: number) => { setArah(n > langkah ? 'maju' : 'mundur'); setLangkah(n) }
  const mundur = () => (langkah > 1 ? ke(langkah - 1) : router.back())

  const lanjut: [string, boolean, () => void] = ([
    null,
    ['Lanjut Pilih Dokter', !!srv, () => ke(2)],
    ['Lanjut Pilih Jadwal', !!doc || cepat, () => ke(3)],
    [f.time ? `Lanjut, ${tglPendek(f.date)} ${f.time}` : 'Pilih tanggal dan jam', !!f.time, () => ke(4)],
    ['Lanjut ke Keluhan', true, () => { if (cek()) ke(5) }],
    [f.teeth.length || f.complaint ? 'Periksa Data' : 'Lewati dan Periksa Data', true, () => ke(6)],
    ['Konfirmasi Janji Temu', !!f.time, () => { if (cek()) kirim(); else ke(4) }],
  ] as const)[langkah] as [string, boolean, () => void]

  const tanggal = doc ? tanggalDokter(d, doc, today, now).filter(t => !t.off) : []
  const lainHariIni = kosong(slots).slice(0, 4)

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="sticky top-0 z-30 bg-mist/95 backdrop-blur-md">
        <div className="flex h-14 items-center gap-1 px-2"><button type="button" onClick={mundur} aria-label="Kembali" className="rounded-full p-2.5"><ChevronLeft size={24} /></button><b className="text-[17px] font-semibold">{langkah === 6 ? 'Periksa Data' : 'Buat Janji Temu'}</b>{langkah < 6 && <span className="ml-auto pr-3 text-[13px] text-mute">{langkah} dari 5</span>}</div>
        {langkah < 6 && <div className="px-4 pb-3" role="progressbar" aria-label="Kemajuan" aria-valuemin={1} aria-valuemax={5} aria-valuenow={langkah}><div className="h-1.5 overflow-hidden rounded-full bg-line"><div className="h-1.5 origin-left rounded-full bg-teal transition-transform duration-500 ease-pegas" style={{ transform: `scaleX(${langkah / 5})` }} /></div></div>}
      </div>

      <div className="relative flex-1 overflow-x-clip">
        <AnimatePresence mode="popLayout" initial={false} custom={arah === 'mundur' ? -1 : 1}><Langkah key={langkah} arah={arah === 'mundur' ? -1 : 1}>
          {langkah === 1 && <>
            <H judul={judul}>{JUDUL[1]}</H>
            <div role="radiogroup" aria-label="Layanan" className="mt-4 space-y-2">
              {d.services.filter(s => s.visible).map(s => (
                <Opsi key={s.id} name="layanan" checked={s.id === f.serviceId} onSelect={() => { setCepat(false); set({ serviceId: s.id }) }}>
                  <IkonLayanan id={s.id} size={25} className="shrink-0 text-teal" /><span className="min-w-0 flex-1"><b className="block text-[15.5px] font-semibold leading-tight">{s.short}</b><span className="text-[13.5px] text-mute">Mulai {rupiah(s.price)}</span></span>
                </Opsi>
              ))}
            </div>
          </>}

          {langkah === 2 && srv && <>
            <H judul={judul} s={`${pilihan.length} dokter melayani ${srv.short}.`}>{JUDUL[2]}</H>
            <div role="radiogroup" aria-label="Dokter" className="mt-4 space-y-2.5">
              {pilihan.length > 1 && tercepat && (
                <Opsi name="dokter" checked={cepat} onSelect={() => { setCepat(true); set({ doctorId: tercepat.doctorId, date: tercepat.date, time: tercepat.time }) }}>
                  <span className="flex size-[52px] shrink-0 items-center justify-center rounded-lg bg-mint text-pinus"><Clock size={25} aria-hidden /></span><span className="min-w-0 flex-1"><b className="block text-[15px] font-semibold">Siapa saja yang tercepat</b><span className="text-[13.5px] font-medium text-ok">{tglSedang(tercepat.date)}, {tercepat.time}</span></span>
                </Opsi>
              )}
              {pilihan.map(x => {
                const n = terdekat(d, x.id, now)
                return (
                  <Opsi key={x.id} name="dokter" checked={!cepat && x.id === f.doctorId} onSelect={() => { setCepat(false); set(x.id === f.doctorId ? {} : { doctorId: x.id }) }}>
                    <Avatar id={x.id} size={52} /><span className="min-w-0 flex-1 text-[13.5px]"><b className="block text-[15px] font-semibold leading-tight">{x.name}</b><span className="block text-mute">{x.field}</span><span className={cx('font-semibold', n ? 'text-ok' : 'text-bad')}>{n ? `${tglSedang(n.date)}, ${n.time}` : 'Penuh 30 hari ke depan'}</span></span>
                  </Opsi>
                )
              })}
            </div>
          </>}

          {langkah === 3 && doc && srv && <>
            <div className="mb-4 flex items-center gap-3"><Avatar id={doc.id} size={44} /><div><h1 ref={judul} tabIndex={-1} className="text-[15px] font-semibold outline-none">{doc.name}</h1><p className="text-[13.5px] text-mute">{srv.short}</p></div></div>
            <p className="judul-kartu mb-2">Tanggal</p>
            <PilihTanggal key={doc.id} name="tanggal" dates={tanggal} value={f.date} onChange={date => set({ date })} per={8} cols="grid-cols-4" />
            {f.date && <div className="mt-4">
              <p className="judul-kartu mb-2 flex items-center justify-between">{tglSedang(f.date)} <SisaChip n={kosong(slots).length} /></p>
              <PilihJam key={f.date} name="jam" slots={slots} value={f.time} gone={hilang} onChange={time => set({ time })} />
              {!kosong(slots).length && <Penuh form={form} />}
              <p className="mt-3 text-[13.5px] text-mute">Satu sesi {d.settings.sessionMinutes} menit, semua jam dalam WIB.</p>
            </div>}
          </>}

          {langkah === 4 && <>
            <H judul={judul}>{JUDUL[4]}</H>
            <div className="my-4 grid grid-cols-2 gap-2">{([['sendiri', 'Saya sendiri'], ['lain', 'Orang lain']] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={orang === v} onClick={() => setOrang(v)} className={cx('min-h-12 rounded-full text-[15px] font-semibold', orang === v ? 'bg-pinus text-white' : 'bg-white text-pinus ring-1 ring-inset ring-edge')}>{l}</button>)}</div>
            <div className="space-y-4"><DataPasien form={form} hint={orang === 'lain' ? 'Boleh nomor Anda. Kode janji dan pengingat dikirim ke sini.' : 'Untuk kode janji dan pengingat.'} /></div>
          </>}

          {langkah === 5 && <>
            <H judul={judul} s="Ketuk gigi yang dimaksud. Boleh dilewati.">{JUDUL[5]}</H>
            <div className="mb-4 mt-3"><Gigi form={form} width={228} /></div>
            <Textarea id="complaint" label="Ceritakan singkat" optional value={f.complaint} onChange={e => set({ complaint: e.target.value })} error={form.errors.complaint} placeholder="Contoh: ngilu saat minum dingin…" maxLength={300} />
          </>}

          {langkah === 6 && srv && doc && <>
            <h1 ref={judul} tabIndex={-1} className="sr-only">Periksa Data</h1>
            <div className="space-y-3">
              {([['Layanan', srv.name, `Mulai ${rupiah(srv.price)}`, 1], ['Dokter', doc.name, doc.field, 2], ['Waktu', f.date ? tglPanjang(f.date) : '', f.time ? `${f.time} - ${jamSelesai(f.time, d.settings)} WIB` : 'Pilih jam lagi', 3], ['Pasien', f.patientName, showPhone(normalPhone(f.phone)), 4], ['Keluhan', f.complaint || 'Tidak diisi', ringkasGigi(f.teeth), 5]] as const).map(([a, b, c, n]) => (
                <Card key={a} className="relative px-4 py-3"><p className="text-[13.5px] text-mute">{a}</p><b className="block break-words pr-12 text-[15.5px] font-semibold">{b}</b><p className="text-sm text-mute">{c}</p><button type="button" aria-label={`Ubah ${a.toLowerCase()}`} onClick={() => ke(n)} className="absolute right-1 top-0 min-h-11 px-3 text-[13.5px] font-semibold text-teal">Ubah</button></Card>
              ))}
            </div>
            <p className="mt-4 text-[13.5px] text-mute">Tidak ada pembayaran di muka. Biaya akhir mengikuti hasil pemeriksaan.</p>
          </>}
        </Langkah></AnimatePresence>
      </div>

      <div className="sticky bottom-0 z-30 bg-white p-4 shadow-[0_-1px_0_var(--color-line)] pb-[max(1rem,env(safe-area-inset-bottom))]">
        <TombolKirim disabled={!lanjut[1]} onClick={lanjut[2]} busy={tahap === 'periksa' && 'Memeriksa slot…'} done={tahap === 'jadi' && 'Terkonfirmasi'}>{lanjut[0]}</TombolKirim>
      </div>

      <Modal
        open={langkah > 3 && !!hilang && !f.time} onClose={() => ke(3)} title={`Jam ${hilang} baru saja terisi`}
        desc={lainHariIni.length ? `Data Anda tetap tersimpan. Pilih jam lain pada ${f.date && tglSedang(f.date)}.` : 'Data Anda tetap tersimpan, tetapi tanggal itu sudah penuh.'}
        footer={<Button look="garis" size="besar" onClick={() => ke(3)}>Lihat Tanggal Lain</Button>}
      >
        {!!lainHariIni.length && <PilihJam name="jam-lain" slots={lainHariIni} value="" onChange={time => set({ time })} cols="grid-cols-2" />}
      </Modal>
    </div>
  )
}

function Siap({ data }: { data: Data }) {
  const form = useForm(data)
  return useLayarLebar() ? <Desktop form={form} /> : <Ponsel form={form} />
}

export function BookingForm() {
  const data = useData()
  // Tombol kembali dari browser bisa membuka halaman ini lagi dengan jam yang sudah dipakai, jadi waktunya disegarkan.
  useEffect(() => { if (useUi.getState().ready) useUi.setState({ now: Date.now() }) }, [])
  if (data) return <Siap data={data} />
  return <div role="status" className="mx-auto grid max-w-[1264px] gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_370px]"><span className="sr-only">Memuat form</span><Skeleton className="h-[560px] rounded-2xl" /><Skeleton className="h-[280px] rounded-2xl max-lg:hidden" /></div>
}
