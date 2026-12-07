import { formatDateLong, formatDateTime, parseApiDate } from '@/shared/lib/date'
import { cn } from '@/shared/lib/utils'

type DateTimeDetailProps = {
  /** Fecha CRUDA del API (ver src/shared/lib/date.ts). */
  value: string | null | undefined
  /** Alineación de las dos líneas. 'end' para filas "etiqueta ··· valor". */
  align?: 'start' | 'end'
  className?: string
  /** Clases de la línea principal (fecha y hora). */
  valueClassName?: string
}

/**
 * Fecha para vistas de detalle: línea principal "04/12/2026 03:30 PM" y debajo, en pequeño,
 * "jueves, 4 de diciembre de 2026".
 */
export function DateTimeDetail({ value, align = 'end', className, valueClassName }: DateTimeDetailProps) {
  const hasDate = parseApiDate(value) !== null
  return (
    <span
      className={cn(
        'flex flex-col',
        align === 'end' ? 'items-end text-right' : 'items-start text-left',
        className,
      )}
    >
      <span className={cn('font-medium', valueClassName)}>{formatDateTime(value)}</span>
      {hasDate && <span className="text-xs font-normal text-muted-foreground">{formatDateLong(value)}</span>}
    </span>
  )
}
