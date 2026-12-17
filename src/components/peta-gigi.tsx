'use client'

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

type Gigi = { num: number; x: number; y: number; ang: number; w: number; h: number; d: string; alur: string }

const r1 = (n: number) => Math.round(n * 10) / 10
/** Bentuk gigi dilihat dari atas. b negatif mengarah ke bibir, dibalik untuk rahang bawah. */
const bentuk = (pos: number, w: number, h: number, up: boolean): [string, string] => {
  const a = w / 2, b = (up ? h : -h) / 2
  const p = (huruf: string, ...n: number[]) => huruf + n.map((v, i) => r1(v * (i % 2 ? b : a))).join(' ')
  if (pos <= 2) return [p('M', -1, -.4) + p('C', -1, -1, -.6, -1, 0, -1) + p('S', 1, -1, 1, -.4) + p('C', 1, .4, .6, 1, 0, 1) + p('S', -1, .4, -1, -.4) + 'Z', '']
  if (pos === 3) return [p('M', 0, -1.1) + p('C', .6, -1, 1, -.4, 1, .1) + p('C', 1, .8, .5, 1, 0, 1) + p('S', -1, .8, -1, .1) + p('C', -1, -.4, -.6, -1, 0, -1.1) + 'Z', '']
  if (pos <= 5) return [p('M', 0, -1) + p('C', .8, -1, 1, -.7, 1, 0) + p('S', .8, 1, 0, 1) + p('S', -1, .7, -1, 0) + p('S', -.8, -1, 0, -1) + 'Z', p('M', -.45, 0) + p('Q', 0, .18, .45, 0)]
  return [p('M', 0, -.9) + p('C', .35, -1.1, 1, -1.08, 1, -.45) + p('C', 1, -.2, .9, -.15, .9, 0) + p('C', .9, .15, 1, .2, 1, .45) + p('C', 1, 1.08, .35, 1.1, 0, .9) + p('C', -.35, 1.1, -1, 1.08, -1, .45) + p('C', -1, .2, -.9, .15, -.9, 0) + p('C', -.9, -.15, -1, -.2, -1, -.45) + p('C', -1, -1.08, -.35, -1.1, 0, -.9) + 'Z',
    p('M', -.5, 0) + p('Q', 0, .2, .5, 0) + p('M', 0, -.45) + p('L', 0, .5)]
}

// 32 gigi dewasa pada dua lengkung, dinomori menurut FDI.
const LEBAR = [25, 25, 26, 18, 18, 17, 15, 19]
const lengkung = (up: boolean): Gigi[] => {
  const N = 900, pts: [number, number, number][] = []
  let len = 0
  for (let i = 0; i <= N; i++) {
    const t = Math.PI * (1 - i / N)
    const x = 150 + 92 * Math.cos(t), y = up ? 150 - 124 * Math.sin(t) : 190 + 124 * Math.sin(t)
    if (i) len += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1])
    pts.push([x, y, len])
  }
  const ws = [...LEBAR, ...LEBAR.toReversed()]
  const k = len / ws.reduce((a, b) => a + b + 2, 0)
  let acc = 0
  return ws.map((wd, i) => {
    const m = (acc + wd / 2 + 1) * k
    acc += wd + 2
    const q = pts.findIndex(p => p[2] >= m)
    const a = pts[Math.max(0, q - 4)], b = pts[Math.min(N, q + 4)]
    const pos = i < 8 ? 8 - i : i - 7, w = r1(wd * k - 1.2), h = [0, 18, 18, 22, 22, 23, 28, 28, 26][pos]
    const [d, alur] = bentuk(pos, w, h, up)
    return {
      num: i < 8 ? (up ? 18 : 48) - i : (up ? 21 : 31) + i - 8,
      x: r1(pts[q][0]), y: r1(pts[q][1]), ang: r1((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI),
      w, h, d, alur,
    }
  })
}
const SEMUA = [...lengkung(true), ...lengkung(false)]

export const adaGigi = (n: number) => SEMUA.some(g => g.num === n)

const JENIS = ['', 'seri tengah', 'seri samping', 'taring', 'geraham kecil pertama', 'geraham kecil kedua', 'geraham pertama', 'geraham kedua', 'geraham bungsu']
const sisi = (n: number) => ({ atas: n < 30, kanan: n < 20 || n > 40, pos: n % 10 })

export const namaGigi = (n: number) => {
  const s = sisi(n)
  return `Gigi ${n}, ${JENIS[s.pos]} ${s.kanan ? 'kanan' : 'kiri'} ${s.atas ? 'atas' : 'bawah'}`
}

/** "Gigi depan bawah, 4 gigi" */
export const ringkasGigi = (teeth: number[]) => {
  if (!teeth.length) return ''
  const bagian = [...new Set(teeth.map(n => {
    const s = sisi(n), v = s.atas ? 'atas' : 'bawah'
    return s.pos <= 3 ? `depan ${v}` : `geraham ${s.kanan ? 'kanan' : 'kiri'} ${v}`
  }))]
  return bagian.length > 2 ? `${teeth.length} gigi di ${bagian.length} bagian` : `Gigi ${bagian.join(' dan ')}, ${teeth.length} gigi`
}

