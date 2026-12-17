'use client'

import { Dialog as R } from 'radix-ui'
import { Check, ChevronDown, CircleX, Info, LoaderCircle, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import Link from 'next/link'
import { useId, type ComponentProps, type ReactNode } from 'react'
import type { Status } from '@/lib/types'
import { Berbagi, Gulir, PEGAS } from './efek'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

// ---------- tombol ----------
const GAYA = {
  ajak: 'bg-teal text-white hover:bg-teal-2',
  utama: 'bg-pinus text-white hover:bg-pinus-3',
  garis: 'bg-white text-pinus ring-1 ring-inset ring-edge hover:bg-embun hover:ring-pinus',
  lembut: 'bg-embun text-pinus hover:bg-mint',
  hapus: 'bg-white text-bad ring-1 ring-inset ring-bad/35 hover:bg-badb',
  merah: 'bg-bad text-white hover:bg-bad-2',
  putih: 'bg-white text-pinus hover:bg-mint',
}
const UKURAN = {
  kecil: 'min-h-10 rounded-full px-4 text-[13.5px] gap-1.5',
  biasa: 'min-h-11 rounded-full px-5 text-[15px] gap-2',
  besar: 'min-h-[52px] rounded-full px-7 text-base gap-2',
}
type Gaya = { look?: keyof typeof GAYA; size?: keyof typeof UKURAN; icon?: LucideIcon; busy?: string | false; done?: boolean }

const kelas = ({ look = 'utama', size = 'biasa' }: Gaya, c?: string) =>
  cx('inline-flex items-center justify-center whitespace-nowrap py-1 font-semibold [transition:background-color_120ms,scale_420ms_var(--ease-pegas)] active:scale-[.96] disabled:active:scale-100', UKURAN[size], GAYA[look], c)

const Isi = ({ icon: I, size, busy, done, children }: Gaya & { children?: ReactNode }) => {
  const s = size === 'kecil' ? 16 : 18
  if (busy) return <><LoaderCircle size={s} className="animate-spin" aria-hidden />{busy}</>
  return <>{done ? <Check size={s} aria-hidden /> : I && <I size={s} className="shrink-0" aria-hidden />}{children}</>
}

export function Button({ look, size, icon, busy, done, className, children, disabled, ...p }: Gaya & ComponentProps<'button'>) {
  return (
    <button
      type="button" aria-busy={!!busy || undefined} disabled={disabled || !!busy}
      className={cx(kelas({ look, size }, className), disabled && !busy && 'bg-off! text-offtext! ring-0!', done && 'bg-ok!')} {...p}
    >
      <Isi {...{ icon, size, busy, done }}>{children}</Isi>
    </button>
  )
}
export const ButtonLink = ({ look, size, icon, className, children, ...p }: Gaya & ComponentProps<typeof Link>) => (
  <Link className={kelas({ look, size }, className)} {...p}><Isi {...{ icon, size }}>{children}</Isi></Link>
)

/** Tombol kirim. Saat berhasil bentuknya menyusut menjadi lingkaran centang, yang lalu pindah ke halaman konfirmasi. */
export function TombolKirim({ busy, done, geser, className, children, disabled, onClick }: { busy: string | false; done: string | false; geser?: string; className?: string; children: string; disabled?: boolean; onClick: () => void }) {
  const isi = done || busy || children
  return (
    <div className={cx('flex h-[52px] justify-center', className)}>
      <Berbagi nama="tanda-jadi">
        <m.button
          type="button" layout layoutDependency={`${done}${busy}${geser}`} transition={PEGAS} style={{ borderRadius: 26 }}
          aria-busy={!!busy || undefined} disabled={disabled || !!busy || !!done} onClick={onClick}
          className={cx('flex items-center justify-center overflow-hidden whitespace-nowrap text-base font-semibold transition-colors', done ? 'w-[52px] bg-ok text-white' : 'w-full', !done && (disabled && !busy ? 'bg-off text-offtext' : 'bg-pinus text-white hover:bg-pinus-3'))}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span key={isi} layout="position" layoutDependency={isi} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={PEGAS} className="flex items-center gap-2">
              {done ? <><Check size={26} strokeWidth={2.6} aria-hidden /><span className="sr-only">{done}</span></> : <>{busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}{isi}</>}
            </m.span>
          </AnimatePresence>
        </m.button>
      </Berbagi>
    </div>
  )
}

// ---------- penanda ----------
const WARNA = { ok: 'bg-okb text-ok', warn: 'bg-warnb text-warn', bad: 'bg-badb text-bad', info: 'bg-infob text-info', tenang: 'bg-embun text-pinus', netral: 'bg-off text-offtext' }
export const Chip = ({ tone = 'ok', icon: I, children }: { tone?: keyof typeof WARNA; icon?: LucideIcon; children: ReactNode }) => (
  <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold', WARNA[tone])}>{I && <I size={13} aria-hidden />}{children}</span>
)
const STATUS: Record<Status, [string, keyof typeof WARNA]> = { terkonfirmasi: ['Terkonfirmasi', 'ok'], selesai: ['Selesai', 'info'], tidak_hadir: ['Tidak hadir', 'warn'], dibatalkan: ['Dibatalkan', 'bad'] }
export const labelStatus = (s: Status) => STATUS[s][0]
export const StatusChip = ({ status }: { status: Status }) => <Chip tone={STATUS[status][1]}>{STATUS[status][0]}</Chip>
export const SisaChip = ({ n }: { n: number }) => (n ? <Chip tone={n > 2 ? 'ok' : 'warn'}><span><Gulir>{n}</Gulir> slot tersisa</span></Chip> : <Chip tone="bad">Penuh</Chip>)

// ---------- wadah ----------
export const Card = ({ className = 'p-5', ...p }: ComponentProps<'div'>) => <div className={cx('rounded-xl bg-white ring-1 ring-line/70', className)} {...p} />

export const KV = ({ rows, className }: { rows: [string, ReactNode][]; className?: string }) => (
  <dl className={cx('text-[14.5px]', className)}>
    {rows.map(([k, v]) => (
      <div key={k} className="flex justify-between gap-4 border-b border-line py-2 last:border-0">
        <dt className="shrink-0 text-mute">{k}</dt><dd className="min-w-0 break-words text-right font-medium">{v}</dd>
      </div>
    ))}
  </dl>
)

export function Alert({ tone = 'warn', title, children, className, live }: { tone?: 'warn' | 'bad' | 'info' | 'ok' | 'tenang'; title: ReactNode; children?: ReactNode; className?: string; live?: boolean }) {
  const I = { warn: TriangleAlert, bad: live ? TriangleAlert : CircleX, info: Info, tenang: Info, ok: Check }[tone]
  return (
    <div role={live ? 'alert' : undefined} className={cx('flex gap-3 rounded-xl p-4 text-[14.5px] leading-snug', WARNA[tone], live && 'animate-muncul', className)}>
      <I size={20} className="shrink-0" aria-hidden />
      <div className="min-w-0 flex-1"><b className="font-semibold">{title}</b>{children && <div className="mt-0.5 text-ink">{children}</div>}</div>
    </div>
  )
}

export const Skeleton = ({ className }: { className?: string }) => <div aria-hidden className={cx('animate-kerangka rounded-lg bg-off', className)} />
export const SkeletonList = ({ n = 4, h = 'h-20' }: { n?: number; h?: string }) => (
  <div className="space-y-3" role="status"><span className="sr-only">Memuat</span>{Array.from({ length: n }, (_, i) => <Skeleton key={i} className={cx('w-full rounded-xl', h)} />)}</div>
)

export function Kosong({ icon: I, title, children, action }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-mint text-pinus"><I size={34} strokeWidth={1.7} aria-hidden /></span>
      <h2 className="mt-5 text-2xl font-bold tracking-tight text-pinus">{title}</h2>
      {children && <p className="mt-1.5 max-w-md text-[15px] text-mute">{children}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}

// ---------- isian ----------
const KOTAK = 'w-full rounded-lg border bg-white px-3.5 text-base text-ink transition-colors sm:text-[15px] placeholder:text-offtext hover:border-pinus focus:border-teal focus:outline-4 focus:outline-offset-0 focus:outline-aqua/25'
type Bingkai = { label: ReactNode; optional?: boolean; error?: string; hint?: ReactNode; hideLabel?: boolean; wrap?: string }

function Field({ id, label, optional, error, hint, hideLabel, wrap, children }: Bingkai & { id: string; children: ReactNode }) {
  return (
    <div className={wrap}>
      <label htmlFor={id} className={cx('mb-1.5 block text-sm font-semibold', hideLabel && 'sr-only')}>{label}{optional && <span className="font-normal text-mute"> (boleh kosong)</span>}</label>
      {children}
      {error
        ? <p id={`${id}-e`} className="mt-1 flex animate-muncul items-center gap-1 text-[13px] text-bad"><TriangleAlert size={14} className="shrink-0" aria-hidden />{error}</p>
        : hint && <p id={`${id}-h`} className="mt-1 text-[13px] text-mute">{hint}</p>}
    </div>
  )
}
const sifat = (id: string, error?: string, hint?: ReactNode) => ({ id, 'aria-invalid': !!error || undefined, 'aria-describedby': error ? `${id}-e` : hint ? `${id}-h` : undefined })

export function Input({ label, optional, error, hint, hideLabel, wrap, className, ...p }: Bingkai & ComponentProps<'input'>) {
  const uid = useId(), id = p.id ?? uid
  return <Field {...{ id, label, optional, error, hint, hideLabel, wrap }}><input {...p} {...sifat(id, error, hint)} className={cx(KOTAK, 'h-12', error ? 'border-bad' : 'border-edge', className)} /></Field>
}
export function Textarea({ label, optional, error, hint, hideLabel, wrap, className, ...p }: Bingkai & ComponentProps<'textarea'>) {
  const uid = useId(), id = p.id ?? uid
  return <Field {...{ id, label, optional, error, hint, hideLabel, wrap }}><textarea {...p} {...sifat(id, error, hint)} className={cx(KOTAK, 'block min-h-24 py-2.5', error ? 'border-bad' : 'border-edge', className)} /></Field>
}
export function Select({ label, optional, error, hint, hideLabel, wrap, className, children, ...p }: Bingkai & ComponentProps<'select'>) {
  const uid = useId(), id = p.id ?? uid
  return (
    <Field {...{ id, label, optional, error, hint, hideLabel, wrap }}>
      <div className="relative">
        <select {...p} {...sifat(id, error, hint)} className={cx(KOTAK, 'h-12 appearance-none truncate pr-9', error ? 'border-bad' : 'border-edge', className)}>{children}</select>
        <ChevronDown size={18} className="pointer-events-none absolute right-3.5 top-[15px] text-mute" aria-hidden />
      </div>
    </Field>
  )
}

/** Pilihan tunggal berbentuk tombol berjajar. Latarnya bergeser ke pilihan baru. */
export function Segmen<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, ReactNode][] }) {
  const id = useId()
  return (
    <div role="group" aria-label={label} className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-off p-1 text-sm">
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)} className={cx('relative min-h-9 whitespace-nowrap rounded-full px-4 transition-colors', v === value ? 'font-semibold text-pinus' : 'text-mute hover:text-pinus')}>
          {v === value && <m.span aria-hidden layoutId={id} transition={PEGAS} className="absolute inset-0 rounded-full bg-white" />}
          <span className="relative">{l}</span>
        </button>
      ))}
    </div>
  )
}

