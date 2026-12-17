'use client'

import { ChevronLeft, Search } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent, type ReactNode } from 'react'
import { cancelAppointment, findAppointment } from '@/lib/api'
import { jamSelesai } from '@/lib/booking/slots'
import { toast } from '@/lib/store'
import type { Appointment, Clinic } from '@/lib/types'
import { tglSedang } from '@/lib/waktu'
import { useAksi } from '../data'
import { Button, ButtonLink, Card, Input, Modal, Opsi, SkeletonList } from '../ui'

export const Muat = () => <div className="mx-auto max-w-[1264px] px-4 py-10 sm:px-6"><SkeletonList n={3} h="h-32" /></div>
export const Kembali = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="inline-flex min-h-11 items-center gap-1 rounded-full text-[15px] font-semibold text-teal hover:underline"><ChevronLeft size={17} aria-hidden />{children}</Link>
)
export const rentang = (a: Appointment, d: Clinic) => `${a.time} - ${jamSelesai(a.time, d.settings)} WIB`
export const tempat = (d: Clinic) => `Cabang Utama, ${d.settings.address}`
export const petaUrl = (d: Clinic) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.settings.address)}`

/** Tampilan teks pesan dengan *tebal* ala WhatsApp. */
export const Gelembung = ({ isi, at }: { isi: string; at?: string }) => (
  <div className="max-w-[94%] whitespace-pre-line break-words rounded-xl rounded-tl-sm bg-white p-4 text-[15px] leading-relaxed">
    {isi.split(/(\*[^*]+\*)/).map((s, i) => (i % 2 ? <b key={i} className="font-semibold">{s.slice(1, -1)}</b> : s))}
    {at && <span className="mt-1 block text-right text-[12px] text-mute">{at}</span>}
  </div>
)

export function CariJanji({ kode = '' }: { kode?: string }) {
  const router = useRouter()
  const { busy, jalankan } = useAksi()
  const [k, setK] = useState(kode)
  const [w, setW] = useState('')
  const [nihil, setNihil] = useState('')
  const kirim = (e: FormEvent) => {
    e.preventDefault()
    setNihil('')
    jalankan(async () => {
      const a = await findAppointment(k, w)
      router.push(`/janji-saya/${a.code}`)
    }, () => setNihil(k.trim().toUpperCase()))
  }
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-mint p-6 lg:p-7">
        <h2 className="text-2xl font-bold tracking-tight text-pinus">Cek janji</h2>
        <p className="mb-5 mt-1 text-[15px] text-ink">Kode ada di halaman konfirmasi dan pesan WhatsApp.</p>
        <form onSubmit={kirim} className="space-y-4">
          <Input label="Kode janji" value={k} onChange={e => setK(e.target.value)} placeholder="DNT-2026-0000" autoCapitalize="characters" spellCheck={false} autoComplete="off" required />
          <Input label="Nomor WhatsApp" value={w} onChange={e => setW(e.target.value)} placeholder="0812 3456 7890" inputMode="tel" autoComplete="tel" required />
          <Button type="submit" className="w-full" busy={busy && 'Mencari…'}>Cari Janji</Button>
        </form>
      </div>
      {nihil && (
        <Card role="alert" className="animate-muncul p-6">
          <span className="flex size-12 items-center justify-center rounded-full bg-warnb text-warn"><Search size={24} aria-hidden /></span>
          <h2 className="mt-4 text-xl font-bold text-pinus">Janji tidak ditemukan</h2>
          <p className="mt-1 text-[15px] text-mute">Tidak ada janji dengan kode {nihil} dan nomor tersebut.</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px]"><li>Periksa lagi empat angka terakhir kode.</li><li>Pakai nomor WhatsApp yang diisi saat booking.</li><li>Di versi demo, janji hanya tersimpan di browser tempat janji dibuat.</li></ul>
          <ButtonLink href="/janji-temu" look="garis" className="mt-5">Buat Janji Baru</ButtonLink>
        </Card>
      )}
    </div>
  )
}

/** Kode yang belum pernah dibuka di browser ini harus dicocokkan dulu dengan nomor WhatsApp-nya. */
export const PerluCocok = ({ kode }: { kode: string }) => (
  <div className="mx-auto max-w-[460px] px-4 py-10">
    <p className="mb-5 text-[15px] text-mute">Janji ini belum pernah dibuka di browser ini. Cocokkan dulu dengan nomor WhatsApp yang dipakai saat booking.</p>
    <CariJanji kode={kode} />
  </div>
)

const ALASAN = ['Waktunya tidak cocok', 'Sudah tidak ada keluhan', 'Pindah ke klinik lain', 'Alasan lain']

export function BatalPasien({ a, open, onClose }: { a: Appointment; open: boolean; onClose: () => void }) {
  const [alasan, setAlasan] = useState(ALASAN[0])
  const { busy, jalankan } = useAksi()
  return (
    <Modal
      open={open} onClose={onClose} title="Batalkan janji ini?" desc={`Slot ${tglSedang(a.date)} pukul ${a.time} akan dibuka untuk pasien lain.`}
      footer={<>
        <ButtonLink href={`/janji-saya/${a.code}/ubah`} look="garis">Ubah Jadwal Saja</ButtonLink>
        <Button look="merah" busy={busy && 'Membatalkan…'} onClick={() => jalankan(async () => { await cancelAppointment(a.code, alasan, 'pasien'); onClose(); toast({ kind: 'ok', title: 'Janji dibatalkan', body: a.code }) })}>Batalkan Janji</Button>
      </>}
    >
      <fieldset><legend className="mb-2 text-sm font-semibold">Alasan</legend><div className="space-y-2">{ALASAN.map(x => <Opsi key={x} name="alasan" checked={x === alasan} onSelect={() => setAlasan(x)} className="rounded-lg py-3"><span className="flex-1 text-[15px]">{x}</span></Opsi>)}</div></fieldset>
    </Modal>
  )
}
