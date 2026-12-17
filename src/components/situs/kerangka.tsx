'use client'

import { CalendarDays, CalendarPlus, ClipboardList, House, Menu, Phone } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Dialog as R } from 'radix-ui'
import { useState, type ReactNode } from 'react'
import { JAM_BUKA, SETTINGS } from '@/data/klinik'
import { useData } from '../data'
import { Logo } from '../gambar'
import { ButtonLink, cx } from '../ui'

const MENU: [string, string][] = [['/', 'Beranda'], ['/dokter', 'Dokter Gigi'], ['/layanan', 'Layanan'], ['/jadwal', 'Jadwal & Janji Temu'], ['/kontak', 'Kontak']]
const TAB = [['/', 'Beranda', House], ['/jadwal', 'Jadwal', CalendarDays], ['/janji-temu', 'Booking', CalendarPlus], ['/janji-saya', 'Janji Saya', ClipboardList]] as const
const useSetelan = () => useData()?.d.settings ?? SETTINGS

const aktif = (path: string, href: string) => (href === '/' ? path === '/' : path.startsWith(href) || (href === '/jadwal' && path.startsWith('/janji')))

/** Garis menu yang berubah bentuk menjadi tanda silang. Letaknya sama dengan tombol yang membukanya. */
const Silang = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="[&_path]:origin-center [&_path]:[transform-box:fill-box]">
    <path d="M4 5H20" className="animate-silang-a" /><path d="M4 12H20" className="animate-silang-c" /><path d="M4 19H20" className="animate-silang-b" />
  </svg>
)

function MenuPonsel() {
  const [buka, setBuka] = useState(false)
  const tutup = () => setBuka(false)
  const telp = useSetelan().phone
  return (
    <R.Root open={buka} onOpenChange={setBuka}>
      <R.Trigger className="rounded-full bg-white p-2.5 text-pinus lg:hidden" aria-label="Buka menu"><Menu size={24} aria-hidden /></R.Trigger>
      <R.Portal>
        <R.Content aria-describedby={undefined} className="bidang-gelap fixed inset-0 z-50 flex animate-latar flex-col overflow-y-auto overscroll-contain bg-pinus text-white outline-none data-[state=closed]:animate-latar-keluar">
          <R.Title className="sr-only">Menu</R.Title>
          <div className="flex h-16 shrink-0 items-center justify-between px-5"><Logo light /><R.Close className="-mr-1 rounded-full bg-pinus-3 p-2.5" aria-label="Tutup menu"><Silang /></R.Close></div>
          <nav className="urut flex-1 px-5 pt-2">
            {[...MENU.slice(0, 4), ['/janji-saya', 'Janji Saya'], MENU[4]].map(([h, l]) => <Link key={h} href={h} onClick={tutup} className="block py-3 text-[28px] font-bold tracking-tight">{l}</Link>)}
          </nav>
          <div className="p-5 pb-9">
            <ButtonLink href="/janji-temu" look="putih" size="besar" className="w-full" onClick={tutup}>Buat Janji Temu</ButtonLink>
            <a href={`tel:${telp.replace(/\D/g, '')}`} className="mt-3 flex min-h-11 items-center justify-center gap-2"><Phone size={17} aria-hidden />{telp}</a>
          </div>
        </R.Content>
      </R.Portal>
    </R.Root>
  )
}

export function Kerangka({ children }: { children: ReactNode }) {
  const path = usePathname()
  const { clinicName, address } = useSetelan()
  // Form booking di ponsel punya kepala dan tombol sendiri.
  const form = path === '/janji-temu'
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#isi" className="sr-only z-50 rounded-md bg-pinus px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Lewati ke isi</a>
      <header className={cx('tanpa-cetak sticky top-0 z-40 [view-transition-name:bilah] bg-mist/90 backdrop-blur-md', form && 'max-md:hidden')}>
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[76px]">
          <Link href="/" aria-label="Dentacare, beranda" className="rounded-lg"><Logo /></Link>
          <nav aria-label="Utama" className="menu-luncur hidden rounded-full bg-white p-1 text-[15px] lg:flex">
            <span aria-hidden className="luncur rounded-full bg-mint" />
            {MENU.map(([h, l]) => {
              const on = aktif(path, h)
              return (
                <Link key={h} href={h} aria-current={on ? 'page' : undefined} className={cx('relative flex min-h-10 items-center rounded-full px-4 transition-colors', on ? 'font-semibold text-pinus' : 'text-mute hover:text-pinus')}>
                  <span className="relative">{l}</span>
                </Link>
              )
            })}
          </nav>
          <div className="flex items-center gap-2"><ButtonLink href="/janji-temu" look="ajak" className="max-sm:hidden">Buat Janji Temu</ButtonLink><MenuPonsel /></div>
        </div>
      </header>
      <main id="isi" className={cx('flex-1', !form && (path.startsWith('/janji') ? 'max-md:pb-24' : 'max-md:pb-4'))}>{children}</main>
      <footer className={cx('tanpa-cetak bidang-gelap mt-10 bg-pinus text-white', path.startsWith('/janji') && 'max-md:hidden', 'max-md:pb-20')}>
        <div className="mx-auto max-w-[1264px] px-5 pb-7 pt-14 sm:px-6">
          <div className="grid gap-8 text-[14.5px] sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr]">
            <div><Logo light /><p className="mt-4 max-w-xs text-mint">Perawatan gigi untuk keluarga, dengan reservasi yang jelas jam dan dokternya.</p><p className="mt-3 text-mint">{address}</p></div>
            {([['Halaman', MENU.slice(1, 4)], ['Janji Anda', [['/janji-temu', 'Buat Janji Temu'], ['/janji-saya', 'Janji Saya'], ['/#pertanyaan', 'Pertanyaan umum']]]] as [string, [string, string][]][]).map(([t, l]) => (
              <div key={t}><b className="text-base font-bold text-white">{t}</b><ul className="mt-1.5">{l.map(([h, x]) => <li key={h}><Link href={h} className="inline-block py-1 text-mint hover:text-white hover:underline">{x}</Link></li>)}</ul></div>
            ))}
            <div><b className="text-base font-bold text-white">Jam buka</b><ul className="mt-1.5 text-mint">{JAM_BUKA.map(x => <li key={x} className="py-1">{x}</li>)}</ul></div>
          </div>
          <div className="mt-7 flex flex-wrap justify-between gap-2 border-t border-pinus-3 pt-4 text-[13px] text-mint"><span>© 2026 {clinicName}. Situs ini versi demo, semua data contoh.</span><Link href="/admin" className="hover:text-white hover:underline">Panel demo</Link></div>
        </div>
      </footer>
      {!form && (
        <nav aria-label="Menu bawah" className="tanpa-cetak fixed inset-x-0 bottom-0 z-40 flex bg-white px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-1px_0_var(--color-line)] md:hidden">
          {TAB.map(([h, l, I]) => {
            const on = h === '/jadwal' ? path === h : aktif(path, h)
            return <Link key={h} href={h} aria-current={on ? 'page' : undefined} className={cx('flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-xs', on ? 'font-bold text-pinus' : 'text-mute')}><span className={cx('flex h-7 w-14 items-center justify-center rounded-full transition-colors', on && 'bg-mint')}><I size={21} aria-hidden /></span>{l}</Link>
          })}
        </nav>
      )}
    </div>
  )
}