const Bulat = ({ on }: { on: boolean }) => <span aria-hidden className={cx('size-5 shrink-0 rounded-full bg-white', on ? 'border-[6px] border-teal' : 'border-2 border-edge')} />

/** Baris pilihan dengan radio asli di dalamnya, jadi tombol panah bekerja. */
export function Opsi({ name, checked, onSelect, children, className, bulat = true }: { name: string; checked: boolean; onSelect: () => void; children: ReactNode; className?: string; bulat?: boolean }) {
  return (
    <label className={cx('relative flex items-center gap-3 rounded-xl p-3.5 ring-inset transition-[background-color,box-shadow] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-aqua', checked ? 'bg-mint/60 ring-2 ring-teal' : 'bg-white ring-1 ring-edge/70 hover:bg-embun hover:ring-pinus', className)}>
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
      {bulat && <Bulat on={checked} />}
    </label>
  )
}

// ---------- jendela ----------
type ModalProps = { open: boolean; onClose: () => void; title: ReactNode; desc?: ReactNode; children?: ReactNode; footer?: ReactNode; width?: string }

/** Jendela di tengah pada desktop, lembar dari bawah pada ponsel. */
export function Modal({ open, onClose, title, desc, children, footer, width = 'sm:max-w-[480px]' }: ModalProps) {
  return (
    <R.Root open={open} onOpenChange={o => !o && onClose()}>
      <R.Portal>
        <R.Overlay className="fixed inset-0 z-50 flex animate-latar items-end justify-center bg-pinus-2/60 data-[state=closed]:animate-latar-keluar sm:items-center sm:p-6">
          <R.Content
            {...(!desc && { 'aria-describedby': undefined })}
            className={cx('flex max-h-[92dvh] w-full animate-lembar flex-col rounded-t-3xl bg-white outline-none data-[state=closed]:animate-lembar-keluar sm:animate-jendela sm:rounded-3xl sm:data-[state=closed]:animate-jendela-keluar', width)}
          >
            <i aria-hidden className="mx-auto mt-3 block h-1 w-10 shrink-0 rounded-full bg-edge/50 sm:hidden" />
            <div className="flex items-start justify-between gap-4 px-5 pt-4 sm:px-8 sm:pt-8">
              <div>
                <R.Title className="text-xl font-bold leading-tight tracking-tight text-pinus sm:text-2xl">{title}</R.Title>
                {desc && <R.Description className="mt-1.5 text-[15px] text-mute">{desc}</R.Description>}
              </div>
              <R.Close className="-mr-2 -mt-1 rounded-full bg-mist p-2.5 text-mute transition-colors hover:bg-off hover:text-pinus" aria-label="Tutup"><X size={20} aria-hidden /></R.Close>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-2 pt-4 sm:px-8">{children}</div>
            {footer && <div className="flex flex-col gap-2.5 px-5 pb-6 pt-5 sm:flex-row sm:justify-end sm:px-8 sm:pb-8">{footer}</div>}
          </R.Content>
        </R.Overlay>
      </R.Portal>
    </R.Root>
  )
}
