export type DateValue = string | Date | null | undefined

export interface FormattedDateTime {
  date: string
  time: string | null
  iso: string
}

const TIME_ZONE = 'America/Lima'
const LOCALE = 'es-PE'

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: TIME_ZONE,
})

const timeFormatter = new Intl.DateTimeFormat(LOCALE, {
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
  timeZone: TIME_ZONE,
})

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const LOCAL_DATETIME_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/;

/**
 * Convierte una fecha cruda en un objeto Date.
 *
 * Las fechas sin zona horaria se interpretan
 * como hora local de Perú.
 *
 * @example
 * parseDate('2026-12-09 16:34:00')
 *
 * @returns Date | null
 */
export function parseDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : value
  }

  if (typeof value !== 'string' || !value.trim()) {
    return null
  }

  const raw = value.trim().replace(' ', 'T');
  const normalized = DATE_ONLY_REGEX.test(raw)
    ? `${raw}T00:00:00-05:00`
    : LOCAL_DATETIME_REGEX.test(raw)
      ? `${raw}-05:00`
      : raw

  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Verifica si el valor contiene únicamente una fecha,
 * sin información de hora.
 *
 * @example
 * isDateOnly('2026-05-15') // true
 */
export function isDateOnly(value: unknown): boolean {
  return (
    typeof value === 'string' &&
    DATE_ONLY_REGEX.test(value.trim())
  )
}

/**
 * Formatea únicamente la fecha.
 *
 * @example
 * formatDate('2026-12-09 16:34:00')
 * // "09 dic. 2026"
 */
export function formatDate(value: unknown): string | null {
  const date = parseDate(value)
  return date ? dateFormatter.format(date) : null
}

/**
 * Formatea únicamente la hora.
 *
 * @example
 * formatTime('2026-12-09 16:34:00')
 * // "04:34 p. m."
 */
export function formatTime(value: unknown): string | null {
  if (isDateOnly(value)) return null

  const date = parseDate(value)
  return date ? timeFormatter.format(date) : null
}

/**
 * Obtiene la fecha y hora formateadas por separado.
 *
 * @example
 * formatDateTime('2026-12-09 16:34:00')
 *
 * // {
 * //   date: '09 dic. 2026',
 * //   time: '04:34 p. m.',
 * //   iso: '2026-12-09T21:34:00.000Z'
 * // }
 */
export function formatDateTime(
  value: unknown,
): FormattedDateTime | null {
  const date = parseDate(value)

  if (!date) return null

  const dateOnly = isDateOnly(value)

  return {
    date: dateFormatter.format(date),
    time: dateOnly ? null : timeFormatter.format(date),
    iso: dateOnly ? String(value).trim() : date.toISOString(),
  }
}

/**
 * Obtiene la fecha y hora en un solo string.
 *
 * @example
 * formatDateTimeInline('2026-12-09 16:34:00')
 * // "09 dic. 2026 · 04:34 p. m."
 */
export function formatDateTimeInline(
  value: unknown,
  separator = ' · ',
): string | null {
  const formatted = formatDateTime(value)

  if (!formatted) return null

  return formatted.time
    ? `${formatted.date}${separator}${formatted.time}`
    : formatted.date
}
