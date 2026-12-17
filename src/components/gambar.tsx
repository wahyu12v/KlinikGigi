import { Baby, ScanSearch, ShieldCheck, Smile, Sparkles, Syringe, type LucideProps } from 'lucide-react'

const IKON = { pemeriksaan: ScanSearch, scaling: Sparkles, tambal: ShieldCheck, cabut: Syringe, behel: Smile, anak: Baby }
export const IkonLayanan = ({ id, ...p }: { id: string } & LucideProps) => {
  const I = IKON[id as keyof typeof IKON] ?? Smile
  return <I aria-hidden {...p} />
}

// Ilustrasi sementara sampai ada foto dokter yang boleh dipakai.
const WAJAH: Record<string, { skin: string; hair: string; bg: string; back?: string; top?: string; extra?: 'kacamata' | 'janggut' }> = {
  amanda: { skin: '#f1c9a5', hair: '#2c211d', bg: '#bfe6dc', back: 'M27 42C25 14 75 14 73 42L74 58C78 70 74 78 70 80L66 50H34L31 56C26 52 27 46 27 42Z', top: 'M31 42C30 24 44 20 52 22C64 22 70 30 69 42C64 38 58 33 54 28C48 34 38 38 31 42Z' },
  bagas: { skin: '#d9a67c', hair: '#1f1a18', bg: '#c9ddf0' },
  citra: { skin: '#eec29b', hair: '#4d8f97', bg: '#fbdfb5', back: 'M23 46C21 8 79 8 77 46C78 66 84 76 80 88H20C16 76 22 66 23 46Z', top: 'M31 47C28 20 72 20 69 47C70 60 64 70 50 72C36 70 30 60 31 47ZM34 47C34 62 42 68 50 68C58 68 66 62 66 47C66 26 34 26 34 47Z' },
  dimas: { skin: '#c99469', hair: '#171311', bg: '#d3e4b8', extra: 'kacamata' },
  elsa: { skin: '#f3d0b0', hair: '#5a3a28', bg: '#ffcfc4', back: 'M25 44C23 12 77 12 75 44L76 66C70 72 64 70 64 66H36C36 70 30 72 24 66Z', top: 'M31 46C28 22 44 19 52 21C66 21 72 32 69 46C66 40 64 36 62 32C54 37 40 37 35 35C33 38 32 42 31 46Z' },
  farhan: { skin: '#d6a077', hair: '#231b17', bg: '#d9d3ee', extra: 'janggut' },
}
const PENDEK = 'M30 44C26 20 42 16 52 18C66 16 74 26 70 44C69 38 67 35 65 32C56 34 44 33 37 30C33 34 31 38 30 44Z'

export const warnaDokter = (id: string) => WAJAH[id]?.bg

export function Avatar({ id, size = 48, className = 'rounded-lg', polos }: { id: string; size?: number; className?: string; polos?: boolean }) {
  const w = WAJAH[id]
  if (!w) return null
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden>
      {!polos && <rect width="100" height="100" fill={w.bg} />}
      {w.back && <path d={w.back} fill={w.hair} />}
      <path d="M8 102C10 80 30 77 41 74H59C70 77 90 80 92 102Z" fill="#fff" />
      <path d="M40 74L50 92L60 74Z" fill="#4fb5a6" />
      <path d="M42 62H58V75L50 84L42 75Z" fill={w.skin} />
      <path d="M39 74L46 102M61 74L54 102" stroke="#c9d8de" strokeWidth="1.6" />
      <path d="M32 42C32 60 40 69 50 69C60 69 68 60 68 42C68 24 32 24 32 42Z" fill={w.skin} />
      {w.extra === 'kacamata' && <g fill="none" stroke="#24313b" strokeWidth="1.8"><rect x="35" y="42" width="12" height="9" rx="4" /><rect x="53" y="42" width="12" height="9" rx="4" /><path d="M47 45H53" /></g>}
      {w.extra === 'janggut' && <path d="M33 50C33 70 43 72 50 72C57 72 67 70 67 50C64 58 60 58 50 58C40 58 36 58 33 50Z" fill={w.hair} opacity=".85" />}
      <circle cx="42" cy="47" r="1.9" fill="#24313b" /><circle cx="58" cy="47" r="1.9" fill="#24313b" />
      <path d="M43 57Q50 63 57 57Z" fill="#fff" stroke="#8d4a3c" strokeWidth="1.2" />
      <path d={w.top ?? PENDEK} fill={w.hair} fillRule="evenodd" />
      {id === 'citra' && <path d="M34 62C42 74 58 74 66 62L72 88H28Z" fill={w.hair} />}
    </svg>
  )
}

export function Logo({ light }: { light?: boolean }) {
  return (
    <span translate="no" className="flex items-center gap-2">
      <svg viewBox="0 0 24 26" width="28" height="30" fill="none" className={light ? 'stroke-mint-2' : 'stroke-teal'} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
        <path d="M12 5.2C9 2.4 3 2.4 2.5 8C2.1 12.6 5 14 5.6 18.5C6 21.8 6.6 24 8.2 24C10.4 24 9.6 16.8 12 16.8C14.4 16.8 13.6 24 15.8 24C17.4 24 18 21.8 18.4 18.5C19 14 21.9 12.6 21.5 8C21 2.4 15 2.4 12 5.2Z" />
        <path d="M12 5.2C13.2 6.4 14.6 7 16 7" />
      </svg>
      <span className="leading-none">
        <b className={`block text-[19px] font-extrabold leading-tight tracking-tight ${light ? 'text-white' : 'text-pinus'}`}>Dentacare</b>
        <span className={`text-[11px] ${light ? 'text-mint-2' : 'text-mute'}`}>Klinik Gigi Utama</span>
      </span>
    </span>
  )
}
