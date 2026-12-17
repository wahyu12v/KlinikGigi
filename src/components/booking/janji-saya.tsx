'use client'

import { CalendarDays, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { Appointment, Clinic } from '@/lib/types'
import { bulanPendek, hariPendek, JAM, keMs } from '@/lib/waktu'
import { dokter, layanan, useData } from '../data'
import { Berbagi } from '../efek'
import { ButtonLink, Card, Kosong, StatusChip } from '../ui'
import { CariJanji, Muat, rentang } from './bagian'

const Daftar = ({ d, list }: { d: Clinic; list: Appointment[] }) => (
  <div className="urut space-y-3">
    {list.map(a => (
      <Berbagi key={a.code} nama={`tiket-${a.code}`}><Link href={`/janji-saya/${a.code}`} className="flex items-center gap-3.5 rounded-2xl bg-white p-4 transition-colors hover:bg-embun sm:gap-5 sm:p-5">
        <span className="w-[68px] shrink-0 rounded-xl bg-mint py-2.5 text-center text-[13px] font-medium text-pinus">{hariPendek(a.date)}<b className="block text-[26px] font-extrabold leading-tight text-pinus">{Number(a.date.slice(8))}</b>{bulanPendek(a.date)}</span>
        <span className="min-w-0 flex-1 text-sm text-mute"><b className="block font-bold leading-snug text-pinus sm:text-lg">{layanan(d, a.serviceId).short}</b>{dokter(d, a.doctorId).short}, {rentang(a, d)}<span className="block">{a.patientName}, {a.code}</span><span className="mt-1.5 block sm:hidden"><StatusChip status={a.status} /></span></span>
        <span className="max-sm:hidden"><StatusChip status={a.status} /></span>
        <ChevronRight size={20} className="shrink-0 text-mute" aria-hidden />
      </Link></Berbagi>
    ))}
  </div>
)

export function JanjiSaya() {
  const data = useData()
  if (!data) return <Muat />
  const { d, now } = data
  const semua = d.appointments.filter(a => d.mine.includes(a.code))
  const depan = semua.filter(a => a.status === 'terkonfirmasi' && keMs(a.date, a.time) > now - JAM).sort((a, b) => keMs(a.date, a.time) - keMs(b.date, b.time))
  const lama = semua.filter(a => !depan.includes(a)).sort((a, b) => keMs(b.date, b.time) - keMs(a.date, a.time))
  return (
    <div className="mx-auto max-w-[1264px] px-4 py-8 sm:px-6 lg:py-12">
      <h1 className="judul-halaman">Janji Saya</h1>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[380px_1fr]">
        <div className="max-lg:order-2"><CariJanji /></div>
        <div>
          {!semua.length && <Card className=""><Kosong icon={CalendarDays} title="Belum ada janji di browser ini" action={<ButtonLink href="/janji-temu" look="ajak">Buat Janji Temu</ButtonLink>}>Janji yang Anda buat dari perangkat ini akan muncul di sini. Janji lain bisa dicari dengan kodenya.</Kosong></Card>}
          {!!depan.length && <section><h2 className="mb-3 judul-kartu">Akan datang</h2><Daftar d={d} list={depan} /></section>}
          {!!lama.length && <section className={depan.length ? 'mt-8' : ''}><h2 className="mb-3 judul-kartu">Sebelumnya</h2><Daftar d={d} list={lama} /></section>}
        </div>
      </div>
    </div>
  )
}
