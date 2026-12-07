// src/shared/lib/date.ts
//
// Estándar de fechas del proyecto (ver FECHAS.md). Todas las funciones trabajan con la fecha CRUDA
// del JSON y deciden cómo leerla por su formato:
//
//  | Formato que llega                     | Qué es                                   | Cómo se lee            |
//  |---------------------------------------|------------------------------------------|------------------------|
//  | "2026-12-04"                          | Fecha de negocio (issue_date, ...)       | Día tal cual           |
//  | "2026-12-04 15:30:00"  (sin zona)     | Columna propia <prefijo>_created_at       | Hora de Perú tal cual  |
//  | "2026-12-04T20:30:00.000000Z" (zona)  | Timestamp de Laravel (UTC)               | Se convierte a Perú    |
//  | "2026-12-04T00:00:00.000000Z"         | Columna `date` serializada por Laravel   | Día tal cual (ver abajo)|
//
// NUNCA usar `new Date("2026-12-04")` para mostrar: JS la toma como medianoche UTC y en Perú
// (UTC-5) sale el día anterior.

export const APP_TIME_ZONE = 'America/Lima'

type DateInput = string | null | undefined

export type DateParts = {
  year: number
  month: number // 1-12
  day: number
  hour: number // 0-23
  minute: number
  second: number
  /** false para fechas de negocio (solo día). */
  hasTime: boolean
}

const EMPTY = '—'

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/
// Sin zona: "2026-12-04 15:30:00" / "2026-12-04T15:30" / con fracción de segundos.
const LOCAL_DATETIME = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?$/
const HAS_ZONE = /(?:Z|[+-]\d{2}:?\d{2})$/i
// Columna `date` que Laravel serializa con cast 'date' (medianoche UTC exacta). Es un día de
// negocio, no un instante: se toma la fecha tal cual. (Un timestamp real a 00:00:00.000000 UTC
// exactos es prácticamente imposible.)
const MIDNIGHT_UTC = /^(\d{4})-(\d{2})-(\d{2})T00:00:00(?:\.0+)?(?:Z|[+-]00:?00)$/i

const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

const pad = (n: number) => String(n).padStart(2, '0')

/** Día de la semana del día calendario (Date.UTC evita que la zona del navegador lo corra). */
const weekdayOf = (p: DateParts) => WEEKDAYS[new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay()]

/** Partes de un instante en la hora de Perú. */
function partsInLima(date: Date): DateParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: APP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0)
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
    hasTime: true,
  }
}

/** Lee una fecha cruda del API según el estándar. null si viene vacía o no se reconoce. */
export function parseApiDate(value: DateInput): DateParts | null {
  if (!value) return null
  const raw = String(value).trim()

  let m = DATE_ONLY.exec(raw) ?? MIDNIGHT_UTC.exec(raw)
  if (m) {
    return { year: +m[1], month: +m[2], day: +m[3], hour: 0, minute: 0, second: 0, hasTime: false }
  }

  if (HAS_ZONE.test(raw)) {
    const date = new Date(raw)
    return Number.isNaN(date.getTime()) ? null : partsInLima(date)
  }

  m = LOCAL_DATETIME.exec(raw)
  if (m) {
    return {
      year: +m[1],
      month: +m[2],
      day: +m[3],
      hour: +m[4],
      minute: +m[5],
      second: m[6] ? +m[6] : 0,
      hasTime: true,
    }
  }

  return null
}

const datePart = (p: DateParts) => `${pad(p.day)}/${pad(p.month)}/${p.year}`

const timePart = (p: DateParts) => {
  const hour12 = p.hour % 12 === 0 ? 12 : p.hour % 12
  return `${pad(hour12)}:${pad(p.minute)} ${p.hour < 12 ? 'AM' : 'PM'}`
}

const longDatePart = (p: DateParts) => `${weekdayOf(p)}, ${p.day} de ${MONTHS[p.month - 1]} de ${p.year}`

/** "04/12/2026". Si no se reconoce el formato devuelve el texto original. */
export function formatDate(value: DateInput, empty = EMPTY): string {
  const p = parseApiDate(value)
  if (!p) return value ? String(value) : empty
  return datePart(p)
}

/** "03:30 PM". Vacío si es una fecha de negocio (no tiene hora). */
export function formatTime(value: DateInput, empty = ''): string {
  const p = parseApiDate(value)
  if (!p || !p.hasTime) return empty
  return timePart(p)
}

/** "04/12/2026 03:30 PM" (o solo la fecha si no tiene hora). */
export function formatDateTime(value: DateInput, empty = EMPTY): string {
  const p = parseApiDate(value)
  if (!p) return value ? String(value) : empty
  return p.hasTime ? `${datePart(p)} ${timePart(p)}` : datePart(p)
}

/** "viernes, 4 de diciembre de 2026". */
export function formatDateLong(value: DateInput, empty = EMPTY): string {
  const p = parseApiDate(value)
  if (!p) return value ? String(value) : empty
  return longDatePart(p)
}

/** "viernes, 4 de diciembre de 2026, 03:30 PM" (o solo la fecha si no tiene hora). */
export function formatDateTimeLong(value: DateInput, empty = EMPTY): string {
  const p = parseApiDate(value)
  if (!p) return value ? String(value) : empty
  return p.hasTime ? `${longDatePart(p)}, ${timePart(p)}` : longDatePart(p)
}

/** "YYYY-MM-DD" del día de la fecha (en hora de Perú). Útil para comparar o agrupar por día. */
export function toDateKey(value: DateInput): string {
  const p = parseApiDate(value)
  return p ? `${p.year}-${pad(p.month)}-${pad(p.day)}` : ''
}

/** Hoy en Perú como "YYYY-MM-DD" (para inputs type="date" y fechas de negocio). */
export function todayLocal(): string {
  const p = partsInLima(new Date())
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`
}

/** Ahora en Perú como "YYYY-MM-DD HH:mm:ss" (formato de las columnas propias). */
export function nowLocal(): string {
  const p = partsInLima(new Date())
  return `${p.year}-${pad(p.month)}-${pad(p.day)} ${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`
}
