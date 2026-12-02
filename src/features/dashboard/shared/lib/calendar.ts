// Utilidades de calendario del dashboard (año / mes / día). Solo sirven para ARMAR filtros y
// enlaces; los rangos que se MUESTRAN siempre salen de `period` (lo que aplicó el backend).

import { toIsoDate } from '@/shared/ui/dashboard'

export const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

/** Hoy como "YYYY-MM-DD" (fecha local del navegador; el intranet se usa en Perú, igual que Lima). */
export function todayIso(): string {
  return toIsoDate(new Date())
}

/** Año actual (sale de todayIso para usar la misma fecha en todo el dashboard). */
export function currentYear(today = todayIso()): number {
  return Number(today.slice(0, 4))
}

/** Días reales del mes (28/29/30/31). `new Date(año, mes, 0)` = último día del mes. */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

const pad = (value: number) => String(value).padStart(2, '0')

export function isoDate(year: number, month: number, day: number): string {
  return `${year}-${pad(month)}-${pad(day)}`
}

/** ¿El mes todavía no empieza? El backend responde 422 si se pide un periodo futuro. */
export function isFutureMonth(year: number, month: number, today = todayIso()): boolean {
  return isoDate(year, month, 1) > today
}

export function isFutureDay(year: number, month: number, day: number, today = todayIso()): boolean {
  return isoDate(year, month, day) > today
}

/** "2026-09" → { year: 2026, month: 9 } (claves "month" de las series del backend). */
export function parseMonthKey(monthKey: string): { year: number; month: number } {
  const [year, month] = monthKey.split('-').map(Number)
  return { year, month }
}

/**
 * Rango de fechas de una selección, con las MISMAS reglas que el backend (contrato V3 §3):
 * día → ese día; mes → del 1 al último día (o hasta hoy si es el mes en curso);
 * año → del 1 de enero al 31 de diciembre (o hasta hoy si es el año en curso).
 * Un periodo abierto nunca termina en una fecha futura.
 */
export function getCalendarRange(
  year: number,
  month: number | null,
  day: number | null,
  today = todayIso()
): { dateFrom: string; dateTo: string } {
  if (month !== null && day !== null) {
    const date = isoDate(year, month, day)
    return { dateFrom: date, dateTo: date }
  }
  const dateFrom = month !== null ? isoDate(year, month, 1) : isoDate(year, 1, 1)
  const lastDay =
    month !== null ? isoDate(year, month, getDaysInMonth(year, month)) : isoDate(year, 12, 31)
  return { dateFrom, dateTo: lastDay > today ? today : lastDay }
}

/**
 * Rango para abrir un reporte desde un bloque ACTUAL (pendientes de hoy, oportunidades): la
 * cohorte del reporte es por fecha de emisión, así que se abre desde el PRIMER REGISTRO del grupo
 * (V5 §2, `first_record_date`) hasta hoy. Sin registros (null) se usa hoy.
 */
export function getCurrentSnapshotRange(
  firstRecordDate: string | null,
  today = todayIso()
): { dateFrom: string; dateTo: string } {
  return { dateFrom: firstRecordDate ?? today, dateTo: today }
}
