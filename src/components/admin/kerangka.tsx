'use client'

import { Bell, CalendarDays, CalendarPlus, CalendarX, ChartColumn, ClipboardList, LayoutDashboard, Menu, MessageCircle, Monitor, Plus, RotateCcw, Search, Settings, Stethoscope, Tag, UserRound, Users, type LucideIcon } from 'lucide-react'
import * as m from 'motion/react-m'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Dialog as R, Popover } from 'radix-ui'
import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react'
import { readNotifications, resetDemo } from '@/lib/api'
import { cocok, daftarPasien } from '@/lib/pasien'
import { toast, useClinic, useUi } from '@/lib/store'
import { keMs, lalu, tglSedang } from '@/lib/waktu'
import { layanan, useData } from '../data'
import { Logo } from '../gambar'
import { Button, ButtonLink, cx, KV, Modal } from '../ui'

export const MENU: [string, string, LucideIcon][] = [
  ['/admin', 'Hari Ini', LayoutDashboard], ['/admin/kalender', 'Kalender', CalendarDays], ['/admin/janji', 'Semua Janji', ClipboardList],
  ['/admin/pasien', 'Pasien', Users], ['/admin/dokter', 'Dokter & Jadwal', Stethoscope], ['/admin/layanan', 'Layanan & Harga', Tag],
  ['/admin/pengingat', 'Pengingat', MessageCircle], ['/admin/laporan', 'Laporan', ChartColumn], ['/admin/pengaturan', 'Pengaturan', Settings],
]
const aktif = (path: string, h: string) => (h === '/admin' ? path === h : path.startsWith(h))

export function AturUlang({ open, onClose }: { open: boolean; onClose: () => void }) {
  const milik = useClinic(d => d.appointments.filter(a => a.source !== 'contoh').length)
  return (
    <Modal
      open={open} onClose={onClose} title="Atur ulang demo?" desc="Semua perubahan di browser ini akan hilang dan tidak bisa dikembalikan."
      footer={<><Button look="garis" onClick={onClose}>Tidak Jadi</Button><Button look="merah" onClick={() => { resetDemo(); onClose(); toast({ kind: 'ok', title: 'Demo diatur ulang', body: 'Data contoh diisi lagi mulai hari ini' }) }}>Atur Ulang Demo</Button></>}
    >
      <KV rows={[['Janji buatan Anda', `${milik} dihapus`], ['Jadwal dan harga yang diubah', 'kembali ke awal'], ['Data contoh', 'diisi ulang mulai hari ini']]} />
    </Modal>
  )
}

