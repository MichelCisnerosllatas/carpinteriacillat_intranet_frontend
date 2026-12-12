import { cn } from '@/shared/lib/utils'
import {
  formatDateTime,
  type DateValue,
} from './datetime.utils'

type DateTimeVariant = 'stacked' | 'inline' | 'date'

interface DateTimeUI2Props {
  value: DateValue
  label?: string
  variant?: DateTimeVariant
  fallback?: string
  className?: string
}

/**
 * Componente reutilizable para visualizar fechas y horas.
 *
 * Recibe directamente las fechas crudas del backend.
 *
 * @example Variante stacked (predeterminada)
 *
 * <DateTimeUI2
 *   label="Creado el"
 *   value="2026-12-09 16:34:00"
 * />
 *
 * Resultado:
 * Creado el
 * 09 dic. 2026
 * 04:34 p. m.
 *
 * @example Variante inline
 *
 * <DateTimeUI2
 *   value="2026-12-09 16:34:00"
 *   variant="inline"
 * />
 *
 * Resultado:
 * 09 dic. 2026 · 04:34 p. m.
 *
 * @example Variante date
 *
 * <DateTimeUI2
 *   label="Fecha de entrega"
 *   value="2026-05-15"
 *   variant="date"
 * />
 *
 * Resultado:
 * Fecha de entrega
 * 15 may. 2026
 *
 * @example Sin fecha
 *
 * <DateTimeUI2
 *   value={null}
 *   fallback="Sin registrar"
 * />
 */
export function DateTimeUI2({
  value,
  label,
  variant = 'inline',
  fallback = 'Sin registrar',
  className,
}: DateTimeUI2Props) {
  const formatted = formatDateTime(value)

  const showTime =
    variant !== 'date' && Boolean(formatted?.time)

  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-0.5 text-left',
        className,
      )}
    >
      {label && (
        <span className="text-xs text-muted-foreground">
          {label}
        </span>
      )}

      {!formatted ? (
        <span className="text-sm text-muted-foreground">
          {fallback}
        </span>
      ) : (
        <time
          dateTime={formatted.iso}
          className={cn(
            'flex min-w-0 gap-0.5',
            variant === 'inline'
              ? 'flex-row flex-wrap items-baseline gap-x-1.5'
              : 'flex-col',
          )}
        >
          <span className="text-sm font-medium leading-tight tabular-nums">
            {formatted.date}
          </span>

          {showTime && (
            <>
              {variant === 'inline' && (
                <span
                  className="text-xs text-muted-foreground"
                  aria-hidden="true"
                >
                  ·
                </span>
              )}

              <span className="text-xs tabular-nums text-muted-foreground">
                {formatted.time}
              </span>
            </>
          )}
        </time>
      )}
    </div>
  )
}
