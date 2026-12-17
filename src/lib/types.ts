export type Status = 'terkonfirmasi' | 'selesai' | 'tidak_hadir' | 'dibatalkan'
export type Source = 'situs' | 'telepon' | 'langsung' | 'whatsapp' | 'contoh'
export type Actor = 'pasien' | 'staf'

/** Jam praktik per hari, indeks 0 = Minggu. null berarti tidak praktik. */
export type Schedule = ([string, string] | null)[]

export type Doctor = {
  id: string
  name: string
  short: string
  field: string
  bio: string
  rating: string
  patients: string
  services: string[]
  schedule: Schedule
}

export type Service = {
  id: string
  name: string
  short: string
  desc: string
  detail: string
  price: number
  visible: boolean
}

export type HistoryItem = { at: number; action: string; note?: string }

export type Appointment = {
  code: string
  doctorId: string
  serviceId: string
  date: string
  time: string
  patientName: string
  /** format 628xxxxxxxxxx */
  phone: string
  complaint?: string
  /** nomor gigi menurut FDI */
  teeth: number[]
  status: Status
  source: Source
  staffNote?: string
  reminderSent?: boolean
  createdAt: number
  history: HistoryItem[]
}

export type Closure = { doctorId: string; date: string; reason: string }

export type Notification = {
  id: string
  kind: 'baru' | 'ubah' | 'batal'
  code: string
  title: string
  body: string
  at: number
  read: boolean
}

export type Settings = {
  clinicName: string
  address: string
  phone: string
  codePrefix: string
  sessionMinutes: number
  gapMinutes: number
  minHours: number
  maxDays: number
  changeHours: number
  reminderDays: number
}

export type Clinic = {
  appointments: Appointment[]
  doctors: Doctor[]
  services: Service[]
  closures: Closure[]
  notifications: Notification[]
  settings: Settings
  reminderTemplate: string
  /** kode janji yang dibuat dari browser ini */
  mine: string[]
  seededUntil: string
}

export type SlotStatus = 'kosong' | 'terisi' | 'lewat' | 'tutup'
export type Slot = { time: string; status: SlotStatus }
