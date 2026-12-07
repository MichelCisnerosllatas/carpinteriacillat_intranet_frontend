// src/shared/lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDate } from './date'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function sleep(ms = 1000) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Fecha y hora actual DEL NAVEGADOR como "YYYY-MM-DD HH:mm:ss". Es el valor que se manda en las
// columnas propias `<prefijo>_created_at` / `<prefijo>_updated_at` (ver FECHAS.md).
export function formatDatetime(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  )
}

// @deprecated — usar `formatDate` de '@/shared/lib/date'. Se mantiene como alias: antes hacía
// `new Date(value)` y una fecha de negocio ("2026-12-04" / "...T00:00:00Z") salía un día antes.
export function formatDisplayDate(value: string | null | undefined): string {
  return formatDate(value)
}

export function getPageNumbers(currentPage: number, totalPages: number) {
  const maxVisiblePages = 5
  const rangeWithDots: (number | string)[] = []
  if (totalPages <= maxVisiblePages) {
    for (let i = 1; i <= totalPages; i++) rangeWithDots.push(i)
  } else {
    rangeWithDots.push(1)
    if (currentPage <= 3) {
      for (let i = 2; i <= 4; i++) rangeWithDots.push(i)
      rangeWithDots.push('...', totalPages)
    } else if (currentPage >= totalPages - 2) {
      rangeWithDots.push('...')
      for (let i = totalPages - 3; i <= totalPages; i++) rangeWithDots.push(i)
    } else {
      rangeWithDots.push('...')
      for (let i = currentPage - 1; i <= currentPage + 1; i++) rangeWithDots.push(i)
      rangeWithDots.push('...', totalPages)
    }
  }
  return rangeWithDots
}
