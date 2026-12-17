'use client'

import { CalendarPlus, CircleCheck, CircleX, TriangleAlert, X } from 'lucide-react'
import { LazyMotion, MotionConfig } from 'motion/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { nyalakan, toast, tutupToast, useClinic, useUi, type Toast } from '@/lib/store'
import { Button, cx, Modal } from './ui'

const muatGerak = () => import('./gerak').then(x => x.default)

const RUPA = {
  ok: [CircleCheck, 'text-ok', 'bg-ok'],
  info: [CalendarPlus, 'text-teal', 'bg-teal'],
  warn: [TriangleAlert, 'text-warn', 'bg-warn'],
  bad: [CircleX, 'text-bad', 'bg-bad'],
} as const

function Pesan({ t }: { t: Toast }) {
  const [I, warna, garis] = RUPA[t.kind]
  return (
    <div className={cx('group pointer-events-auto animate-toast overflow-hidden rounded-xl bg-white shadow-angkat ring-1 ring-line', warna)}>
      <div className="flex items-center gap-3 p-3.5 text-[14.5px]">
        <I size={22} className="shrink-0" aria-hidden />
        <div className="min-w-0 flex-1 text-ink"><b className="font-semibold">{t.title}</b>{t.body && <p className="text-mute">{t.body}</p>}</div>
        {t.action && <button type="button" className="min-h-9 whitespace-nowrap rounded-full px-3 font-semibold hover:bg-mist" onClick={() => { tutupToast(t.id); t.action!.run() }}>{t.action.label}</button>}
        <button type="button" aria-label="Tutup pesan" className="-mr-1 rounded-full p-1.5 text-mute hover:bg-mist" onClick={() => tutupToast(t.id)}><X size={16} /></button>
      </div>
      {/* Garis ini sekaligus penghitung waktunya, jadi berhenti saat kursor atau fokus ada di pesan. */}
      <div className={cx('h-1 origin-left animate-waktu group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]', garis)} onAnimationEnd={e => { e.stopPropagation(); tutupToast(t.id) }} />
    </div>
  )
}

function Diblokir() {
  const blocked = useUi(s => s.blocked)
  const [buka, setBuka] = useState(false)
  if (!blocked) return null
  return (
    <div className="tanpa-cetak flex flex-wrap items-center gap-x-3 gap-y-1 bg-warnb px-4 py-2.5 text-[14.5px] text-warn sm:px-8">
      <TriangleAlert size={20} aria-hidden />
      <span className="min-w-0 flex-1 text-ink"><b className="font-semibold">Janji tidak akan tersimpan setelah halaman ditutup.</b> Browser ini memblokir penyimpanan situs.</span>
      <button type="button" className="min-h-9 font-semibold underline" onClick={() => setBuka(true)}>Cara mengaktifkan</button>
      <Modal
        open={buka} onClose={() => setBuka(false)} title="Aktifkan penyimpanan situs"
        desc="Demo ini menyimpan janji di browser Anda, bukan di server. Ini biasanya terjadi di jendela penyamaran atau saat semua cookie diblokir."
        footer={<><Button look="garis" onClick={() => setBuka(false)}>Lanjut Tanpa Menyimpan</Button><Button onClick={() => location.reload()}>Muat Ulang Halaman</Button></>}
      >
        <ol className="list-decimal space-y-2 pl-5 text-[15px] text-ink"><li>Buka demo di jendela biasa, bukan jendela penyamaran.</li><li>Di pengaturan browser, izinkan cookie untuk situs ini.</li><li>Muat ulang halaman.</li></ol>
      </Modal>
    </div>
  )
}

export function Penyedia({ children }: { children: ReactNode }) {
  const router = useRouter()
  const toasts = useUi(s => s.toasts)

  useEffect(() => nyalakan(id => {
    if (!location.pathname.startsWith('/admin')) return
    const n = useClinic.getState().notifications.find(x => x.id === id)
    if (n) toast({ kind: n.kind === 'batal' ? 'warn' : 'info', title: n.title, body: n.body, action: { label: 'Lihat', run: () => router.push(`/admin/janji/${n.code}`) } })
  }), [router])

  return (
    <LazyMotion features={muatGerak} strict><MotionConfig reducedMotion="user">
      <Diblokir />
      {children}
      <div aria-live="polite" className="tanpa-cetak pointer-events-none fixed inset-x-4 bottom-24 z-[60] space-y-3 sm:left-auto sm:w-[400px] lg:bottom-6 lg:right-6">
        {toasts.map(t => <Pesan key={t.id} t={t} />)}
      </div>
    </MotionConfig></LazyMotion>
  )
}