type Props = { value?: number[]; onChange?: (v: number[]) => void; width?: number; className?: string; satu?: boolean; polos?: boolean; mulai?: boolean }

/** satu: hanya satu gigi yang bisa dipilih. mulai: gigi muncul berurutan saat halaman dibuka. */
export function PetaGigi({ value = [], onChange, width = 230, className = '', satu, polos, mulai }: Props) {
  const [fokus, setFokus] = useState(satu && value[0] ? value[0] : 41)
  const geser = useRef<{ nyala: boolean; kena: Set<number>; nilai: number[] } | null>(null)
  const ubah = (v: number[], n: number, nyala: boolean) => (satu ? [n] : nyala ? [...new Set([...v, n])] : v.filter(x => x !== n))

  const kena = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-gigi]')
    return el ? Number(el.getAttribute('data-gigi')) : 0
  }
  const turun = (e: PointerEvent<SVGSVGElement>) => {
    const n = kena(e)
    if (!n || e.button) return
    const nyala = !value.includes(n), nilai = ubah(value, n, nyala)
    geser.current = { nyala, kena: new Set([n]), nilai }
    e.currentTarget.setPointerCapture(e.pointerId)
    setFokus(n)
    onChange?.(nilai)
  }
  const jalan = (e: PointerEvent) => {
    const g = geser.current
    const n = g ? kena(e) : 0
    if (!g || !n || g.kena.has(n)) return
    g.kena.add(n)
    // Beberapa gerakan bisa datang sebelum layar diperbarui, jadi hasilnya dikumpulkan di sini.
    g.nilai = ubah(g.nilai, n, g.nyala)
    onChange?.(g.nilai)
  }
  const selesai = () => { geser.current = null }
  const tombol = (e: KeyboardEvent, n: number) => {
    const i = SEMUA.findIndex(g => g.num === n)
    const ke = ({ ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + 16, ArrowUp: i - 16 } as Record<string, number>)[e.key]
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      onChange?.(ubah(value, n, !value.includes(n)))
    } else if (ke !== undefined) {
      e.preventDefault()
      const t = SEMUA[(ke + 32) % 32].num
      setFokus(t)
      e.currentTarget.parentElement?.querySelector<SVGGElement>(`[data-gigi="${t}"]`)?.focus()
    }
  }

  const sifat = onChange
    ? { role: satu ? 'radiogroup' : 'group', 'aria-label': 'Peta gigi, pilih dengan panah dan spasi', onPointerDown: turun, onPointerMove: jalan, onPointerUp: selesai, onPointerCancel: selesai }
    : { role: 'img', 'aria-label': value.length ? `Peta gigi: ${value.join(', ')}` : 'Peta gigi' }

  return (
    <svg viewBox="32 4 236 332" width={width} className={`h-auto max-w-full select-none ${onChange ? 'touch-pan-y' : ''} ${className}`} {...sifat}>
      <path d="M58 148A92 124 0 0 1 242 148M58 192A92 124 0 0 0 242 192" fill="none" strokeWidth="37" strokeLinecap="round" className="stroke-gusi-2" />
      {SEMUA.map((g, i) => {
        const on = value.includes(g.num)
        return (
          <g
            key={g.num} data-gigi={g.num} transform={`translate(${g.x} ${g.y}) rotate(${g.ang})`}
            {...(onChange && { role: satu ? 'radio' : 'checkbox', 'aria-checked': on, 'aria-label': namaGigi(g.num), tabIndex: fokus === g.num ? 0 : -1, onKeyDown: (e: KeyboardEvent) => tombol(e, g.num), className: 'group cursor-pointer outline-none' })}
          >
            {/* Bidang sentuh sedikit lebih besar dari giginya. */}
            {onChange && <rect x={-g.w / 2 - .5} y={-g.h / 2 - 5} width={g.w + 1} height={g.h + 10} fill="transparent" />}
            <g className={`[transform-box:fill-box] origin-center ${mulai ? 'animate-tumbuh' : on && onChange ? 'animate-gigi' : ''}`} style={mulai ? { animationDelay: `${(i % 16) * 34 + (i > 15 ? 120 : 0)}ms` } : undefined}>
              <path d={g.d} strokeLinejoin="round" className={`transition-[fill] duration-150 group-focus-visible:stroke-aqua group-focus-visible:[stroke-width:4] ${on ? 'fill-gusi stroke-pinus [stroke-width:2.2]' : 'fill-white stroke-edge [stroke-width:1.2] group-hover:fill-mint group-hover:stroke-teal'}`} />
              {g.alur && <path d={g.alur} fill="none" strokeWidth="1.3" strokeLinecap="round" className={`pointer-events-none ${on ? 'stroke-pinus/60' : 'stroke-edge/60'}`} />}
            </g>
          </g>
        )
      })}
      {polos ? null : <g fontSize="11" fontWeight="600" className="fill-mute" textAnchor="middle" aria-hidden>
        <text x="150" y="104">Atas</text><text x="150" y="244">Bawah</text><text x="103" y="174">Kanan</text><text x="197" y="174">Kiri</text>
      </g>}
    </svg>
  )
}