const IKON = { baru: CalendarPlus, ubah: RotateCcw, batal: CalendarX }
function Notifikasi() {
  const list = useClinic(d => d.notifications)
  const now = useUi(s => s.now)
  const router = useRouter()
  const [buka, setBuka] = useState(false)
  const belum = list.filter(n => !n.read).length
  return (
    <Popover.Root open={buka} onOpenChange={setBuka}>
      <Popover.Trigger aria-label={`Notifikasi, ${belum} belum dibaca`} className="relative rounded-full bg-white p-3 text-pinus transition-colors hover:bg-mint"><Bell size={20} aria-hidden />{!!belum && <i className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-bad" />}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} collisionPadding={12} className="z-50 w-[390px] max-w-[calc(100vw-24px)] animate-muncul rounded-2xl bg-white shadow-angkat ring-1 ring-line outline-none">
          <div className="flex items-center justify-between px-5 py-3"><b className="judul-kartu">Notifikasi</b>{!!belum && <button type="button" onClick={() => readNotifications()} className="min-h-9 text-sm font-semibold text-teal hover:underline">Tandai semua dibaca</button>}</div>
          <div className="max-h-[60dvh] overflow-y-auto overscroll-contain">
            {list.slice(0, 12).map(n => {
              const I = IKON[n.kind]
              return (
                <button key={n.id} type="button" onClick={() => { readNotifications(n.id); setBuka(false); router.push(`/admin/janji/${n.code}`) }} className={cx('flex w-full gap-3.5 border-t border-line px-5 py-3.5 text-left text-[14.5px] hover:bg-mist', !n.read && 'bg-mist')}>
                  <I size={20} className="mt-0.5 shrink-0 text-teal" aria-hidden /><span className="min-w-0 flex-1"><b className="font-semibold">{n.title}</b><span className="block">{n.body}</span><span className="text-[13px] text-mute">{lalu(n.at, now)}</span></span>{!n.read && <i className="mt-2 size-2.5 rounded-full bg-bad"><span className="sr-only">Belum dibaca</span></i>}
                </button>
              )
            })}
            {!list.length && <p className="border-t border-line px-5 py-6 text-center text-[15px] text-mute">Belum ada notifikasi.</p>}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

function Cari({ buka, setBuka }: { buka: boolean; setBuka: (b: boolean) => void }) {
  const data = useData()
  const router = useRouter()
  const [q, setQ] = useState('')
  const [pilih, setPilih] = useState(0)
  const t = q.trim()
  const hasil: { grup: string; icon: LucideIcon; a: string; b?: string; href: string }[] = []
  if (data && buka) {
    const { d, now } = data
    if (t) {
      const janji = d.appointments.filter(a => cocok(a, t)).sort((x, y) => Math.abs(keMs(x.date, x.time) - now) - Math.abs(keMs(y.date, y.time) - now))
      hasil.push(...janji.slice(0, 5).map(a => ({ grup: 'Janji', icon: CalendarDays, a: `${a.patientName}, ${layanan(d, a.serviceId).short}`, b: `${tglSedang(a.date)}, ${a.time}, ${a.code}`, href: `/admin/janji/${a.code}` })))
      hasil.push(...daftarPasien(d, now).filter(p => cocok({ patientName: p.name, phone: p.phone }, t)).slice(0, 3).map(p => ({ grup: 'Pasien', icon: UserRound, a: p.name, b: `${p.kunjungan} kunjungan`, href: `/admin/pasien/${p.id}` })))
    }
    hasil.push(...MENU.filter(m => t && m[1].toLowerCase().includes(t.toLowerCase())).map(m => ({ grup: 'Halaman', icon: m[2], a: m[1], href: m[0] })))
    hasil.push({ grup: 'Perintah', icon: Plus, a: t ? `Buat janji untuk "${t}"` : 'Buat janji baru', href: `/admin/janji/baru${t ? `?nama=${encodeURIComponent(t)}` : ''}` })
  }
  const i = Math.min(pilih, hasil.length - 1)
  const ke = (href: string) => { setBuka(false); router.push(href) }
  const tombol = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setPilih((i + (e.key === 'ArrowDown' ? 1 : -1) + hasil.length) % hasil.length) }
    if (e.key === 'Enter' && hasil[i]) { e.preventDefault(); ke(hasil[i].href) }
  }
  return (
    <R.Root open={buka} onOpenChange={o => { setBuka(o); setQ(''); setPilih(0) }}>
      <R.Portal>
        <R.Overlay className="fixed inset-0 z-50 animate-latar bg-pinus-2/60 px-3 pt-[8vh] data-[state=closed]:animate-latar-keluar sm:pt-[110px]">
          <R.Content aria-describedby={undefined} className="mx-auto w-full max-w-[600px] animate-jendela overflow-hidden rounded-3xl bg-white outline-none">
            <R.Title className="sr-only">Pencarian cepat</R.Title>
            <div className="flex items-center gap-3 border-b border-line px-5 py-3"><Search size={22} className="shrink-0 text-mute" aria-hidden />
              <input autoFocus role="combobox" aria-expanded aria-controls="hasil-cari" aria-activedescendant={`hasil-${i}`} aria-label="Cari pasien, kode, atau halaman" value={q} onChange={e => { setQ(e.target.value); setPilih(0) }} onKeyDown={tombol} placeholder="Nama, kode, atau nomor…" spellCheck={false} autoComplete="off" className="min-h-11 min-w-0 flex-1 text-lg outline-none placeholder:text-offtext" />
              <R.Close className="min-h-11 text-[13.5px] text-mute">Tutup</R.Close></div>
            <div id="hasil-cari" role="listbox" aria-label="Hasil" className="max-h-[56dvh] overflow-y-auto overscroll-contain p-2 pb-4">
              {hasil.map((h, n) => (
                <div key={n}>
                  {hasil[n - 1]?.grup !== h.grup && <p className="px-3 pb-1 pt-3 text-[13.5px] font-semibold text-mute">{h.grup}</p>}
                  <div id={`hasil-${n}`} role="option" aria-selected={n === i} onMouseMove={() => setPilih(n)} onClick={() => ke(h.href)} className={cx('flex cursor-pointer items-center gap-4 rounded-lg px-3 py-2.5 text-[15px]', n === i && 'bg-mint')}><h.icon size={20} className="shrink-0 text-pinus" aria-hidden /><span className="min-w-0 flex-1"><span className="block truncate font-medium">{h.a}</span>{h.b && <span className="block text-sm text-mute">{h.b}</span>}</span>{n === i && <span className="text-[13px] text-mute max-sm:hidden">Enter</span>}</div>
                </div>
              ))}
            </div>
          </R.Content>
        </R.Overlay>
      </R.Portal>
    </R.Root>
  )
}

export function Panel({ children }: { children: ReactNode }) {
  const path = usePathname()
  const [cari, setCari] = useState(false)
  const [ulang, setUlang] = useState(false)
  useEffect(() => {
    const f = (e: globalThis.KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCari(true) } }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [])
  const tab = [...MENU.slice(0, 2), ['/admin/janji', 'Janji', ClipboardList], ['/admin/lainnya', 'Lainnya', Menu]] as typeof MENU
  return (
    <div className="flex min-h-dvh">
      <a href="#isi" className="sr-only z-50 rounded-md bg-pinus px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Lewati ke isi</a>
      <aside className="tanpa-cetak bidang-gelap sticky top-0 h-dvh w-[252px] shrink-0 p-3 pr-0 max-lg:hidden">
        <div className="flex h-full flex-col overflow-y-auto rounded-2xl bg-pinus p-4 text-white">
          <Link href="/admin" className="w-fit rounded-lg px-2 pb-6 pt-2" aria-label="Panel Dentacare"><Logo light /></Link>
          <m.nav layoutRoot aria-label="Panel">
            {MENU.map(([h, l, I]) => {
              const on = aktif(path, h)
              return (
                <Link key={h} href={h} aria-current={on ? 'page' : undefined} className={cx('relative mb-0.5 flex h-11 items-center gap-3 rounded-full px-4 text-[15px] transition-colors', on ? 'font-semibold text-pinus' : 'text-mint hover:bg-pinus-3 hover:text-white')}>
                  {on ? <m.span aria-hidden layoutId="menu-panel" transition={{ type: 'spring', stiffness: 460, damping: 40 }} className="absolute inset-0 rounded-full bg-mint-2" /> : null}
                  <I size={18} className="relative" aria-hidden /><span className="relative">{l}</span>
                </Link>
              )
            })}
          </m.nav>
          <div className="mt-auto pt-5">
            <div className="rounded-xl bg-pinus-3 p-3.5 text-[13px] leading-snug"><b className="font-semibold">Mode demo</b><p className="text-mint">Tersimpan di browser ini.</p><button type="button" onClick={() => setUlang(true)} className="mt-1 flex min-h-8 items-center gap-1.5 font-semibold underline-offset-2 hover:underline"><RotateCcw size={14} aria-hidden />Atur ulang demo</button></div>
            <div className="mt-4 flex items-center gap-3 px-1"><span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-mint-2 text-sm font-bold text-pinus">RS</span><span className="text-sm leading-tight"><b className="font-semibold">Rani Safitri</b><span className="block text-mint">Staf pendaftaran</span></span></div>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="tanpa-cetak sticky top-0 z-30 flex h-16 items-center gap-2 bg-mist/90 px-4 backdrop-blur-md sm:gap-3 lg:h-[76px] lg:px-8">
          <Link href="/admin" className="lg:hidden" aria-label="Panel Dentacare"><Logo /></Link>
          <button type="button" onClick={() => setCari(true)} aria-label="Cari pasien atau kode janji" className="flex h-11 items-center gap-2.5 rounded-full bg-white px-4 text-[15px] text-mute transition-colors hover:bg-mint hover:text-pinus max-lg:ml-auto max-lg:px-3 lg:w-[380px]"><Search size={19} aria-hidden /><span className="max-lg:hidden">Cari pasien atau kode janji…</span><kbd className="ml-auto rounded-md bg-mist px-2 py-0.5 font-sans text-xs max-lg:hidden">Ctrl K</kbd></button>
          <ButtonLink href="/" look="putih" icon={Monitor} className="ml-auto max-lg:hidden">Lihat situs</ButtonLink>
          <Notifikasi />
        </header>
        <main id="isi" className="w-full max-w-[1360px] flex-1 p-4 pb-28 lg:px-8 lg:pb-12 lg:pt-4">{children}</main>
      </div>
      <nav aria-label="Menu bawah" className="tanpa-cetak fixed inset-x-0 bottom-0 z-30 flex bg-white px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-1px_0_var(--color-line)] lg:hidden">
        {tab.map(([h, l, I]) => { const on = h === '/admin/lainnya' ? !tab.slice(0, 3).some(t => aktif(path, t[0])) : aktif(path, h); return <Link key={h} href={h} aria-current={on ? 'page' : undefined} className={cx('flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-xs', on ? 'font-bold text-pinus' : 'text-mute')}><span className={cx('flex h-7 w-14 items-center justify-center rounded-full transition-colors', on && 'bg-mint')}><I size={21} aria-hidden /></span>{l}</Link> })}
      </nav>
      <Cari buka={cari} setBuka={setCari} />
      <AturUlang open={ulang} onClose={() => setUlang(false)} />
    </div>
  )
}
