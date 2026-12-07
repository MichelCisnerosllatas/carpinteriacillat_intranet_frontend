import { formatDateTime, formatTime, toDateKey } from '@/shared/lib/date'
import { cn } from '@/shared/lib/utils'

type RegisteredAtProps = {
  /** Fecha de negocio que se muestra arriba ("Y-m-d": issue_date, payment_date...). */
  businessDate: string | null | undefined
  /** Columna propia de creación del registro (<prefijo>_created_at). */
  createdAt: string | null | undefined
  className?: string
}

/**
 * Segunda línea bajo una fecha de negocio en listados: "Registrado 03:30 PM".
 * Si el registro se creó otro día que la fecha de negocio, muestra también ese día.
 * No muestra nada si createdAt no trae hora.
 */
export function RegisteredAt({ businessDate, createdAt, className }: RegisteredAtProps) {
  const time = formatTime(createdAt)
  if (!time) return null
  const sameDay = toDateKey(createdAt) === toDateKey(businessDate)
  return (
    <span className={cn('text-xs text-muted-foreground', className)}>
      Registrado {sameDay ? time : formatDateTime(createdAt)}
    </span>
  )
}
