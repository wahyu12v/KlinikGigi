import type { Appointment, Clinic } from './types'
import { keMs, MENIT } from './waktu'

function simpan(nama: string, isi: string, tipe: string) {
  const url = URL.createObjectURL(new Blob([isi], { type: `${tipe};charset=utf-8` }))
  const a = document.createElement('a')
  a.href = url
  a.download = nama
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const utc = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '')
const amanIcs = (s: string) => s.replace(/[\\;,]/g, m => `\\${m}`).replace(/\n/g, '\\n')

export function teksIcs(d: Clinic, a: Appointment, now: number) {
  const doc = d.doctors.find(x => x.id === a.doctorId)!, srv = d.services.find(x => x.id === a.serviceId)!
  const mulai = keMs(a.date, a.time)
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dentacare//Booking//ID', 'BEGIN:VEVENT',
    `UID:${a.code}@dentacare.demo`, `DTSTAMP:${utc(now)}`, `DTSTART:${utc(mulai)}`, `DTEND:${utc(mulai + d.settings.sessionMinutes * MENIT)}`,
    `SUMMARY:${amanIcs(`${srv.short}, ${doc.short}`)}`, `LOCATION:${amanIcs(`${d.settings.clinicName}, ${d.settings.address}`)}`,
    `DESCRIPTION:${amanIcs(`Kode janji ${a.code}. Mohon datang 10 menit lebih awal.`)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Janji dokter gigi', 'TRIGGER:-PT2H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}

export const unduhIcs = (d: Clinic, a: Appointment) => simpan(`janji-${a.code}.ics`, teksIcs(d, a, Date.now()), 'text/calendar')

/** Sel yang diawali = + - @ diberi tanda kutip supaya tidak dijalankan sebagai rumus oleh Excel. */
export const teksCsv = (rows: (string | number)[][]) =>
  `﻿${rows.map(r => r.map(c => `"${String(c).replace(/^(?=[=+\-@])/, "'").replaceAll('"', '""')}"`).join(',')).join('\r\n')}`

export const unduhCsv = (nama: string, rows: (string | number)[][]) => simpan(nama, teksCsv(rows), 'text/csv')
